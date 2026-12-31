// 美元杀 · 旧面板自动换色
//
// 读取已加载的 extension.css，把其中的木纹 / 墨绿 / 金棕配色按属性换成霓虹配色，
// 生成一层只含颜色、字体、圆角的覆盖样式（选择器加 body.hk-neon 前缀，不改布局）。
// extension.css 以后更新也会自动跟上，不需要手动维护。

const PURPLE = 268, VIOLET = 276, LAVENDER = 285, PINK = 322, CYAN = 190, GOLD = 46;
const STYLE_ID = "hk-neon-recolor";

function toHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    const l = (max + min) / 2;
    if (max === min) return [0, 0, l];
    const d = max - min;
    const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    let h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return [h * 60, s, l];
}

function fromHsl(h, s, l) {
    s = Math.max(0, Math.min(1, s));
    l = Math.max(0, Math.min(1, l));
    const k = n => (n + h / 30) % 12;
    const a = s * Math.min(l, 1 - l);
    const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
    return [f(0), f(8), f(4)].map(v => Math.round(v * 255));
}

function remap(r, g, b, prop) {
    const [h, s, l] = toHsl(r, g, b);
    const warm = h >= 12 && h <= 68;
    const greenish = h >= 70 && h <= 175;
    const text = prop === "color";
    // 品质色、成功 / 失败色、蓝紫色等高饱和颜色保留
    if (s >= 0.42 && !warm && !(greenish && s < 0.55)) return [r, g, b];
    if (l > 0.84) return fromHsl(LAVENDER, text ? 0.55 : 0.45, Math.max(l, 0.9));
    if (l < 0.36) return fromHsl(warm ? VIOLET : PURPLE, Math.max(0.42, Math.min(0.68, s + 0.3)), l * 1.05);
    if (warm && s >= 0.32) return text ? fromHsl(GOLD, Math.max(0.92, s), Math.max(0.62, l)) : fromHsl(PINK, 1, Math.max(0.6, l));
    if (greenish) return fromHsl(CYAN, Math.max(0.75, s), Math.max(0.55, l));
    if (l > 0.7) return fromHsl(LAVENDER, text ? 0.4 : 0.35, Math.max(l, 0.82));
    return fromHsl(PURPLE, Math.max(0.3, s), l);
}

const COLOR_RE = /#([0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b|rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)\s*(?:[,/]\s*([\d.]+%?)\s*)?\)/gi;

function convertValue(value, prop) {
    return value.replace(COLOR_RE, (match, hex, r, g, b, a) => {
        let alpha = null;
        if (hex) {
            if (hex.length <= 4) hex = hex.split("").map(c => c + c).join("");
            r = parseInt(hex.slice(0, 2), 16); g = parseInt(hex.slice(2, 4), 16); b = parseInt(hex.slice(4, 6), 16);
            if (hex.length === 8) alpha = parseInt(hex.slice(6, 8), 16) / 255;
        } else {
            r = +r; g = +g; b = +b;
            if (a !== undefined) alpha = a.endsWith("%") ? parseFloat(a) / 100 : +a;
        }
        const [nr, ng, nb] = remap(r, g, b, prop);
        return alpha === null ? `rgb(${nr}, ${ng}, ${nb})` : `rgba(${nr}, ${ng}, ${nb}, ${+alpha.toFixed(3)})`;
    });
}

const COLOR_PROPS = [
    "color", "background-color", "background-image", "border-top-color", "border-right-color", "border-bottom-color",
    "border-left-color", "outline-color", "box-shadow", "text-shadow", "fill", "stroke", "caret-color", "scrollbar-color",
];
const TITLE_FONT = /Kai|KaiTi|STKaiti|FZKai/i;
const SERIF_FONT = /Serif|Georgia|Times|Songti|SimSun|serif/i;

function convertStyle(style) {
    const out = [];
    for (const prop of COLOR_PROPS) {
        const value = style.getPropertyValue(prop);
        if (!value || !COLOR_RE.test(value)) continue;
        COLOR_RE.lastIndex = 0;
        const next = convertValue(value, prop);
        if (next !== value) out.push(`${prop}: ${next}${style.getPropertyPriority(prop) ? " !important" : ""}`);
    }
    const family = style.getPropertyValue("font-family");
    if (family) {
        if (TITLE_FONT.test(family)) out.push("font-family: var(--hk-title)");
        else if (SERIF_FONT.test(family)) out.push("font-family: var(--hk-sans)");
    }
    for (const prop of ["backdrop-filter", "-webkit-backdrop-filter"]) {
        if (/blur/.test(style.getPropertyValue(prop))) out.push(`${prop}: none`);
    }
    const radius = style.getPropertyValue("border-radius");
    if (radius) {
        // 方角 → 圆角：只放大 2~8px 的小圆角
        const next = radius.replace(/\b(\d+(?:\.\d+)?)px\b/g, (m, n) => (n >= 2 && n <= 8 ? (n <= 4 ? "10px" : "14px") : m));
        if (next !== radius) out.push(`border-radius: ${next}`);
    }
    return out;
}

function prefix(selectorText) {
    return selectorText.split(",").map(s => s.trim()).filter(s => s && !/^(:root|html)\b/.test(s))
        .map(s => (/^body\b/.test(s) ? "body.hk-neon" + s.slice(4) : "body.hk-neon " + s)).join(", ");
}

function convertRules(rules, out) {
    for (const rule of rules) {
        if (rule.type === CSSRule.STYLE_RULE) {
            const decls = convertStyle(rule.style);
            const selector = prefix(rule.selectorText);
            if (decls.length && selector) out.push(`${selector} { ${decls.join("; ")}; }`);
        } else if (rule.type === CSSRule.MEDIA_RULE || rule.type === CSSRule.SUPPORTS_RULE) {
            const inner = [];
            convertRules(rule.cssRules, inner);
            if (inner.length) out.push(`@${rule.type === CSSRule.MEDIA_RULE ? "media" : "supports"} ${rule.conditionText} { ${inner.join("\n")} }`);
        }
    }
}

function findSheet() {
    for (const sheet of document.styleSheets) {
        const href = decodeURIComponent(sheet.href || "");
        if (/extension\/美元杀\/extension\.css(\?|$)/.test(href)) return sheet;
    }
    return null;
}

/** 生成并插入换色层（插在主题手调样式之前，方便后者覆盖）。返回生成的规则数。 */
export function installNeonRecolor(before) {
    const build = sheet => {
        let rules;
        try { rules = sheet.cssRules; } catch (error) { return 0; }
        const out = [];
        convertRules(rules, out);
        let style = document.getElementById(STYLE_ID);
        if (!style) {
            style = document.createElement("style");
            style.id = STYLE_ID;
            if (before && before.parentNode) before.parentNode.insertBefore(style, before);
            else document.head.appendChild(style);
        }
        style.textContent = out.join("\n");
        return out.length;
    };
    const sheet = findSheet();
    if (sheet) return build(sheet);
    // extension.css 还没加载完：等它加载后再生成
    let tries = 0;
    const timer = setInterval(() => {
        const found = findSheet();
        if (found || ++tries > 40) {
            clearInterval(timer);
            if (found) build(found);
        }
    }, 250);
    return 0;
}
