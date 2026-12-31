import { lib, game, ui, get, ai, _status } from "../engine.js";
const ACCOUNT_FILE_PATH = "extension/美元杀/virtual-acc/account.json";
const STATE_CONFIG_KEY = "haitu_virtualAccState";
const MATCH_ACC_DISPLAY_CONFIG_KEY = "extension_美元杀_haitu_showAiAccOverlay";
const MATCH_ACC_MARK_SKILL = "haitu_virtual_acc_runtime_mark";
const ATTITUDE_MIN = -9999;
const ATTITUDE_MAX = 100;
const ATTITUDE_OVERFLOW_MONEY_RATE = 100;

const toSafeInt = value => {
    const number = Number(value);
    if (!Number.isFinite(number)) {
        return 0;
    }
    return Math.trunc(number);
};

const clampAttitude = value => {
    return Math.max(ATTITUDE_MIN, Math.min(ATTITUDE_MAX, toSafeInt(value)));
};

const normalizeRewardText = reward => {
    const source = reward && typeof reward === "object" ? reward : {};
    const amount = Math.max(1, toSafeInt(source.amount) || 1);
    if (source.type === "money") {
        return "每局产出：美元×" + amount;
    }
    if (source.type === "resource" && source.id === "shishibz") {
        return "每局产出：史诗宝珠×" + amount;
    }
    if (source.type === "selectBox") {
        const labelMap = {
            junk: "普通武将自选宝箱",
            rare: "稀有武将自选宝箱",
            epic: "史诗武将自选宝箱",
            legend: "传说武将自选宝箱",
        };
        const box = String(source.box || "junk");
        return "每局产出：" + (labelMap[box] || "武将自选宝箱") + "×" + amount;
    }
    if (source.type === "general") {
        return "每局产出：武将奖励×" + amount;
    }
    return "每局产出：未知";
};

const makeDefaultOptions = account => {
    return [
        { id: "greet", text: "打个招呼", type: "greet" },
        { id: "about", text: "问问近况", type: "about" },
    ];
};

const normalizeReplyPool = source => {
    if (!Array.isArray(source)) {
        return [];
    }
    return source.map(item => String(item || "").trim()).filter(Boolean);
};

const normalizeReplyTemplates = account => {
    const source = account && typeof account === "object" ? account : {};
    const nested = source.replies && typeof source.replies === "object" ? source.replies : {};
    const greet = normalizeReplyPool(source.greet !== undefined ? source.greet : nested.greet);
    const recent = normalizeReplyPool(source.recent !== undefined ? source.recent : nested.recent);
    const emoji = normalizeReplyPool(source.emoji !== undefined ? source.emoji : nested.emoji);
    const likedReply = normalizeReplyPool(source.liked_reply !== undefined ? source.liked_reply : nested.liked_reply);
    const normalReply = normalizeReplyPool(source.normal_reply !== undefined ? source.normal_reply : nested.normal_reply);
    const dislikeReply = normalizeReplyPool(
        source["dislike-replay"] !== undefined
            ? source["dislike-replay"]
            : (source["dislike-reply"] !== undefined
                ? source["dislike-reply"]
                : (source.dislike_reply !== undefined
                    ? source.dislike_reply
                    : (nested["dislike-replay"] !== undefined
                        ? nested["dislike-replay"]
                        : (nested["dislike-reply"] !== undefined
                            ? nested["dislike-reply"]
                            : nested.dislike_reply)))))
    const whenDislikeGift = normalizeReplyPool(
        source["when-dislike-gift"] !== undefined
            ? source["when-dislike-gift"]
            : (source.when_dislike_gift !== undefined
                ? source.when_dislike_gift
                : (source.whenDislikeGift !== undefined
                    ? source.whenDislikeGift
                    : (nested["when-dislike-gift"] !== undefined
                        ? nested["when-dislike-gift"]
                        : (nested.when_dislike_gift !== undefined
                            ? nested.when_dislike_gift
                            : nested.whenDislikeGift))))
    );
    const afterBonded = normalizeReplyPool(
        source.afterBonded !== undefined
            ? source.afterBonded
            : (source.after_bonded !== undefined
                ? source.after_bonded
                : (source["after-bonded"] !== undefined
                    ? source["after-bonded"]
                    : (nested.afterBonded !== undefined
                        ? nested.afterBonded
                        : (nested.after_bonded !== undefined
                            ? nested.after_bonded
                            : nested["after-bonded"]))))
    );
    return {
        greet: greet.length ? greet : ["收到，你今天状态不错。"],
        recent: recent.length ? recent : ["最近在忙一些委托，有空再细聊。"],
        emoji: emoji.length ? emoji : ["[表情]{emoji}"],
        likedReply: likedReply.length ? likedReply : ["这个正合我意，谢谢。"],
        normalReply: normalReply.length ? normalReply : ["礼物收下了，多谢。"],
        dislikeReply: dislikeReply.length ? dislikeReply : ["我现在心情很差，别来烦我。"],
        whenDislikeGift: whenDislikeGift.length ? whenDislikeGift : ["好吧，礼物收下了，但不代表我原谅你"],
        afterBonded: afterBonded.length ? afterBonded : [],
    };
};

const normalizeAccount = source => {
    const account = source && typeof source === "object" ? source : {};
    const id = String(account.id || "").trim();
    if (!id) {
        return null;
    }
    const nickName = String(account.nickname || account.nickName || id).trim() || id;
    const intro = String(account.intro || (nickName + " 的账户主页")).trim();
    const gender = String(account.gender || "未知").trim() || "未知";
    const attitude = clampAttitude(account.attitude);
    const known = !!account.isBonded;
    const postBondImage = String(account.postBondImage || "").replace(/^\/+/, "");
    const characterFallback = account.characterId ? ("image/character/" + String(account.characterId).trim() + ".png") : "";
    return {
        id,
        nickName,
        realName: String(account.realName || "").trim(),
        characterId: account.characterId ? String(account.characterId).trim() : "",
        gender,
        money: toSafeInt(account.money),
        intro,
        attitude,
        known,
        rewardText: normalizeRewardText(account.reward),
        likes: Array.isArray(account.likes) ? account.likes.filter(Boolean).map(String) : [],
        preBondImage: String(account.preBondImage || ("image/other/" + nickName + ".png")).replace(/^\/+/, ""),
        postBondImage: postBondImage || characterFallback,
        replyTemplates: normalizeReplyTemplates(account),
        options: Array.isArray(account.options) && account.options.length
            ? account.options.map(option => ({
                id: String(option.id || "").trim() || String(option.text || "选项"),
                text: String(option.text || "选项").trim() || "选项",
                type: String(option.type || "custom"),
                itemId: option.itemId ? String(option.itemId) : "",
            })).filter(option => option.id && option.text)
            : makeDefaultOptions(account),
    };
};

const normalizeChatMessage = source => {
    const message = source && typeof source === "object" ? source : {};
    const who = message.who === "self" ? "self" : "account";
    const text = String(message.text || "").trim();
    if (!text) {
        return null;
    }
    return {
        who,
        text,
        at: Math.max(0, toSafeInt(message.at) || Date.now()),
    };
};

export const createVirtualAccManager = ({ game, lib, get }) => {
    let accountMap = {};
    let orderedIds = [];
    let accountSourceMap = {};
    let loaded = false;
    let loadPromise = null;
    let matchRuntime = null;
    let matchWatcher = null;

    const getStateMap = () => {
        const raw = game.getExtensionConfig("美元杀", STATE_CONFIG_KEY);
        return raw && typeof raw === "object" ? raw : {};
    };

    const persistStateMap = map => {
        if (typeof game.saveExtensionConfig !== "function") {
            return;
        }
        game.saveExtensionConfig("美元杀", STATE_CONFIG_KEY, map);
    };

    const serializeState = account => {
        return {
            attitude: clampAttitude(account.attitude),
            known: !!account.known,
            money: toSafeInt(account.money),
            unread: Math.max(0, toSafeInt(account.unread)),
            messages: (Array.isArray(account.messages) ? account.messages : [])
                .map(normalizeChatMessage)
                .filter(Boolean)
                .slice(-100),
        };
    };

    const persistAccountState = accountId => {
        const account = accountMap[accountId];
        if (!account) return;
        const stateMap = getStateMap();
        stateMap[accountId] = serializeState(account);
        persistStateMap(stateMap);
    };

    const persistAll = () => {
        const stateMap = {};
        for (const id of orderedIds) {
            if (!accountMap[id]) continue;
            stateMap[id] = serializeState(accountMap[id]);
        }
        persistStateMap(stateMap);
    };

    const mergeState = account => {
        const stateMap = getStateMap();
        const state = stateMap[account.id] && typeof stateMap[account.id] === "object" ? stateMap[account.id] : {};
        const messages = Array.isArray(state.messages) ? state.messages.map(normalizeChatMessage).filter(Boolean) : [];
        const attitude = state.attitude !== undefined ? clampAttitude(state.attitude) : clampAttitude(account.attitude);
        const known = state.known !== undefined ? !!state.known : !!account.known;
        const money = state.money !== undefined ? toSafeInt(state.money) : toSafeInt(account.money);
        const unread = Math.max(0, toSafeInt(state.unread));
        return {
            ...account,
            attitude,
            known: known || attitude >= ATTITUDE_MAX,
            money,
            unread,
            messages,
        };
    };

    const addOverflowMoneyToPlayer = (overflowAttitude, reason) => {
        const overflow = Math.max(0, toSafeInt(overflowAttitude));
        if (!overflow) {
            return 0;
        }
        const money = overflow * ATTITUDE_OVERFLOW_MONEY_RATE;
        const toolkit = game && game.haituGalleryDraw
            ? game.haituGalleryDraw
            : (lib && lib.haituGalleryDraw ? lib.haituGalleryDraw : null);
        if (toolkit && typeof toolkit.changeMoney === "function") {
            toolkit.changeMoney(money, reason || "好感溢出转化");
        }
        return money;
    };

    const applyAccountAttitudeDelta = (account, delta, options = {}) => {
        if (!account) {
            return {
                attitude: 0,
                delta: 0,
                gain: 0,
                overflow: 0,
                overflowMoney: 0,
                bondedNow: false,
            };
        }
        const opts = options && typeof options === "object" ? options : {};
        const prev = clampAttitude(account.attitude);
        const nextRaw = prev + toSafeInt(delta);
        let next = Math.max(ATTITUDE_MIN, nextRaw);
        let overflow = 0;
        let overflowMoney = 0;
        if (nextRaw > ATTITUDE_MAX) {
            overflow = nextRaw - ATTITUDE_MAX;
            next = ATTITUDE_MAX;
            overflowMoney = addOverflowMoneyToPlayer(overflow, opts.overflowReason);
        } else {
            next = Math.min(ATTITUDE_MAX, next);
        }
        account.attitude = next;
        const bondedNow = ensureBondByAttitude(account);
        return {
            attitude: next,
            delta: next - prev,
            gain: Math.max(0, next - prev),
            overflow,
            overflowMoney,
            bondedNow,
        };
    };

    const loadData = (forceReload = false) => {
        if (loaded && !forceReload) {
            return Promise.resolve(accountMap);
        }
        if (loadPromise && !forceReload) {
            return loadPromise;
        }
        if (!game.promises || typeof game.promises.readFileAsText !== "function") {
            loaded = true;
            loadPromise = Promise.resolve(accountMap);
            return loadPromise;
        }
        loadPromise = game.promises.readFileAsText(ACCOUNT_FILE_PATH).then(text => {
            const parsed = text ? JSON.parse(String(text)) : {};
            const list = Array.isArray(parsed.accounts) ? parsed.accounts : [];
            const nextMap = {};
            const nextIds = [];
            const nextSourceMap = {};
            list.forEach(item => {
                const normalized = normalizeAccount(item);
                if (!normalized) return;
                const merged = mergeState(normalized);
                nextMap[merged.id] = merged;
                nextIds.push(merged.id);
                nextSourceMap[merged.id] = item && typeof item === "object" ? { ...item } : { id: merged.id };
            });
            accountMap = nextMap;
            orderedIds = nextIds;
            accountSourceMap = nextSourceMap;
            loaded = true;
            persistAll();
            return accountMap;
        }).catch(error => {
            console.error("美元杀：读取 virtual-acc/account.json 失败", error);
            accountMap = {};
            orderedIds = [];
            accountSourceMap = {};
            loaded = true;
            return accountMap;
        });
        return loadPromise;
    };

    const getAccount = accountId => {
        const id = String(accountId || "").trim();
        return id ? accountMap[id] || null : null;
    };

    const isMatchAccDisplayEnabled = () => {
        if (!lib || !lib.config) {
            return true;
        }
        return lib.config[MATCH_ACC_DISPLAY_CONFIG_KEY] !== false;
    };

    const isControlledPlayer = player => {
        if (!player) {
            return false;
        }
        if (player === game.me) {
            return true;
        }
        if (typeof player.isUnderControl === "function") {
            return !!player.isUnderControl();
        }
        return false;
    };

    const isAIPlayer = player => {
        if (!player) {
            return false;
        }
        return !isControlledPlayer(player);
    };

    const isSameTeam = (first, second) => {
        if (!first || !second) {
            return false;
        }
        return get.attitude(first, second) >= 0;
    };

    const getPlayerRuntimeKey = player => {
        if (!player) {
            return "";
        }
        if (typeof player.playerid === "string" && player.playerid) {
            return "pid:" + player.playerid;
        }
        if (typeof player.name === "string" && player.name) {
            return "name:" + player.name;
        }
        if (typeof player.name1 === "string" && player.name1) {
            return "name1:" + player.name1;
        }
        if (typeof player.name2 === "string" && player.name2) {
            return "name2:" + player.name2;
        }
        return "";
    };

    const getPlayerIdentity = player => {
        if (!player || typeof player !== "object") {
            return { pid: "", names: [] };
        }
        const pid = typeof player.playerid === "string" ? player.playerid : "";
        const names = [];
        if (typeof player.name === "string" && player.name) names.push(player.name);
        if (typeof player.name1 === "string" && player.name1) names.push(player.name1);
        if (typeof player.name2 === "string" && player.name2) names.push(player.name2);
        return {
            pid,
            names,
        };
    };

    const getAccountSource = accountId => {
        const id = String(accountId || "").trim();
        if (!id) {
            return null;
        }
        return accountSourceMap[id] && typeof accountSourceMap[id] === "object"
            ? accountSourceMap[id]
            : null;
    };

    const createTemporaryMatchAccount = index => {
        return {
            id: "tmp_unknown_" + index,
            nickName: "无名玩家",
            money: 0,
            shishibz: 0,
            attitude: 0,
            isTemp: true,
        };
    };

    const ensureMatchAccMarkSkill = () => {
        if (lib.skill && lib.skill[MATCH_ACC_MARK_SKILL]) {
            return;
        }
        lib.skill[MATCH_ACC_MARK_SKILL] = {
            charlotte: true,
            mark: true,
            marktext: "账",
            intro: {
                name: "模拟账户",
                content(storage, player) {
                    const data = storage && typeof storage === "object" ? storage : (player.storage[MATCH_ACC_MARK_SKILL] || {});
                    const nickName = String(data.nickName || "无名玩家");
                    const money = Math.max(0, toSafeInt(data.money));
                    const orb = Math.max(0, toSafeInt(data.shishibz));
                    const attitude = toSafeInt(data.attitude);
                    var tag = "陌生人";
                    if (attitude >= 100) {
                        tag = "知己";
                    } else if (attitude >= 50) {
                        tag = "好友";
                    } else if (attitude < -40) {
                        tag = "仇敌";
                    }
                    return "账户：" + nickName + "<br>美金：" + money + "<br>关系：" + tag;
                },
            },
        };
        if (!lib.translate) {
            lib.translate = {};
        }
        if (!lib.translate[MATCH_ACC_MARK_SKILL]) {
            lib.translate[MATCH_ACC_MARK_SKILL] = "模拟账户";
        }
        if (!lib.translate[MATCH_ACC_MARK_SKILL + "_info"]) {
            lib.translate[MATCH_ACC_MARK_SKILL + "_info"] = "展示该 AI 的模拟账户信息";
        }
    };

    const clearMatchAccMark = player => {
        if (!player) {
            return;
        }
        delete player._haituAccSignature;
        if (typeof player.unmarkSkill === "function") {
            player.unmarkSkill(MATCH_ACC_MARK_SKILL);
        }
        if (player.storage && player.storage[MATCH_ACC_MARK_SKILL] !== undefined) {
            delete player.storage[MATCH_ACC_MARK_SKILL];
        }
        if (typeof player.removeSkill === "function" && typeof player.hasSkill === "function" && player.hasSkill(MATCH_ACC_MARK_SKILL)) {
            player.removeSkill(MATCH_ACC_MARK_SKILL);
        }
    };

    const buildAccountPlayerName = (account, player) => {
        if (!account || !player || !player.node || !player.node.avatar) {
            return "";
        }

        const avatar = player.node.avatar;

        // Pick display name from string/object
        let name = "";
        if (typeof account === "string") {
            name = account;
        } else if (typeof account === "object") {
            name = account.nickname || account.realName || account.id || "";
        }

        // Remove old node to avoid duplicates
        const old = avatar.querySelector(".account-player-name");
        if (old) old.remove();

        const text = document.createElement("div");
        text.className = "account-player-name";
        text.textContent = name;

        // Base style
        text.style.backgroundSize = "cover";
        text.style.width = "100%";
        text.style.height = "100%";
        text.style.fontSize = "17px";
        text.style.textAlign = "center";
        text.style.fontFamily = "shousha";
        text.style.textShadow =
            "rgba(255,128,204,1) 0 0 2px, rgba(255,128,204,1) 0 0 2px, rgba(255,128,204,1) 0 0 2px, rgba(255,128,204,1) 0 0 2px, black 0 0 1px";

        // ---- only animate once per avatar ----
        const animatedFlag = "accountNameAnimated";
        const hasAnimated = avatar.dataset[animatedFlag] === "1";

        if (!hasAnimated) {
            // First time: prepare start state + transition
            text.style.transform = "translateY(-200px)";
            text.style.transition = "transform 350ms ease";
        } else {
            // Later times: no animation
            text.style.transform = "";
            text.style.transition = "none";
        }

        avatar.appendChild(text);

        if (typeof ui !== "undefined" && ui && typeof ui.refresh === "function") {
            ui.refresh(text);
        }

        if (!hasAnimated) {
            // Trigger animation once
            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    text.style.transform = "";
                    avatar.dataset[animatedFlag] = "1";
                });
            });
        }

        return name;
    };
    game.buildAccountPlayerName = buildAccountPlayerName;

    const updateHeadNode = (player, state) => {
        if (!player) {
            return;
        }
        if (!isMatchAccDisplayEnabled()) {
            clearMatchAccMark(player);
            return;
        }
        ensureMatchAccMarkSkill();
        // 数据未变化时跳过重绘（此函数每 0.7 秒对每名 AI 调用一次），每 5 秒强制校正一次。
        const signature = [state.nickName, state.money, state.shishibz, state.accountId].join("|");
        const now = Date.now();
        const hasMark = typeof player.hasSkill !== "function" || player.hasSkill(MATCH_ACC_MARK_SKILL);
        if (hasMark && player._haituAccSignature === signature && now - (player._haituAccRefreshedAt || 0) < 5000) {
            return;
        }
        player._haituAccSignature = signature;
        player._haituAccRefreshedAt = now;
        if (!hasMark && typeof player.addSkill === "function") {
            player.addSkill(MATCH_ACC_MARK_SKILL);
        }
        if (!player.storage) {
            player.storage = {};
        }
        player.storage[MATCH_ACC_MARK_SKILL] = {
            nickName: String(state.nickName || "无名玩家"),
            money: Math.max(0, toSafeInt(state.money)),
            shishibz: Math.max(0, toSafeInt(state.shishibz)),
            id: String(state.accountId || ""),
        };
        try {
            game.buildAccountPlayerName(state.nickName || "无名玩家", player);
        } catch (e) {
            alert("美元杀：更新AI头顶显示失败，请检查是否有其他扩展冲突，错误信息：" + e.message);
        }
        if (typeof player.syncStorage === "function") {
            player.syncStorage(MATCH_ACC_MARK_SKILL);
        }
        if (typeof player.markSkill === "function") {
            player.markSkill(MATCH_ACC_MARK_SKILL);
        }
        if (typeof player.updateMarks === "function") {
            player.updateMarks();
        }
    };

    const clearAllHeadNodes = () => {
        if (!matchRuntime || !Array.isArray(matchRuntime.playerKeys)) {
            return;
        }
        matchRuntime.playerKeys.forEach(key => {
            const state = matchRuntime.aiByPlayer[key];
            if (!state || !state.player) {
                return;
            }
            clearMatchAccMark(state.player);
        });
    };

    const findAiStateByPlayer = player => {
        if (!matchRuntime || !player) {
            return null;
        }
        const key = getPlayerRuntimeKey(player);
        if (key && matchRuntime.aiByPlayer[key]) {
            return matchRuntime.aiByPlayer[key] || null;
        }
        const target = getPlayerIdentity(player);
        if (!Array.isArray(matchRuntime.playerKeys)) {
            return null;
        }
        for (let i = 0; i < matchRuntime.playerKeys.length; i++) {
            const runtimeKey = matchRuntime.playerKeys[i];
            const state = runtimeKey ? matchRuntime.aiByPlayer[runtimeKey] : null;
            if (!state || !state.player) {
                continue;
            }
            if (state.player === player) {
                return state;
            }
            const current = getPlayerIdentity(state.player);
            if (target.pid && current.pid && target.pid === current.pid) {
                return state;
            }
            if (target.names.length && current.names.length) {
                const overlap = target.names.some(name => current.names.includes(name));
                if (overlap) {
                    return state;
                }
            }
        }
        return null;
    };

    const getRuntimeVirtualAccountByPlayer = player => {
        const runtime = ensureMatchRuntime();
        if (!runtime || !player) {
            return null;
        }
        const state = findAiStateByPlayer(player);
        if (!state) {
            return null;
        }
        return {
            accountId: String(state.accountId || ""),
            nickName: String(state.nickName || "无名玩家"),
            money: Math.max(0, toSafeInt(state.money)),
            shishibz: Math.max(0, toSafeInt(state.shishibz)),
            attitude: toSafeInt(state.attitude),
            isTemp: !!state.isTemp,
        };
    };

    const persistAiAttitude = aiState => {
        if (!aiState || aiState.isTemp || !aiState.accountId) {
            return;
        }
        const account = getAccount(aiState.accountId);
        if (!account) {
            return;
        }
        account.attitude = clampAttitude(aiState.attitude);
        persistAccountState(account.id);
    };

    const applyAiAttitudeDelta = (aiState, delta) => {
        if (!aiState) {
            return 0;
        }
        aiState.attitude = Math.max(ATTITUDE_MIN, toSafeInt(aiState.attitude) + toSafeInt(delta));
        persistAiAttitude(aiState);
        return aiState.attitude;
    };

    const persistAiMoney = aiState => {
        if (!aiState || aiState.isTemp || !aiState.accountId) {
            return;
        }
        const account = getAccount(aiState.accountId);
        if (!account) {
            return;
        }
        account.money = Math.max(0, toSafeInt(aiState.money));
        persistAccountState(account.id);
    };

    const buildRuntimeFromAccount = (player, accountPayload) => {
        const payload = accountPayload && typeof accountPayload === "object" ? accountPayload : {};
        const accountId = String(payload.id || "").trim();
        const account = accountId ? getAccount(accountId) : null;
        const source = accountId ? getAccountSource(accountId) : null;
        const shishibz = source ? Math.max(0, toSafeInt(source.shishibz)) : 0;
        return {
            player,
            playerKey: getPlayerRuntimeKey(player),
            accountId,
            isTemp: !!payload.isTemp,
            nickName: String(payload.nickName || (account ? account.nickName : "无名玩家") || "无名玩家"),
            money: Math.max(0, toSafeInt(payload.money !== undefined ? payload.money : (account ? account.money : 0))),
            shishibz,
            attitude: toSafeInt(payload.attitude !== undefined ? payload.attitude : (account ? account.attitude : 0)),
        };
    };

    const resetMatchRuntime = () => {
        clearAllHeadNodes();
        matchRuntime = null;
    };

    const ensureMatchRuntime = () => {
        if (!loaded) {
            return null;
        }
        if (_status.video || _status.connectMode) {
            return null;
        }
        const players = Array.isArray(game.players) ? game.players.filter(Boolean) : [];
        if (!players.length || !game.me) {
            return null;
        }
        const aiPlayers = players.filter(isAIPlayer);
        if (!aiPlayers.length) {
            return null;
        }
        if (matchRuntime && matchRuntime.active) {
            return matchRuntime;
        }

        const available = orderedIds.slice();
        for (let i = available.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            const temp = available[i];
            available[i] = available[j];
            available[j] = temp;
        }

        const aiByPlayer = {};
        const playerKeys = [];
        let tempCounter = 0;
        aiPlayers.forEach(player => {
            const key = getPlayerRuntimeKey(player);
            if (!key) {
                return;
            }
            const accountId = available.length ? available.pop() : "";
            const payload = accountId
                ? { id: accountId }
                : createTemporaryMatchAccount(++tempCounter);
            const runtime = buildRuntimeFromAccount(player, payload);
            aiByPlayer[key] = runtime;
            playerKeys.push(key);
        });

        matchRuntime = {
            active: true,
            aiByPlayer,
            playerKeys,
            settled: false,
        };
        return matchRuntime;
    };

    const refreshRuntimeHeadDisplay = () => {
        const runtime = ensureMatchRuntime();
        if (!runtime) {
            return;
        }
        if (!isMatchAccDisplayEnabled()) {
            clearAllHeadNodes();
            return;
        }
        runtime.playerKeys.forEach(key => {
            const state = runtime.aiByPlayer[key];
            if (!state || !state.player || state.player.isDead && state.player.isDead()) {
                return;
            }
            updateHeadNode(state.player, state);
        });
    };

    const installMatchRuntime = () => {
        if (matchWatcher) {
            return;
        }
        ensureMatchAccMarkSkill();
        matchWatcher = setInterval(() => {
            try {
                refreshRuntimeHeadDisplay();
            } catch (error) {
                console.error("美元杀：AI 模拟账户标记刷新失败", error);
            }
        }, 700);
    };

    const splitHalf = value => {
        const source = Math.max(0, toSafeInt(value));
        return Math.floor(source / 2);
    };

    const settleMatchRuntime = (result, toolkit) => {
        const runtime = ensureMatchRuntime();
        if (!runtime || runtime.settled) {
            return { success: false, reason: "runtime_unavailable" };
        }
        runtime.settled = true;
        const parts = [];
        runtime.playerKeys.forEach(key => {
            const aiState = runtime.aiByPlayer[key];
            if (!aiState || !aiState.player) {
                return;
            }

            const teammate = isSameTeam(aiState.player, game.me);
            const attitudeDelta = teammate ? 5 : 0;
            applyAiAttitudeDelta(aiState, attitudeDelta);

            let gain = 100;
            if (result === true && teammate) {
                gain += 60;
            }
            if (result === false && !teammate) {
                gain += 60;
            }
            aiState.money = Math.max(0, toSafeInt(aiState.money) + gain);
            persistAiMoney(aiState);
            const attitudeText = attitudeDelta > 0 ? "+" + attitudeDelta : String(attitudeDelta);
            parts.push((aiState.nickName || "无名玩家") + " 好感" + attitudeText + "，+" + gain + "美元");
        });

        refreshRuntimeHeadDisplay();
        const text = parts.length ? "AI结算：" + parts.join("、") : "AI结算：无";
        if (toolkit && typeof toolkit.showToast === "function") {
            toolkit.showToast(text, "", null, "gain");
        }
        resetMatchRuntime();
        return {
            success: true,
            details: parts,
        };
    };

    const getPortraitUrl = account => {
        if (!account) return "";
        const relative = account.known ? (account.postBondImage || account.preBondImage) : account.preBondImage;
        return relative ? lib.assetURL + "extension/美元杀/" + String(relative).replace(/^\/+/, "") : "";
    };

    const toView = account => {
        const known = !!account.known;
        return {
            id: account.id,
            nickName: account.nickName,
            realName: known ? account.realName : "???",
            gender: account.gender || "未知",
            money: account.money,
            output: account.rewardText,
            intro: account.intro,
            attitude: account.attitude,
            known,
            unread: Math.max(0, toSafeInt(account.unread)),
            characterId: account.characterId,
            portraitUrl: getPortraitUrl(account),
            preBondImage: account.preBondImage,
            postBondImage: account.postBondImage,
        };
    };

    const getAccounts = () => orderedIds.map(id => toView(accountMap[id])).filter(Boolean);

    // 朋友圈：每个账号按日期轮换一条「最近」动态（只读，不改存档）
    const getMoments = (limit = 30) => {
        const now = Date.now();
        const day = Math.floor(now / 86400000);
        const hash = text => {
            let value = 0;
            for (const char of String(text)) value = (value * 31 + char.charCodeAt(0)) >>> 0;
            return value;
        };
        const views = getAccounts();
        const moments = [];
        views.forEach((view, index) => {
            const account = accountMap[view.id];
            const lines = (account && account.replyTemplates && account.replyTemplates.recent) || [];
            if (!lines.length) return;
            const seed = hash(view.id) + day * 7;
            const minutesAgo = 3 + (seed * 37 + index * 53) % (60 * 20);
            const others = views.filter(other => other.id !== view.id);
            const likeCount = others.length ? (seed % Math.min(5, others.length + 1)) + (view.attitude > 50 ? 1 : 0) : 0;
            const likes = [];
            for (let i = 0; i < likeCount && i < others.length; i++) {
                likes.push(others[(seed + i * 7) % others.length].nickName);
            }
            moments.push({
                id: view.id + ":" + day,
                accountId: view.id,
                account: view,
                text: String(lines[seed % lines.length] || ""),
                at: now - minutesAgo * 60000,
                photo: seed % 3 === 0,
                likes: [...new Set(likes)],
            });
        });
        return moments.sort((a, b) => b.at - a.at).slice(0, limit);
    };

    const getVirtualInfo = (arg1, arg2) => {
        // Signature A: getVirtualInfo(accountId, field)
        if (arg2 !== undefined) {
            const accountId = String(arg1 || "").trim();
            const field = String(arg2 || "").trim();
            const account = getAccount(accountId);
            if (!account) {
                return null;
            }
            if (!field) {
                return toView(account);
            }
            const view = toView(account);
            if (Object.prototype.hasOwnProperty.call(view, field)) {
                return view[field];
            }
            if (Object.prototype.hasOwnProperty.call(account, field)) {
                return account[field];
            }
            return null;
        }

        const single = String(arg1 || "").trim();
        if (!single) {
            return getAccounts();
        }

        // Signature B1: getVirtualInfo(accountId)
        const accountById = getAccount(single);
        if (accountById) {
            return toView(accountById);
        }

        // Signature B2: getVirtualInfo(field) -> { [accountId]: fieldValue }
        const map = {};
        orderedIds.forEach(id => {
            const account = accountMap[id];
            if (!account) {
                return;
            }
            const view = toView(account);
            if (Object.prototype.hasOwnProperty.call(view, single)) {
                map[id] = view[single];
                return;
            }
            if (Object.prototype.hasOwnProperty.call(account, single)) {
                map[id] = account[single];
            }
        });
        return map;
    };

    const syncRuntimeMoneyByAccountId = (accountId, money) => {
        if (!matchRuntime || !accountId) {
            return;
        }
        const nextMoney = Math.max(0, toSafeInt(money));
        matchRuntime.playerKeys.forEach(key => {
            const aiState = matchRuntime.aiByPlayer[key];
            if (!aiState || aiState.isTemp || aiState.accountId !== accountId) {
                return;
            }
            aiState.money = nextMoney;
        });
    };

    const deductAccountMoneyById = (accountId, amount, options = {}) => {
        const account = getAccount(accountId);
        if (!account) {
            return { success: false, reason: "account_not_found" };
        }
        const need = Math.max(0, toSafeInt(amount));
        if (!need) {
            return {
                success: false,
                reason: "invalid_amount",
                deducted: 0,
                remain: Math.max(0, toSafeInt(account.money)),
                account: toView(account),
            };
        }

        const current = Math.max(0, toSafeInt(account.money));
        const deducted = Math.min(current, need);
        account.money = current - deducted;
        persistAccountState(account.id);
        syncRuntimeMoneyByAccountId(account.id, account.money);
        refreshRuntimeHeadDisplay();

        const opts = options && typeof options === "object" ? options : {};
        const showToast = !!opts.showToast;
        if (showToast) {
            const toastText = String(opts.toastText || ("账户[" + (account.nickName || account.id) + "] 被扣除美金 " + deducted));
            const toolkit = opts.toolkit && typeof opts.toolkit === "object" ? opts.toolkit : null;
            const drawToolkit = game && game.haituGalleryDraw ? game.haituGalleryDraw : null;
            const toastTarget = toolkit && typeof toolkit.showToast === "function"
                ? toolkit
                : (drawToolkit && typeof drawToolkit.showToast === "function" ? drawToolkit : null);
            if (toastTarget) {
                toastTarget.showToast(toastText, "", null, "cost");
            }
        }

        return {
            success: true,
            accountId: account.id,
            requested: need,
            deducted,
            remain: Math.max(0, toSafeInt(account.money)),
            account: toView(account),
        };
    };

    const addAccountMoneyById = (accountId, amount, options = {}) => {
        const account = getAccount(accountId);
        if (!account) {
            return { success: false, reason: "account_not_found" };
        }
        const gain = Math.max(0, toSafeInt(amount));
        if (!gain) {
            return {
                success: false,
                reason: "invalid_amount",
                added: 0,
                current: Math.max(0, toSafeInt(account.money)),
                account: toView(account),
            };
        }

        const current = Math.max(0, toSafeInt(account.money));
        account.money = current + gain;
        persistAccountState(account.id);
        syncRuntimeMoneyByAccountId(account.id, account.money);
        refreshRuntimeHeadDisplay();

        const opts = options && typeof options === "object" ? options : {};
        const showToast = !!opts.showToast;
        if (showToast) {
            const toastText = String(opts.toastText || ("账户[" + (account.nickName || account.id) + "] 获得美金 " + gain));
            const toolkit = opts.toolkit && typeof opts.toolkit === "object" ? opts.toolkit : null;
            const drawToolkit = game && game.haituGalleryDraw ? game.haituGalleryDraw : null;
            const toastTarget = toolkit && typeof toolkit.showToast === "function"
                ? toolkit
                : (drawToolkit && typeof drawToolkit.showToast === "function" ? drawToolkit : null);
            if (toastTarget) {
                toastTarget.showToast(toastText, "", null, "gain");
            }
        }

        return {
            success: true,
            accountId: account.id,
            added: gain,
            current: Math.max(0, toSafeInt(account.money)),
            account: toView(account),
        };
    };

    const ensureBondByAttitude = account => {
        if (!account) return false;
        if (account.known) return false;
        if (account.attitude < ATTITUDE_MAX) return false;
        account.known = true;
        return true;
    };

    const adjustAttitude = (accountId, delta = 0) => {
        const account = getAccount(accountId);
        if (!account) {
            return { success: false, reason: "account_not_found" };
        }
        const changed = applyAccountAttitudeDelta(account, delta, {
            overflowReason: "社交好感溢出转化",
        });
        persistAccountState(account.id);
        return {
            success: true,
            attitude: account.attitude,
            known: account.known,
            bondedNow: changed.bondedNow,
            overflow: changed.overflow,
            overflowMoney: changed.overflowMoney,
            account: toView(account),
        };
    };

    const getOptions = accountId => {
        const account = getAccount(accountId);
        if (!account) return [];
        return Array.isArray(account.options) ? account.options.slice() : [];
    };

    const getMessages = accountId => {
        const account = getAccount(accountId);
        if (!account) return [];
        return Array.isArray(account.messages) ? account.messages.slice() : [];
    };

    const markRead = accountId => {
        const account = getAccount(accountId);
        if (!account) return;
        account.unread = 0;
        persistAccountState(account.id);
    };

    const clearAllChatMessages = () => {
        const stateMap = getStateMap();
        let cleared = 0;
        for (const id of Object.keys(stateMap)) {
            const state = stateMap[id] && typeof stateMap[id] === "object" ? stateMap[id] : {};
            const hadMessages = Array.isArray(state.messages) && state.messages.length > 0;
            const hadUnread = Math.max(0, toSafeInt(state.unread)) > 0;
            if (hadMessages || hadUnread) {
                cleared++;
            }
            stateMap[id] = {
                ...state,
                unread: 0,
                messages: [],
            };
        }
        for (const id of orderedIds) {
            const account = accountMap[id];
            if (!account) {
                continue;
            }
            if ((Array.isArray(account.messages) && account.messages.length > 0) || Math.max(0, toSafeInt(account.unread)) > 0) {
                cleared++;
            }
            account.messages = [];
            account.unread = 0;
        }
        persistStateMap(stateMap);
        return {
            success: true,
            cleared,
        };
    };

    const resetAllAccountStateFromTemplate = () => {
        persistStateMap({});
        resetMatchRuntime();
        return loadData(true).then(map => ({
            success: true,
            total: Array.isArray(orderedIds) ? orderedIds.length : 0,
            loaded: map ? Object.keys(map).length : 0,
        })).catch(error => ({
            success: false,
            reason: "reload_failed",
            error,
        }));
    };

    const receiveMessage = (accountId, text) => {
        const account = getAccount(accountId);
        const content = String(text || "").trim();
        if (!account || !content) {
            return { success: false, reason: "invalid_message" };
        }
        if (!Array.isArray(account.messages)) {
            account.messages = [];
        }
        account.messages.push({ who: "account", text: content, at: Date.now() });
        if (account.messages.length > 100) {
            account.messages.splice(0, account.messages.length - 100);
        }
        account.unread = Math.max(0, toSafeInt(account.unread)) + 1;
        persistAccountState(account.id);
        return { success: true, messages: getMessages(accountId), unread: account.unread };
    };

    const buildAutoReply = (account, option) => {
        const pickRandomReply = (pool, fallback) => {
            const list = Array.isArray(pool) ? pool.filter(Boolean) : [];
            if (!list.length) {
                return fallback;
            }
            const index = Math.floor(Math.random() * list.length);
            return String(list[index] || fallback || "已收到你的消息。");
        };
        const applyReplyVariables = (text, payload) => {
            const base = String(text || "");
            const source = payload && typeof payload === "object" ? payload : {};
            return base
                .replace(/\{emoji\}/g, String(source.emoji || ""))
                .replace(/\{nickName\}/g, String(account && account.nickName ? account.nickName : ""));
        };
        const type = String(option.type || "custom");
        const templates = account && account.replyTemplates && typeof account.replyTemplates === "object"
            ? account.replyTemplates
            : normalizeReplyTemplates(account);
        const hasNegativeAttitude = account && toSafeInt(account.attitude) < 0;
        if ((type === "greet" || type === "about" || type === "recent" || type === "emoji") && hasNegativeAttitude) {
            const pickedDislike = pickRandomReply(templates.dislikeReply, "我现在心情很差，别来烦我。");
            if (type === "emoji") {
                return applyReplyVariables(pickedDislike, {
                    emoji: option.emoji,
                });
            }
            return pickedDislike;
        }
        if (type === "greet") {
            return pickRandomReply(templates.greet, "收到，你今天状态不错。");
        }
        if (type === "about" || type === "recent") {
            return pickRandomReply(templates.recent, "最近在忙一些委托，有空再细聊。");
        }
        if (type === "emoji") {
            const picked = pickRandomReply(templates.emoji, "[表情]{emoji}");
            return applyReplyVariables(picked, {
                emoji: option.emoji,
            });
        }
        if (type === "gift") {
            return "这个我很喜欢，谢了。";
        }
        return "已收到你的消息。";
    };

    const sendOption = (accountId, optionId) => {
        const account = getAccount(accountId);
        if (!account) {
            return { success: false, reason: "account_not_found" };
        }
        const options = getOptions(accountId);
        const option = options.find(item => item.id === optionId);
        if (!option) {
            return { success: false, reason: "option_not_found", options };
        }
        if (!Array.isArray(account.messages)) {
            account.messages = [];
        }
        account.messages.push({ who: "self", text: option.text, at: Date.now() });
        const baseGain = option.type === "gift" ? 8 : 2;
        const attitudeResult = applyAccountAttitudeDelta(account, 0, {
            overflowReason: "社交好感溢出转化",
        });
        const reply = buildAutoReply(account, option);
        account.messages.push({ who: "account", text: reply, at: Date.now() + 1 });
        if (account.messages.length > 100) {
            account.messages.splice(0, account.messages.length - 100);
        }
        persistAccountState(account.id);
        return {
            success: true,
            option,
            reply,
            attitude: account.attitude,
            gain: attitudeResult.gain,
            overflow: attitudeResult.overflow,
            overflowMoney: attitudeResult.overflowMoney,
            known: account.known,
            account: toView(account),
            messages: getMessages(accountId),
        };
    };

    const sendEmoji = (accountId, emojiText) => {
        const account = getAccount(accountId);
        const content = String(emojiText || "").trim();
        if (!account || !content) {
            return { success: false, reason: "invalid_message" };
        }
        if (!Array.isArray(account.messages)) {
            account.messages = [];
        }
        account.messages.push({ who: "self", text: content, at: Date.now() });
        const attitudeResult = applyAccountAttitudeDelta(account, 0, {
            overflowReason: "社交好感溢出转化",
        });
        const reply = buildAutoReply(account, {
            type: "emoji",
            emoji: content,
        });
        account.messages.push({ who: "account", text: reply, at: Date.now() + 1 });
        if (account.messages.length > 100) {
            account.messages.splice(0, account.messages.length - 100);
        }
        persistAccountState(account.id);
        return {
            success: true,
            attitude: account.attitude,
            gain: attitudeResult.gain,
            overflow: attitudeResult.overflow,
            overflowMoney: attitudeResult.overflowMoney,
            known: account.known,
            account: toView(account),
            messages: getMessages(accountId),
        };
    };

    const matchGiftLike = (account, giftId) => {
        if (!account || !Array.isArray(account.likes) || !account.likes.length) {
            return false;
        }
        const id = String(giftId || "").trim();
        if (!id) {
            return false;
        }
        if (account.likes.includes(id)) {
            return true;
        }
        if (id.indexOf("selectBox_") === 0) {
            const rarity = id.slice("selectBox_".length);
            return account.likes.includes(rarity);
        }
        return false;
    };

    const canReceiveGift = (accountId, giftId) => {
        const account = getAccount(accountId);
        if (!account) return { success: false, reason: "account_not_found" };
        const id = String(giftId || "").trim();
        if (id === "money" || id === "xinghesha" || id === "prestige") {
            return { success: false, reason: "gift_currency_forbidden" };
        }
        return { success: true };
    };

    const applyGift = (accountId, gift) => {
        const account = getAccount(accountId);
        if (!account) {
            return { success: false, reason: "account_not_found" };
        }
        const source = gift && typeof gift === "object" ? gift : {};
        const giftId = String(source.giftId || "").trim();
        const giftKind = String(source.kind || "").trim();
        if (giftId === "money" || giftId === "xinghesha" || giftId === "prestige" || giftKind === "money" || giftKind === "xinghesha" || giftKind === "prestige") {
            return { success: false, reason: "gift_currency_forbidden" };
        }
        const eligibility = canReceiveGift(accountId, giftId);
        if (!eligibility.success) return eligibility;
        const giftLabel = String(source.giftLabel || giftId || "礼物");
        const baseAttitude = Math.max(0, toSafeInt(source.baseAttitude));
        const moneyGain = Math.max(0, toSafeInt(source.moneyGain));
        if (!giftId || baseAttitude <= 0) {
            return { success: false, reason: "invalid_gift" };
        }
        const liked = matchGiftLike(account, giftId);
        const finalGain = baseAttitude * (liked ? 2 : 1);
        if (!Array.isArray(account.messages)) {
            account.messages = [];
        }
        account.messages.push({ who: "self", text: "送礼：" + giftLabel, at: Date.now() });
        const pickRandomText = (pool, fallback) => {
            const list = Array.isArray(pool) ? pool.filter(Boolean) : [];
            if (!list.length) {
                return fallback;
            }
            const index = Math.floor(Math.random() * list.length);
            return String(list[index] || fallback);
        };
        const likedReplyPool = account && account.replyTemplates && Array.isArray(account.replyTemplates.likedReply)
            ? account.replyTemplates.likedReply.filter(Boolean)
            : [];
        const normalReplyPool = account && account.replyTemplates && Array.isArray(account.replyTemplates.normalReply)
            ? account.replyTemplates.normalReply.filter(Boolean)
            : [];
        const dislikeGiftReplyPool = account && account.replyTemplates && Array.isArray(account.replyTemplates.whenDislikeGift)
            ? account.replyTemplates.whenDislikeGift.filter(Boolean)
            : [];
        const hasNegativeAttitude = toSafeInt(account.attitude) < 0;
        const reply = hasNegativeAttitude
            ? pickRandomText(dislikeGiftReplyPool, "好吧，礼物收下了，但不代表我原谅你")
            : (liked
                ? pickRandomText(likedReplyPool, "这个正合我意，谢谢。")
                : pickRandomText(normalReplyPool, "礼物收下了，多谢。"));
        account.messages.push({ who: "account", text: reply, at: Date.now() + 1 });
        if (account.messages.length > 100) {
            account.messages.splice(0, account.messages.length - 100);
        }
        const attitudeResult = applyAccountAttitudeDelta(account, finalGain, {
            overflowReason: "社交好感溢出转化",
        });
        let bondedMessage = "";
        if (attitudeResult.bondedNow) {
            const afterBondedPool = account && account.replyTemplates && Array.isArray(account.replyTemplates.afterBonded)
                ? account.replyTemplates.afterBonded.filter(Boolean)
                : [];
            if (afterBondedPool.length) {
                bondedMessage = pickRandomText(afterBondedPool, "");
                if (bondedMessage) {
                    account.messages.push({ who: "account", text: bondedMessage, at: Date.now() + 2 });
                    account.unread = Math.max(0, toSafeInt(account.unread)) + 1;
                    if (account.messages.length > 100) {
                        account.messages.splice(0, account.messages.length - 100);
                    }
                }
            }
        }
        account.money = Math.max(0, toSafeInt(account.money) + moneyGain);
        persistAccountState(account.id);
        return {
            success: true,
            liked,
            gain: attitudeResult.gain,
            bondedNow: !!attitudeResult.bondedNow,
            bondedMessage,
            baseAttitude,
            moneyGain,
            overflow: attitudeResult.overflow,
            overflowMoney: attitudeResult.overflowMoney,
            attitude: account.attitude,
            known: account.known,
            account: toView(account),
            messages: getMessages(accountId),
        };
    };

    const normalizeRewardPayload = reward => {
        const source = reward && typeof reward === "object" ? reward : {};
        const type = String(source.type || "").trim();
        const amount = Math.max(1, toSafeInt(source.amount) || 1);
        return {
            id: String(source.id || "").trim(),
            type,
            amount,
            box: String(source.box || "").trim(),
            target: String(source.target || "").trim(),
            allowFragment: !!source.allowFragment,
        };
    };

    const getBondedSettlementRewards = () => {
        const activeAccountIds = new Set();
        // 获取场上玩家，只允许“当前场上有对应玩家”的账号拿结算奖励
        if (typeof game.filterPlayer === "function") {
            const players = game.filterPlayer() || [];
            players.forEach(player => {
                const runtime = getRuntimeVirtualAccountByPlayer(player);
                const accountId = runtime && runtime.accountId ? String(runtime.accountId).trim() : "";
                if (accountId) {
                    activeAccountIds.add(accountId);
                    return;
                }
                const mark = player && player.storage && player.storage[MATCH_ACC_MARK_SKILL] && typeof player.storage[MATCH_ACC_MARK_SKILL] === "object"
                    ? player.storage[MATCH_ACC_MARK_SKILL]
                    : null;
                const markId = mark && mark.id ? String(mark.id).trim() : "";
                if (markId) {
                    activeAccountIds.add(markId);
                }
            });
        }

        const list = [];
        for (const id of orderedIds) {
            const account = accountMap[id];
            const source = accountSourceMap[id] && typeof accountSourceMap[id] === "object" ? accountSourceMap[id] : null;
            if (!account || !source || !account.known) {
                continue;
            }
            if (activeAccountIds.size && !activeAccountIds.has(account.id)) {
                continue;
            }
            const reward = normalizeRewardPayload(source.reward);
            if (!reward.type) {
                continue;
            }
            list.push({
                accountId: account.id,
                nickName: account.nickName,
                reward,
            });
        }
        return list;
    };

    return {
        loadData,// forceReload = false
        getAccounts,// getAccounts()
        getMoments,
        getAccountView: accountId => {
            const account = getAccount(accountId);
            return account ? toView(account) : null;
        },
        getMessages,// getMessages(accountId)
        getOptions, // getOptions(accountId)
        getVirtualInfo,
        sendOption,
        sendEmoji,
        applyGift,
        canReceiveGift,
        getBondedSettlementRewards,
        receiveMessage,
        markRead,
        clearAllChatMessages,
        resetAllAccountStateFromTemplate,
        adjustAttitude,
        deductAccountMoneyById,
        addAccountMoneyById,
        getRuntimeVirtualAccountByPlayer,
        installMatchRuntime,
        settleMatchRuntime,
    };
};

