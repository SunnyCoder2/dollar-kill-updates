const ITEM_FILE_PATH = "extension/美元杀/virtual-acc/items.json";

const toSafeInt = value => {
    const number = Number(value);
    if (!Number.isFinite(number) || number < 0) {
        return 0;
    }
    return Math.floor(number);
};

const normalizeOne = (id, source) => {
    const value = source && typeof source === "object" ? source : {};
    const itemId = String(value.id || id || "").trim();
    if (!itemId) {
        return null;
    }
    const label = String(value.name || itemId).trim() || itemId;
    const description = String(value.dec || "").trim();
    const cost = toSafeInt(value.cost);
    const orbCost = toSafeInt(value.orbCost);
    const ownNumber = toSafeInt(value.ownNumber);
    const attitude = Math.max(1, toSafeInt(value.attitude) || 1);
    const image = String(value.image || "").trim().replace(/^\/+/, "");
    return {
        id: itemId,
        label,
        description,
        cost,
        orbCost,
        attitude,
        ownNumber,
        icon: image,
        usable: value.usable === true,
    };
};

const normalizeMap = source => {
    const data = source && typeof source === "object" ? source : {};
    const normalized = {};
    for (const key in data) {
        if (!Object.prototype.hasOwnProperty.call(data, key)) {
            continue;
        }
        const item = normalizeOne(key, data[key]);
        if (!item) {
            continue;
        }
        normalized[item.id] = item;
    }
    return normalized;
};

export const loadVirtualItems = async game => {
    if (!game || !game.promises || typeof game.promises.readFileAsText !== "function") {
        return {};
    }
    try {
        const text = await game.promises.readFileAsText(ITEM_FILE_PATH);
        if (!text) {
            return {};
        }
        const normalizedText = String(text).replace(/^\uFEFF/, "").trim();
        if (!normalizedText) {
            return {};
        }
        const parsed = JSON.parse(normalizedText);
        return normalizeMap(parsed);
    } catch (error) {
        console.error("美元杀：读取 virtual-acc/items.json 失败", error);
        return {};
    }
};

