const XIULIAN_FILE_PATH = "extension/美元杀/xiulian/xiulian.json";
const XIULIAN_DURATION_MS = 12 * 60 * 60 * 1000;
const XIULIAN_RARITY_ORDER = ["legend", "epic", "rare", "junk"];
const XIULIAN_RARITY_ALIAS = {
    common: "junk",
    junk: "junk",
    rare: "rare",
    epic: "epic",
    legend: "legend",
};

const createEmptyData = () => ({
    version: 1,
    slots: {
        legend: "",
        epic: "",
        rare: "",
        junk: "",
    },
    records: {},
});

const normalizeRecord = value => {
    const source = value && typeof value === "object" ? value : {};
    const start = Number(source.start);
    const end = Number(source.end);
    return {
        start: Number.isFinite(start) ? Math.floor(start) : 0,
        end: Number.isFinite(end) ? Math.floor(end) : 0,
        finish: !!source.finish,
    };
};

const normalizeData = value => {
    const source = value && typeof value === "object" ? value : {};
    const slotsSource = source.slots && typeof source.slots === "object" ? source.slots : {};
    const recordsSource = source.records && typeof source.records === "object" ? source.records : {};
    const normalized = createEmptyData();
    normalized.version = 1;
    XIULIAN_RARITY_ORDER.forEach(rarity => {
        const id = typeof slotsSource[rarity] === "string" ? slotsSource[rarity] : "";
        normalized.slots[rarity] = id;
    });
    for (const id in recordsSource) {
        if (typeof id !== "string" || !id) {
            continue;
        }
        normalized.records[id] = normalizeRecord(recordsSource[id]);
    }
    return normalized;
};

const normalizeRarity = value => {
    const key = String(value || "").toLowerCase();
    return XIULIAN_RARITY_ALIAS[key] || "";
};

const resolveCharacterImage = characterId => {
    const helper = document.createElement("div");
    if (typeof helper.setBackground !== "function") {
        return "";
    }
    helper.setBackground(characterId, "character");
    const css = String(helper.style.backgroundImage || "");
    const match = css.match(/url\(["']?(.*?)["']?\)/);
    return match && match[1] ? match[1] : "";
};

export const createXiulianManager = ({ game, get }) => {
    let data = createEmptyData();
    let loaded = false;
    let loadPromise = null;
    let writeQueue = Promise.resolve();

    const persist = () => {
        if (!game.promises || typeof game.promises.writeFile !== "function") {
            return Promise.resolve(false);
        }
        const payload = JSON.stringify(data, null, 2);
        writeQueue = writeQueue.then(() => {
            return game.promises.writeFile(payload, "extension/美元杀/xiulian", "xiulian.json");
        }).then(() => true).catch(() => false);
        return writeQueue;
    };

    const loadData = (forceReload = false) => {
        if (loaded && !forceReload) {
            return Promise.resolve(data);
        }
        if (loadPromise && !forceReload) {
            return loadPromise;
        }
        if (!game.promises || typeof game.promises.readFileAsText !== "function") {
            loaded = true;
            loadPromise = Promise.resolve(data);
            return loadPromise;
        }
        loadPromise = writeQueue
            .then(() => game.promises.readFileAsText(XIULIAN_FILE_PATH))
            .then(text => {
                if (!text) {
                    data = createEmptyData();
                    loaded = true;
                    return data;
                }
                try {
                    data = normalizeData(JSON.parse(String(text)));
                } catch (error) {
                    data = createEmptyData();
                }
                loaded = true;
                return data;
            })
            .catch(() => {
                data = createEmptyData();
                loaded = true;
                return data;
            });
        return loadPromise;
    };

    const refreshFinishStates = () => {
        const now = Date.now();
        let changed = false;
        for (const rarity of XIULIAN_RARITY_ORDER) {
            const characterId = data.slots[rarity];
            if (!characterId) {
                continue;
            }
            const record = normalizeRecord(data.records[characterId]);
            if (!record.finish && record.end > 0 && now >= record.end) {
                record.finish = true;
                data.records[characterId] = record;
                changed = true;
            }
        }
        if (changed) {
            persist();
        }
        return changed;
    };

    const getOwnedSet = drawToolkit => {
        if (!drawToolkit || typeof drawToolkit.getSaved !== "function") {
            return new Set();
        }
        return new Set(drawToolkit.getSaved());
    };

    const getCharacterRarity = (drawToolkit, characterId) => {
        if (!drawToolkit || typeof drawToolkit.getRarity !== "function") {
            return "";
        }
        return normalizeRarity(drawToolkit.getRarity(characterId));
    };

    const getSlots = drawToolkit => {
        refreshFinishStates();
        const list = [];
        for (const rarity of XIULIAN_RARITY_ORDER) {
            const characterId = data.slots[rarity] || "";
            const record = characterId ? normalizeRecord(data.records[characterId]) : normalizeRecord(null);
            list.push({
                rarity,
                characterId,
                record,
            });
        }
        return list;
    };

    const getCandidates = (drawToolkit, rarity) => {
        const targetRarity = normalizeRarity(rarity);
        if (!targetRarity) {
            return [];
        }
        const owned = Array.from(getOwnedSet(drawToolkit));
        return owned.filter(id => getCharacterRarity(drawToolkit, id) === targetRarity);
    };

    const startTraining = async (drawToolkit, rarity, characterId) => {
        await loadData();
        const targetRarity = normalizeRarity(rarity);
        const id = String(characterId || "");
        if (!targetRarity || !id) {
            return { success: false, reason: "invalid_request" };
        }
        const ownedSet = getOwnedSet(drawToolkit);
        if (!ownedSet.has(id)) {
            return { success: false, reason: "character_not_owned" };
        }
        const realRarity = getCharacterRarity(drawToolkit, id);
        if (realRarity !== targetRarity) {
            return { success: false, reason: "rarity_mismatch" };
        }
        const oldCharacterId = data.slots[targetRarity];
        if (oldCharacterId && oldCharacterId !== id) {
            delete data.records[oldCharacterId];
        }
        const start = Date.now();
        const end = start + XIULIAN_DURATION_MS;
        data.slots[targetRarity] = id;
        data.records[id] = {
            start,
            end,
            finish: false,
        };
        await persist();
        return {
            success: true,
            rarity: targetRarity,
            characterId: id,
            record: { ...data.records[id] },
        };
    };

    const claimByRarity = async (drawToolkit, rarity) => {
        await loadData();
        refreshFinishStates();
        const targetRarity = normalizeRarity(rarity);
        if (!targetRarity) {
            return { success: false, reason: "invalid_rarity" };
        }
        const characterId = data.slots[targetRarity];
        if (!characterId) {
            return { success: false, reason: "empty_slot" };
        }
        const record = normalizeRecord(data.records[characterId]);
        if (!record.finish) {
            return { success: false, reason: "not_ready", end: record.end };
        }
        if (!drawToolkit || typeof drawToolkit.grantCharacterFragment !== "function") {
            return { success: false, reason: "toolkit_unavailable" };
        }
        const grantResult = drawToolkit.grantCharacterFragment(characterId, 1);
        if (!grantResult || !grantResult.success) {
            return { success: false, reason: "grant_failed" };
        }

        data.slots[targetRarity] = "";
        delete data.records[characterId];
        await persist();

        const image = resolveCharacterImage(characterId);
        if (typeof drawToolkit.showToast === "function") {
            const translated = get.translation(characterId) || characterId;
            drawToolkit.showToast("获得" + translated + "碎片", image, 1, "gain");
        }

        return {
            success: true,
            rarity: targetRarity,
            characterId,
            fragmentsAfter: grantResult.fragmentsAfter,
        };
    };

    return {
        XIULIAN_DURATION_MS,
        XIULIAN_RARITY_ORDER: XIULIAN_RARITY_ORDER.slice(),
        loadData,
        getSlots,
        getCandidates,
        startTraining,
        claimByRarity,
    };
};
