export const TASK_DAY_MS = 24 * 60 * 60 * 1000;
export const STARTER_CHARACTERS = ["haitu_kafuka", "haitu_tom", "haitu_Cobb", "haitu_kingpin"];
export const TASK_BOX_IDS = ["xinrui_gift", "mingliang_qianqiu"];
export const TASK_ITEM_META = {
    xinrui_gift: {
        id: "xinrui_gift", label: "新锐礼包", description: "打开后从卡芙卡、汤姆、科布、威尔逊·菲斯克中选择一名武将。已拥有的武将转为1个对应碎片。",
        icon: "image/epic_select.png", usable: true, ownNumber: 0, cost: 0, attitude: 1,
    },
    mingliang_qianqiu: {
        id: "mingliang_qianqiu", label: "明凉千秋礼盒", description: "随机获得一名美元杀武将：稀有85%、史诗10%、传说5%。已拥有的武将转为1个对应碎片。",
        icon: "image/legend_select.png", usable: true, ownNumber: 0, cost: 0, attitude: 1,
    },
    money: {
        id: "money", label: "美元", description: "直接加入钱包，可用于抽卡。",
        icon: "image/sb.png", usable: false, ownNumber: 0, cost: 0, attitude: 1,
    },
    epic_select: {
        id: "epic_select", label: "史诗武将自选礼盒", description: "获得 1 个史诗武将自选宝箱，可在自选宝箱界面从史诗品质武将中选择一名。",
        icon: "image/epic_select.png", usable: false, ownNumber: 0, cost: 0, attitude: 1,
    },
    legend_select: {
        id: "legend_select", label: "传说武将自选礼盒", description: "获得 1 个传说武将自选宝箱，可在自选宝箱界面从传说品质武将中选择一名。",
        icon: "image/legend_select.png", usable: false, ownNumber: 0, cost: 0, attitude: 1,
    },
};
export const TASK_DEFINITIONS = [
    { id: "newcomer", category: "activity", name: "新手奖励", condition: "进入游戏", target: 1, reward: "xinrui_gift", rewardName: "新锐礼包" },
    { id: "sign_in", category: "daily", name: "每日签到", condition: "进入游戏", target: 1, reward: "mingliang_qianqiu", rewardName: "明凉千秋礼盒" },
    { id: "reading_stairs", category: "daily", name: "进步的阶梯", condition: "阅读任意书籍累积10分钟", target: 10, counter: "readingMinutes", reward: "more_shishibz", rewardName: "史诗宝珠礼盒" },
    { id: "level_renaissance", category: "privilege", name: "文艺复兴", condition: "等级达到 10 级，每日可完成一次", target: 10, requiredLevel: 10, rewardType: "money", rewardAmount: 960, reward: "money", rewardName: "960 美元" },
    { id: "level_new_route", category: "privilege", name: "新航路的开辟", condition: "等级达到 20 级，每日可完成一次", target: 20, requiredLevel: 20, rewardType: "epicOrbs", rewardAmount: 5, reward: "more_shishibz", rewardName: "5 史诗宝珠" },
    { id: "level_industry", category: "privilege", name: "工业革命", condition: "等级达到 30 级，每日可完成一次", target: 30, requiredLevel: 30, rewardType: "multi", rewards: [{ kind: "prestige", amount: 50 }, { kind: "epicOrbs", amount: 10 }], reward: "prestige", rewardName: "50 威望 + 10 史诗宝珠" },
    { id: "sea_of_learning", category: "activity", name: "学海无涯", condition: "累积阅读24小时", target: 1440, counter: "readingMinutes", rewardType: "selectBox", rewardKey: "legend", rewardAmount: 3, reward: "legend_select", rewardName: "传说武将自选礼盒 ×3" },
    { id: "wind", category: "daily", name: "其疾如风", condition: "使用水势力武将完成三场对局", group: "haitu_water", target: 3, reward: "more_shishibz", rewardName: "史诗宝珠礼盒" },
    { id: "fire", category: "daily", name: "侵略如火", condition: "使用火势力武将完成三场对局", group: "haitu_fire", target: 3, reward: "more_shishibz", rewardName: "史诗宝珠礼盒" },
    { id: "mountain", category: "daily", name: "不动如山", condition: "使用土势力武将完成三场对局", group: "haitu_soil", target: 3, reward: "more_shishibz", rewardName: "史诗宝珠礼盒" },
    { id: "forest", category: "daily", name: "其徐如林", condition: "使用气势力武将完成三场对局", group: "haitu_air", target: 3, reward: "more_shishibz", rewardName: "史诗宝珠礼盒" },
    {
        id: "trial_win3", category: "daily", name: "小试牛刀", condition: "胜利3次",
        target: 3, counter: "wins", rewardType: "money", rewardAmount: 200,
        reward: "money", rewardName: "200 美元",
    },
    {
        id: "legend_shame", category: "daily", name: "阿喀琉斯之踵", condition: "使用传说武将失败一局",
        target: 1, counter: "legendLoss", reward: "more_shishibz", rewardName: "史诗宝珠礼盒",
    },
    {
        id: "bethune", category: "daily", name: "白求恩再世", condition: "令其他角色累积回复超过7点体力（可跨对局完成）",
        target: 8, counter: "healOthers", reward: "more_shishibz", rewardName: "史诗宝珠礼盒",
    },
    {
        id: "encyclopedia", category: "activity", name: "百科全书", condition: "累积获得100个技能（可跨对局完成）",
        target: 100, counter: "skillsGained", rewardType: "selectBox", rewardKey: "epic",
        reward: "epic_select", rewardName: "史诗武将自选礼盒",
    },
    {
        id: "nightingale", category: "activity", name: "南丁格尔奖",
        condition: "累积令其他角色回复不小于100点体力（可跨对局完成）",
        target: 100, counter: "healOthers", rewardType: "selectBox", rewardKey: "epic",
        reward: "epic_select", rewardName: "史诗武将自选礼盒",
    },
    {
        id: "blitz", category: "daily", name: "闪击战",
        condition: "使用或打出累积5张闪（可跨对局完成）",
        target: 5, counter: "shanPlayed", rewardType: "money", rewardAmount: 200,
        reward: "money", rewardName: "200 美元",
    },
    {
        id: "seven_sins", category: "daily", name: "七原罪",
        condition: "累积跳过阶段、进入横置状态达到7次（可跨对局完成）",
        target: 7, counter: "sinActions", rewardType: "money", rewardAmount: 200,
        reward: "money", rewardName: "200 美元",
    },
    {
        id: "headhunter", category: "daily", name: "猎头者",
        condition: "累积抽卡10次（可跨对局完成）",
        target: 10, counter: "draws", rewardType: "money", rewardAmount: 800,
        reward: "money", rewardName: "800 美元",
    },
    {
        id: "peace_dove", category: "daily", name: "和平鸽",
        condition: "在不造成伤害的情况下完成一场对局",
        target: 1, counter: "peacefulGames", rewardType: "money", rewardAmount: 500,
        reward: "money", rewardName: "500 美元",
    },
    {
        id: "twelve_tables", category: "daily", name: "十二铜表法",
        condition: "累积使用12张牌名不同的锦囊牌（可跨对局完成）",
        target: 12, counter: "trickNames", rewardType: "money", rewardAmount: 800,
        reward: "money", rewardName: "800 美元",
    },
    {
        id: "western_pure_land", category: "daily", name: "西方极乐",
        condition: "累积判定出7次红桃（可跨对局完成）",
        target: 7, counter: "heartJudges", rewardType: "money", rewardAmount: 800,
        reward: "money", rewardName: "800 美元",
    },
    {
        id: "kindness", category: "daily", name: "与人为善",
        condition: "累积赠送礼物3次",
        target: 3, counter: "giftsGiven", rewardType: "prestige", rewardAmount: 30,
        reward: "prestige", rewardName: "30 威望",
    },
    {
        id: "all_lovers", category: "activity", name: "全民情敌",
        condition: "当前有11位虚拟账号好感达到100",
        target: 11, counter: "affection100", rewardType: "money", rewardAmount: 16000,
        reward: "money", rewardName: "16000 美元",
    },
    {
        id: "little_boy", category: "activity", name: "小男孩与胖子", condition: "累积造成不小于1945点伤害（可跨对局完成）",
        target: 1945, counter: "damageDealt", rewardType: "selectBox", rewardKey: "legend",
        reward: "legend_select", rewardName: "传说武将自选礼盒",
    },
];
const integer = value => Number.isFinite(Number(value)) ? Math.max(0, Math.floor(Number(value))) : 0;

export function normalizeTaskState(raw, time) {
    const source = raw && typeof raw === "object" ? raw : {};
    const daily = source.daily && typeof source.daily === "object" ? source.daily : {};
    const activity = source.activity && typeof source.activity === "object" ? source.activity : {};
    const privilege = source.privilege && typeof source.privilege === "object" ? source.privilege : {};
    const start = Number(daily.startedAt);
    const valid = Number.isFinite(start) && start > 0;
    const expired = valid && time - start >= TASK_DAY_MS;
    const startedAt = !valid ? time : expired ? start + Math.floor((time - start) / TASK_DAY_MS) * TASK_DAY_MS : start;
    const progress = {};
    for (const definition of TASK_DEFINITIONS.filter(task => task.group)) {
        progress[definition.group] = expired ? 0 : Math.min(3, integer(daily.progress?.[definition.group]));
    }
    const activityCounterSource = activity.counters && typeof activity.counters === "object" ? activity.counters : {};
    const dailyCounterSource = daily.counters && typeof daily.counters === "object" ? daily.counters : {};
    const activityCounters = {};
    const dailyCounters = {};
    const dailyUniqueValues = {};
    const uniqueSource = daily.uniqueValues && typeof daily.uniqueValues === "object" ? daily.uniqueValues : {};
    for (const [name, values] of Object.entries(uniqueSource)) {
        dailyUniqueValues[name] = expired ? [] : [...new Set((Array.isArray(values) ? values : []).filter(value => typeof value === "string" && value))];
    }
    for (const definition of TASK_DEFINITIONS) {
        if (!definition.counter) {
            continue;
        }
        const sourceCounter = definition.category === "activity" ? activityCounterSource : dailyCounterSource;
        const value = definition.category === "activity" ? integer(sourceCounter[definition.counter]) : expired ? 0 : integer(sourceCounter[definition.counter]);
        if (definition.category === "activity") {
            activityCounters[definition.counter] = value;
        } else {
            dailyCounters[definition.counter] = value;
        }
    }
    const activityClaimed = Array.isArray(activity.claimed)
        ? [...new Set(activity.claimed.filter(id => TASK_DEFINITIONS.some(task => task.category === "activity" && task.id === id)))]
        : activity.claimed === true
            ? ["newcomer"]
            : [];
    const privilegeClaimed = expired
        ? []
        : Array.isArray(privilege.claimed)
            ? [...new Set(privilege.claimed.filter(id => TASK_DEFINITIONS.some(task => task.category === "privilege" && task.id === id)))]
            : [];
    return {
        version: 3,
        privilege: { claimed: privilegeClaimed },
        activity: { entered: activity.entered === true, claimed: activityClaimed, counters: activityCounters, affection100: Array.isArray(activity.affection100) ? [...new Set(activity.affection100.filter(id => typeof id === 'string' && id))] : [] },
        daily: {
            startedAt,
            entered: !expired && daily.entered === true,
            claimed: expired ? [] : [...new Set((Array.isArray(daily.claimed) ? daily.claimed : []).filter(id => TASK_DEFINITIONS.some(task => task.category === "daily" && task.id === id)))],
            progress,
            counters: dailyCounters,
            uniqueValues: dailyUniqueValues,
        },
        recentMatches: (Array.isArray(source.recentMatches) ? source.recentMatches : []).filter(id => typeof id === "string").slice(-128),
    };
}

// State and rewards share data.json, so a single save records both a claim and its item.
export function createTaskSystem({ getData, save, now = Date.now, getAffection100Count, getLevel }) {
    let enteredThisSession = false;
    function refresh() {
        const data = getData();
        const before = JSON.stringify(data.tasks);
        data.tasks = normalizeTaskState(data.tasks, now());
        try {
            const currentAffection = typeof getAffection100Count === "function" ? integer(getAffection100Count()) : 0;
            if (currentAffection > integer(data.tasks.activity.counters.affection100)) {
                data.tasks.activity.counters.affection100 = currentAffection;
            }
        } catch (error) {
            // 账号读取失败时保留已有进度
        }
        if (enteredThisSession) {
            data.tasks.activity.entered = true;
            data.tasks.daily.entered = true;
        }
        return { data, state: data.tasks, changed: before !== JSON.stringify(data.tasks) };
    }
    function getSnapshot() {
        const { state, changed } = refresh();
        if (changed) save();
        return {
            refreshAt: state.daily.startedAt + TASK_DAY_MS,
            tasks: TASK_DEFINITIONS.map(task => {
                let progress;
                if (task.category === "privilege") {
                    progress = Math.max(1, integer(typeof getLevel === "function" ? getLevel() : 1));
                } else if (task.counter) {
                    const bucket = task.category === "activity" ? state.activity.counters : state.daily.counters;
                    progress = integer(bucket[task.counter]);
                } else if (task.group) {
                    progress = state.daily.progress[task.group] || 0;
                } else {
                    progress = task.category === "activity" ? Number(state.activity.entered) : Number(state.daily.entered);
                }
                const claimed = task.category === "activity"
                    ? state.activity.claimed.includes(task.id)
                    : task.category === "privilege"
                        ? state.privilege.claimed.includes(task.id)
                        : state.daily.claimed.includes(task.id);
                return { ...task, progress, claimed, complete: progress >= task.target };
            }),
        };
    }
    return {
        enter() { enteredThisSession = true; return getSnapshot(); },
        getSnapshot,
        claim(id) {
            const task = getSnapshot().tasks.find(task => task.id === id);
            const data = getData(), state = data.tasks;
            if (!task) return { success: false, reason: "unknown_task" };
            if (task.claimed) return { success: false, reason: "already_claimed" };
            if (!task.complete) return { success: false, reason: "not_complete" };
            if (task.category === "activity") state.activity.claimed.push(id);
            else if (task.category === "privilege") state.privilege.claimed.push(id);
            else state.daily.claimed.push(id);
            let rewardKind = "item";
            if (task.rewardType === "money") {
                rewardKind = "money";
                data.money = integer(data.money) + integer(task.rewardAmount);
            } else if (task.rewardType === "prestige") {
                rewardKind = "prestige";
                data.prestige = integer(data.prestige) + integer(task.rewardAmount);
            } else if (task.rewardType === "selectBox") {
                rewardKind = "selectBox";
                data.selectBoxes ||= {};
                data.selectBoxes[task.rewardKey] = integer(data.selectBoxes[task.rewardKey]) + (integer(task.rewardAmount) || 1);
            } else if (task.rewardType === "epicOrbs") {
                rewardKind = "epicOrbs";
                data.shishibz = integer(data.shishibz) + (integer(task.rewardAmount) || 1);
            } else if (task.rewardType === "multi") {
                rewardKind = "multi";
                for (const reward of Array.isArray(task.rewards) ? task.rewards : []) {
                    const amount = integer(reward && reward.amount);
                    if (!amount) continue;
                    if (reward.kind === "money") data.money = integer(data.money) + amount;
                    else if (reward.kind === "prestige") data.prestige = integer(data.prestige) + amount;
                    else if (reward.kind === "epicOrbs") data.shishibz = integer(data.shishibz) + amount;
                }
            } else {
                data.items ||= {};
                data.items[task.reward] = integer(data.items[task.reward]) + 1;
            }
            return {
                success: true,
                item: task.reward,
                rewardKind,
                rewardAmount: task.rewardType === "money" || task.rewardType === "prestige" || task.rewardType === "selectBox" ? (integer(task.rewardAmount) || 1) : 1,
                label: task.rewardName,
                persisted: Promise.resolve(save()),
            };
        },
        recordCounter(counter, amount = 1, category) {
            const value = integer(amount);
            const name = String(counter || '').trim();
            if (!name || !value) return false;
            const { state } = refresh();
            const definitions = TASK_DEFINITIONS.filter(task => task.counter === name && (!category || task.category === category));
            if (!definitions.length) return false;
            for (const definition of definitions) {
                const bucket = definition.category === 'activity' ? state.activity.counters : state.daily.counters;
                bucket[name] = integer(bucket[name]) + value;
            }
            save();
            return true;
        },
        recordCounterEverywhere(counter, amount) {
            let changed = false;
            for (const category of ["activity", "daily"]) {
                changed = this.recordCounter(counter, amount, category) || changed;
            }
            return changed;
        },
        recordSkillGain() {
            return this.recordCounter("skillsGained", 1, "activity");
        },
        recordUnique(counter, value, category = "daily") {
            const name = String(counter || "").trim();
            const valueText = String(value || "").trim();
            if (!name || !valueText) return false;
            const { state } = refresh();
            const definitions = TASK_DEFINITIONS.filter(task => task.counter === name && task.category === category);
            if (!definitions.length) return false;
            const bucket = category === "activity" ? state.activity : state.daily;
            if (!bucket.uniqueValues || typeof bucket.uniqueValues !== "object") bucket.uniqueValues = {};
            if (!Array.isArray(bucket.uniqueValues[name])) bucket.uniqueValues[name] = [];
            if (bucket.uniqueValues[name].includes(valueText)) return false;
            bucket.uniqueValues[name].push(valueText);
            const size = bucket.uniqueValues[name].length;
            for (const definition of definitions) {
                const counters = category === "activity" ? state.activity.counters : state.daily.counters;
                counters[name] = size;
            }
            save();
            return true;
        },
        recordAffection100(accountId) {
            const id = String(accountId || '').trim();
            if (!id) return false;
            const { state } = refresh();
            if (!Array.isArray(state.activity.affection100)) state.activity.affection100 = [];
            const isNew = !state.activity.affection100.includes(id);
            if (isNew) state.activity.affection100.push(id);
            const size = state.activity.affection100.length;
            const changed = isNew || integer(state.activity.counters.affection100) !== size;
            state.activity.counters.affection100 = size;
            if (changed) save();
            return changed;
        },
        recordMatch({ id, groups, completed = true, stats } = {}) {
            const { state, changed } = refresh();
            if (!completed || typeof id !== "string" || !id || state.recentMatches.includes(id)) {
                if (changed) save();
                return false;
            }
            state.recentMatches.push(id);
            state.recentMatches = state.recentMatches.slice(-128);
            // A match crossing the refresh boundary belongs to the period it finishes in.
            let progressed = false;
            for (const group of new Set(Array.isArray(groups) ? groups : [])) {
                if (!Object.prototype.hasOwnProperty.call(state.daily.progress, group)) continue;
                const previous = state.daily.progress[group];
                state.daily.progress[group] = Math.min(3, previous + 1);
                progressed ||= previous < 3;
            }
            const statSource = stats && typeof stats === "object" ? stats : {};
            for (const [counter, amount] of Object.entries(statSource)) {
                const value = integer(amount);
                if (!value) continue;
                const definitions = TASK_DEFINITIONS.filter(task => task.counter === counter);
                for (const definition of definitions) {
                    const bucket = definition.category === "activity" ? state.activity.counters : state.daily.counters;
                    bucket[counter] = integer(bucket[counter]) + value;
                    progressed ||= true;
                }
            }
            save();
            return progressed;
        },
    };
}

export function rollTaskCharacter(characters, rarityOf, random = Math.random) {
    const roll = random();
    const rarity = roll < 0.85 ? "rare" : roll < 0.95 ? "epic" : "legend";
    const pool = [...new Set(characters)].filter(name => rarityOf(name) === rarity);
    if (!pool.length) return { success: false, reason: "empty_rarity_pool", rarity };
    return { success: true, rarity, character: pool[Math.min(pool.length - 1, Math.floor(random() * pool.length))] };
}

export function renderTaskPanel({ container, system, iconURL, onChange, notify, ready = Promise.resolve() }) {
    const page = document.createElement("div");
    page.className = "haitu-task-page";
    container.appendChild(page);
    let category = "activity", timer, lastPeriod;
    const title = document.createElement("div");
    title.className = "haitu-task-intro";
    title.textContent = "完成任务，领取奖励。每日任务、活动任务与等级特权分别在对应栏位领取。";
    const tabs = document.createElement("div"); tabs.className = "haitu-task-tabs";
    const countdown = document.createElement("div"); countdown.className = "haitu-task-countdown";
    const list = document.createElement("div"); list.className = "haitu-task-list";
    page.append(title, tabs, countdown, list);
    const buttons = new Map();
    for (const [id, label] of [["activity", "活动任务"], ["daily", "每日任务"], ["privilege", "等级特权"]]) {
        const button = document.createElement("button"); button.type = "button"; button.textContent = label;
        button.addEventListener("click", () => { category = id; render(); });
        tabs.appendChild(button); buttons.set(id, button);
    }
    function tick() {
        if (!page.isConnected) { clearInterval(timer); return; }
        const snapshot = system.getSnapshot();
        if (lastPeriod !== snapshot.refreshAt) { render(); return; }
        const seconds = Math.max(0, Math.ceil((snapshot.refreshAt - Date.now()) / 1000));
        countdown.textContent = category === "activity"
            ? "活动任务仅可领取一次"
            : (category === "privilege" ? "等级特权每日可领取一次 · 随每日任务刷新 · 剩余 " : "每日任务刷新倒计时 ") + [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60].map(n => String(n).padStart(2, "0")).join(":");
    }
    function render() {
        const snapshot = system.getSnapshot(); lastPeriod = snapshot.refreshAt;
        for (const [id, button] of buttons) { button.classList.toggle("active", id === category); button.setAttribute("aria-selected", String(id === category)); }
        list.replaceChildren();
        for (const task of snapshot.tasks.filter(task => task.category === category)) {
            const card = document.createElement("div"); card.className = "haitu-task-card";
            card.dataset.taskId = task.id;
            if (task.complete) card.classList.add("haitu-task-card-complete");
            if (task.claimed) card.classList.add("haitu-task-card-claimed");
            const icon = document.createElement("img"); icon.className = "haitu-task-icon"; icon.src = iconURL(task); icon.alt = task.rewardName;
            const info = document.createElement("div"); info.className = "haitu-task-info";
            const name = document.createElement("div"); name.className = "haitu-task-name"; name.textContent = task.name;
            const condition = document.createElement("div"); condition.className = "haitu-task-condition"; condition.textContent = task.condition;
            info.append(name, condition);
            if (TASK_ITEM_META[task.reward]) {
                const detail = document.createElement("div"); detail.className = "haitu-task-details";
                detail.textContent = TASK_ITEM_META[task.reward].description;
                detail.title = TASK_ITEM_META[task.reward].description;
                info.appendChild(detail);
            }
            const meta = document.createElement("div"); meta.className = "haitu-task-meta";
            const reward = document.createElement("div"); reward.className = "haitu-task-reward";
            const rewardCount = ["money", "prestige", "epicOrbs", "multi"].includes(task.rewardType) ? 1 : (Number(task.rewardAmount) || 1);
            reward.textContent = "奖励：" + task.rewardName + (rewardCount > 1 && !String(task.rewardName).includes("×") ? " ×" + rewardCount : "");
            const progress = document.createElement("div"); progress.className = "haitu-task-progress";
            progress.textContent = task.category === "privilege"
                ? "等级 LV " + Math.max(1, task.progress) + " / " + task.target
                : "进度 " + task.progress + " / " + task.target;
            const track = document.createElement("div"); track.className = "haitu-task-progress-track";
            const fill = document.createElement("div"); fill.className = "haitu-task-progress-fill";
            const percent = task.target > 0 ? Math.max(0, Math.min(100, (task.progress / task.target) * 100)) : 0;
            fill.style.width = percent + "%";
            if (task.complete) fill.classList.add("haitu-task-progress-fill-complete");
            track.appendChild(fill);
            meta.append(reward, progress, track);
            const claim = document.createElement("button"); claim.type = "button"; claim.className = "haitu-task-claim";
            claim.textContent = task.claimed ? "已领取" : task.complete ? "领取奖励" : "未完成";
            claim.disabled = task.claimed || !task.complete;
            claim.addEventListener("click", async () => {
                claim.disabled = true;
                const result = system.claim(task.id);
                if (result.success) {
                    const saved = await result.persisted;
                    const showCount = !["money", "multi", "epicOrbs"].includes(result.rewardKind) && !/[0-9]/.test(String(result.label || ""));
                    notify(saved === false ? "任务奖励保存失败，请检查存储空间" : "获得 " + result.label + (showCount ? " ×" + (Number(result.rewardAmount) || 1) : ""));
                    onChange?.();
                }
                if (page.isConnected) render();
            });
            card.append(icon, info, meta, claim); list.appendChild(card);
        }
        tick();
    }
    list.textContent = "正在加载任务…";
    Promise.resolve(ready).then(() => {
        if (!page.isConnected) return;
        render(); timer = setInterval(tick, 1000);
    }).catch(() => { list.textContent = "任务加载失败，请重新打开面板"; });
    return () => clearInterval(timer);
}
