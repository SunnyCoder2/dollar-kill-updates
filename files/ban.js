



import { lib, game, ui, get, _status } from "./engine.js";

const extensionName = "美元杀";
const banDataPath = "extension/美元杀";
const banDataFileName = "ban-data.json";

let banLoadPromise = null;
let banWriteQueue = Promise.resolve();
let banRevision = 0;
let characterPackLookupCache = null;
const banState = {
    banned: new Set(),
};

const normalizeNameList = list => {
    if (!Array.isArray(list)) {
        return [];
    }
    const unique = [];
    for (const name of list) {
        if (typeof name !== "string" || !name || unique.includes(name)) {
            continue;
        }
        unique.push(name);
    }
    return unique;
};

const getConfiguredOwnedNames = () => {
    if (typeof game.getExtensionConfig !== "function") {
        return [];
    }
    const configured = game.getExtensionConfig(extensionName, "haitu_ownedCharacters");
    return Array.isArray(configured) ? configured : [];
};

const getRecordedOwnedNames = () => {
    const drawToolkit = game.haituGalleryDraw || lib.haituGalleryDraw;
    const saved = drawToolkit && typeof drawToolkit.getSaved === "function" ? drawToolkit.getSaved() : [];
    return normalizeNameList([...(Array.isArray(saved) ? saved : []), ...getConfiguredOwnedNames()]);
};

// Explicit cleanup touches bans only. A disabled pack must never erase collection data.
// Normal validation ignores dormant entries, so re-enabling a pack restores its bans.
const autoCleanInvalidCharacters = () => {
    const removed = getBannedCharacters().filter(name => !isValidCharacter(name));
    for (const name of removed) banState.banned.delete(name);
    if (removed.length) { banRevision++; persistBanFile(getBannedCharacters()); }
    return { purged: removed.length > 0, removed };
};

const isBanFilteringEnabled = () => typeof game.getExtensionConfig === "function" &&
    game.getExtensionConfig(extensionName, "haitu_hideUnownedCharacter") === true;

const getAiCanUseWhenBanned = () => {
    if (typeof game.getExtensionConfig !== "function") {
        return false;
    }
    return game.getExtensionConfig(extensionName, "haitu_banAiCanUse") === true;
};

const setAiCanUseWhenBanned = value => {
    const enabled = !!value;
    if (typeof game.saveExtensionConfig === "function") {
        game.saveExtensionConfig(extensionName, "haitu_banAiCanUse", enabled);
    }
    return enabled;
};

const resolvePackDisplayName = (packId, localTranslate) => {
    const translated =
        (localTranslate && (localTranslate[packId + "_character_config"] || localTranslate[packId])) ||
        lib.translate[packId + "_character_config"] ||
        lib.translate[packId];
    return translated || packId.replace(/^mode_extension_/, "").replace(/^mode_/, "") || "其他武将";
};

const buildCharacterPackLookup = () => {
    const lookup = new Map();
    const packs = lib.characterPack || {};
    for (const packId of Object.keys(packs)) {
        const packInfo = packs[packId];
        if (!packInfo) {
            continue;
        }
        const characters = packInfo.character && typeof packInfo.character === "object" ? packInfo.character : packInfo;
        for (const name of Object.keys(characters || {})) {
            if (typeof name !== "string" || !name || lookup.has(name)) {
                continue;
            }
            lookup.set(name, {
                id: packId,
                name: resolvePackDisplayName(packId, null),
            });
        }
    }

    const imported = lib.imported && lib.imported.character ? lib.imported.character : {};
    for (const packId of Object.keys(imported)) {
        const importedPack = imported[packId];
        const characters = importedPack && importedPack.character && typeof importedPack.character === "object"
            ? importedPack.character
            : null;
        if (!characters) {
            continue;
        }
        const localTranslate = importedPack && importedPack.translate && typeof importedPack.translate === "object"
            ? importedPack.translate
            : null;
        for (const name of Object.keys(characters)) {
            if (typeof name !== "string" || !name || lookup.has(name)) {
                continue;
            }
            lookup.set(name, {
                id: packId,
                name: resolvePackDisplayName(packId, localTranslate),
            });
        }
    }
    return lookup;
};

const getCharacterPackLookup = (forceRebuild = false) => {
    if (!characterPackLookupCache || forceRebuild) {
        characterPackLookupCache = buildCharacterPackLookup();
    }
    return characterPackLookupCache;
};

const getCharacterPackInfo = name => {
    const lookup = getCharacterPackLookup();
    if (lookup.has(name)) {
        return lookup.get(name);
    }
    const refreshedLookup = getCharacterPackLookup(true);
    if (refreshedLookup.has(name)) {
        return refreshedLookup.get(name);
    }
    return { id: "haitu_ban_unknown_pack", name: "其他武将" };
};

const getCharacterRarityInfo = name => {
    const rarity = (lib.rank && lib.rank.rarity) || {};
    if (Array.isArray(rarity.legend) && rarity.legend.includes(name)) {
        return { key: "legend", label: "传说" };
    }
    if (Array.isArray(rarity.epic) && rarity.epic.includes(name)) {
        return { key: "epic", label: "史诗" };
    }
    if (Array.isArray(rarity.rare) && rarity.rare.includes(name)) {
        return { key: "rare", label: "精品" };
    }
    if (Array.isArray(rarity.junk) && rarity.junk.includes(name)) {
        return { key: "junk", label: "普通" };
    }
    return { key: "junk", label: "普通" };
};

// Definition validity is independent of mode/engine ban filters.
const isValidCharacter = name => {
    if (typeof name !== "string" || !name || !lib.character || !lib.character[name]) {
        return false;
    }
    try {
        if (get.character(name).isNull) {
            return false;
        }
    } catch (error) {
        return false;
    }
    return true;
};

const getAllPoolCharacters = () => {
    return Object.keys(lib.character || {}).filter(isValidCharacter);
};

const getOwnedPoolCharacters = () => {
    return getRecordedOwnedNames().filter(isValidCharacter);
};

const getBanDisplayCharacters = () => {
    return normalizeNameList([...getOwnedPoolCharacters(), ...getStandardPackCharacters()]);
};

const isOwnedCharacter = name => {
    return getRecordedOwnedNames().includes(name);
};

const getStandardPackCharacters = () => {
    const standardPack = lib.characterPack && lib.characterPack.standard;
    if (!standardPack || typeof standardPack !== "object") {
        return [];
    }
    return Object.keys(standardPack).filter(isValidCharacter);
};

const isBanEligibleCharacter = name => {
    if (!isValidCharacter(name)) return false;
    if (getRecordedOwnedNames().includes(name)) return true;
    return getStandardPackCharacters().includes(name);
};

const saveBanConfigFallback = list => {
    if (typeof game.saveExtensionConfig !== "function") {
        return;
    }
    game.saveExtensionConfig(extensionName, "haitu_bannedCharacters", list);
};

const persistBanFile = list => {
    const normalized = normalizeNameList(list);
    saveBanConfigFallback(normalized);
    const writeBanFile = payload => {
        if (game.promises && typeof game.promises.writeFile === "function") {
            return game.promises.writeFile(payload, banDataPath, banDataFileName);
        }
        if (typeof game.writeFile === "function") {
            return new Promise((resolve, reject) => {
                try {
                    game.writeFile(payload, banDataPath, banDataFileName, result => {
                        if (result === false) {
                            reject(new Error("game.writeFile returned false"));
                            return;
                        }
                        resolve(true);
                    });
                } catch (error) {
                    reject(error);
                }
            });
        }
        return Promise.reject(new Error("No file write API available"));
    };
    const payload = JSON.stringify(normalized, null, 2);
    banWriteQueue = banWriteQueue.then(() => {
        return writeBanFile(payload);
    }).then(() => true).catch(error => {
        console.error("美元杀：写入 ban-data.json 失败", error);
        return false;
    });
    return banWriteQueue;
};

const loadBanDataFile = (forceReload = false) => {
    if (banLoadPromise && !forceReload) {
        return banLoadPromise;
    }
    const revision = banRevision;

    // 加载阶段只做去重，不做有效性 / 拥有性过滤。
    // 因为扩展加载通常早于 lib.character 与抽卡记录就绪，
    // 过早过滤会导致合法的禁将被误判为无效并从存档中删除，
    // 从而出现"下一局禁将自动恢复"的问题。
    const sanitize = list => normalizeNameList(list);

    const fallback = () => {
        if (revision !== banRevision) return banState.banned;
        const fromConfig = typeof game.getExtensionConfig === "function"
            ? game.getExtensionConfig(extensionName, "haitu_bannedCharacters")
            : [];
        const cleaned = sanitize(fromConfig);
        banState.banned = new Set(cleaned);
        return banState.banned;
    };

    if (!game.promises || typeof game.promises.readFileAsText !== "function") {
        banLoadPromise = Promise.resolve(fallback());
        return banLoadPromise;
    }

    const readFile = () => game.promises.readFileAsText(banDataPath + "/" + banDataFileName);
    banLoadPromise = banWriteQueue.then(readFile).then(text => {
        if (!text) {
            return fallback();
        }
        let parsed;
        try {
            parsed = JSON.parse(String(text));
        } catch (error) {
            console.error("美元杀：解析 ban-data.json 失败", error);
            return fallback();
        }
        const cleaned = sanitize(parsed);
        if (revision !== banRevision) return banState.banned;
        banState.banned = new Set(cleaned);
        // 仅同步配置，不做无效武将清理，避免误删
        saveBanConfigFallback(cleaned);
        return banState.banned;
    }).catch(() => fallback());
    return banLoadPromise;
};

const getBannedCharacters = () => {
    return Array.from(banState.banned);
};

const clearBannedCharacters = async () => {
    // Await a pending startup read so it cannot restore the previous list after clearing.
    await loadBanDataFile();
    banRevision++;
    banState.banned.clear();
    const fileSaved = await persistBanFile([]);
    if (typeof document !== "undefined") {
        document.querySelectorAll(".haitu-dollar-banned-character").forEach(decorateBanButton);
    }
    return { success: fileSaved, fileSaved, cleared: true };
};

const isCharacterBanned = name => {
    return typeof name === "string" && !!name && banState.banned.has(name);
};

const explainBanFailure = reason => {
    if (reason === "standard_limit") {
        return "标准包最多只能禁用 15 名武将。";
    }
    if (reason === "pool_too_small") {
        return "禁用后将池数量不能少于标准包数量。";
    }
    if (reason === "invalid_character") {
        return "包含无效武将，操作未执行。";
    }
    if (reason === "not_owned_character") {
        return "只能禁用已拥有武将或标准包武将。";
    }
    return "操作失败。";
};

const validateBanSet = candidateSet => {
    // Only active definitions participate in pool constraints; stale entries are inert.
    const activeSet = new Set(Array.from(candidateSet).filter(isBanEligibleCharacter));
    const standardSet = new Set(getStandardPackCharacters());
    const standardBannedCount = Array.from(activeSet).filter(name => standardSet.has(name)).length;
    if (standardBannedCount > 15) {
        return {
            ok: false,
            reason: "standard_limit",
            standardBannedCount,
        };
    }
    const pool = getBanDisplayCharacters();
    const remainingPoolCount = pool.filter(name => !activeSet.has(name)).length;
    const standardCount = standardSet.size;
    if (remainingPoolCount < standardCount) {
        return {
            ok: false,
            reason: "pool_too_small",
            remainingPoolCount,
            standardCount,
        };
    }
    return {
        ok: true,
        standardBannedCount,
        remainingPoolCount,
        standardCount,
    };
};

const applyBanSet = (nextSet, shouldValidate = true) => {
    const validate = shouldValidate ? validateBanSet(nextSet) : { ok: true };
    if (!validate.ok) {
        return {
            success: false,
            reason: validate.reason,
            message: explainBanFailure(validate.reason),
            stats: getBanStats(),
        };
    }
    banRevision++;
    banState.banned = nextSet;
    persistBanFile(Array.from(nextSet));
    return {
        success: true,
        reason: null,
        message: "操作成功",
        stats: getBanStats(),
    };
};

const setCharacterBanBatch = (names, banned) => {
    const rawTargets = normalizeNameList(names);
    if (!rawTargets.length) {
        return {
            success: false,
            reason: "invalid_character",
            message: explainBanFailure("invalid_character"),
            stats: getBanStats(),
        };
    }
    const targets = banned ? rawTargets.filter(isValidCharacter) : rawTargets;
    if (!targets.length) {
        return {
            success: false,
            reason: "invalid_character",
            message: explainBanFailure("invalid_character"),
            stats: getBanStats(),
        };
    }
    if (banned && targets.some(name => !isBanEligibleCharacter(name))) {
        return {
            success: false,
            reason: "not_owned_character",
            message: explainBanFailure("not_owned_character"),
            stats: getBanStats(),
        };
    }
    const nextSet = new Set(banState.banned);
    for (const name of targets) {
        if (banned) {
            nextSet.add(name);
        } else {
            nextSet.delete(name);
        }
    }
    const result = applyBanSet(nextSet, !!banned);
    if (result.success) {
        result.changed = targets.length;
    }
    return result;
};

const toggleCharacterBan = name => {
    if (isCharacterBanned(name)) {
        const nextSet = new Set(banState.banned);
        nextSet.delete(name);
        return { ...applyBanSet(nextSet, false), nextBanned: false, name };
    }
    if (!isValidCharacter(name)) {
        return {
            success: false,
            reason: "invalid_character",
            message: explainBanFailure("invalid_character"),
            stats: getBanStats(),
        };
    }
    if (!isBanEligibleCharacter(name)) {
        return {
            success: false,
            reason: "not_owned_character",
            message: explainBanFailure("not_owned_character"),
            stats: getBanStats(),
        };
    }
    const nextSet = new Set(banState.banned);
    const nextBanned = !nextSet.has(name);
    if (nextBanned) {
        nextSet.add(name);
    } else {
        nextSet.delete(name);
    }
    const result = applyBanSet(nextSet);
    if (result.success) {
        result.nextBanned = nextBanned;
        result.name = name;
    }
    return result;
};

const getBanStats = () => {
    const all = getBanDisplayCharacters();
    const standardSet = new Set(getStandardPackCharacters());
    const banned = all.filter(name => banState.banned.has(name));
    const bannedStandard = Array.from(standardSet).filter(name => banState.banned.has(name)).length;
    return {
        totalPool: all.length,
        banned: banned.length,
        available: all.length - banned.length,
        standardCount: standardSet.size,
        bannedStandard,
        maxStandardBan: 15,
    };
};

const getBanCandidates = () => {
    const all = getBanDisplayCharacters();
    return all.map(name => {
        const pack = getCharacterPackInfo(name);
        const rarity = getCharacterRarityInfo(name);
        return {
            id: name,
            name: get.translation(name) || name,
            packId: pack.id,
            packName: pack.name,
            rarityKey: rarity.key,
            rarityLabel: rarity.label,
            owned: isOwnedCharacter(name),
            banned: banState.banned.has(name),
        };
    });
};

const getPackOptions = () => {
    const map = new Map();
    for (const item of getBanCandidates()) {
        if (!map.has(item.packId)) {
            map.set(item.packId, item.packName);
        }
    }
    return Array.from(map.entries()).map(([id, name]) => ({ id, name })).sort((a, b) => {
        return String(a.name).localeCompare(String(b.name), "zh-Hans-CN");
    });
};

const getRarityOptions = () => {
    return [
        { key: "legend", label: "传说" },
        { key: "epic", label: "史诗" },
        { key: "rare", label: "精品" },
        { key: "junk", label: "普通" },
    ];
};

const getCurrentChooseCharacterPlayer = () => {
    let current = _status.event;
    for (let depth = 0; current && depth < 12; depth++) {
        if (current.name === "chooseCharacter" && current.player) {
            return current.player;
        }
        if (current.player && current.parent && current.parent.name === "chooseCharacter") {
            return current.player;
        }
        current = current.parent;
    }
    return null;
};

const isChooseCharacterEvent = () => {
    let current = _status.event;
    for (let depth = 0; current && depth < 12; depth++) {
        if (current.name === "chooseCharacter") {
            return true;
        }
        if (typeof current.getParent === "function") {
            const parent = current.getParent("chooseCharacter");
            if (parent && parent.name === "chooseCharacter") {
                return true;
            }
        }
        current = current.parent;
    }
    return false;
};

const isAiChooser = player => {
    if (!player) {
        return false;
    }
    if (player === game.me) {
        return false;
    }
    if (typeof player.isUnderControl === "function" && player.isUnderControl()) {
        return false;
    }
    return true;
};

const isBannedForPool = (name, player) => {
    if (!isBanFilteringEnabled() || !isValidCharacter(name) || !isCharacterBanned(name)) {
        return false;
    }
    if (isAiChooser(player) && getAiCanUseWhenBanned()) {
        return false;
    }
    return true;
};

const sortByBanToBottom = list => {
    const front = [];
    const back = [];
    for (const name of list) {
        if (isCharacterBanned(name)) {
            back.push(name);
        } else {
            front.push(name);
        }
    }
    return front.concat(back);
};

const showBannedToast = () => {
    const drawToolkit = game.haituGalleryDraw || lib.haituGalleryDraw;
    const icon = lib.assetURL + "extension/美元杀/image/ban/ban.png";
    if (drawToolkit && typeof drawToolkit.showToast === "function") {
        drawToolkit.showToast("已被禁用，请去调整禁将", icon, null, "cost");
        return;
    }
    alert("已被禁用，请去调整禁将");
};

const decorateBanButton = button => {
    if (!button || !button.classList) {
        return;
    }
    const name = button.link;
    if (typeof name !== "string" || !name) {
        return;
    }
    const banned = isBanFilteringEnabled() && isBannedForPool(name, getCurrentChooseCharacterPlayer());
    button.classList.toggle("haitu-dollar-banned-character", banned);
    let portraitLayer = button.querySelector(".haitu-dollar-ban-portrait-layer");
    if (banned) {
        if (!portraitLayer) {
            portraitLayer = document.createElement("span");
            portraitLayer.className = "haitu-dollar-ban-portrait-layer";
            button.insertBefore(portraitLayer, button.firstChild || null);
        }
        const computed = getComputedStyle(button);
        portraitLayer.style.backgroundImage = computed.backgroundImage;
        portraitLayer.style.backgroundPosition = computed.backgroundPosition;
        portraitLayer.style.backgroundSize = computed.backgroundSize;
        portraitLayer.style.backgroundRepeat = computed.backgroundRepeat;
        portraitLayer.style.backgroundColor = computed.backgroundColor;
    } else if (portraitLayer) {
        portraitLayer.remove();
    }
    if (banned) {
        button.classList.remove("selected");
    }

    let icon = button.querySelector(".haitu-dollar-ban-icon");
    if (banned) {
        if (!icon) {
            icon = document.createElement("span");
            icon.className = "haitu-dollar-ban-icon";
            const image = document.createElement("img");
            image.src = lib.assetURL + "extension/美元杀/image/ban/ban.png";
            image.alt = "ban";
            icon.appendChild(image);
            button.appendChild(icon);
        }
    } else if (icon) {
        icon.remove();
    }

    if (button._haituBanGuardInstalled) {
        return;
    }
    button._haituBanGuardInstalled = true;

    const clearSelectedState = () => {
        button.classList.remove("selected");
        if (ui.selected && Array.isArray(ui.selected.buttons)) {
            const index = ui.selected.buttons.indexOf(button);
            if (index >= 0) {
                ui.selected.buttons.splice(index, 1);
            }
        }
        if (typeof game.uncheck === "function") {
            game.uncheck();
        }
        if (typeof game.check === "function") {
            game.check();
        }
    };

    const guard = event => {
        if (!isBanFilteringEnabled() || !isBannedForPool(name, getCurrentChooseCharacterPlayer())) {
            return;
        }
        event.preventDefault();
        event.stopPropagation();
        if (typeof event.stopImmediatePropagation === "function") {
            event.stopImmediatePropagation();
        }
        clearSelectedState();
        showBannedToast();
    };
    const keyboardGuard = event => {
        if (!isBanFilteringEnabled() || !isBannedForPool(name, getCurrentChooseCharacterPlayer())) {
            return;
        }
        if (event.key !== "Enter" && event.key !== " ") {
            return;
        }
        event.preventDefault();
        event.stopPropagation();
        if (typeof event.stopImmediatePropagation === "function") {
            event.stopImmediatePropagation();
        }
        clearSelectedState();
        showBannedToast();
    };
    button.addEventListener("pointerdown", guard, true);
    button.addEventListener("mousedown", guard, true);
    button.addEventListener("touchstart", guard, true);
    button.addEventListener("click", guard, true);
    button.addEventListener("touchend", guard, true);
    button.addEventListener("keydown", keyboardGuard, true);
};

const decorateButtons = buttons => {
    if (!Array.isArray(buttons)) {
        return;
    }
    for (const button of buttons) {
        decorateBanButton(button);
    }
};

export const installDollarBanSystem = () => {
    if (lib.haituDollarBanSystemInstalled || !ui.create) {
        return;
    }
    lib.haituDollarBanSystemInstalled = true;

    const toolkit = {
        loadBanDataFile,
        getBannedCharacters,
        isCharacterBanned,
        isBannedForPool,
        getBanCandidates,
        getPackOptions,
        getRarityOptions,
        getBanStats,
        toggleCharacterBan,
        setCharacterBanBatch,
        clearBannedCharacters,
        autoCleanInvalidCharacters,
        getAiCanUseWhenBanned,
        setAiCanUseWhenBanned,
        explainBanFailure,
    };
    lib.haituBanToolkit = toolkit;
    game.haituBanToolkit = toolkit;

    loadBanDataFile();

    const originalCreateButtons = ui.create.buttons;
    ui.create.buttons = function (list, type, ...args) {
        if (!isBanFilteringEnabled()) return originalCreateButtons.call(this, list, type, ...args);
        let nextList = list;
        const isCharacterType = type === "character" || type === "characterx";
        const inChooseCharacter = isChooseCharacterEvent();
        if (inChooseCharacter && isCharacterType && Array.isArray(list) && list.every(item => typeof item === "string")) {
            const chooser = getCurrentChooseCharacterPlayer();
            if (type === "characterx") {
                nextList = list.filter(name => !isBannedForPool(name, chooser));
            } else {
                nextList = list.slice();
            }
            nextList = sortByBanToBottom(nextList);
        }
        const buttons = originalCreateButtons.call(this, nextList, type, ...args);
        if (inChooseCharacter && isCharacterType) {
            decorateButtons(buttons);
        }
        return buttons;
    };
};
