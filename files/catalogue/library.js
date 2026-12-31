// 美元杀 · 图书馆
//
// 一面书墙：按分类摆在木书架上，点书脊把书抽出来，右边是这本书的封面、简介、目录和阅读进度。
// 购买、阅读、书签都走 main.js 里原来的书籍逻辑，这里只负责界面。
const STYLE_ID = "hk-library-style";
const CSS_URL = new URL("./library.css", import.meta.url).href;
const ASSET = new URL("./assets/library/", import.meta.url).href;

const CATEGORIES = [
    { id: "all", name: "全部" },
    { id: "原创", name: "原创" },
    { id: "名著", name: "名著" },
    { id: "志怪", name: "志怪" },
    { id: "经典", name: "经典" },
    { id: "诗词", name: "诗词" },
];
const DECOR = ["lamp", "plant", "globe"];

function ensureStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const link = document.createElement("link");
    link.id = STYLE_ID;
    link.rel = "stylesheet";
    link.href = CSS_URL;
    document.head.appendChild(link);
}

function el(tag, className, parent, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    if (parent) parent.appendChild(node);
    return node;
}

function button(className, parent, text, onClick) {
    const node = el("button", className, parent, text);
    node.type = "button";
    if (onClick) node.addEventListener("click", event => { event.stopPropagation(); onClick(event); });
    return node;
}

const CHAPTER_RE = /^第\s*(?:[0-9]+|[零一二三四五六七八九十百千〇两]+)\s*[章节回卷]\s*(?:[：:]|$)/;

export function parseChapters(text) {
    const list = [];
    for (const raw of String(text || "").replace(/\r/g, "").split("\n")) {
        const line = raw.trim();
        if (!line) continue;
        if (line.startsWith("## ")) list.push(line.slice(3).trim());
        else if (CHAPTER_RE.test(line)) list.push(line);
    }
    return list;
}

function formatChars(chars) {
    const n = Number(chars) || 0;
    if (n >= 10000) return "约 " + (Math.round(n / 1000) / 10) + " 万字";
    return "约 " + n + " 字";
}

/**
 * options:
 *   books: [{id,title,short,author,era,category,price,description,chapters,chars,color,style}]
 *   ownedBook(id) → bool
 *   buyBook(id) → bool
 *   getMoney() → number
 *   readBook(book) → Promise<string>
 *   openReader(id, {preview, chapter, onClose})
 *   bookmark(id) → {page,total} | null
 *   moneyIcon: url
 *   toast(message)
 */
export function openLibraryHall(options) {
    const existing = document.getElementById("haitu-library-activity");
    if (existing) return existing;
    ensureStyle();
    const books = options.books || [];
    const textCache = new Map();
    const overlay = el("div", "haitu-library-hall");
    overlay.id = "haitu-library-activity";
    const room = el("div", "hl-room", overlay);
    // 背景：窗光 + 浮尘
    const ambience = el("div", "hl-ambience", room);
    el("div", "hl-window is-left", ambience);
    el("div", "hl-window is-right", ambience);
    const dust = el("div", "hl-dust", ambience);
    for (let i = 0; i < 18; i++) {
        const mote = el("i", "", dust);
        mote.style.left = (5 + (i * 53) % 90) + "%";
        mote.style.animationDelay = (-(i * 1.7) % 12) + "s";
        mote.style.animationDuration = (9 + (i % 5) * 2) + "s";
    }

    const top = el("div", "hl-top", room);
    const brand = el("div", "hl-brand", top);
    const emblem = el("img", "hl-emblem", brand);
    emblem.src = ASSET + "emblem.svg";
    emblem.alt = "";
    emblem.draggable = false;
    const brandText = el("div", "hl-brand-text", brand);
    el("div", "hl-kicker", brandText, "BOOKS");
    el("div", "hl-title", brandText, "图书馆");
    const tabs = el("div", "hl-tabs", top);
    const wallet = el("div", "hl-wallet", top);
    const coin = el("img", "", wallet);
    coin.src = options.moneyIcon || "";
    coin.alt = "";
    const money = el("b", "", wallet, "0");
    button("hl-close", top, "×", () => close());

    const body = el("div", "hl-body", room);
    const shelves = el("div", "hl-shelves", body);
    const detail = el("div", "hl-detail", body);

    let category = "all";
    let selected = books[0] ? books[0].id : "";
    const spineNodes = new Map();

    const refreshMoney = () => { money.textContent = String(Math.floor(Number(options.getMoney()) || 0)); };

    const drawTabs = () => {
        tabs.innerHTML = "";
        for (const cat of CATEGORIES) {
            const count = cat.id === "all" ? books.length : books.filter(book => book.category === cat.id).length;
            if (!count) continue;
            const tab = button("hl-tab" + (cat.id === category ? " is-active" : ""), tabs, "", () => {
                category = cat.id;
                drawTabs();
                drawShelves();
            });
            tab.dataset.category = cat.id;
            el("span", "", tab, cat.name);
            el("small", "", tab, String(count));
        }
    };

    const makeSpine = (book, parent, index) => {
        const owned = options.ownedBook(book.id);
        const spine = button("hl-spine is-" + (book.style || "thread") + (owned ? " is-owned" : "") + (book.id === selected ? " is-selected" : ""), parent, "", () => select(book.id));
        spine.dataset.book = book.id;
        const chars = Number(book.chars) || 50000;
        const width = Math.round(Math.max(34, Math.min(64, 22 + Math.log10(chars) * 7)));
        const height = 78 + ((index * 37 + book.title.length * 11) % 18);
        spine.style.setProperty("--w", width + "px");
        spine.style.setProperty("--h", height + "%");
        spine.style.setProperty("--c", book.color || "#6b3a2a");
        el("i", "hl-spine-band is-top", spine);
        el("span", "hl-spine-title", spine, book.short || book.title);
        el("i", "hl-spine-band is-bottom", spine);
        if (owned) el("i", "hl-spine-ribbon", spine);
        spine.title = book.title;
        spineNodes.set(book.id, spine);
        return spine;
    };

    const drawShelves = () => {
        shelves.innerHTML = "";
        spineNodes.clear();
        const groups = category === "all"
            ? CATEGORIES.filter(cat => cat.id !== "all").map(cat => ({ cat, list: books.filter(book => book.category === cat.id) })).filter(group => group.list.length)
            : [{ cat: CATEGORIES.find(cat => cat.id === category), list: books.filter(book => book.category === category) }];
        let decorIndex = 0;
        groups.forEach((group, groupIndex) => {
            const shelf = el("div", "hl-shelf", shelves);
            el("div", "hl-shelf-label", shelf, group.cat.name);
            const row = el("div", "hl-shelf-row", shelf);
            group.list.forEach((book, index) => makeSpine(book, row, index + groupIndex * 3));
            if (group.list.length < 6) {
                const decor = el("img", "hl-decor is-" + DECOR[decorIndex % DECOR.length], row);
                decor.src = ASSET + DECOR[decorIndex % DECOR.length] + ".svg";
                decor.alt = "";
                decor.draggable = false;
                decorIndex++;
            }
            el("div", "hl-plank", shelf);
        });
    };

    const loadText = book => {
        if (!textCache.has(book.id)) textCache.set(book.id, Promise.resolve(options.readBook(book)).then(text => String(text || "")).catch(() => ""));
        return textCache.get(book.id);
    };

    const drawCover = (book, parent) => {
        const cover = el("div", "hl-cover is-" + (book.style || "thread"), parent);
        cover.style.setProperty("--c", book.color || "#6b3a2a");
        if (book.style === "modern") {
            el("div", "hl-cover-glow", cover);
            el("div", "hl-cover-modern-title", cover, book.short || book.title);
            el("div", "hl-cover-modern-sub", cover, book.title.replace(book.short || "", "") || book.author || "");
        } else {
            const label = el("div", "hl-cover-label", cover);
            el("span", "", label, book.title);
            for (let i = 0; i < 4; i++) el("i", "hl-cover-stitch", cover).style.top = (14 + i * 24) + "%";
        }
        el("div", "hl-cover-seal", cover, book.category);
        return cover;
    };

    const drawDetail = () => {
        const book = books.find(item => item.id === selected);
        detail.innerHTML = "";
        if (!book) return;
        const owned = options.ownedBook(book.id);
        detail.dataset.book = book.id;
        const head = el("div", "hl-detail-head", detail);
        drawCover(book, head);
        const meta = el("div", "hl-detail-meta", head);
        el("div", "hl-detail-title", meta, book.title);
        el("div", "hl-detail-author", meta, [book.author, book.era].filter(Boolean).join(" · "));
        el("div", "hl-detail-desc", meta, book.description || "");
        const stats = el("div", "hl-detail-stats", meta);
        el("span", "", stats, (Number(book.chapters) || 0) + " 章");
        el("span", "", stats, formatChars(book.chars));
        el("span", owned ? "is-owned" : "", stats, owned ? "已收藏" : book.price + " 美元");

        const mark = owned ? options.bookmark(book.id) : null;
        if (mark && Number(mark.total) > 0) {
            const progress = el("div", "hl-progress", detail);
            const ratio = Math.max(0, Math.min(1, (Number(mark.page) + 1) / Number(mark.total)));
            const bar = el("div", "hl-progress-bar", progress);
            el("i", "", bar).style.width = Math.round(ratio * 100) + "%";
            el("span", "", progress, "书签 · 第 " + (Number(mark.page) + 1) + " / " + mark.total + " 页");
        }

        const actions = el("div", "hl-actions", detail);
        if (owned) {
            button("hl-btn is-primary", actions, mark ? "继续阅读" : "开始阅读", () => options.openReader(book.id, { onClose: refreshAll }));
        } else {
            const buy = button("hl-btn is-primary", actions, "购买 · " + book.price + " 美元", () => {
                if (options.buyBook(book.id)) refreshAll();
            });
            if ((Number(options.getMoney()) || 0) < book.price) buy.classList.add("is-poor");
            button("hl-btn", actions, "试读第一章", () => options.openReader(book.id, { preview: true, onClose: refreshAll }));
        }

        const toc = el("div", "hl-toc", detail);
        const tocHead = el("div", "hl-toc-head", toc);
        el("span", "", tocHead, "目录");
        const tocCount = el("small", "", tocHead, "");
        const list = el("div", "hl-toc-list is-loading", toc);
        el("div", "hl-toc-empty", list, "正在取书……");
        loadText(book).then(text => {
            if (selected !== book.id || !list.isConnected) return;
            const chapters = parseChapters(text);
            list.classList.remove("is-loading");
            list.innerHTML = "";
            tocCount.textContent = chapters.length ? chapters.length + " 章" : "";
            if (!chapters.length) {
                el("div", "hl-toc-empty", list, text ? "正文" : "书籍内容读取失败");
                return;
            }
            const shown = chapters.slice(0, 400);
            shown.forEach((name, index) => {
                const locked = !owned && index > 0;
                const item = button("hl-toc-item" + (locked ? " is-locked" : ""), list, "", () => {
                    if (locked) { options.toast("购买后可以从任意章节读起。"); return; }
                    options.openReader(book.id, { preview: !owned, chapter: index, onClose: refreshAll });
                });
                el("b", "", item, String(index + 1).padStart(2, "0"));
                el("span", "", item, name);
            });
        });
    };

    const select = id => {
        selected = id;
        spineNodes.forEach((node, key) => node.classList.toggle("is-selected", key === id));
        drawDetail();
    };

    const refreshAll = () => {
        if (!overlay.isConnected) return;
        refreshMoney();
        drawShelves();
        drawDetail();
    };

    const onEconomy = () => refreshMoney();
    const onKey = event => {
        if (event.key !== "Escape" || document.getElementById("haitu-book-reader")) return;
        event.preventDefault();
        close();
    };
    const close = () => {
        window.removeEventListener("haitu-economy-change", onEconomy);
        window.removeEventListener("keydown", onKey);
        overlay.remove();
    };
    window.addEventListener("haitu-economy-change", onEconomy);
    window.addEventListener("keydown", onKey);
    overlay.addEventListener("click", event => { if (event.target === overlay) close(); });

    drawTabs();
    refreshMoney();
    drawShelves();
    drawDetail();
    document.body.appendChild(overlay);
    overlay.haituClose = close;
    return overlay;
}
