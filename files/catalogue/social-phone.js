import { releasePosts } from "./release-posts.js";

// 美元杀 · 社交（手机界面）
//
// 一部手机：消息 / 通讯录 / 朋友圈 三个标签，点开联系人在手机里进入聊天；
// 手机旁边是当前联系人的名片（好感、资金、每局产出、简介）。
// 数据、发言、送礼都走原来的 virtualAccManager 与 main.js 里的送礼逻辑，这里只负责界面。
const STYLE_ID = "hk-social-phone-style";
const CSS_URL = new URL("./social-phone.css", import.meta.url).href;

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

const pad = value => String(value).padStart(2, "0");
const clock = time => { const d = new Date(time); return pad(d.getHours()) + ":" + pad(d.getMinutes()); };

function ago(time) {
    const minutes = Math.max(1, Math.round((Date.now() - time) / 60000));
    if (minutes < 60) return minutes + " 分钟前";
    const hours = Math.round(minutes / 60);
    return hours < 24 ? hours + " 小时前" : "昨天";
}

function shortTime(time) {
    if (!time) return "";
    const d = new Date(time), now = new Date();
    if (d.toDateString() === now.toDateString()) return clock(time);
    return (d.getMonth() + 1) + "/" + d.getDate();
}

const ICON = {
    chat: '<path d="M4 5h16v11H9l-5 4z"/>',
    contacts: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.6 6.5-5.6s5.9 2 6.5 5.6"/><path d="M16 4.6a3.4 3.4 0 0 1 0 6.6M18 14.6c2 .7 3.2 2.5 3.5 5.4"/>',
    moments: '<circle cx="12" cy="12" r="9"/><path d="M12 3v9l6.4 6.4M12 12H3.2M12 12l-6.4 6.4"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    smile: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5c1.8 2 5.2 2 7 0"/><path d="M9 9.5h.01M15 9.5h.01"/>',
    gift: '<rect x="3.5" y="9" width="17" height="11" rx="1.5"/><path d="M2.5 9h19v-3.5h-19zM12 5.5V20"/><path d="M12 5.5C10 2 6.5 3 7.5 5.5M12 5.5c2-3.5 5.5-2.5 4.5 0"/>',
    heart: '<path d="M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.6 4.2 4.2 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>',
    send: '<path d="M4 12l16-8-6 16-2.5-6.5z"/>',
};

function icon(name, className = "") {
    const span = el("span", "hp-icon " + className);
    span.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICON[name] || "") + "</svg>";
    return span;
}

/**
 * @param {object} options
 * @param {HTMLElement} options.host
 * @param {object} options.manager virtualAccManager
 * @param {string} options.selfName
 * @param {(node: HTMLElement) => void} options.paintSelf
 * @param {(account) => string} options.displayName
 * @param {(value) => string} options.attitudeText
 * @param {(value) => string} options.attitudeColor
 * @param {(account) => void} options.onGift
 * @param {(id: string) => void} [options.onOpenChat]
 * @param {() => void} [options.onCloseChat]
 * @param {(accounts) => void} [options.onAccounts]
 */
export function createSocialPhone(options) {
    ensureStyle();
    const { host, manager } = options;
    const root = el("div", "hp-social", host);
    const state = { tab: "chats", chat: "", focus: "", loading: true };
    const emojiList = ["🙂", "😄", "😎", "👍", "🔥", "🎉", "❤️", "🤝"];

    // ---- 手机
    const phone = el("div", "hp-phone", root);
    el("div", "hp-phone-glow", phone);
    const device = el("div", "hp-device", phone);
    const status = el("div", "hp-status", device);
    const statusTime = el("b", "", status, clock(Date.now()));
    el("div", "hp-notch", status);
    el("span", "hp-status-right", status, "5G ▮▮▮ 86%");
    const screen = el("div", "hp-screen", device);

    const home = el("div", "hp-view hp-home", screen);
    const appbar = el("div", "hp-appbar", home);
    const appTitle = el("b", "", appbar);
    const homeBody = el("div", "hp-body", home);
    const tabbar = el("div", "hp-tabbar", home);
    const tabButtons = new Map();
    for (const [key, label, glyph] of [["chats", "消息", "chat"], ["contacts", "通讯录", "contacts"], ["moments", "朋友圈", "moments"]]) {
        const tab = button("hp-tab", tabbar, "", () => { state.tab = key; renderHome(); });
        tab.appendChild(icon(glyph));
        el("span", "hp-tab-label", tab, label);
        tabButtons.set(key, tab);
    }

    const chatView = el("div", "hp-view hp-chat", screen);
    const sheetHost = el("div", "hp-sheet-host", device);
    sheetHost.addEventListener("click", event => {
        if (event.target === sheetHost) sheetHost.querySelector(".haitu-social-gift-close")?.click();
    });
    el("div", "hp-home-indicator", device);

    // ---- 名片
    const side = el("div", "hp-side", root);

    const accounts = () => {
        try { return manager.getAccounts() || []; } catch (error) { return []; }
    };
    const find = id => accounts().find(item => item.id === id) || null;

    function avatar(parent, account, className = "") {
        const node = el("div", "hp-avatar " + className, parent);
        if (account === "self") {
            node.classList.add("is-self");
            try { options.paintSelf?.(node); } catch (error) { }
            if (!node.style.backgroundImage) node.textContent = String(options.selfName || "我").slice(0, 1);
        } else if (account && account.portraitUrl) {
            node.classList.add("is-round");
            node.style.backgroundImage = 'url("' + account.portraitUrl + '")';
        } else {
            node.textContent = (options.displayName(account) || "?").slice(0, 1);
        }
        return node;
    }

    function lastMessage(id) {
        try {
            const list = manager.getMessages(id) || [];
            return list[list.length - 1] || null;
        } catch (error) { return null; }
    }

    function attitudeChip(parent, account) {
        const value = Number(account.attitude) || 0;
        const chip = el("span", "hp-attitude", parent, "好感 " + options.attitudeText(value));
        const color = options.attitudeColor(value);
        if (color) chip.style.setProperty("--c", color);
        if (value < 0) chip.classList.add("is-red");
        return chip;
    }

    // ---- 首页三个标签
    function renderHome() {
        const list = accounts();
        options.onAccounts?.(list);
        const unread = list.reduce((sum, item) => sum + (item.unread || 0), 0);
        for (const [key, tab] of tabButtons) {
            tab.classList.toggle("is-active", key === state.tab);
            tab.querySelector(".hp-badge")?.remove();
            if (key === "chats" && unread) el("span", "hp-badge", tab, unread > 99 ? "99+" : String(unread));
        }
        appTitle.textContent = { chats: "消息", contacts: "通讯录", moments: "朋友圈" }[state.tab] + (state.tab === "chats" && unread ? "（" + unread + "）" : "");
        home.dataset.tab = state.tab;
        homeBody.replaceChildren();
        homeBody.scrollTop = 0;
        if (state.loading) {
            el("div", "hp-empty", homeBody, "正在加载…");
            return;
        }
        if (!list.length && state.tab !== "moments") {
            el("div", "hp-empty", homeBody, "暂无社交账号");
            return;
        }
        if (state.tab === "chats") renderChats(list);
        else if (state.tab === "contacts") renderContacts(list);
        else renderMoments();
    }

    function renderChats(list) {
        const rows = list.map(account => ({ account, last: lastMessage(account.id) }))
            .sort((a, b) => (b.account.unread || 0) - (a.account.unread || 0) || ((b.last && b.last.at) || 0) - ((a.last && a.last.at) || 0));
        for (const { account, last } of rows) {
            const row = button("hp-row", homeBody, "", () => openChat(account.id));
            row.classList.toggle("is-focus", account.id === state.focus);
            const wrap = el("div", "hp-avatar-wrap", row);
            avatar(wrap, account);
            if (account.unread) el("span", "hp-dot", wrap, account.unread > 9 ? "9+" : String(account.unread));
            const main = el("div", "hp-row-main", row);
            const top = el("div", "hp-row-top", main);
            el("b", "hp-row-name", top, options.displayName(account));
            el("span", "hp-row-time", top, last ? shortTime(last.at) : "");
            const preview = last ? (last.who === "self" ? "我：" : "") + String(last.text || "") : (account.known ? "已结识 · 打个招呼吧" : "未结识 · 点开聊聊");
            el("div", "hp-row-preview", main, preview);
        }
    }

    function renderContacts(list) {
        const known = list.filter(item => item.known);
        const strangers = list.filter(item => !item.known);
        const section = (title, items) => {
            if (!items.length) return;
            el("div", "hp-section", homeBody, title + " · " + items.length);
            for (const account of items) {
                const row = button("hp-row hp-contact", homeBody, "", () => { state.focus = account.id; renderSide(); renderHome(); });
                row.classList.toggle("is-focus", account.id === state.focus);
                avatar(el("div", "hp-avatar-wrap", row), account);
                const main = el("div", "hp-row-main", row);
                el("b", "hp-row-name", main, options.displayName(account));
                const meta = el("div", "hp-row-meta", main);
                attitudeChip(meta, account);
                el("span", "hp-row-sub", meta, account.gender || "");
            }
        };
        section("已结识", known);
        section("未结识", strangers);
    }

    // 保留朋友圈原节点，返回时不用重新加载动态或重置滚动位置。
    let closeDeveloperFeed = null;
    function openDeveloperFeed(origin) {
        if (closeDeveloperFeed || state.chat) return;
        const view = el("div", "hp-view hp-dev-feed", screen);
        const bar = el("div", "hp-chatbar", view);
        const back = button("hp-back", bar, "", () => closeDeveloperFeed?.());
        back.appendChild(icon("back"));
        back.setAttribute("aria-label", "返回朋友圈");
        el("div", "hp-avatar hp-release-logo is-small", bar, "$");
        const title = el("div", "hp-chat-title", bar);
        el("b", "", title, "美元杀开发组");
        el("span", "", title, "全部朋友圈 · " + releasePosts.length + " 条");
        const body = el("div", "hp-body", view);
        body.tabIndex = 0;
        for (const post of releasePosts) {
            const entry = el("div", "hp-dev-entry", body);
            el("div", "hp-dev-date", entry, post.date);
            renderReleaseText(entry, post);
        }
        home.style.visibility = "hidden";
        closeDeveloperFeed = () => {
            view.remove();
            home.style.visibility = "";
            closeDeveloperFeed = null;
            origin.focus({preventScroll: true});
        };
        view.addEventListener("keydown", event => {
            if (event.key !== "Escape") return;
            event.stopPropagation();
            closeDeveloperFeed?.();
        });
        back.focus({preventScroll: true});
    }

    function renderReleaseText(main, post) {
        el("div", "hp-release-title", main, "新版本更新 · v" + post.version);
        el("div", "hp-post-text", main, post.text);
    }

    function renderRelease(post, parent, pinned) {
        const card = el("div", "hp-post hp-release", parent);
        const face = button("hp-avatar hp-release-logo", card, "$", () => openDeveloperFeed(face));
        face.title = "查看美元杀开发组的全部朋友圈";
        face.setAttribute("aria-label", face.title);
        const main = el("div", "hp-post-main", card);
        const head = el("div", "hp-release-head", main);
        const author = button("hp-post-name", head, "美元杀开发组", () => openDeveloperFeed(author));
        author.title = face.title;
        if (pinned) el("span", "hp-release-pin", head, "置顶");
        renderReleaseText(main, post);
        el("div", "hp-post-foot", main, post.date);
    }

    function renderReleases() {
        if (!releasePosts.length) return;
        renderRelease(releasePosts[0], homeBody, true);
        if (releasePosts.length === 1) return;
        const history = el("details", "hp-release-history", homeBody);
        el("summary", "", history, "往期更新（" + (releasePosts.length - 1) + "）");
        history.addEventListener("toggle", () => {
            if (!history.open || history.children.length > 1) return;
            for (const post of releasePosts.slice(1)) renderRelease(post, history, false);
        });
    }

    function renderMoments() {
        const cover = el("div", "hp-cover", homeBody);
        el("div", "hp-cover-art", cover);
        const me = el("div", "hp-cover-me", cover);
        el("b", "", me, options.selfName || "我");
        avatar(me, "self", "is-large");
        renderReleases();
        let moments = [];
        try { moments = typeof manager.getMoments === "function" ? manager.getMoments() : []; } catch (error) { moments = []; }
        if (!moments.length && !releasePosts.length) {
            el("div", "hp-empty", homeBody, "朋友圈暂时没有新动态");
            return;
        }
        for (const moment of moments) {
            const account = moment.account || find(moment.accountId);
            if (!account) continue;
            const post = el("div", "hp-post", homeBody);
            const face = avatar(post, account);
            face.addEventListener("click", () => { state.focus = account.id; renderSide(); });
            const main = el("div", "hp-post-main", post);
            const name = button("hp-post-name", main, options.displayName(account), () => { state.focus = account.id; renderSide(); });
            name.title = "查看名片";
            el("div", "hp-post-text", main, moment.text);
            if (moment.photo && account.portraitUrl) {
                const photo = el("div", "hp-post-photo", main);
                photo.style.backgroundImage = 'url("' + account.portraitUrl + '")';
            }
            const foot = el("div", "hp-post-foot", main);
            el("span", "", foot, ago(moment.at));
            button("hp-post-chat", foot, "发消息", () => openChat(account.id));
            if (moment.likes && moment.likes.length) {
                const likes = el("div", "hp-post-likes", main);
                likes.appendChild(icon("heart"));
                el("span", "", likes, moment.likes.join("、"));
            }
        }
    }

    // ---- 聊天
    function openChat(id) {
        const account = find(id);
        if (!account) return;
        try { manager.markRead(id); } catch (error) { }
        closeDeveloperFeed?.();
        const switching = state.chat !== id;
        state.chat = id;
        state.focus = id;
        options.onOpenChat?.(id);
        screen.classList.add("is-chatting");
        renderChat(switching);
        renderSide();
        renderHome();
    }

    function closeChat() {
        if (!state.chat) return;
        state.chat = "";
        sheetHost.replaceChildren();
        screen.classList.remove("is-chatting");
        options.onCloseChat?.();
        renderHome();
        renderSide();
    }

    function renderChat(resetScroll = true) {
        const account = find(state.chat);
        if (!account) { closeChat(); return; }
        const body = chatView.querySelector(".hp-messages");
        const keep = body && !resetScroll && body.scrollHeight - body.scrollTop - body.clientHeight > 40 ? body.scrollTop : null;
        chatView.replaceChildren();
        const bar = el("div", "hp-chatbar", chatView);
        const back = button("hp-back", bar, "", closeChat);
        back.appendChild(icon("back"));
        back.setAttribute("aria-label", "返回");
        const title = el("div", "hp-chat-title", bar);
        el("b", "", title, options.displayName(account));
        el("span", "", title, account.known ? "已结识" : "未结识");
        attitudeChip(bar, account);

        const messages = el("div", "hp-messages", chatView);
        let list = [];
        try { list = manager.getMessages(account.id) || []; } catch (error) { list = []; }
        if (!list.length) el("div", "hp-empty", messages, "还没有聊天记录，选一句下面的话打个招呼吧");
        let lastAt = 0;
        for (const message of list) {
            if (message.at && message.at - lastAt > 5 * 60000) el("div", "hp-stamp", messages, shortTime(message.at) === clock(message.at) ? clock(message.at) : shortTime(message.at) + " " + clock(message.at));
            lastAt = message.at || lastAt;
            const self = message.who === "self";
            const line = el("div", "hp-msg " + (self ? "is-self" : "is-them"), messages);
            avatar(line, self ? "self" : account, "is-small");
            el("div", "hp-bubble", line, String(message.text || ""));
        }
        requestAnimationFrame(() => { messages.scrollTop = keep === null ? messages.scrollHeight : keep; });

        let replies = [];
        try { replies = manager.getOptions(account.id) || []; } catch (error) { replies = []; }
        const quick = el("div", "hp-quick", chatView);
        if (!replies.length) el("div", "hp-quick-empty", quick, "该账号暂无预设消息");
        for (const option of replies) {
            button("hp-quick-chip", quick, option.text, () => {
                const result = manager.sendOption(account.id, option.id);
                if (!result || !result.success) return;
                try { manager.markRead(account.id); } catch (error) { }
                refresh();
            });
        }
        const inputbar = el("div", "hp-inputbar", chatView);
        const emoji = button("hp-tool", inputbar, "", () => {
            const pick = emojiList[Math.floor(Math.random() * emojiList.length)];
            const result = manager.sendEmoji(account.id, pick);
            if (!result || !result.success) return;
            try { manager.markRead(account.id); } catch (error) { }
            refresh();
        });
        emoji.appendChild(icon("smile"));
        emoji.title = "发送表情";
        el("div", "hp-input-hint", inputbar, replies.length ? "点上方的快捷回复发送" : "暂无可发送的内容");
        const gift = button("hp-tool is-gift", inputbar, "", () => options.onGift?.(account));
        gift.appendChild(icon("gift"));
        gift.title = "送礼";
    }

    // ---- 名片
    function renderSide() {
        side.replaceChildren();
        const account = find(state.focus || state.chat);
        if (!account) {
            const list = accounts();
            const card = el("div", "hp-card is-self", side);
            el("div", "hp-card-kicker", card, "MY PROFILE · 我的名片");
            const head = el("div", "hp-card-head", card);
            avatar(head, "self", "is-large");
            const name = el("div", "hp-card-name", head);
            el("b", "", name, options.selfName || "我");
            el("span", "", name, "美元杀 · 社交");
            const stats = el("div", "hp-card-stats", card);
            const stat = (value, label) => { const box = el("div", "hp-stat", stats); el("b", "", box, String(value)); el("span", "", box, label); };
            stat(list.length, "联系人");
            stat(list.filter(item => item.known).length, "已结识");
            stat(list.reduce((sum, item) => sum + (item.unread || 0), 0), "未读");
            el("div", "hp-card-tip", card, "在手机里点开联系人即可聊天、发表情和送礼；好感达到 100 即可结识对方并获得奖励。");
            return;
        }
        const card = el("div", "hp-card", side);
        const portrait = el("div", "hp-card-portrait", card);
        const face = el("div", "hp-card-face", portrait);
        if (account.portraitUrl) face.style.backgroundImage = 'url("' + account.portraitUrl + '")';
        else { face.classList.add("is-letter"); face.textContent = options.displayName(account).slice(0, 1); }
        const title = el("div", "hp-card-title", portrait);
        el("div", "hp-card-kicker", title, account.known ? "已结识 · BONDED" : "未结识 · STRANGER");
        el("b", "", title, options.displayName(account));
        el("span", "", title, "昵称 " + (account.nickName || "-") + (account.known && account.realName && account.realName !== "???" ? " · 真名 " + account.realName : ""));
        const value = Number(account.attitude) || 0;
        const meter = el("div", "hp-meter" + (value < 0 ? " is-red" : ""), card);
        const meterHead = el("div", "hp-meter-head", meter);
        el("span", "", meterHead, "好感度");
        el("b", "", meterHead, options.attitudeText(value) + " / 100");
        el("i", "", el("div", "hp-meter-track", meter)).style.width = Math.max(0, Math.min(100, value)) + "%";
        const grid = el("div", "hp-card-grid", card);
        const cell = (label, text) => { const box = el("div", "hp-cell", grid); el("span", "", box, label); el("b", "", box, text); };
        cell("性别", account.gender || "未知");
        cell("资金", String(account.money || 0));
        cell("每局产出", String(account.output || "未知").replace(/^每局产出[:：]\s*/, ""));
        el("div", "hp-card-intro", card, account.intro || "");
        const actions = el("div", "hp-card-actions", card);
        button("hp-btn is-primary", actions, state.chat === account.id ? "正在聊天" : "发消息", () => openChat(account.id)).disabled = state.chat === account.id;
        button("hp-btn", actions, "送礼", () => { if (state.chat !== account.id) openChat(account.id); options.onGift?.(find(account.id)); });
    }

    function refresh() {
        if (!root.isConnected) return;
        statusTime.textContent = clock(Date.now());
        if (!closeDeveloperFeed) renderHome();
        if (state.chat) renderChat(false);
        renderSide();
    }

    renderHome();
    renderSide();

    return {
        root,
        sheetHost,
        refresh,
        openChat,
        closeChat,
        setLoading(loading) { state.loading = !!loading; refresh(); },
        get activeChat() { return state.chat; },
    };
}
