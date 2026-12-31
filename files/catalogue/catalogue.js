// 美元杀 · 图鉴大厅 / 武将图鉴 / 皮肤图鉴
//
// 只有启用美元杀时才会加载本模块：
// - 「抽卡图鉴」入口改为进入图鉴大厅（武将栏 + 功能入口，不含模式入口）；
// - 菜单里本体的「武将」标签被替换为本图鉴；
// - 点击武将进入详情页，美元杀武将额外显示皮肤图鉴。
import { lib, game, ui, get, _status } from "../engine.js";
import { GAME_ICONS } from "./game-icons.js";
import { installNeonRecolor } from "./neon-recolor.js";
import { isDynamicSkin, dynamicSkinName, cachedPoster, mountDynamicPreview, dynamicPoster } from "./dynamic-skins.js";
import { mountShowcaseStage, mountFireflyStage, fireflyScenes } from "./skin-showcase.js";

const HAITU_PACK = "Akira";
const STYLE_ID = "hk-catalogue-style";
const BASE = new URL("./", import.meta.url).href;
const IMAGE = new URL("../image/", import.meta.url).href;
const CHUNK = 72;

const toolkit = () => game.haituGalleryDraw || lib.haituGalleryDraw || null;
const plain = value => String(value ?? "").replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").trim();
const safe = (fn, fallback) => {
    try {
        const value = fn();
        return value === undefined ? fallback : value;
    } catch (error) {
        return fallback;
    }
};

// ---------------------------------------------------------------- 货币
// 每个页面右上角只显示和这个页面有关的货币；数值在存档写入时自动刷新
const CURRENCIES = {
    money: { label: "美元", icon: "sb.png", tint: "#ffd23f" },
    shishibz: { label: "史诗宝珠", icon: "shishibz.png", tint: "#7dff9c" },
    xinghesha: { label: "星河纱", icon: "currency/xinghesha.png", tint: "#36e2ff" },
    prestige: { label: "威望", icon: "gold_rose.png", tint: "#ffb347" },
    huanyanfen: { label: "幻岩粉", icon: "currency/huanyanfen.png", tint: "#d68bff" },
};
const currencyBars = new Set();

function currencyBar(parent, kinds = [], options = {}) {
    const bar = document.createElement("div");
    bar.className = "hk-currency-bar" + (options.className ? " " + options.className : "");
    if (options.before) parent.insertBefore(bar, options.before);
    else parent.appendChild(bar);
    const values = new Map();
    let current = "";
    const handle = {
        bar,
        setKinds(next = []) {
            const key = next.join(",");
            if (key === current) return handle.refresh();
            current = key;
            bar.replaceChildren();
            values.clear();
            for (const kind of next) {
                const meta = CURRENCIES[kind];
                if (!meta) continue;
                const pill = document.createElement("div");
                pill.className = "hk-currency";
                pill.title = meta.label;
                pill.dataset.kind = kind;
                pill.style.setProperty("--tint", meta.tint);
                const img = document.createElement("img");
                img.src = IMAGE + meta.icon;
                img.alt = meta.label;
                const value = document.createElement("b");
                pill.append(img, value);
                bar.appendChild(pill);
                values.set(kind, value);
            }
            if (options.note && values.size) {
                const note = document.createElement("span");
                note.className = "hk-currency-note";
                note.textContent = options.note;
                bar.appendChild(note);
            }
            bar.hidden = !values.size;
            handle.refresh();
        },
        refresh() {
            if (!values.size) return;
            const economy = safe(() => toolkit().getEconomyData(), null) || {};
            for (const [kind, node] of values) node.textContent = String(Math.max(0, Math.floor(Number(economy[kind]) || 0)));
        },
    };
    currencyBars.add(handle);
    handle.setKinds(kinds);
    return handle;
}

let currencyFrame = 0;
if (typeof window !== "undefined") {
    window.addEventListener("haitu-economy-change", () => {
        if (currencyFrame) return;
        currencyFrame = requestAnimationFrame(() => {
            currencyFrame = 0;
            for (const handle of currencyBars) {
                if (!handle.bar.isConnected) currencyBars.delete(handle);
                else handle.refresh();
            }
        });
    });
}

// ---------------------------------------------------------------- 图标（霓虹线稿）
const ICONS = {
    draw: '<path d="M5 4h8a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/><path d="M17 6.5l2.4.7a2 2 0 0 1 1.4 2.4l-2.5 9.4"/><path d="M9 9.2l1 2 2.2.3-1.6 1.5.4 2.2-2-1-2 1 .4-2.2-1.6-1.5 2.2-.3z"/>',
    shop: '<path d="M5 8h14l-1.2 12H6.2z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/><path d="M10 13.5c0 1.2 4 1 4 2.6 0 1.5-4 1.5-4 .2M12 12v6"/>',
    bag: '<path d="M8 7V6a4 4 0 0 1 8 0v1"/><rect x="4" y="7" width="16" height="14" rx="3"/><path d="M8 13h8v4H8z"/>',
    tasks: '<path d="M9 3.5h6v3H9z"/><path d="M7 5H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-1"/><path d="M8.5 13.5l2.5 2.5 5-5"/>',
    flame: '<path d="M12 3c.8 3.6 5 5 5 10a5 5 0 0 1-10 0c0-2.6 1.6-3.8 2.2-6 1.4 1 2.3 2.6 2.3 4.4"/><path d="M12 21a2.2 2.2 0 0 1-2.2-2.2c0-1.4 1.2-2 2.2-3.6 1 1.6 2.2 2.2 2.2 3.6A2.2 2.2 0 0 1 12 21z"/>',
    chat: '<path d="M4 4h13a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7l-4.5 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/><path d="M10.5 8.4c-.8-1.3-3.2-1-3.2.8 0 1.5 3.2 3.4 3.2 3.4s3.2-1.9 3.2-3.4c0-1.8-2.4-2.1-3.2-.8z"/>',
    chart: '<path d="M3 21h18"/><path d="M6 17v-5"/><path d="M11 17V7"/><path d="M16 17v-8"/><path d="M4 9l5-4 5 3 6-5"/>',
    ban: '<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4.2"/><path d="M16 6h3a3 3 0 0 1-3 4.2"/><path d="M12 13v3"/><path d="M8.5 21h7"/><path d="M9.5 16h5l.8 5H8.7z"/>',
    spark: '<path d="M11 3l1.9 5.1L18 10l-5.1 1.9L11 17l-1.9-5.1L4 10l5.1-1.9z"/><path d="M18.5 14.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/><path d="M8 7h8M8 10.5h5"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.4 9.2a2.6 2.6 0 1 1 3.7 2.4c-.7.3-1.1.9-1.1 1.6v.6"/><path d="M12 17.2h.01"/>',
    crown: '<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/><path d="M5 19h14"/>',
    palette: '<path d="M12 3a9 9 0 0 0 0 18c1.4 0 2-.9 2-1.9 0-1.2-1-1.6-1-2.6 0-1 .9-1.5 2-1.5h2.2A3.8 3.8 0 0 0 21 11.2C21 6.7 17 3 12 3z"/><circle cx="7.5" cy="11" r="1.2"/><circle cx="10" cy="7" r="1.2"/><circle cx="15" cy="7" r="1.2"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    next: '<path d="M9 5l7 7-7 7"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/>',
    filter: '<path d="M4 5h16l-6 7.5V19l-4 2v-8.5z"/>',
    heart: '<path d="M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.6 4.2 4.2 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/><path d="M12 14.5v2.5"/>',
    home: '<path d="M3 11l9-7 9 7"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-5h4v5"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.6M12 18.6v2.6M2.8 12h2.6M18.6 12h2.6M5.5 5.5l1.8 1.8M16.7 16.7l1.8 1.8M5.5 18.5l1.8-1.8M16.7 7.3l1.8-1.8"/>',
};

function icon(name, className = "") {
    const span = document.createElement("span");
    span.className = "hk-icon " + className;
    span.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || "") + "</svg>";
    return span;
}

// game-icons.net 实心图标（CC BY 3.0，见 assets/CREDITS.md）；没有对应图标时退回线稿图标
function gameIcon(name, className = "", fallback = name) {
    const d = GAME_ICONS[name];
    if (!d) return icon(fallback, className);
    const span = document.createElement("span");
    span.className = "hk-gi " + className;
    span.innerHTML = '<svg viewBox="0 0 512 512" fill="currentColor" aria-hidden="true"><path d="' + d + '"/></svg>';
    return span;
}

// 素材装饰：光环 / 回纹边框 / 星芒
function deco(parent, kind, extra = "") {
    const cls = { gold: "hk-halo hk-halo-gold", ring: "hk-halo hk-halo-ring", stars: "hk-halo hk-halo-stars", fret: "hk-fret", flare: "hk-flare" }[kind];
    return el("div", cls + (extra ? " " + extra : ""), parent);
}

// ---------------------------------------------------------------- DOM 小工具
function el(tag, className, parent, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    if (parent) parent.appendChild(node);
    return node;
}

function btn(className, parent, label, onClick) {
    const node = el("button", className, parent);
    node.type = "button";
    if (label) {
        node.setAttribute("aria-label", label);
        node.title = label;
    }
    if (onClick) {
        node.addEventListener("click", event => {
            event.stopPropagation();
            onClick(event);
        });
    }
    return node;
}

function ensureStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const link = document.createElement("link");
    link.id = STYLE_ID;
    link.rel = "stylesheet";
    link.href = BASE + "catalogue.css";
    document.head.appendChild(link);
}

function paintCharacter(node, id, noskin = false) {
    try {
        if (typeof node.setBackground === "function") {
            if (noskin) node.setBackground(id, "character", "noskin");
            else node.setBackground(id, "character");
            return;
        }
    } catch (error) {
        // 继续使用兜底路径
    }
    const info = lib.character && lib.character[id];
    const img = info && !Array.isArray(info) && info.img;
    const path = img ? String(img).replace(/^ext:/, "extension/") : "image/character/" + id + ".jpg";
    node.style.backgroundImage = 'url("' + lib.assetURL + path + '")';
}

function setImage(node, url) {
    node.style.backgroundImage = 'url("' + url + '")';
}

function setSkinImage(node, id, url) {
    if (!node) return;
    if (!url) {
        paintCharacter(node, id, true);
        return;
    }
    node.dataset.skinFallbackUrl = url;
    setImage(node, url);
    const probe = new Image();
    probe.onerror = () => {
        if (node.dataset.skinFallbackUrl === url) paintCharacter(node, id, true);
    };
    probe.src = url;
}

// ---------------------------------------------------------------- 武将数据
const GROUP_COLORS = {
    wei: "#4f8bff", shu: "#ff5a4e", wu: "#3fe08a", qun: "#ffd34d", shen: "#ffe680", jin: "#a98bff",
    western: "#ff9a3c", key: "#ff7ad9", ye: "#c7a6ff", daqin: "#ffb347", devil: "#d36bff",
    haitu_water: "#4fc3ff", haitu_fire: "#ff5a3c", haitu_soil: "#f0b45a", haitu_air: "#5affd2",
    haitu_none: "#cfd2ff", haitu_hua: "#ff8a3d", haitu_mad: "#c04dff",
};

function groupColor(group) {
    if (GROUP_COLORS[group]) return GROUP_COLORS[group];
    let hash = 0;
    for (const char of String(group || "?")) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
    return "hsl(" + (hash % 360) + " 95% 66%)";
}

function groupLabel(group) {
    if (!group) return "?";
    return plain(get.translation(group)) || String(group);
}

const RARITY = {
    legend: { label: "传说", en: "LEGEND" },
    epic: { label: "史诗", en: "EPIC" },
    rare: { label: "精品", en: "RARE" },
    junk: { label: "普通", en: "COMMON" },
};

function readInfo(id) {
    let info = safe(() => get.character(id), null);
    if (!info || info.isNull) info = lib.character && lib.character[id];
    if (!info) return null;
    if (Array.isArray(info)) {
        const tags = Array.isArray(info[4]) ? info[4] : [];
        return {
            sex: info[0], group: info[1], hp: info[2], skills: Array.isArray(info[3]) ? info[3] : [],
            unseen: tags.includes("unseen"), boss: tags.includes("boss") || tags.includes("hiddenboss"),
        };
    }
    return {
        sex: info.sex, group: info.group, hp: info.hp, maxHp: info.maxHp, hujia: info.hujia,
        skills: Array.isArray(info.skills) ? info.skills : [],
        unseen: !!info.isUnseen, boss: !!(info.isBoss || info.isHiddenBoss),
    };
}

function formatHp(info) {
    if (!info) return "?";
    const hp = info.hp;
    if (typeof hp === "string") return hp;
    if (hp === Infinity) return "∞";
    let text = String(hp ?? "?");
    if (typeof info.maxHp === "number" && info.maxHp !== hp) text += "/" + (info.maxHp === Infinity ? "∞" : info.maxHp);
    if (info.hujia) text += " +" + info.hujia + "甲";
    return text;
}

function packLabel(pack) {
    if (pack === HAITU_PACK) return "美元杀";
    return plain(lib.translate[pack + "_character_config"] || lib.translate[pack] || String(pack).replace(/^mode_extension_/, "")) || "其他";
}

const pinyinCache = new Map();
function pinyinOf(name) {
    if (pinyinCache.has(name)) return pinyinCache.get(name);
    let text = "";
    if (typeof get.pinyin === "function") {
        const list = safe(() => get.pinyin(name, false), null);
        if (Array.isArray(list)) {
            const flat = list.map(item => String(item || "")).filter(Boolean);
            text = flat.join("") + " " + flat.map(item => item[0]).join("");
        }
    }
    pinyinCache.set(name, text);
    return text;
}

function buildRoster() {
    const tk = toolkit();
    const configuredOwned = safe(() => game.getExtensionConfig("美元杀", "haitu_ownedCharacters"), []);
    const owned = new Set([
        ...(safe(() => tk.getSaved(), []) || []),
        ...(Array.isArray(configuredOwned) ? configuredOwned : []),
    ]);
    const packOf = new Map();
    const packOrder = [];
    for (const [pack, members] of Object.entries(lib.characterPack || {})) {
        if (!members || typeof members !== "object") continue;
        packOrder.push(pack);
        for (const id of Object.keys(members)) if (!packOf.has(id)) packOf.set(id, pack);
    }
    const raritySets = {};
    for (const key of ["legend", "epic", "rare"]) {
        const list = lib.rank && lib.rank.rarity && lib.rank.rarity[key];
        raritySets[key] = new Set(Array.isArray(list) ? list : []);
    }
    const rows = [];
    for (const id of Object.keys(lib.character || {})) {
        const info = readInfo(id);
        if (!info || info.unseen || info.boss) continue;
        const pack = packOf.get(id) || "other";
        const haitu = pack === HAITU_PACK;
        const name = plain(get.translation(id)) || id;
        const rarity = raritySets.legend.has(id) ? "legend" : raritySets.epic.has(id) ? "epic" : raritySets.rare.has(id) ? "rare" : "junk";
        rows.push({
            id, name, info, pack, haitu, rarity,
            group: info.group || "",
            owned: owned.has(id),
            search: (name + " " + id + " " + pinyinOf(name)).toLowerCase(),
        });
    }
    // 美元杀武将排在最前，其余按武将包注册顺序
    const order = new Map(packOrder.map((pack, index) => [pack, index]));
    rows.sort((a, b) => (b.haitu - a.haitu) || ((order.get(a.pack) ?? 9999) - (order.get(b.pack) ?? 9999)));
    return { rows, packOrder };
}

function buildSkinIndex() {
    const tk = toolkit();
    const map = new Map();
    const catalog = safe(() => tk.getSkinCatalog(), []) || [];
    for (const item of catalog) {
        if (!map.has(item.character)) map.set(item.character, []);
        const src = String(item.src || item.imagePath || "").replace(/^ext:/, "extension/").replace(/\\/g, "/");
        const dynamic = isDynamicSkin(item.character, item.rawSkinName || item.skinName);
        const originalSrc = String(safe(() => tk.getCharacterOriginalImage(item.character), "") || "").replace(/^img:/, "").replace(/^ext:/, "extension/").replace(/^image:/, "").replace(/\\/g, "/");
        map.get(item.character).push({
            key: item.key, name: item.skinName, url: (dynamic && cachedPoster(item.character)) || item.imageUrl, src, file: src.split("/").pop(),
            fallbackSrc: dynamic ? originalSrc : "",
            // 动态皮肤出战时写入皮肤名；静态配置路径必须使用不透明原画，避免透明骨骼贴图把卡面变成黑图。
            configName: dynamic ? dynamicSkinName(item.character) : src.split("/").pop(),
            dynamic,
            unlocked: !!safe(() => tk.isSkinUnlocked(item.key), false),
        });
    }
    return map;
}

// ---------------------------------------------------------------- 出战皮肤
// 本体：lib.config.skin[id] = [文件名, 路径]，立绘 setBackground 直接读取；
// 千幻聆音：qhly_skinset，美元杀已注册 skin/standard/ 为它的皮肤目录，两边同步写入。
const sameFile = (a, b) => !!a && !!b && String(a).toLowerCase() === String(b).toLowerCase();

function equippedSkinKey(id, skins) {
    const qhly = typeof game.qhly_getSkin === "function" ? safe(() => game.qhly_getSkin(id), null) : null;
    const native = lib.config.skin && lib.config.skin[id];
    const nativeFile = Array.isArray(native) ? String(native[1] || "").split("/").pop() : "";
    const nativeName = Array.isArray(native) ? String(native[0] || "") : "";
    // 以本体实际保存的皮肤为准；动态皮肤的配置路径已改为原画，因此先按皮肤名匹配。
    const matchNativeName = nativeName ? skins.find(item => !item.origin && item.configName && sameFile(item.configName, nativeName)) : null;
    const matchNativeFile = nativeFile ? skins.find(item => !item.origin && sameFile(item.file, nativeFile)) : null;
    const matchNative = matchNativeName || matchNativeFile;
    const matchQhly = qhly ? skins.find(item => !item.origin && sameFile(item.file, qhly)) : null;
    const match = matchNative || matchQhly;
    return match ? match.key : id + "::原画";
}

function refreshLiveAvatars(id, skinName = "") {
    for (const player of (game.players || []).concat(game.dead || [])) {
        for (const [nameKey, avatarKey] of [["name1", "node.avatar"], ["name2", "node.avatar2"]]) {
            if (!player || player[nameKey] !== id) continue;
            if (skinName && typeof player.changeSkin === "function") {
                safe(() => player.changeSkin({ characterName: id }, skinName));
            }
            const node = avatarKey === "node.avatar" ? player.node?.avatar : player.node?.avatar2;
            safe(() => node.setBackground(id, "character"));
        }
    }
    if (id === "haitu_firefly") game.haituFireflySkin?.refresh();
}

function mirrorQhlyConfig(id, value) {
    if (!lib.config) return;
    if (!lib.config.qhly_config || typeof lib.config.qhly_config !== "object") lib.config.qhly_config = {};
    if (value) lib.config.qhly_config[id] = Array.isArray(value) ? value.slice() : value;
    else delete lib.config.qhly_config[id];
    safe(() => game.saveConfig("qhly_config", lib.config.qhly_config));
}

function equipSkin(id, item) {
    const tk = toolkit();
    if (!lib.config.skin || typeof lib.config.skin !== "object") lib.config.skin = {};
    const useQhly = typeof game.qhly_setCurrentSkin === "function";
    if (item.origin) {
        delete lib.config.skin[id];
        safe(() => game.saveConfig("skin", lib.config.skin));
        if (useQhly) safe(() => game.qhly_setCurrentSkin(id, null, () => {}, true));
        mirrorQhlyConfig(id, null);
        refreshLiveAvatars(id);
        return { ok: true, message: "已恢复经典形象" };
    }
    const equippedSrc = item.dynamic && item.fallbackSrc ? item.fallbackSrc : item.src;
    const value = [item.configName || item.file, equippedSrc];
    const qhlyStandardPath = "extension/美元杀/skin/standard/" + id + "/";
    const isQhlyStandard = typeof item.src === "string" && item.src.startsWith(qhlyStandardPath);
    const guard = tk && typeof tk.guardSkinSwitch === "function" ? safe(() => tk.guardSkinSwitch({ ...lib.config.skin, [id]: value }), { allowed: true }) : { allowed: true };
    if (guard && guard.allowed === false) return { ok: false, message: "皮肤「" + item.name + "」尚未解锁（真实模式）" };
    const previous = lib.config.skin[id];
    // 自定义配置皮肤来自其他扩展/角色，千幻聆音没有对应皮肤项；先清掉旧的 qhly 选择，避免它覆盖自定义皮肤。
    if (useQhly && !isQhlyStandard) {
        safe(() => game.qhly_setCurrentSkin(id, null, () => {}, true));
    }
    lib.config.skin[id] = value;
    const saved = safe(() => game.saveConfig("skin", lib.config.skin), undefined);
    if (saved === false) {
        if (previous) lib.config.skin[id] = previous;
        else delete lib.config.skin[id];
        return { ok: false, message: "皮肤「" + item.name + "」尚未解锁" };
    }
    if (useQhly && isQhlyStandard) {
        safe(() => game.qhly_setCurrentSkin(id, item.file, () => {}, true));
    }
    mirrorQhlyConfig(id, value);
    refreshLiveAvatars(id, item.dynamic ? item.configName : "");
    return { ok: true, message: "已设为出战皮肤：" + item.name };
}

function canEquipSkin(id, item) {
    if (item.origin || item.unlocked) return true;
    const tk = toolkit();
    if (!tk || typeof tk.guardSkinSwitch !== "function") return false;
    const guard = safe(() => tk.guardSkinSwitch({ ...(lib.config.skin || {}), [id]: [item.configName || item.file, item.src] }), null);
    return !!(guard && guard.allowed);
}

function haituSorts() {
    const sorts = (lib.characterSort && lib.characterSort[HAITU_PACK]) || {};
    return Object.entries(sorts)
        .filter(([, ids]) => Array.isArray(ids) && ids.length)
        .map(([key, ids]) => ({ key, name: plain(get.translation(key)) || key, ids: new Set(ids) }));
}

function favourites() {
    return Array.isArray(lib.config.favouriteCharacter) ? lib.config.favouriteCharacter : [];
}

function toggleFavourite(id) {
    const list = favourites().slice();
    const index = list.indexOf(id);
    if (index >= 0) list.splice(index, 1);
    else list.push(id);
    lib.config.favouriteCharacter = list;
    safe(() => game.saveConfig("favouriteCharacter", list));
    return index < 0;
}

// ---------------------------------------------------------------- 图层管理（暂停 / Esc / 其它窗口）
const layers = [];
let pausedBefore = false;
let bodyObserver = null;

const foreignOverlayOpen = () => !!document.querySelector(".haitu-gallery-overlay, .haitu-exchange-overlay, .haitu-select-box-overlay, .haitu-fragment-bag-overlay");

function onLayerKeydown(event) {
    if (event.key !== "Escape" || !layers.length) return;
    const top = layers[layers.length - 1];
    if (foreignOverlayOpen() && !top.aboveForeign) return;
    // 搜索框有内容时，Esc 交给输入框先清空关键字
    if (event.target && event.target.tagName === "INPUT" && event.target.value) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    top.escape();
}

function pushLayer(layer) {
    if (!layers.length) {
        pausedBefore = !!_status.paused2;
        if (!pausedBefore) safe(() => game.pause2());
        document.addEventListener("keydown", onLayerKeydown, true);
        bodyObserver = new MutationObserver(() => {
            if (!layers.length) return;
            const foreign = foreignOverlayOpen();
            syncPausedLayers(foreign);
            if (foreign) return;
            // 美元杀原有面板关闭时会 resume2，图鉴仍打开时重新暂停，并刷新数据
            if (!pausedBefore && !_status.paused2) safe(() => game.pause2());
            for (const item of layers) if (item.dirty) { item.dirty = false; safe(() => item.refresh?.()); }
        });
        bodyObserver.observe(document.body, { childList: true });
    }
    layers.push(layer);
    syncPausedLayers(foreignOverlayOpen());
}

// 被盖住的图层（下层大厅、或上面开着美元杀旧面板时的全部图层）停掉所有循环动画，省下合成/重绘
function syncPausedLayers(foreign) {
    layers.forEach((item, i) => {
        const covered = i < layers.length - 1 || (foreign && !item.aboveForeign);
        item.root?.classList.toggle("hk-paused", covered);
    });
}

function popLayer(layer) {
    const index = layers.indexOf(layer);
    if (index >= 0) layers.splice(index, 1);
    layer.root?.classList.remove("hk-paused");
    syncPausedLayers(layers.length ? foreignOverlayOpen() : false);
    if (!layers.length) {
        document.removeEventListener("keydown", onLayerKeydown, true);
        bodyObserver?.disconnect();
        bodyObserver = null;
        if (!pausedBefore) safe(() => game.resume2());
    }
}

function markLayersDirty() {
    for (const layer of layers) layer.dirty = true;
}

function toast(parent, message) {
    parent.querySelector(":scope > .hk-toast")?.remove();
    const node = el("div", "hk-toast", parent, message);
    setTimeout(() => node.remove(), 2600);
}

function sparkleField(parent, count = 34) {
    const field = el("div", "hk-sparkles", parent);
    for (let i = 0; i < count; i++) {
        const star = el("i", "", field);
        star.style.left = (Math.random() * 100).toFixed(2) + "%";
        star.style.top = (Math.random() * 100).toFixed(2) + "%";
        star.style.animationDelay = (Math.random() * 4).toFixed(2) + "s";
        star.style.animationDuration = (2.4 + Math.random() * 3).toFixed(2) + "s";
        // 精灵图 4 列（星芒形状）× 3 行（金 / 粉 / 青）
        star.style.setProperty("--sx", (Math.floor(Math.random() * 4) * 100 / 3).toFixed(3) + "%");
        star.style.setProperty("--sy", (Math.floor(Math.random() * 3) * 50) + "%");
        const size = 14 + Math.random() * 26;
        star.style.width = star.style.height = size.toFixed(1) + "px";
    }
    return field;
}

async function openFeature(filterId) {
    const tk = toolkit();
    if (filterId === "showcase") return !!openSkinShowcase();
    if (filterId === "library") {
        if (typeof game.haituOpenLibrary === "function") return game.haituOpenLibrary();
        return null;
    }
    if (typeof game.haituOpenGallery !== "function") return null;
    try {
        if (tk && tk.ready) await tk.ready;
        if (tk && typeof tk.loadRoleDataFile === "function") await tk.loadRoleDataFile(true);
    } catch (error) {
        console.warn("美元杀：图鉴数据加载失败", error);
    }
    markLayersDirty();
    game.haituOpenGallery(filterId);
    labelGalleryBack();
    return true;
}

// 从大厅进入的功能页：右上角的关闭键就是「返回大厅」
function labelGalleryBack() {
    if (!lobbyLayer || !lobbyLayer.root.isConnected) return;
    const close = document.querySelector(".haitu-gallery-overlay .haitu-gallery-close");
    if (!close) return;
    close.textContent = "返回大厅";
    close.classList.add("hk-back-lobby");
    close.setAttribute("aria-label", "返回大厅");
    close.closest(".haitu-gallery-overlay")?.classList.add("hk-from-lobby");
}

// ---------------------------------------------------------------- 大厅
// 功能入口：6 列 × 4 行的拼贴布局，area = 行起 / 列起 / 行止 / 列止
const FEATURES = [
    { id: "draw", name: "抽卡", en: "GACHA", icon: "draw", color: "#ffd23f", desc: "抽取尚未收集的武将", area: "1 / 1 / 3 / 4", kind: "hero" },
    { id: "shop", name: "商城", en: "SHOP", icon: "shop", color: "#ff4fc0", desc: "皮肤包 · 自选皮肤 · 雇佣兵营地", area: "1 / 4 / 2 / 6", kind: "wide" },
    { id: "inventory", name: "背包", en: "BAG", icon: "bag", color: "#36e2ff", desc: "碎片 · 宝箱 · 礼包", area: "1 / 6 / 2 / 7" },
    { id: "showcase", name: "特效展示", en: "SHOWCASE", icon: "palette", color: "#ff7ad9", desc: "星夜言灵 · 星海蝶烬", area: "2 / 4 / 3 / 6", kind: "showcase" },
    { id: "social", name: "社交", en: "SOCIAL", icon: "chat", color: "#7dff9c", desc: "消息 · 通讯录 · 朋友圈", area: "2 / 6 / 4 / 7", kind: "tall" },
    { id: "tasks", name: "任务", en: "MISSIONS", icon: "tasks", color: "#9cf0c8", desc: "每日与活动任务", area: "3 / 1 / 4 / 2" },
    { id: "xiulian", name: "修炼", en: "TRAINING", icon: "flame", color: "#ff8a3d", desc: "修炼领取武将碎片", area: "3 / 2 / 4 / 3" },
    { id: "all", name: "已抽武将", en: "COLLECTION", icon: "trophy", color: "#ffe680", desc: "升星 · 碎片兑换 · 按武将包筛选", area: "3 / 3 / 4 / 5", kind: "wide" },
    { id: "stats", name: "统计", en: "STATS", icon: "chart", color: "#5fd0ff", desc: "胜率与常用武将", area: "3 / 5 / 4 / 6" },
    { id: "ban", name: "禁将", en: "BAN LIST", icon: "ban", color: "#ff6464", desc: "真实模式禁将管理", area: "4 / 1 / 5 / 2" },
    { id: "training", name: "武将特效", en: "EFFECTS", icon: "spark", color: "#b77bff", desc: "技能特效与特训", area: "4 / 2 / 5 / 3" },
    { id: "library", name: "图书馆", en: "LIBRARY", icon: "book", color: "#36e2ff", desc: "活动 · 阅读", area: "4 / 3 / 5 / 4" },
    { id: "transform", name: "变身屋", en: "MASK", icon: "help", color: "#ffb347", desc: "外部皮肤 · 换装", area: "4 / 4 / 5 / 5" },
    { id: "help", name: "帮助", en: "HELP", icon: "help", color: "#cfd2ff", desc: "场景选择与各玩法说明", area: "4 / 5 / 5 / 7", kind: "wide" },
];

function currentDrawPool(tk) {
    const pools = safe(() => tk.getDrawPools(), null);
    if (!Array.isArray(pools) || !pools.length) return null;
    const id = safe(() => tk.getActiveDrawPoolId(), "standard");
    return pools.find(pool => pool.id === id) || pools[0];
}

let lobbyLayer = null;

async function openLobby() {
    if (lobbyLayer && lobbyLayer.root.isConnected) return lobbyLayer;
    ensureStyle();
    const tk = toolkit();
    try {
        if (tk && tk.ready) await tk.ready;
        if (tk && typeof tk.loadRoleDataFile === "function") await tk.loadRoleDataFile(true);
    } catch (error) {
        console.warn("美元杀：图鉴数据加载失败", error);
    }
    if (lobbyLayer && lobbyLayer.root.isConnected) return lobbyLayer;

    const root = el("div", "hk-root hk-lobby", document.body);
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-label", "美元杀图鉴大厅");
    root.tabIndex = -1;
    const bg = el("div", "hk-lobby-bg", root);
    setImage(bg, BASE + "img/lobby-bg.svg");
    sparkleField(root, 24);
    const stage = el("div", "hk-stage", root);

    const layer = { root, escape: () => close(), refresh: () => draw() };

    function resize() {
        const width = root.clientWidth, height = root.clientHeight;
        if (!width || !height) return;
        const portrait = width < height;
        root.classList.toggle("hk-portrait", portrait);
        const scale = portrait ? Math.min(width / 820, height / 1430) : Math.min(width / 1600, height / 900);
        stage.style.transform = "translate(-50%, -50%) scale(" + scale + ")";
    }
    const resizeObserver = typeof ResizeObserver === "function" ? new ResizeObserver(resize) : null;
    if (resizeObserver) resizeObserver.observe(root);
    else window.addEventListener("resize", resize);

    function draw() {
        stage.replaceChildren();
        const { rows } = buildRoster();
        const skins = buildSkinIndex();
        const haituRows = rows.filter(row => row.haitu);
        const ownedHaitu = haituRows.filter(row => row.owned);
        let skinTotal = 0, skinOwned = 0;
        for (const list of skins.values()) {
            skinTotal += list.length;
            skinOwned += list.filter(item => item.unlocked).length;
        }

        // 顶栏
        const top = el("div", "hk-topbar", stage);
        const logo = el("img", "hk-logo", top);
        logo.src = BASE + "img/logo.svg";
        logo.alt = "DOLLAR KILL 美元杀";
        deco(top, "flare");
        const player = el("div", "hk-player", top);
        const avatar = el("div", "hk-player-avatar", player);
        paintCharacter(avatar, lib.config.connect_avatar || "caocao");
        const playerText = el("div", "hk-player-text", player);
        el("div", "hk-player-name", playerText, plain(safe(() => get.connectNickname(), "")) || lib.config.connect_nickname || "玩家");
        const level = safe(() => tk.getLevelState(), null);
        if (level) {
            const bar = el("div", "hk-level", playerText);
            el("b", "", bar, "Lv." + level.level);
            const track = el("span", "hk-level-track", bar);
            el("i", "", track).style.width = Math.max(4, Math.min(100, level.percent || 0)) + "%";
        }
        const wallet = el("div", "hk-wallet", top);
        const economy = safe(() => tk.getEconomyData(), {}) || {};
        const coin = (src, label, value, tint) => {
            const pill = el("div", "hk-coin", wallet);
            pill.title = label;
            if (tint) pill.style.setProperty("--tint", tint);
            if (src) {
                const img = el("img", "", pill);
                img.src = IMAGE + src;
                img.alt = label;
            } else el("span", "hk-coin-glyph", pill, label.slice(0, 1));
            el("span", "hk-coin-value", pill, String(Math.floor(Number(value) || 0)));
        };
        coin("sb.png", "美元", economy.money, "#ffd23f");
        coin("shishibz.png", "史诗宝珠", economy.shishibz, "#ff7ad9");
        coin("currency/xinghesha.png", "星河纱", economy.xinghesha, "#36e2ff");
        coin("gold_rose.png", "威望", economy.prestige, "#ffb347");
        btn("hk-round-btn hk-lobby-close", top, "关闭大厅", close).appendChild(icon("close"));

        // 主体
        const main = el("div", "hk-lobby-main", stage);
        const heroCol = el("div", "hk-hero-col", main);
        const heroCard = btn("hk-hero-card", heroCol, "进入武将图鉴", () => openCatalogue({ mode: "character", fromLobby: true }));
        deco(heroCard, "gold");
        deco(heroCard, "ring");
        el("div", "hk-marquee", heroCard);
        deco(heroCard, "fret");
        deco(heroCard, "flare");
        const fan = el("div", "hk-hero-fan", heroCard);
        const pool = (ownedHaitu.length >= 3 ? ownedHaitu : haituRows).slice();
        for (let i = pool.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [pool[i], pool[j]] = [pool[j], pool[i]];
        }
        pool.slice(0, 3).forEach((row, index) => {
            const card = el("div", "hk-fan-card hk-fan-" + index, fan);
            card.style.setProperty("--g", groupColor(row.group));
            paintCharacter(el("div", "hk-fan-art", card), row.id);
            el("div", "hk-fan-name", card, row.name);
        });
        const heroText = el("div", "hk-hero-text", heroCard);
        el("div", "hk-kicker", heroText, "HERO GALLERY");
        el("div", "hk-hero-title", heroText, "武将\n图鉴");
        const stats = el("div", "hk-hero-stats", heroText);
        const stat = (value, label) => {
            const box = el("div", "hk-hero-stat", stats);
            el("b", "", box, value);
            el("span", "", box, label);
        };
        stat(ownedHaitu.length + " / " + haituRows.length, "美元杀已收集");
        stat(String(rows.length), "全部武将");
        const progress = el("div", "hk-progress", heroText);
        el("i", "", progress).style.width = (haituRows.length ? ownedHaitu.length / haituRows.length * 100 : 0) + "%";
        const cta = el("div", "hk-cta", heroText, "进入图鉴");
        cta.appendChild(icon("next"));

        const skinCard = btn("hk-skin-card", heroCol, "进入皮肤图鉴", () => openCatalogue({ mode: "skin", fromLobby: true }));
        const skinIcon = gameIcon("palette", "hk-skin-icon");
        skinCard.appendChild(skinIcon);
        const skinText = el("div", "hk-skin-text", skinCard);
        el("div", "hk-kicker", skinText, "SKIN COLLECTION");
        el("div", "hk-skin-title", skinText, "皮肤图鉴");
        el("div", "hk-skin-meta", skinText, "已解锁 " + skinOwned + " / " + skinTotal);
        const thumbs = el("div", "hk-skin-thumbs", skinCard);
        const unlockedSkins = [];
        for (const list of skins.values()) for (const item of list) if (item.unlocked) unlockedSkins.push(item);
        const sample = (unlockedSkins.length ? unlockedSkins : Array.from(skins.values()).flat()).slice(0, 3);
        for (const item of sample) {
            const thumb = el("div", "hk-skin-thumb" + (item.unlocked ? "" : " is-locked"), thumbs);
            setImage(thumb, item.url);
        }
        skinCard.appendChild(icon("next", "hk-skin-arrow"));

        const funcCol = el("div", "hk-func-col", main);
        const funcHead = el("div", "hk-func-head", funcCol);
        el("span", "hk-kicker", funcHead, "FEATURES");
        el("b", "", funcHead, "功能");
        const grid = el("div", "hk-func-grid", funcCol);
        for (const feature of FEATURES) {
            const tile = btn("hk-func is-" + (feature.kind || "small"), grid, feature.name, async () => {
                const ok = await openFeature(feature.id);
                if (!ok) toast(root, "「" + feature.name + "」暂时无法打开");
            });
            tile.style.setProperty("--c", feature.color);
            tile.style.gridArea = feature.area;
            if (feature.kind === "hero") {
                // 抽卡：直接展示当前选中的卡池横幅
                // 抽卡：自绘的卡牌图标 + 当前卡池名
                const pool = currentDrawPool(tk);
                const emblem = el("img", "hk-func-emblem", tile);
                emblem.alt = "";
                emblem.src = BASE + "assets/gacha-emblem.svg";
                const text = el("div", "hk-func-text", tile);
                el("div", "hk-kicker", text, "GACHA");
                el("div", "hk-func-name", text, feature.name);
                el("div", "hk-func-desc", text, feature.desc);
                if (pool) {
                    const chip = el("div", "hk-func-pool" + (pool.up.length ? " is-limited" : ""), text);
                    el("span", "", chip, pool.up.length ? "限定" : "常驻");
                    chip.title = (pool.up.length ? "限定 · " + pool.kind + " · " : "") + pool.name;
                    el("b", "", chip, pool.name);
                }
                const cta = el("div", "hk-cta hk-func-cta", text, "去抽卡");
                cta.appendChild(icon("next"));
                continue;
            }
            if (feature.kind === "showcase") {
                const firefly = el("img", "hk-func-showart hk-func-firefly", tile);
                firefly.alt = "";
                firefly.src = new URL("../firefly-dynamic/Portrait.png", import.meta.url).href;
                const art = el("img", "hk-func-showart", tile);
                art.alt = "";
                art.src = new URL("../kafka-dynamic/images/pose_sword_ready.png", import.meta.url).href;
                const text = el("div", "hk-func-text", tile);
                el("div", "hk-kicker", text, feature.en);
                el("div", "hk-func-name", text, feature.name);
                el("div", "hk-func-desc", text, feature.desc);
                continue;
            }
            tile.appendChild(gameIcon(feature.id, "hk-func-icon", feature.icon));
            const text = el("div", "hk-func-text", tile);
            el("div", "hk-func-name", text, feature.name);
            el("div", "hk-func-en", text, feature.en);
            el("div", "hk-func-desc", text, feature.desc);
        }
        resize();
    }

    function close() {
        if (!root.isConnected) return;
        resizeObserver?.disconnect();
        window.removeEventListener("resize", resize);
        root.classList.add("hk-closing");
        popLayer(layer);
        if (lobbyLayer === layer) lobbyLayer = null;
        try { game.haituStopMusic?.(); } catch (error) {}
        setTimeout(() => root.remove(), 180);
    }

    layer.close = close;
    lobbyLayer = layer;
    pushLayer(layer);
    draw();
    root.focus({ preventScroll: true });
    try { game.haituPlayMusic?.(); } catch (error) {}
    return layer;
}

// ---------------------------------------------------------------- 武将 / 皮肤图鉴
let catalogueLayer = null;

function openCatalogue(options = {}) {
    const pick = options.pick || null;
    if (!pick && catalogueLayer && catalogueLayer.root.isConnected) {
        if (options.mode) catalogueLayer.switchMode(options.mode);
        return catalogueLayer;
    }
    ensureStyle();
    const fromLobby = !!options.fromLobby;
    const root = el("div", "hk-root hk-catalogue" + (pick ? " is-pick hk-above" : ""), document.body);
    root.setAttribute("role", "dialog");
    root.tabIndex = -1;
    setImage(el("div", "hk-cat-bg", root), BASE + "img/catalogue-bg.svg");
    sparkleField(root, 10);

    let roster = buildRoster();
    let skinIndex = buildSkinIndex();
    let sorts = haituSorts();
    const state = {
        mode: pick || options.mode === "skin" ? "skin" : "character",
        category: pick || options.mode === "skin" ? "haitu" : (options.category || "all"),
        query: "",
        groups: new Set(),
        rarities: new Set(),
        own: "",
        skinFilter: pick ? "locked" : "all",
        filtersOpen: false,
    };
    let currentList = [];
    let detail = null;
    let livePreview = null;
    let gridVersion = 0;

    const layer = {
        root,
        aboveForeign: !!pick,
        escape() {
            if (detail) closeDetail();
            else if (state.filtersOpen) { state.filtersOpen = false; drawFilters(); }
            else close();
        },
        refresh() {
            roster = buildRoster();
            skinIndex = buildSkinIndex();
            draw(false);
            if (detail) detail.redraw();
        },
        switchMode(mode) {
            if (detail) closeDetail();
            state.mode = mode === "skin" ? "skin" : "character";
            state.category = state.mode === "skin" ? "haitu" : "all";
            draw();
        },
    };

    const compact = !!lib.device || window.matchMedia?.("(pointer: coarse)")?.matches;
    function loadArt(node) {
        if (node.dataset.url) {
            if (node.dataset.fallbackId) setSkinImage(node, node.dataset.fallbackId, node.dataset.url);
            else setImage(node, node.dataset.url);
        } else if (node.dataset.id) paintCharacter(node, node.dataset.id, node.dataset.noskin === "1");
        if (node.dataset.poster) {
            dynamicPoster(node.dataset.poster).then(url => {
                if (url && node.isConnected) setImage(node, url);
            });
        }
    }
    const io = typeof IntersectionObserver === "function" ? new IntersectionObserver(entries => {
        for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            const node = entry.target;
            io.unobserve(node);
            if (node.isConnected) loadArt(node);
        }
    }, { root: null, rootMargin: compact ? "100px" : "280px" }) : { observe: loadArt, disconnect() {} };

    // 头部
    const header = el("div", "hk-cat-header", root);
    const back = btn("hk-pill-btn hk-back", header, pick ? "返回商城" : fromLobby ? "返回大厅" : "返回", () => close());
    back.appendChild(icon(fromLobby && !pick ? "home" : "back"));
    el("span", "", back, pick ? "商城" : fromLobby ? "大厅" : "返回");
    const titleBox = el("div", "hk-cat-title", header);
    const kicker = el("div", "hk-kicker", titleBox);
    const title = el("div", "hk-cat-title-main", titleBox);
    const tabs = el("div", "hk-mode-tabs", header);
    tabs.hidden = !!pick;
    const charTab = btn("hk-mode-tab", tabs, "武将图鉴", () => layer.switchMode("character"));
    charTab.append(icon("crown"), document.createTextNode("武将"));
    const skinTab = btn("hk-mode-tab", tabs, "皮肤图鉴（美元杀）", () => layer.switchMode("skin"));
    skinTab.append(icon("palette"), document.createTextNode("皮肤"));
    const search = el("label", "hk-search", header);
    search.appendChild(icon("search"));
    const input = el("input", "", search);
    input.type = "search";
    input.placeholder = "搜索武将名 / ID / 拼音";
    input.setAttribute("aria-label", "搜索");
    let searchTimer = 0;
    input.addEventListener("input", () => {
        clearTimeout(searchTimer);
        searchTimer = setTimeout(() => { state.query = input.value.trim().toLowerCase(); draw(); }, 160);
    });
    input.addEventListener("keydown", event => {
        event.stopPropagation();
        if (event.key === "Escape" && input.value) {
            input.value = "";
            state.query = "";
            draw();
        }
    });
    const filterBtn = btn("hk-pill-btn hk-filter-btn", header, "条件筛选", () => { state.filtersOpen = !state.filtersOpen; drawFilters(); });
    filterBtn.appendChild(icon("filter"));
    const filterLabel = el("span", "", filterBtn, "筛选");
    if (!fromLobby && !pick) {
        const hall = btn("hk-pill-btn", header, "美元杀大厅", async () => { await openLobby(); close(); });
        hall.appendChild(icon("home"));
        el("span", "", hall, "大厅");
    }
    if (!pick && typeof ui.click?.configMenu === "function") {
        const native = btn("hk-round-btn", header, "本体武将设置（启用武将包等）", () => openNativeCharacterMenu());
        native.appendChild(icon("gear"));
    }
    // 右上角货币：皮肤相关的页面显示星河纱
    const wallet = currencyBar(header, [], pick ? { className: "hk-pick-wallet", note: "每次 " + (pick.cost || 200) } : {});
    const drawWallet = () => wallet.setKinds(pick || state.mode === "skin" ? ["xinghesha"] : []);
    btn("hk-round-btn", header, "关闭", () => close()).appendChild(icon("close"));

    const body = el("div", "hk-cat-body", root);
    const side = el("div", "hk-cat-side hk-scroll", body);
    const mainCol = el("div", "hk-cat-main", body);
    const filterPanel = el("div", "hk-filter-panel", mainCol);
    const statusBar = el("div", "hk-status", mainCol);
    const scroller = el("div", "hk-cat-scroll hk-scroll", mainCol);
    const grid = el("div", "hk-grid", scroller);

    // ---- 分类
    function categoryRows(category = state.category) {
        const rows = roster.rows;
        if (category === "all") return rows;
        if (category === "haitu") return rows.filter(row => row.haitu);
        if (category === "owned") return rows.filter(row => row.haitu && row.owned);
        if (category === "fav") {
            const fav = new Set(favourites());
            return rows.filter(row => fav.has(row.id));
        }
        if (category.startsWith("sort:")) {
            const sort = sorts.find(item => item.key === category.slice(5));
            return sort ? rows.filter(row => row.haitu && sort.ids.has(row.id)) : [];
        }
        if (category.startsWith("pack:")) {
            const pack = category.slice(5);
            return rows.filter(row => row.pack === pack);
        }
        return rows;
    }

    function passesQuery(row) {
        return !state.query || row.search.includes(state.query);
    }

    function visibleCharacters() {
        return categoryRows().filter(row => {
            if (!passesQuery(row)) return false;
            if (state.groups.size && !state.groups.has(row.group)) return false;
            if (state.rarities.size && !state.rarities.has(row.rarity)) return false;
            if (state.own === "owned" && !(row.haitu && row.owned)) return false;
            if (state.own === "unowned" && !(row.haitu && !row.owned)) return false;
            return true;
        });
    }

    function skinsOf(id) {
        return skinIndex.get(id) || [];
    }

    function visibleSkinRows() {
        return categoryRows().filter(row => {
            if (!row.haitu || !passesQuery(row)) return false;
            const list = skinsOf(row.id);
            if (!list.length) return false;
            if (state.skinFilter === "unlocked") return list.some(item => item.unlocked);
            if (state.skinFilter === "locked") return list.some(item => !item.unlocked);
            return true;
        });
    }

    function drawSide() {
        const keep = side.scrollTop;
        side.replaceChildren();
        const entry = (id, name, count, extra = "") => {
            const node = btn("hk-side-item " + extra, side, name, () => {
                state.category = id;
                draw();
            });
            node.classList.toggle("is-active", state.category === id);
            el("span", "hk-side-name", node, name);
            if (count !== undefined) el("span", "hk-side-count", node, count);
            return node;
        };
        const haituRows = roster.rows.filter(row => row.haitu);
        const ownedCount = haituRows.filter(row => row.owned).length;
        if (state.mode === "character") {
            el("div", "hk-side-title", side, "收藏夹");
            entry("all", "全部武将", String(roster.rows.length), "is-big");
            entry("fav", "我的收藏", String(categoryRows("fav").length));
            el("div", "hk-side-title is-gold", side, "美元杀");
            entry("haitu", "美元杀全部", ownedCount + "/" + haituRows.length, "is-big is-haitu");
            entry("owned", "已拥有", String(ownedCount), "is-haitu");
            for (const sort of sorts) {
                const rows = categoryRows("sort:" + sort.key);
                if (!rows.length) continue;
                entry("sort:" + sort.key, sort.name, rows.filter(row => row.owned).length + "/" + rows.length, "is-sub");
            }
            const packs = new Map();
            for (const row of roster.rows) if (!row.haitu) packs.set(row.pack, (packs.get(row.pack) || 0) + 1);
            if (packs.size) el("div", "hk-side-title", side, "其它武将包");
            for (const pack of roster.packOrder) {
                if (packs.has(pack)) entry("pack:" + pack, packLabel(pack), String(packs.get(pack)));
            }
            if (packs.has("other")) entry("pack:other", "其他", String(packs.get("other")));
        } else {
            el("div", "hk-side-title is-gold", side, "美元杀皮肤");
            const withSkins = haituRows.filter(row => skinsOf(row.id).length);
            entry("haitu", "全部角色", String(withSkins.length), "is-big is-haitu");
            for (const sort of sorts) {
                const rows = withSkins.filter(row => sort.ids.has(row.id));
                if (rows.length) entry("sort:" + sort.key, sort.name, String(rows.length), "is-sub");
            }
            el("div", "hk-side-title", side, "解锁状态");
            for (const [key, name] of [["all", "所有皮肤"], ["unlocked", "已解锁"], ["locked", "未解锁"]]) {
                const node = btn("hk-side-item", side, name, () => { state.skinFilter = key; draw(); });
                node.classList.toggle("is-active", state.skinFilter === key);
                el("span", "hk-side-name", node, name);
            }
        }
        side.scrollTop = keep;
    }

    function drawFilters() {
        filterPanel.replaceChildren();
        filterPanel.classList.toggle("is-open", state.filtersOpen && state.mode === "character");
        filterBtn.classList.toggle("is-active", state.filtersOpen);
        filterBtn.hidden = state.mode !== "character";
        const active = state.groups.size + state.rarities.size + (state.own ? 1 : 0);
        filterLabel.textContent = active ? "筛选 · " + active : "筛选";
        if (!state.filtersOpen || state.mode !== "character") return;
        const line = (label, values, isOn, toggle) => {
            const row = el("div", "hk-filter-row", filterPanel);
            el("div", "hk-filter-label", row, label);
            const chips = el("div", "hk-filter-chips", row);
            for (const [value, text, color] of values) {
                const chip = btn("hk-chip", chips, label + "：" + text, () => { toggle(value); drawFilters(); drawGrid(); });
                chip.textContent = text;
                if (color) chip.style.setProperty("--c", color);
                chip.classList.toggle("is-on", isOn(value));
            }
        };
        const counts = new Map();
        for (const row of categoryRows()) counts.set(row.group, (counts.get(row.group) || 0) + 1);
        const groupValues = Array.from(counts.entries()).sort((a, b) => b[1] - a[1]).slice(0, 18)
            .map(([group]) => [group, groupLabel(group), groupColor(group)]);
        line("势力", groupValues, value => state.groups.has(value), value => {
            if (state.groups.has(value)) state.groups.delete(value);
            else state.groups.add(value);
        });
        line("品质", Object.entries(RARITY).map(([key, meta]) => [key, meta.label]), value => state.rarities.has(value), value => {
            if (state.rarities.has(value)) state.rarities.delete(value);
            else state.rarities.add(value);
        });
        line("拥有", [["owned", "已拥有"], ["unowned", "未拥有"]], value => state.own === value, value => {
            state.own = state.own === value ? "" : value;
        });
        const reset = btn("hk-chip hk-chip-reset", filterPanel, "重置筛选", () => {
            state.groups.clear();
            state.rarities.clear();
            state.own = "";
            drawFilters();
            drawGrid();
        });
        reset.textContent = "重置";
    }

    function characterCard(row) {
        const card = btn("hk-card", null, "查看武将：" + row.name, () => openDetail(row));
        card.style.setProperty("--g", groupColor(row.group));
        card.dataset.rarity = row.rarity;
        if (!row.owned) card.classList.add("is-locked");
        const art = el("div", "hk-card-art", card);
        art.dataset.id = row.id;
        io.observe(art);
        el("div", "hk-card-shade", card);
        if (row.rarity === "legend" || row.rarity === "epic") el("div", "hk-card-sheen", card);
        el("div", "hk-card-faction", card, [...groupLabel(row.group)][0] || "?");
        if (row.rarity !== "junk") el("div", "hk-card-rarity", card, RARITY[row.rarity].label);
        if (favourites().includes(row.id)) card.appendChild(icon("heart", "hk-card-fav"));
        const bottom = el("div", "hk-card-bottom", card);
        el("div", "hk-card-name", bottom, row.name);
        const meta = el("div", "hk-card-meta", bottom);
        if (row.haitu) {
            const tk = toolkit();
            const stars = row.owned ? Number(safe(() => tk.getStarCount(row.id), 0)) || 0 : 0;
            if (stars > 0) el("span", "hk-card-stars", meta, "★" + stars);
            const list = skinsOf(row.id);
            if (list.length) el("span", "hk-card-skins", meta, "皮肤 " + list.filter(item => item.unlocked).length + "/" + list.length);
            if (!stars && !list.length) el("span", "hk-card-pack", meta, groupLabel(row.group));
        } else {
            el("span", "hk-card-pack", meta, packLabel(row.pack));
        }
        if (!row.owned) {
            const tag = el("div", "hk-card-lock", card);
            tag.appendChild(icon("lock"));
            el("span", "", tag, "未拥有");
        }
        return card;
    }

    function skinTile(row, item, onClick, equipped = false) {
        const tile = btn("hk-skin-tile" + (item.unlocked ? "" : " is-locked"), null, row.name + " · " + item.name, onClick);
        if (equipped) {
            tile.classList.add("is-equipped");
            el("div", "hk-skin-tile-badge", tile, "出战中");
        }
        tile.style.setProperty("--g", groupColor(row.group));
        const art = el("div", "hk-skin-tile-art", tile);
        art.dataset.fallbackId = row.id;
        if (item.origin) {
            art.dataset.id = row.id;
            art.dataset.noskin = "1";
        } else art.dataset.url = item.url;
        if (item.dynamic) {
            tile.classList.add("is-dynamic");
            el("div", "hk-skin-tile-dyn", tile, "动态");
            // 手机列表直接用静态封面。进入详情后才上传骨骼贴图。
            if (!compact) art.dataset.poster = row.id;
        }
        io.observe(art);
        el("div", "hk-skin-tile-name", tile, item.name);
        if (!item.unlocked) tile.appendChild(icon("lock", "hk-skin-tile-lock"));
        return tile;
    }

    function skinRow(row) {
        const section = el("div", "hk-skinrow");
        section.style.setProperty("--g", groupColor(row.group));
        const head = el("div", "hk-skinrow-head", section);
        el("span", "hk-skinrow-faction", head, [...groupLabel(row.group)][0] || "?");
        const name = btn("hk-skinrow-name", head, "查看武将：" + row.name, () => openDetail(row));
        name.textContent = row.name;
        const list = skinsOf(row.id);
        el("span", "hk-skinrow-count", head, "已解锁 " + list.filter(item => item.unlocked).length + " / " + list.length);
        const strip = el("div", "hk-skinrow-strip hk-scroll", section);
        const origin = { key: row.id + "::原画", name: "经典形象", origin: true, unlocked: true };
        const equipped = pick ? "" : equippedSkinKey(row.id, list);
        if (!pick) strip.appendChild(skinTile(row, origin, () => openDetail(row, origin.key), equipped === origin.key));
        for (const item of list) {
            if (state.skinFilter === "unlocked" && !item.unlocked) continue;
            if (state.skinFilter === "locked" && item.unlocked) continue;
            const tile = skinTile(row, item, () => openDetail(row, item.key), equipped === item.key);
            if (pick && item.unlocked) el("div", "hk-skin-tile-badge is-owned", tile, "已拥有");
            strip.appendChild(tile);
        }
        strip.addEventListener("wheel", event => {
            if (Math.abs(event.deltaX) > Math.abs(event.deltaY) || strip.scrollWidth <= strip.clientWidth) return;
            const next = Math.max(0, Math.min(strip.scrollWidth - strip.clientWidth, strip.scrollLeft + event.deltaY));
            if (next !== strip.scrollLeft) {
                event.preventDefault();
                strip.scrollLeft = next;
            }
        }, { passive: false });
        return section;
    }

    function drawGrid(resetScroll = true) {
        const version = ++gridVersion;
        const keep = scroller.scrollTop;
        for (const art of grid.querySelectorAll(".hk-card-art,.hk-skin-tile-art")) io.unobserve?.(art);
        grid.replaceChildren();
        const skinMode = state.mode === "skin";
        grid.className = skinMode ? "hk-skin-list" : "hk-grid";
        const rows = skinMode ? visibleSkinRows() : visibleCharacters();
        currentList = rows;
        if (skinMode) {
            let total = 0, unlocked = 0;
            for (const row of rows) for (const item of skinsOf(row.id)) { total++; if (item.unlocked) unlocked++; }
            statusBar.textContent = rows.length + " 名角色 · 皮肤已解锁 " + unlocked + " / " + total + (state.query ? " · 搜索「" + state.query + "」" : "");
        } else {
            const haitu = rows.filter(row => row.haitu);
            statusBar.textContent = "共 " + rows.length + " 名武将" + (haitu.length ? " · 美元杀已拥有 " + haitu.filter(row => row.owned).length + " / " + haitu.length : "") + (state.query ? " · 搜索「" + state.query + "」" : "");
        }
        if (!rows.length) {
            const empty = el("div", "hk-empty", grid);
            el("b", "", empty, skinMode ? "没有符合条件的皮肤" : "没有符合条件的武将");
            el("span", "", empty, state.query ? "换个关键字试试" : "调整分类或筛选条件");
            return;
        }
        let index = 0;
        const append = () => {
            if (version !== gridVersion) return;
            const end = Math.min(rows.length, index + (skinMode ? (compact ? 5 : 12) : (compact ? 24 : CHUNK)));
            const fragment = document.createDocumentFragment();
            for (; index < end; index++) fragment.appendChild(skinMode ? skinRow(rows[index]) : characterCard(rows[index]));
            grid.appendChild(fragment);
        };
        append();
        scroller.onscroll = () => {
            if (index < rows.length && scroller.scrollTop + scroller.clientHeight > scroller.scrollHeight - 700) append();
        };
        const fill = () => {
            if (version !== gridVersion || !root.isConnected) return;
            if (index < rows.length && scroller.scrollHeight <= scroller.clientHeight + 400) {
                append();
                requestAnimationFrame(fill);
            }
        };
        if (resetScroll) scroller.scrollTop = 0;
        else {
            while (index < rows.length && scroller.scrollHeight < keep + scroller.clientHeight + 400) append();
            scroller.scrollTop = keep;
        }
        requestAnimationFrame(fill);
    }

    function draw(resetScroll = true) {
        const skinMode = state.mode === "skin";
        root.classList.toggle("is-skin-mode", skinMode);
        root.setAttribute("aria-label", skinMode ? "皮肤图鉴" : "武将图鉴");
        kicker.textContent = pick ? "SKIN SELECT · 选 1 款解锁" : skinMode ? "SKIN COLLECTION · 美元杀" : "HERO GALLERY";
        title.textContent = pick ? "自选皮肤包" : skinMode ? "皮肤图鉴" : "武将图鉴";
        charTab.classList.toggle("is-active", !skinMode);
        skinTab.classList.toggle("is-active", skinMode);
        input.placeholder = skinMode ? "搜索美元杀角色" : "搜索武将名 / ID / 拼音";
        drawWallet();
        drawSide();
        drawFilters();
        drawGrid(resetScroll);
    }

    // ---- 详情页
    function openDetail(row, skinKey) {
        if (detail) detail.remove();
        const view = el("div", "hk-detail", root);
        const firstPickable = id => { const list = skinsOf(id); return (list.find(item => !item.unlocked) || list[0] || {}).key; };
        const state2 = { row, skinKey: skinKey || (pick ? firstPickable(row.id) : row.haitu ? equippedSkinKey(row.id, skinsOf(row.id)) : row.id + "::原画") };
        detail = view;
        view.redraw = () => paint();

        function skinList() {
            if (!state2.row.haitu) return [];
            if (pick) return skinsOf(state2.row.id);
            return [{ key: state2.row.id + "::原画", name: "经典形象", origin: true, unlocked: true }, ...skinsOf(state2.row.id)];
        }

        function step(delta) {
            const list = currentList;
            const index = list.findIndex(item => item.id === state2.row.id);
            if (index < 0 || list.length < 2) return;
            state2.row = list[(index + delta + list.length) % list.length];
            state2.skinKey = pick ? firstPickable(state2.row.id) : equippedSkinKey(state2.row.id, skinsOf(state2.row.id));
            paint();
        }

        function paint() {
            const current = roster.rows.find(item => item.id === state2.row.id) || state2.row;
            state2.row = current;
            const info = current.info;
            const color = groupColor(current.group);
            stopLivePreview();
            view.replaceChildren();
            view.style.setProperty("--g", color);
            const skins = skinList();
            const skin = skins.find(item => item.key === state2.skinKey) || null;
            const equippedKey = !pick && skins.length > 1 ? equippedSkinKey(current.id, skins) : "";
            const blur = el("div", "hk-detail-blur", view);
            if (skin && !skin.origin) setSkinImage(blur, current.id, skin.url);
            else paintCharacter(blur, current.id, true);

            const bar = el("div", "hk-detail-bar", view);
            const backBtn = btn("hk-pill-btn", bar, "返回图鉴", () => closeDetail());
            backBtn.appendChild(icon("back"));
            el("span", "", backBtn, "返回图鉴");
            el("div", "hk-detail-crumb", bar, (state.mode === "skin" ? "皮肤图鉴" : "武将图鉴") + "  /  " + packLabel(current.pack));
            const nav = el("div", "hk-detail-nav", bar);
            btn("hk-round-btn", nav, "上一名", () => step(-1)).appendChild(icon("back"));
            btn("hk-round-btn", nav, "下一名", () => step(1)).appendChild(icon("next"));
            const fav = btn("hk-round-btn hk-fav-btn", nav, "收藏", () => {
                toggleFavourite(current.id);
                paint();
            });
            fav.appendChild(icon("heart"));
            fav.classList.toggle("is-on", favourites().includes(current.id));
            fav.title = fav.classList.contains("is-on") ? "取消收藏" : "加入收藏";

            const content = el("div", "hk-detail-content", view);
            const portraitCol = el("div", "hk-detail-portrait-col", content);
            const frame = el("div", "hk-detail-frame", portraitCol);
            frame.dataset.rarity = current.rarity;
            const art = el("div", "hk-detail-art", frame);
            if (skin && !skin.origin) setSkinImage(art, current.id, skin.url);
            else paintCharacter(art, current.id, true);
            if (skin && skin.dynamic) {
                // 实时播放动态皮肤；加载完成前先显示缩略图 / 原画
                frame.classList.add("is-dynamic");
                livePreview = mountDynamicPreview(art, current.id, {
                    onReady: () => art.classList.add("is-dyn-ready"),
                    onError: () => toast(root, "当前设备无法播放动态皮肤预览"),
                });
                el("div", "hk-detail-dyn", frame, "✦ 动态皮肤");
                const show = btn("hk-neon-btn hk-detail-show", nav, "特效展示", () => openSkinShowcase({ character: current.id }));
                nav.prepend(show);
                show.textContent = "▶ 特效展示";
            } else if (current.rarity === "legend" || current.rarity === "epic") el("div", "hk-card-sheen", frame);
            deco(frame, "fret", current.rarity === "legend" ? "" : current.rarity === "epic" ? "is-pink" : "is-cyan");
            const ribbon = el("div", "hk-detail-ribbon", frame, (skin ? skin.name : "经典形象") + (skin && skin.key === equippedKey ? " · 出战中" : ""));
            if (skin && !skin.unlocked && !pick) {
                ribbon.classList.add("is-locked");
                const lock = el("div", "hk-detail-lock", frame);
                lock.appendChild(icon("lock"));
                el("b", "", lock, "皮肤未解锁");
                const go = btn("hk-neon-btn", lock, "前往商城", () => openFeature("shop"));
                go.textContent = "前往商城获取";
            }
            if (!current.owned) el("div", "hk-detail-unowned", frame, "未拥有");

            const infoCol = el("div", "hk-detail-info hk-scroll", content);
            el("div", "hk-kicker", infoCol, packLabel(current.pack) + " · " + current.id);
            const nameLine = el("div", "hk-detail-name", infoCol);
            el("span", "", nameLine, current.name);
            if (current.haitu) {
                const tk = toolkit();
                const starCount = Number(safe(() => tk.getStarCount(current.id), 0)) || 0;
                const fragmentCount = Number(safe(() => tk.getFragmentCount(current.id), 0)) || 0;
                const upgradeCost = starCount + 1;
                const starButton = document.createElement("button");
                starButton.type = "button";
                starButton.className = "hk-detail-star-btn";
                starButton.appendChild(el("span", "hk-detail-star-main", null, "★ 升星"));
                let costText = "";
                if (!current.owned) costText = "未拥有";
                else if (starCount >= 6) costText = "已满星";
                else costText = fragmentCount + "/" + upgradeCost;
                starButton.appendChild(el("span", "hk-detail-star-cost", null, costText));
                if (!current.owned) {
                    starButton.disabled = true;
                    starButton.title = "尚未拥有该武将";
                    starButton.setAttribute("aria-label", "升星：尚未拥有");
                } else if (starCount >= 6) {
                    starButton.disabled = true;
                    starButton.title = "该武将已达到 6 星";
                    starButton.setAttribute("aria-label", "升星：已满星");
                } else {
                    const canUpgrade = fragmentCount >= upgradeCost;
                    starButton.disabled = !canUpgrade;
                    starButton.title = "消耗 " + upgradeCost + " 个碎片升至 " + (starCount + 1) + " 星（当前碎片 " + fragmentCount + "）";
                    starButton.setAttribute("aria-label", "升星：消耗" + upgradeCost + "碎片");
                    if (canUpgrade) {
                        starButton.addEventListener("click", event => {
                            event.preventDefault();
                            event.stopPropagation();
                            const result = safe(() => tk.upgradeStar(current.id), null);
                            if (result && result.success) {
                                toast(root, current.name + " 升至 " + result.star + " 星");
                                paint();
                            } else if (result && result.reason === "insufficient_fragment") {
                                toast(root, "碎片不足，无法升星");
                            } else if (result && result.reason === "max_star") {
                                toast(root, "该武将已达到最高星级");
                            }
                        });
                    }
                }
                nameLine.appendChild(starButton);
            }
            const chips = el("div", "hk-detail-chips", infoCol);
            const chip = (label, value, tint) => {
                const node = el("div", "hk-info-chip", chips);
                if (tint) node.style.setProperty("--c", tint);
                el("span", "", node, label);
                el("b", "", node, value);
                return node;
            };
            chip("势力", groupLabel(current.group), color);
            const sex = info.sex === "male" ? "男" : info.sex === "female" ? "女" : plain(get.translation(info.sex)) || "未知";
            chip("性别", sex);
            const hpChip = chip("体力", formatHp(info), "#ff5a7a");
            const hearts = Math.min(10, parseInt(info.hp, 10) || 0);
            if (hearts > 0) {
                const row = el("span", "hk-hearts", hpChip);
                for (let i = 0; i < hearts; i++) row.appendChild(icon("heart"));
            }
            chip("品质", RARITY[current.rarity].label, current.rarity === "legend" ? "#ffd23f" : current.rarity === "epic" ? "#ff7ad9" : current.rarity === "rare" ? "#36e2ff" : "#cfd2ff");
            if (current.haitu) {
                const tk = toolkit();
                chip("状态", current.owned ? "已拥有" : "未拥有", current.owned ? "#7dff9c" : "#9a8fb8");
                if (current.owned) {
                    chip("星级", "★" + (Number(safe(() => tk.getStarCount(current.id), 0)) || 0), "#ffd23f");
                    chip("碎片", String(Number(safe(() => tk.getFragmentCount(current.id), 0)) || 0), "#ff9a3c");
                }
            }

            el("div", "hk-section-title", infoCol, "技能 SKILLS");
            const skillBox = el("div", "hk-skills", infoCol);
            const skills = Array.from(new Set(info.skills || [])).filter(skill => lib.translate[skill]);
            const extra = current.haitu && current.owned ? safe(() => toolkit().getExtraSkill(current.id), "") : "";
            if (extra && lib.translate[extra] && !skills.includes(extra)) skills.push(extra);
            if (!skills.length) el("div", "hk-skill-empty", skillBox, "暂无技能");
            for (const skill of skills) {
                const block = el("div", "hk-skill", skillBox);
                const head = el("div", "hk-skill-head", block);
                el("b", "", head, plain(get.translation(skill)));
                if (skill === extra) el("span", "hk-skill-tag", head, "★ 星级技能");
                const desc = el("div", "hk-skill-desc", block);
                desc.innerHTML = safe(() => get.skillInfoTranslation(skill, null, false), "") || lib.translate[skill + "_info"] || "暂无技能描述";
            }
            const intro = lib.characterIntro && lib.characterIntro[current.id];
            if (intro) {
                el("div", "hk-section-title", infoCol, "人物 PROFILE");
                el("div", "hk-intro", infoCol).innerHTML = String(intro);
            }

            if (pick && skins.length) {
                const shelf = el("div", "hk-detail-skins", view);
                const head = el("div", "hk-detail-skins-head", shelf);
                head.appendChild(icon("palette"));
                el("b", "", head, "自选皮肤");
                el("span", "", head, "已解锁 " + skins.filter(item => item.unlocked).length + " / " + skins.length);
                if (skin) {
                    const cost = pick.cost || 200;
                    const action = btn("hk-neon-btn hk-equip-btn hk-pick-btn", head, "选择此皮肤");
                    action.textContent = skin.unlocked ? "重复选择（已拥有）" : "选择此皮肤 · " + cost + " 星河纱";
                    if (skin.unlocked) action.classList.add("is-done");
                    action.addEventListener("click", event => {
                        event.stopPropagation();
                        const result = safe(() => pick.pick(skin.key), null);
                        if (!result || !result.success) {
                            toast(root, result && result.reason === "insufficient_xinghesha" ? "星河纱不足，需要 " + cost + " 星河纱" : "该皮肤暂时不能选择");
                            drawWallet();
                            return;
                        }
                        close();
                        safe(() => pick.done(result, skin.key));
                    });
                }
                const strip = el("div", "hk-detail-skins-strip hk-scroll", shelf);
                for (const item of skins) {
                    const tile = skinTile(current, item, () => { state2.skinKey = item.key; paint(); });
                    if (item.unlocked) el("div", "hk-skin-tile-badge is-owned", tile, "已拥有");
                    tile.classList.toggle("is-active", item.key === state2.skinKey);
                    strip.appendChild(tile);
                }
                view.classList.add("has-skins");
            } else if (skins.length > 1) {
                const shelf = el("div", "hk-detail-skins", view);
                const head = el("div", "hk-detail-skins-head", shelf);
                head.appendChild(icon("palette"));
                el("b", "", head, "皮肤图鉴");
                el("span", "", head, "已解锁 " + skins.filter(item => !item.origin && item.unlocked).length + " / " + (skins.length - 1));
                if (skin) {
                    const action = btn("hk-neon-btn hk-equip-btn", head, "设为出战皮肤");
                    if (skin.key === equippedKey) {
                        action.textContent = "✓ 当前出战";
                        action.disabled = true;
                        action.classList.add("is-done");
                    } else if (canEquipSkin(current.id, skin)) {
                        action.textContent = skin.origin ? "恢复经典形象出战" : "设为出战皮肤";
                        if (skin.dynamic) action.title = skin.note || "";
                        action.addEventListener("click", event => {
                            event.stopPropagation();
                            const result = equipSkin(current.id, skin);
                            toast(root, result.message);
                            if (result.ok) paint();
                        });
                    } else {
                        action.textContent = "未解锁，无法出战";
                        action.disabled = true;
                        action.classList.add("is-locked");
                    }
                }
                const strip = el("div", "hk-detail-skins-strip hk-scroll", shelf);
                for (const item of skins) {
                    const tile = skinTile(current, item, () => { state2.skinKey = item.key; paint(); }, item.key === equippedKey);
                    tile.classList.toggle("is-active", item.key === state2.skinKey);
                    strip.appendChild(tile);
                }
                view.classList.add("has-skins");
            }
        }

        paint();
    }

    function stopLivePreview() {
        livePreview?.dispose();
        livePreview = null;
    }

    function closeDetail() {
        if (!detail) return;
        stopLivePreview();
        detail.remove();
        detail = null;
        drawGrid(false);
    }

    function close() {
        if (!root.isConnected) return;
        io.disconnect();
        stopLivePreview();
        clearTimeout(searchTimer);
        root.classList.add("hk-closing");
        popLayer(layer);
        if (catalogueLayer === layer) catalogueLayer = null;
        setTimeout(() => root.remove(), 180);
    }

    layer.close = close;
    if (!pick) catalogueLayer = layer;
    pushLayer(layer);
    draw();
    root.focus({ preventScroll: true });
    if (options.character) {
        const row = roster.rows.find(item => item.id === options.character);
        if (row) openDetail(row);
    }
    return layer;
}

// ---------------------------------------------------------------- 特效展示
let showcaseLayer = null;

const kafkaScenes = [
    { key: "idle", name: "待机", tag: "头像动皮", desc: "出战后，卡芙卡的武将头像会换成这段循环动画：夜色城市背景、发丝与衣摆随风摆动。" },
    { key: "yanling", skill: "haitu_yanling", tag: "技能演出" },
    { key: "xuanju", skill: "haitu_xuanju", tag: "技能演出" },
    { key: "chanyin", skill: "haitu_rouku", tag: "技能演出 · 出框攻击", extra: "使用伤害类基本牌或锦囊牌时，也会出框挥刀斩向目标。" },
];

const showcases = {
    haitu_kafuka: {
        name: "卡芙卡", scenes: kafkaScenes, mount: mountShowcaseStage,
        bg: "../kafka-dynamic/images/bg_sky_clean.png", still: "../kafka-dynamic/images/pose_sword_ready.png",
        note: "目标牌、判定区与计划牌仅用于演示。对局中特效会飞向指定的武将与卡牌。",
    },
    haitu_firefly: {
        name: "流萤", scenes: fireflyScenes, mount: mountFireflyStage,
        bg: "../firefly-dynamic/BeiJing.png", still: "../firefly-dynamic/HD.png",
        note: "光圈标记演示目标。对局中，飞蝶会追踪目标武将或对应的装备栏。",
    },
};

function openSkinShowcase(options = {}) {
    if (showcaseLayer && showcaseLayer.root.isConnected) return showcaseLayer;
    ensureStyle();
    let character, scenes, ready = false;
    const above = foreignOverlayOpen();
    const root = el("div", "hk-root hk-catalogue hk-showcase" + (above ? " hk-above" : ""), document.body);
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-label", "特效展示");
    root.tabIndex = -1;
    const bg = el("div", "hk-show-bg", root);
    sparkleField(root, 14);

    let stage = null, autoplay = false, autoTimer = 0, slow = false;
    const layer = { root, aboveForeign: above, escape: () => close(), refresh: () => paintInfo() };

    const header = el("div", "hk-show-header", root);
    const back = btn("hk-pill-btn hk-back", header, "返回", () => close());
    back.appendChild(icon("back"));
    el("span", "", back, "返回");
    const titleBox = el("div", "hk-cat-title", header);
    el("div", "hk-kicker", titleBox, "SHOWCASE");
    el("div", "hk-cat-title-main", titleBox, "特效展示");
    const tabs = el("div", "hk-show-tabs", header);
    for (const [id, def] of Object.entries(showcases)) {
        const tab = btn("hk-show-tab", tabs, def.name + " · " + dynamicSkinName(id), () => selectSkin(id));
        tab.dataset.character = id;
        el("span", "", tab, def.name);
        el("b", "", tab, dynamicSkinName(id));
    }
    currencyBar(header, ["xinghesha"]);
    btn("hk-round-btn", header, "关闭", () => close()).appendChild(icon("close"));

    const body = el("div", "hk-show-body", root);
    const frame = el("div", "hk-show-frame", body);
    deco(frame, "fret", "is-pink");
    const host = el("div", "hk-show-stage", frame);
    el("div", "hk-show-vignette", frame);
    const caption = el("div", "hk-show-caption", frame);
    const loading = el("div", "hk-show-loading", frame, "正在载入动态皮肤…");
    const controls = el("div", "hk-show-controls", frame);
    const autoBtn = btn("hk-pill-btn hk-show-auto", controls, "轮播演示", () => setAutoplay(!autoplay));
    autoBtn.textContent = "▶ 轮播演示";
    const slowBtn = btn("hk-pill-btn hk-show-slow", controls, "慢放", () => {
        slow = !slow;
        slowBtn.classList.toggle("is-on", slow);
        stage?.setSpeed(slow ? 0.5 : 1);
    });
    slowBtn.textContent = "0.5× 慢放";

    const panel = el("div", "hk-show-panel hk-scroll", body);

    const skinItem = () => (buildSkinIndex().get(character) || []).find(item => item.dynamic) || null;
    const sceneButtons = new Map();

    function sceneTitle(scene) {
        return scene.skill ? plain(get.translation(scene.skill)) || scene.name || scene.key : scene.name;
    }

    function onState(state) {
        for (const [key, node] of sceneButtons) node.classList.toggle("is-active", key === state);
        const scene = scenes.find(item => item.key === state);
        caption.textContent = scene ? (scene.key === "idle" ? "待机 · 循环" : sceneTitle(scene)) : "";
        caption.classList.remove("is-pop");
        void caption.offsetWidth;
        caption.classList.add("is-pop");
        if (autoplay && state === "idle") {
            clearTimeout(autoTimer);
            autoTimer = setTimeout(nextAuto, 1800);
        }
    }

    let autoIndex = 0;
    function nextAuto() {
        if (!autoplay || !ready || !stage) return;
        const order = scenes.slice(1).map(scene => scene.key);
        stage.play(order[autoIndex++ % order.length]);
    }
    function setAutoplay(on) {
        autoplay = on;
        autoBtn.classList.toggle("is-on", on);
        autoBtn.textContent = on ? "■ 停止轮播" : "▶ 轮播演示";
        clearTimeout(autoTimer);
        if (on && stage && stage.state === "idle") nextAuto();
    }

    function paintInfo() {
        panel.replaceChildren();
        const item = skinItem();
        el("div", "hk-kicker", panel, [plain(get.translation(character)), plain(lib.characterTitle?.[character] || "")].filter(Boolean).join(" · "));
        const name = el("div", "hk-show-name", panel);
        el("span", "", name, dynamicSkinName(character) || "动态皮肤");
        const chips = el("div", "hk-detail-chips", panel);
        const chip = (label, value, tint) => {
            const node = el("div", "hk-info-chip", chips);
            if (tint) node.style.setProperty("--c", tint);
            el("span", "", node, label);
            el("b", "", node, value);
        };
        const tk = toolkit();
        const catalogItem = item ? safe(() => tk.getSkinCatalog().find(entry => entry.key === item.key), null) : null;
        chip("品质", (catalogItem && catalogItem.level) || "至臻", "#ffd23f");
        chip("类型", "动态皮肤", "#ff7ad9");
        chip("状态", item && item.unlocked ? "已解锁" : "未解锁", item && item.unlocked ? "#7dff9c" : "#9a8fb8");

        el("div", "hk-section-title", panel, "技能演出");
        const list = el("div", "hk-show-scenes", panel);
        sceneButtons.clear();
        for (const scene of scenes) {
            const node = btn("hk-show-scene", list, sceneTitle(scene), () => {
                if (!stage || !ready) return;
                if (autoplay) setAutoplay(false);
                if (scene.key === "idle") stage.idle();
                else stage.play(scene.key);
            });
            node.disabled = !ready;
            node.dataset.scene = scene.key;
            const head = el("div", "hk-show-scene-head", node);
            el("b", "", head, sceneTitle(scene));
            el("span", "hk-show-scene-tag", head, scene.tag);
            const desc = scene.skill ? plain(lib.translate[scene.skill + "_info"] || "") : scene.desc;
            el("div", "hk-show-scene-desc", node, desc + (scene.extra ? " " + scene.extra : ""));
            sceneButtons.set(scene.key, node);
        }
        if (stage) onState(stage.state);

        const actions = el("div", "hk-show-actions", panel);
        if (item) {
            const equippedKey = equippedSkinKey(character, buildSkinIndex().get(character) || []);
            const action = btn("hk-neon-btn hk-equip-btn", actions, "设为出战皮肤");
            if (item.key === equippedKey) {
                action.textContent = "✓ 当前出战";
                action.disabled = true;
                action.classList.add("is-done");
            } else if (canEquipSkin(character, item)) {
                action.textContent = "设为出战皮肤";
                action.addEventListener("click", () => {
                    const result = equipSkin(character, item);
                    toast(root, result.message);
                    paintInfo();
                    markLayersDirty();
                });
            } else {
                action.textContent = "未解锁 · 前往商城";
                action.addEventListener("click", () => { close(); openFeature("shop"); });
            }
        }
        el("div", "hk-show-note", panel, showcases[character].note);
    }

    function selectSkin(id) {
        if (id === character) return;
        setAutoplay(false);
        autoIndex = 0;
        stage?.dispose();
        stage = null;
        ready = false;
        host.replaceChildren();
        character = id;
        const def = showcases[id];
        scenes = def.scenes;
        root.dataset.character = id;
        for (const tab of tabs.children) tab.setAttribute("aria-pressed", String(tab.dataset.character === id));
        setImage(bg, new URL(def.bg, import.meta.url).href);
        frame.classList.remove("is-ready");
        caption.textContent = "";
        loading.hidden = false;
        loading.textContent = "正在载入" + dynamicSkinName(id) + "…";
        autoBtn.disabled = slowBtn.disabled = true;
        paintInfo();
        panel.scrollTop = 0;
        const active = stage = def.mount(host, { onState });
        active.ready.then(() => {
            if (stage !== active) return;
            ready = true;
            loading.hidden = true;
            for (const button of sceneButtons.values()) button.disabled = false;
            autoBtn.disabled = slowBtn.disabled = false;
            active.setSpeed(slow ? 0.5 : 1);
            frame.classList.add("is-ready");
        }).catch(error => {
            if (stage !== active) return;
            active.dispose();
            stage = null;
            loading.textContent = "动态资源加载失败，请检查 WebGL 和皮肤文件";
            const still = el("img", "hk-show-still", host);
            still.src = new URL(def.still, import.meta.url).href;
            still.alt = "";
            console.warn("美元杀：特效展示加载失败", error);
        });
    }

    function close() {
        if (!root.isConnected) return;
        clearTimeout(autoTimer);
        autoplay = false;
        stage?.dispose();
        stage = null;
        root.classList.add("hk-closing");
        popLayer(layer);
        if (showcaseLayer === layer) showcaseLayer = null;
        setTimeout(() => root.remove(), 180);
    }

    layer.close = close;
    showcaseLayer = layer;
    pushLayer(layer);
    selectSkin(options.character === "haitu_firefly" ? "haitu_firefly" : "haitu_kafuka");
    root.focus({ preventScroll: true });
    return layer;
}

// ---------------------------------------------------------------- 替换本体「武将」菜单
let bypassUntil = 0;


function openNativeCharacterMenu() {
    bypassUntil = Date.now() + 2000;
    for (const layer of layers.slice().reverse()) safe(() => layer.close());
    const menu = ui.menuContainer;
    if (!menu || menu.classList.contains("hidden")) ui.click.configMenu();
    setTimeout(() => {
        const tab = Array.from(document.querySelectorAll(".menu-tab > div")).find(node => plain(node.textContent) === "武将");
        if (tab) tab.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
    }, 60);
}

function interceptMenu(event) {
    if (Date.now() < bypassUntil) return;
    const tab = event.target && event.target.closest ? event.target.closest(".menu-tab > div") : null;
    const menu = ui.menuContainer;
    if (!tab || plain(tab.textContent) !== "武将" || tab.classList.contains("disabled")) return;
    if (!menu || !menu.contains(tab) || menu.classList.contains("hidden")) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    safe(() => ui.click.configMenu());
    openCatalogue({ mode: "character" });
}

export function installDollarCatalogue() {
    if (game.haituCatalogueInstalled) return;
    game.haituCatalogueInstalled = true;
    ensureStyle();
    game.haituOpenLobby = lib.haituOpenLobby = openLobby;
    game.haituOpenCatalogue = lib.haituOpenCatalogue = openCatalogue;
    game.haituOpenSkinShowcase = lib.haituOpenSkinShowcase = openSkinShowcase;
    // 商城「自选皮肤包」：{ cost, balance(), pick(key) → 结果, done(结果, key) }
    game.haituOpenSkinPicker = lib.haituOpenSkinPicker = pick => openCatalogue({ mode: "skin", pick });
    document.addEventListener("click", interceptMenu, true);
    document.addEventListener("touchend", interceptMenu, { capture: true, passive: false });
    installGalleryTheme();
}

// ---------------------------------------------------------------- 旧功能面板的霓虹主题
const THEME_ID = "hk-gallery-theme";

function installGalleryTheme() {
    if (!document.getElementById(THEME_ID)) {
        const link = document.createElement("link");
        link.id = THEME_ID;
        link.rel = "stylesheet";
        link.href = BASE + "gallery-theme.css";
        document.head.appendChild(link);
    }
    document.body.classList.add("hk-neon");
    try {
        installNeonRecolor(document.getElementById(THEME_ID));
    } catch (error) {
        console.warn("美元杀：面板换色失败", error);
    }
}

export { openLobby, openCatalogue };
