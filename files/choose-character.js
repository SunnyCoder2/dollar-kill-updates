import { lib, game, ui, _status, get } from "./engine.js";

const extensionName = "美元杀";
const freeChoosePageSize = 20;

const isHideUnownedEnabled = () => {
    if (typeof game.getExtensionConfig !== "function") {
        return false;
    }
    return game.getExtensionConfig(extensionName, "haitu_hideUnownedCharacter") === true;
};

const getConfiguredOwnedNames = () => {
    if (typeof game.getExtensionConfig !== "function") {
        return [];
    }
    const configured = game.getExtensionConfig(extensionName, "haitu_ownedCharacters");
    return Array.isArray(configured) ? configured : [];
};

const getRecordedOwnedNames = () => {
    const toolkit = game.haituGalleryDraw || lib.haituGalleryDraw;
    const saved = toolkit && typeof toolkit.getSaved === "function" ? toolkit.getSaved() : [];
    return Array.from(new Set([...(Array.isArray(saved) ? saved : []), ...getConfiguredOwnedNames()]))
        .filter(name => typeof name === "string" && name);
};

const getOwnedNames = () => {
    return getRecordedOwnedNames().filter(name => !!lib.character[name]);
};
game.getOwnedNames = getOwnedNames;

const getCharacterStarCount = name => {
    const toolkit = game.haituGalleryDraw || lib.haituGalleryDraw;
    if (!toolkit || typeof toolkit.getStarCount !== "function") {
        return 0;
    }
    const star = Number(toolkit.getStarCount(name) || 0);
    if (!Number.isFinite(star)) {
        return 0;
    }
    return Math.max(0, Math.min(6, Math.floor(star)));
};

const getCharacterRarityMeta = name => {
    const toolkit = game.haituGalleryDraw || lib.haituGalleryDraw;
    let rarityKey = "common";
    if (toolkit && typeof toolkit.getRarity === "function") {
        rarityKey = toolkit.getRarity(name) || "common";
    } else {
        const rarity = (lib.rank && lib.rank.rarity) || {};
        if (Array.isArray(rarity.legend) && rarity.legend.includes(name)) {
            rarityKey = "legend";
        } else if (Array.isArray(rarity.epic) && rarity.epic.includes(name)) {
            rarityKey = "epic";
        } else if (Array.isArray(rarity.rare) && rarity.rare.includes(name)) {
            rarityKey = "rare";
        } else if (Array.isArray(rarity.junk) && rarity.junk.includes(name)) {
            rarityKey = "junk";
        }
    }
    if (rarityKey === "common") {
        rarityKey = "junk";
    }
    const labelMap = {
        legend: "传说",
        epic: "史诗",
        rare: "精品",
        junk: "普通",
    };
    return {
        key: labelMap[rarityKey] ? rarityKey : "junk",
        label: labelMap[rarityKey] || "普通",
    };
};

const getStandardNames = () => {
    const standardPack = lib.characterPack && lib.characterPack.standard;
    if (!standardPack || typeof standardPack !== "object") {
        return [];
    }
    return Object.keys(standardPack).filter(name => !!lib.character[name]);
};
game.getStandardNames = getStandardNames;

const shuffle = names => {
    const result = names.slice(0);
    for (let index = result.length - 1; index > 0; index--) {
        const targetIndex = Math.floor(Math.random() * (index + 1));
        [result[index], result[targetIndex]] = [result[targetIndex], result[index]];
    }
    return result;
};
game.shuffle = shuffle;

const isUsableCharacter = name => {
    if (!lib.character[name]) {
        return false;
    }
    if (lib.filter && typeof lib.filter.characterDisabled === "function" && lib.filter.characterDisabled(name)) {
        return false;
    }
    return true;
};
game.isUsableCharacter = isUsableCharacter;

// 选将按钮只接受能取到 hp 的真实武将；否则无名杀在 create.button 里
// 会用 undefined 调 get.numStr 而抛 "Cannot read properties of undefined (reading 'toString')"。
const isValidCharacterButton = name => {
    if (typeof name !== "string" || !name) {
        return false;
    }
    const info = typeof get.character === "function" ? get.character(name) : null;
    return Boolean(info && !info.isNull && typeof info.hp === "number");
};
const filterValidCharacterButtons = list => {
    if (!Array.isArray(list)) {
        return list;
    }
    return list.filter(item => typeof item === "string" && isValidCharacterButton(item));
};

const isCharacterBanned = name => {
    const banToolkit = game.haituBanToolkit || lib.haituBanToolkit;
    if (!banToolkit || typeof banToolkit.isCharacterBanned !== "function") {
        return false;
    }
    return !!banToolkit.isCharacterBanned(name);
};
game.isCharacterBanned = isCharacterBanned;

const getUsableNonStandardNames = () => {
    const standardSet = new Set(getStandardNames());
    return Object.keys(lib.character || {}).filter(name => !standardSet.has(name) && isUsableCharacter(name));
};
game.getUsableNonStandardNames = getUsableNonStandardNames;

const getCurrentChooseCharacterPlayer = () => {
    let current = _status.event;
    for (let depth = 0; current && depth < 10; depth++) {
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
game.getCurrentChooseCharacterPlayer = getCurrentChooseCharacterPlayer;

const shouldAllowStandardFallbackForCurrentChooser = () => {
    const chooser = getCurrentChooseCharacterPlayer();
    if (!chooser) {
        return true;
    }
    return chooser === game.me || (typeof chooser.isUnderControl === "function" && chooser.isUnderControl());
};
game.shouldAllowStandardFallbackForCurrentChooser = shouldAllowStandardFallbackForCurrentChooser;

const isBannedForStartPool = (name, chooser) => {
    const banToolkit = game.haituBanToolkit || lib.haituBanToolkit;
    if (!banToolkit || typeof banToolkit.isBannedForPool !== "function") {
        return false;
    }
    return banToolkit.isBannedForPool(name, chooser);
};
game.isBannedForStartPool = isBannedForStartPool;

const buildStartCandidates = (count, options = {}) => {
    const allowStandardFallback = options.allowStandardFallback !== false;
    const required = Math.max(1, Number.isFinite(Number(count)) ? Math.floor(Number(count)) : 1);
    const chooser = options.chooser || getCurrentChooseCharacterPlayer();
    const standardSet = new Set(getStandardNames());
    const owned = shuffle(getOwnedNames().filter(name => {
        if (!isUsableCharacter(name) || isBannedForStartPool(name, chooser)) {
            return false;
        }
        return allowStandardFallback || !standardSet.has(name);
    }));
    const ownedSet = new Set(owned);
    const standard = allowStandardFallback
        ? shuffle(getStandardNames().filter(name => {
            if (ownedSet.has(name) || !isUsableCharacter(name) || isBannedForStartPool(name, chooser)) {
                return false;
            }
            return true;
        }))
        : [];
    const nonStandard = shuffle(getUsableNonStandardNames().filter(name => {
        return !ownedSet.has(name) && !isBannedForStartPool(name, chooser);
    }));

    const picked = owned.slice(0, required)
        .concat(standard.slice(0, Math.max(0, required - owned.length)));
    if (picked.length < required) {
        const pickedSet = new Set(picked);
        picked.push(...nonStandard.filter(name => !pickedSet.has(name)).slice(0, required - picked.length));
    }
    return picked;
};
game.buildStartCandidates = buildStartCandidates;

const isChooseCharacterEvent = () => {
    let current = _status.event;
    for (let depth = 0; current && depth < 10; depth++) {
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

const isInsideOfficialMenu = node => {
    if (!node) {
        return false;
    }
    if (typeof node.closest === "function" && node.closest(".menu-container, .new-menu-container, .popup-container")) {
        return true;
    }
    const menuContainers = [ui.menuContainer, ui.connectMenuContainer].filter(Boolean);
    return menuContainers.some(container => typeof container.contains === "function" && container.contains(node));
};

const isChooseCharacterUIActive = dialog => {
    const arena = ui.arena || document.getElementById("arena");
    if (!arena || !arena.classList || !arena.classList.contains("choose-character")) {
        return false;
    }
    return !isInsideOfficialMenu(dialog);
};

const clearChooseDialogPresentation = dialog => {
    if (!dialog || !dialog.classList || dialog.classList.contains("haitu-dollar-free-choose-dialog")) {
        return;
    }
    dialog.classList.remove("haitu-dollar-choose-dialog", "haitu-dollar-start-choose-dialog");
    const content = dialog.content || dialog;
    if (!content || typeof content.querySelectorAll !== "function") {
        return;
    }
    for (const notice of content.querySelectorAll(".haitu-dollar-choose-notice")) {
        notice.remove();
    }
};

const decorateCharacterButtons = dialog => {
    if (!dialog || typeof dialog.querySelectorAll !== "function") {
        return;
    }
    // Remove stale markers first to avoid orphan nodes after dialog/button re-renders.
    for (const marker of dialog.querySelectorAll(
        ".haitu-dollar-character-source, .haitu-dollar-character-stars, .haitu-dollar-character-rarity"
    )) {
        marker.remove();
    }

    const ownedSet = new Set(getOwnedNames());
    const standardSet = new Set(getStandardNames());
    for (const button of dialog.querySelectorAll(".button.character")) {
        const name = button.link;
        if (typeof name !== "string" || !name) {
            continue;
        }
        button.setAttribute("data-character-id", name);
        if (isHideUnownedEnabled()) {
            // 真实模式使用扩展自己的悬浮窗，关闭无名杀原生武将提示。
            button._hoverfunc = null;
            button._customintro = null;
            button._poppedfunc = null;
            button._nopup = true;
        }
        // Guard against non-card utility nodes that may carry character class.
        if (!button.querySelector(".name")) {
            continue;
        }
        const isOwned = ownedSet.has(name);
        const isStandard = standardSet.has(name);
        button.classList.toggle("haitu-dollar-owned-character", isOwned);
        button.classList.toggle("haitu-dollar-unowned-character", !isOwned);
        button.classList.toggle("haitu-dollar-standard-character", !isOwned && isStandard);
        let badge = button.querySelector(".haitu-dollar-character-source");
        if (!badge) {
            badge = document.createElement("span");
            badge.className = "haitu-dollar-character-source";
            button.appendChild(badge);
        }
        badge.textContent = isOwned ? "已拥有" : "未拥有";

        const rarity = getCharacterRarityMeta(name);
        let rarityNode = button.querySelector(".haitu-dollar-character-rarity");
        if (!rarityNode) {
            rarityNode = document.createElement("span");
            rarityNode.className = "haitu-dollar-character-rarity";
            button.appendChild(rarityNode);
        }
        rarityNode.className = "haitu-gallery-rarity haitu-gallery-rarity-" + rarity.key + " haitu-dollar-character-rarity";
        rarityNode.textContent = rarity.label;

        let starWrap = button.querySelector(".haitu-dollar-character-stars");
        if (!starWrap) {
            starWrap = document.createElement("span");
            starWrap.className = "haitu-dollar-character-stars";
            button.appendChild(starWrap);
        }
        const activeStars = getCharacterStarCount(name);
        starWrap.textContent = "";
        for (let i = 0; i < 6; i++) {
            const starNode = document.createElement("span");
            starNode.className = "haitu-dollar-character-star" + (i < activeStars ? " active" : "");
            starNode.textContent = "★";
            starWrap.appendChild(starNode);
        }
    }
};

const updateOptionalSettingVisibility = dialog => {
    if (!dialog) {
        return;
    }
    const content = dialog.content || dialog;
    if (!content || typeof content.querySelectorAll !== "function") {
        return;
    }
    const isTargetTitle = node => {
        const text = (node && node.textContent ? node.textContent : "").trim();
        return text === "选择座位" || text === "选择身份";
    };
    const settingNodes = Array.from(content.querySelectorAll(".add-setting"));
    const titleNodes = settingNodes.filter(isTargetTitle);

    for (const titleNode of titleNodes) {
        const sectionNodes = [];
        let cursor = titleNode.nextElementSibling;
        while (cursor) {
            if (cursor.classList && cursor.classList.contains("add-setting") && isTargetTitle(cursor)) {
                break;
            }
            sectionNodes.push(cursor);
            cursor = cursor.nextElementSibling;
        }

        const visibleSectionNodes = sectionNodes.filter(node => {
            if (!node || !node.style) {
                return true;
            }
            if (node.style.display === "none") {
                return false;
            }
            if (node.classList && node.classList.contains("hidden")) {
                return false;
            }
            return true;
        });

        const hasChoices = visibleSectionNodes.some(sectionNode => {
            if (!sectionNode || typeof sectionNode.querySelectorAll !== "function") {
                return false;
            }
            const choices = Array.from(sectionNode.querySelectorAll(".tdnode, .button, .menubutton, .toggle, input, select"));
            return choices.some(node => {
                if (!node) {
                    return false;
                }
                if (node.classList && node.classList.contains("hidden")) {
                    return false;
                }
                if (node.style && node.style.display === "none") {
                    return false;
                }
                return true;
            });
        });

        titleNode.style.display = hasChoices ? "" : "none";
        for (const sectionNode of sectionNodes) {
            sectionNode.style.display = hasChoices ? "" : "none";
        }
    }
};

const ensureOptionalSettingVisibilityObserver = dialog => {
    if (!dialog || typeof MutationObserver === "undefined") {
        return;
    }
    if (dialog._haituOptionalSettingObserver) {
        return;
    }
    const content = dialog.content || dialog;
    if (!content) {
        return;
    }
    const observer = new MutationObserver(() => {
        updateOptionalSettingVisibility(dialog);
    });
    observer.observe(content, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["style", "class"],
    });
    dialog._haituOptionalSettingObserver = observer;
};

const DRAG_IGNORE = ".button,.card,.menubutton,button,input,textarea,select,a,.content,[contenteditable='true'],.tdnode,.scrollbar";

const isDialogDragHandle = (dialog, target) => {
    if (!dialog || !target || typeof target.closest !== "function") {
        return false;
    }
    // 标题栏在 .content 内部，必须先于 .content 的“禁止拖动”判断
    if (target.closest(".caption, .dcc-title")) {
        return true;
    }
    if (target.closest(DRAG_IGNORE)) {
        return false;
    }
    if (target === dialog) {
        return true;
    }
    return Boolean(target.closest(".content-container"));
};

const dialogZoom = () => {
    const zoom = Number(game?.documentZoom);
    return Number.isFinite(zoom) && zoom > 0 ? zoom : 1;
};

// 选将框拖动：left/top 作为“中心点”（样式表里是 left:50% + translate(-50%,-50%)），
// 拖动时写入带 important 的内联样式，压过样式表里的居中规则。
const enableDialogDrag = dialog => {
    if (!dialog || !dialog.classList || dialog._haituDragBound) {
        return dialog;
    }
    dialog._haituDragBound = true;
    let drag = null;

    const stop = event => {
        if (!drag || (event && event.pointerId !== drag.id)) {
            return;
        }
        drag = null;
        dialog.classList.remove("haitu-dollar-dialog-dragging");
    };

    dialog.addEventListener("pointerdown", event => {
        if (event.pointerType === "mouse" && event.button !== 0) {
            return;
        }
        if (!isDialogDragHandle(dialog, event.target)) {
            return;
        }
        const rect = dialog.getBoundingClientRect();
        if (!rect.width || !rect.height) {
            return;
        }
        drag = {
            id: event.pointerId,
            startX: event.clientX,
            startY: event.clientY,
            left: rect.left,
            top: rect.top,
            width: rect.width,
            height: rect.height,
        };
        dialog.classList.add("haitu-dollar-dialog-dragging");
        try {
            dialog.setPointerCapture(event.pointerId);
        } catch {}
        event.preventDefault();
        event.stopPropagation();
    });

    dialog.addEventListener("pointermove", event => {
        if (!drag || event.pointerId !== drag.id) {
            return;
        }
        const zoom = dialogZoom();
        const viewportWidth = document.documentElement.clientWidth / zoom;
        const viewportHeight = document.documentElement.clientHeight / zoom;
        const width = drag.width / zoom;
        const height = drag.height / zoom;
        const keep = Math.min(80, width / 2, height / 2);
        let centerX = (drag.left + drag.width / 2) / zoom + (event.clientX - drag.startX) / zoom;
        let centerY = (drag.top + drag.height / 2) / zoom + (event.clientY - drag.startY) / zoom;
        centerX = Math.min(Math.max(centerX, keep - width / 2), viewportWidth - keep + width / 2);
        centerY = Math.min(Math.max(centerY, keep - height / 2), viewportHeight - keep + height / 2);
        dialog.style.setProperty("left", `${Math.round(centerX)}px`, "important");
        dialog.style.setProperty("top", `${Math.round(centerY)}px`, "important");
        event.preventDefault();
    });

    dialog.addEventListener("pointerup", stop);
    dialog.addEventListener("pointercancel", stop);
    dialog.addEventListener("lostpointercapture", stop);
    return dialog;
};

const applyChooseDialogSkin = (dialog, className) => {
    if (!dialog || !dialog.classList) {
        return dialog;
    }
    dialog.classList.add("haitu-dollar-choose-dialog", className);
    enableDialogDrag(dialog);
    decorateCharacterButtons(dialog);
    updateOptionalSettingVisibility(dialog);
    ensureOptionalSettingVisibilityObserver(dialog);
    return dialog;
};

const markDialog = (dialog, className, text) => {
    applyChooseDialogSkin(dialog, className);
    if (!dialog || !dialog.classList) {
        return dialog;
    }
    const content = dialog.content || dialog;
    if (text && content && !content.querySelector(".haitu-dollar-choose-notice")) {
        const notice = document.createElement("div");
        notice.className = "haitu-dollar-choose-notice";
        notice.textContent = text;
        const caption = content.querySelector(".caption");
        content.insertBefore(notice, caption ? caption.nextSibling : content.firstChild);
    }
    return dialog;
};

const rarityRankMap = {
    legend: 0,
    epic: 1,
    rare: 2,
    junk: 3,
};

const sortNamesByRarity = names => {
    const list = Array.isArray(names) ? names.slice() : [];
    return list.sort((left, right) => {
        const leftMeta = getCharacterRarityMeta(left);
        const rightMeta = getCharacterRarityMeta(right);
        const rankDiff = (rarityRankMap[leftMeta.key] ?? 99) - (rarityRankMap[rightMeta.key] ?? 99);
        if (rankDiff) {
            return rankDiff;
        }
        const leftName = get.translation(left) || left;
        const rightName = get.translation(right) || right;
        return String(leftName).localeCompare(String(rightName), "zh-Hans-CN");
    });
};

const installFreeChooseRarityFilter = (dialog, names, options = {}) => {
    if (!dialog || !dialog.classList || !dialog.classList.contains("haitu-dollar-free-choose-dialog")) {
        return;
    }
    const content = dialog.content || dialog;
    if (!content || content.querySelector(".haitu-dollar-rarity-filter")) {
        return;
    }

    const fullList = sortNamesByRarity((Array.isArray(names) ? names : []).filter(name => typeof name === "string" && name));
    const standardList = sortNamesByRarity((Array.isArray(options.standardNames) ? options.standardNames : [])
        .filter(name => typeof name === "string" && name));
    const pageSize = Math.max(1, Math.floor(Number(options.pageSize) || freeChoosePageSize));
    const countByRarity = {
        legend: 0,
        epic: 0,
        rare: 0,
        junk: 0,
    };
    for (const name of fullList) {
        const rarity = getCharacterRarityMeta(name).key;
        countByRarity[rarity] = (countByRarity[rarity] || 0) + 1;
    }

    const recentList = get.config("recentCharacter") || [];

    const filterDefs = [
        { key: "recent", label: "最近", count: recentList.length },
        { key: "all", label: "全部", count: fullList.length },
        { key: "legend", label: "传说", count: countByRarity.legend },
        { key: "epic", label: "史诗", count: countByRarity.epic },
        { key: "rare", label: "精品", count: countByRarity.rare },
        { key: "junk", label: "普通", count: countByRarity.junk },
        { key: "standard", label: "标准包", count: standardList.length },
    ];

    const filterBar = document.createElement("div");
    filterBar.className = "haitu-dollar-rarity-filter";
    const buttonMap = new Map();
    let activeFilterKey = "all";
    let currentPage = 1;

    const getFilteredList = () => {
        if (activeFilterKey === "recent") {
            return (get.config("recentCharacter") || []).filter(name => fullList.includes(name) || standardList.includes(name));
        }
        if (activeFilterKey === "standard") {
            return standardList.slice();
        }
        if (activeFilterKey === "all") {
            return fullList.slice();
        }
        return fullList.filter(name => getCharacterRarityMeta(name).key === activeFilterKey);
    };

    const pager = document.createElement("div");
    pager.className = "haitu-dollar-choose-pagination";
    const prevButton = document.createElement("button");
    prevButton.type = "button";
    prevButton.className = "haitu-dollar-choose-page-button";
    prevButton.textContent = "上一页";
    const pageInfo = document.createElement("span");
    pageInfo.className = "haitu-dollar-choose-page-info";
    const nextButton = document.createElement("button");
    nextButton.type = "button";
    nextButton.className = "haitu-dollar-choose-page-button";
    nextButton.textContent = "下一页";
    pager.append(prevButton, pageInfo, nextButton);

    const getPageMeta = list => {
        const total = list.length;
        const pages = Math.max(1, Math.ceil(total / pageSize));
        currentPage = Math.min(Math.max(1, currentPage), pages);
        const start = (currentPage - 1) * pageSize;
        const end = start + pageSize;
        return {
            total,
            pages,
            start,
            end,
            list: list.slice(start, end),
        };
    };

    const updatePager = meta => {
        pageInfo.textContent = "第 " + meta.total + " 名中的 " + (meta.total ? (meta.start + 1) : 0) + " - " + Math.min(meta.end, meta.total) + " 名 · 第 " + currentPage + "/" + meta.pages + " 页";
        prevButton.disabled = currentPage <= 1;
        nextButton.disabled = currentPage >= meta.pages;
        pager.classList.toggle("is-hidden", meta.total <= pageSize);
    };

    const rerenderButtons = () => {
        const list = getFilteredList();
        const pageMeta = getPageMeta(list);
        const previous = dialog.buttons && dialog.buttons[0] && dialog.buttons[0].parentNode
            ? dialog.buttons[0].parentNode
            : content.querySelector(".buttons");
        const nextContainer = ui.create.div(".buttons");
        nextContainer._haituAllowUnownedList = activeFilterKey === "standard";
        const mainButtons = ui.create.buttons(pageMeta.list, "character", nextContainer);
        dialog.buttons = mainButtons;
        if (previous && previous.parentNode) {
            previous.parentNode.insertBefore(nextContainer, previous);
            previous.remove();
        } else {
            content.appendChild(nextContainer);
        }
        updatePager(pageMeta);
        decorateCharacterButtons(dialog);
        game.uncheck();
        game.check();
    };

    const setActive = key => {
        activeFilterKey = key;
        currentPage = 1;
        for (const [buttonKey, button] of buttonMap.entries()) {
            button.classList.toggle("active", buttonKey === key);
        }
        rerenderButtons();
    };

    for (const filter of filterDefs) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "haitu-dollar-rarity-filter-button";
        button.textContent = filter.label + "(" + filter.count + ")";
        if (!filter.count && filter.key !== "all") {
            button.disabled = true;
        }
        button.addEventListener("click", () => setActive(filter.key));
        filterBar.appendChild(button);
        buttonMap.set(filter.key, button);
    }

    const notice = content.querySelector(".haitu-dollar-choose-notice");
    const firstButtons = content.querySelector(".buttons");
    if (firstButtons && firstButtons.parentNode) {
        firstButtons.parentNode.insertBefore(filterBar, firstButtons);
        firstButtons.parentNode.insertBefore(pager, firstButtons);
    } else if (notice && notice.parentNode) {
        notice.parentNode.insertBefore(filterBar, notice.nextSibling);
        notice.parentNode.insertBefore(pager, filterBar.nextSibling);
    } else {
        content.appendChild(filterBar);
        content.appendChild(pager);
    }

    prevButton.addEventListener("click", () => {
        currentPage = Math.max(1, currentPage - 1);
        rerenderButtons();
    });
    nextButton.addEventListener("click", () => {
        currentPage++;
        rerenderButtons();
    });

    setActive(fullList.length ? "all" : "standard");
};

const isInsideFreeChooseDialog = node => {
    if (!node || typeof node.closest !== "function") {
        return false;
    }
    return !!node.closest(".haitu-dollar-free-choose-dialog");
};

export const installDollarChooseCharacter = () => {
    if (lib.haituDollarChooseCharacterInstalled || !ui.create) {
        return;
    }
    lib.haituDollarChooseCharacterInstalled = true;

    const originalCreateDialog = ui.create.dialog;
    const originalCreateButtons = ui.create.buttons;
    const originalCreateCharacterDialog = ui.create.characterDialog;

    ui.create.dialog = function (...args) {
        if (!isHideUnownedEnabled()) return originalCreateDialog.apply(this, args);
        const inChooseCharacter = isChooseCharacterEvent();
        const hasCharacterListArg = args.some(value => {
            return Array.isArray(value) && Array.isArray(value[0]) && (value[1] === "characterx" || value[1] === "character");
        });
        const dialog = originalCreateDialog.apply(this, args);
        const inChooseCharacterUI = isChooseCharacterUIActive(dialog);
        if (inChooseCharacterUI) {
            enableDialogDrag(dialog);
        }
        if (inChooseCharacterUI && inChooseCharacter && hasCharacterListArg && !dialog.classList.contains("haitu-dollar-free-choose-dialog")) {
            markDialog(dialog, "haitu-dollar-start-choose-dialog", "");
        }
        return dialog;
    };

    ui.create.buttons = function (list, type, ...args) {
        if (!isHideUnownedEnabled()) return originalCreateButtons.call(this, list, type, ...args);
        let nextList = list;
        let nextType = type;
        const parent = args[0];
        const enabled = isHideUnownedEnabled();
        const allowStandardFallback = shouldAllowStandardFallbackForCurrentChooser();
        if (enabled && isChooseCharacterEvent() && type === "characterx" && Array.isArray(list)) {
            nextList = buildStartCandidates(list.length, { allowStandardFallback });
            nextType = "character";
        } else if (
            enabled &&
            type === "character" &&
            Array.isArray(list) &&
            isInsideFreeChooseDialog(parent) &&
            !(parent && parent._haituAllowUnownedList)
        ) {
            const ownedSet = new Set(getOwnedNames());
            nextList = list.filter(name => ownedSet.has(name));
        }
        if (nextType === "character") {
            if (typeof nextList === "string") {
                nextList = [nextList];
            }
            nextList = filterValidCharacterButtons(nextList);
        }
        const buttons = originalCreateButtons.call(this, nextList, nextType, ...args);
        const container = buttons && buttons[0] && typeof buttons[0].closest === "function"
            ? buttons[0].closest(".dialog") || buttons[0].parentNode
            : null;
        const inChooseCharacterUI = isChooseCharacterUIActive(container);
        if (container && inChooseCharacterUI) {
            enableDialogDrag(container);
        }
        if (container && (nextType === "character" || nextType === "characterx" || type === "character" || type === "characterx")) {
            if (inChooseCharacterUI && isChooseCharacterEvent() && !container.classList.contains("haitu-dollar-choose-dialog") && !container.classList.contains("haitu-dollar-free-choose-dialog")) {
                markDialog(container, "haitu-dollar-start-choose-dialog", "");
            } else if (!inChooseCharacterUI) {
                clearChooseDialogPresentation(container);
            }
            decorateCharacterButtons(container);
            if (container.classList.contains("haitu-dollar-choose-dialog")) {
                updateOptionalSettingVisibility(container);
                ensureOptionalSettingVisibilityObserver(container);
            }
        }
        // 给选将按钮加 click 监听——记录最近选择（事件委托，挂在 container 上避免 btn.node 不可靠）
        if (container && (nextType === "character" || nextType === "characterx" || type === "character" || type === "characterx")) {
            if (!container._haituRecentClickBound) {
                container._haituRecentClickBound = true;
                container.addEventListener("click", (e) => {
                    const charBtn = e.target && e.target.closest && e.target.closest(".button.character");
                    if (charBtn && charBtn._link) {
                        game.addRecentCharacter(charBtn._link);
                    }
                });
            }
        }
        return buttons;
    };

    ui.create.characterDialog = function (...args) {
        const isFreeChoose = args.includes("heightset") && isChooseCharacterEvent();
        if (!isFreeChoose || !isHideUnownedEnabled()) {
            return originalCreateCharacterDialog.apply(this, args);
        }

        const recordedNames = getRecordedOwnedNames();
        const standardNames = getStandardNames().filter(isUsableCharacter);
        const ownedNames = getOwnedNames();

        let names = ownedNames.slice();
        let notice = "自由选将仅展示已拥有武将，标准包请点“标准包”分类；当前已拥有 " + names.length + "/" + recordedNames.length;
        if (!names.length) {
            names = [];
            notice = "尚未拥有武将，请切换到“标准包”分类免费试用标准武将";
        }
        const dialog = originalCreateDialog.call(ui.create, "自由选将", "hidden", [names, "character"]);
        const marked = markDialog(dialog, "haitu-dollar-free-choose-dialog", notice);
        installFreeChooseRarityFilter(marked, names, {
            standardNames,
            pageSize: freeChoosePageSize,
        });
        return marked;
    };
};

export function injectkaiheibinglinPool() {
    if (lib.haituDollarSpecialChooseInstalled) return;
    lib.haituDollarSpecialChooseInstalled = true;
    const originalChoices = new Map(["chooseCharacterKaihei", "chooseCharacterBinglin", "chooseCharacterHuanle"].map(name => [name, game[name]]));
    game.chooseCharacterKaihei = function () {
        var next = game.createEvent("chooseCharacter");
        next.setContent(function () {
            "step 0";
            ui.arena.classList.add("choose-character");
            game.no_continue_game = true;
            var i;
            var identityList = ["zhu", "fan", "fan"];
            game.saveConfig("continue_name");
            event.list = [];
            var list4 = [];
            identityList.randomSort();
            for (i = 0; i < game.players.length; i++) {
                game.players[i].identity = identityList[i];
                game.players[i].showIdentity();
                if (identityList[i] == "zhu") {
                    game.zhu = game.players[i];
                }
            }

            if (!game.zhu) {
                game.zhu = game.me;
            } else {
                game.zhu.setIdentity();
                game.zhu.identityShown = true;
                game.zhu.isZhu = game.zhu.identity == "zhu";
                game.zhu.node.identity.classList.remove("guessing");
                game.me.setIdentity();
                game.me.node.identity.classList.remove("guessing");
            }

            for (i in lib.characterReplace) {
                var ix = lib.characterReplace[i];
                for (var j = 0; j < ix.length; j++) {
                    if (lib.filter.characterDisabled(ix[j])) {
                        ix.splice(j--, 1);
                    }
                }
                if (ix.length) {
                    event.list.push(ix.randomGet());
                    list4.addArray(ix);
                }
            }
            for (i in lib.character) {
                if (list4.includes(i) || lib.filter.characterDisabled(i)) {
                    continue;
                }
                event.list.push(i);
            }
            event.list.randomSort();
            _status.characterlist = event.list.slice(0);
            const ownedSet = new Set(typeof game.getOwnedNames === "function" ? game.getOwnedNames() : []);
            for (var player of game.players) {
                const pickCount = get.config("choice_" + player.identity);
                if (player === game.me) {
                    const mePool = event.list.filter(name => {
                        return ownedSet.has(name) && game.isUsableCharacter(name) && !game.isCharacterBanned(name) && event.list.includes(name);
                    });
                    var standard = game.shuffle(game.getStandardNames().filter(name => {
                        if (ownedSet.has(name) || !game.isUsableCharacter(name) || game.isCharacterBanned(name) || mePool.includes(name)) {
                            return false;
                        }
                        return true;
                    }));
                    if (mePool.length < pickCount) {
                        mePool.addArray(standard);
                    }
                    const selected = mePool.randomRemove(pickCount);
                    if (Array.isArray(selected) && selected.length) {
                        player._characterChoice = selected;
                        event.list.removeArray(selected);
                    } else {
                        player._characterChoice = event.list.randomRemove(pickCount);
                    }
                } else {
                    player._characterChoice = event.list.randomRemove(pickCount);
                }
                if (player.identity == "fan") {
                    player._friend = player.next.identity == "fan" ? player.next : player.previous;
                }
            }
            var createDialog = ["选择武将"];
            createDialog.push([game.me._characterChoice, "character"]);
            if (game.me._friend) {
                createDialog.push("队友的武将");
                createDialog.push([game.me._friend._characterChoice, "character"]);
            }
            game.me
                .chooseButton(createDialog, true)
                .set("onfree", true)
                .set("filterButton", function (button) {
                    return _status.event.player._characterChoice.includes(button.link);
                });
            "step 1";
            game.me.init(result.links[0]);
            for (var i = 0; i < game.players.length; i++) {
                if (game.players[i] != game.me) {
                    game.players[i].init(game.players[i]._characterChoice.randomGet());
                }
                _status.characterlist.remove(game.players[i].name1);
                _status.characterlist.remove(game.players[i].name2);
                if (game.players[i] == game.zhu) {
                    if (!game.zhu.isInitFilter("noZhuHp")) {
                        game.zhu.maxHp++;
                        game.zhu.hp++;
                        game.zhu.update();
                    }
                }
            }
            setTimeout(function () {
                ui.arena.classList.remove("choose-character");
            }, 500);
        });
    }
    game.chooseCharacterBinglin = function () {
        var next = game.createEvent("chooseCharacter");
        next.setContent(function () {
            "step 0";
            game.no_continue_game = true;
            lib.init.onfree();
            "step 1";
            ui.arena.classList.add("choose-character");
            game.zhuSkill = "zhuSkill_" + ["xiangyang", "jiangling", "fancheng"].randomGet();
            var i;
            event.list = [];
            event.mypool = [];
            event.map = {};
            for (i in lib.character) {
                if (lib.filter.characterDisabled(i)) {
                    continue;
                }
                event.list.push(i);
            }
            event.list.randomSort();
            _status.characterlist = event.list.slice(0);
            for (var player of game.players) {
                if (player == game.me) {
                    var ownedSet = new Set(typeof game.getOwnedNames === "function" ? game.getOwnedNames() : []);
                    var mePool = event.list.filter(name => {
                        return ownedSet.has(name) && game.isUsableCharacter(name) && !game.isCharacterBanned(name) && event.list.includes(name);
                    });
                    var standard = game.shuffle(game.getStandardNames().filter(name => {
                        if (ownedSet.has(name) || !game.isUsableCharacter(name) || game.isCharacterBanned(name) || mePool.includes(name)) {
                            return false;
                        }
                        return true;
                    }));
                    // If the owned pool is too small, add some standard characters to ensure enough choices.
                    if (mePool.length < 10) {
                        mePool.addArray(standard);
                    }
                    event.mypool = mePool;
                    event.map[player.playerid] = mePool.randomRemove(4);
                    event.list.removeArray(event.map[player.playerid]);
                } else {
                    event.map[player.playerid] = event.list.randomRemove(4);
                }
            }
            event.controls = ["不叫地主", "一倍", "两倍", "三倍"];
            event.dialog = ui.create.dialog("本局城池：" + get.translation(game.zhuSkill), [event.map[game.me.playerid], "character"]);
            event.start = game.players.randomGet();
            event.current = event.start;
            game.delay(8);
            "step 2";
            event.current.classList.add("glow_phase");
            if (event.current == game.me) {
                event.dialog.content.firstChild.innerHTML = "是否叫地主？";
            } else {
                event.dialog.content.firstChild.innerHTML = "请等待其他玩家叫地主";
                game.delay(2);
            }
            event.current.chooseControl(event.controls).set("ai", function () {
                return _status.event.getParent().controls.randomGet();
            });
            "step 3";
            event.current.classList.remove("glow_phase");
            event.current._control = result.control;
            event.current.chat(result.control);
            if (result.control == "三倍") {
                game.bonusNum = 3;
                game.zhu = event.current;
                return;
            } else if (result.control != "不叫地主") {
                event.controls.splice(1, event.controls.indexOf(result.control));
                event.tempDizhu = event.current;
                if (result.control == "二倍") {
                    game.bonusNum = 2;
                }
            }
            event.current = event.current.next;
            if (event.current == event.start) {
                game.zhu = event.tempDizhu || event.start.previous;
            } else {
                event.goto(2);
            }
            if (event.current == event.start.previous && !event.tempDizhu) {
                event.controls.remove("不叫地主");
            }
            "step 4";
            for (var player of game.players) {
                player.identity = player == game.zhu ? "zhu" : "fan";
                player.showIdentity();
            }
            event.dialog.close();
            // If the landlord is the current player, they get 3 random characters from their pool; otherwise, they get 3 random characters from the general list.
            event.map[game.zhu.playerid].addArray(game.zhu == game.me ? event.mypool.randomRemove(3) : event.list.randomRemove(3));
            "step 5";
            var list = ["请选择你的武将", [event.map[game.me.playerid], "character"]];
            if (game.me.identity == "fan") {
                var friend = game.findPlayer(function (current) {
                    return current != game.me && current.identity == "fan";
                });
                list.push('<div class="text center">队友的选将框</div>');
                list.push([event.map[friend.playerid], "character"]);
            }
            game.me
                .chooseButton(list, true)
                .set("list", event.map[game.me.playerid])
                .set("filterButton", function (button) {
                    return _status.event.list.includes(button.link);
                });
            "step 6";
            game.me.init(result.links[0]);
            for (var player of game.players) {
                if (player != game.me) {
                    player.init(event.map[player.playerid].randomGet());
                }
                if (player == game.zhu) {
                    player.addSkill(game.zhuSkill);
                } else {
                    player.addSkill("binglin_neihong");
                }
            }
            if (!game.zhu.isInitFilter("noZhuHp")) {
                game.zhu.maxHp++;
                game.zhu.hp++;
                game.zhu.update();
            }
            for (var i = 0; i < game.players.length; i++) {
                _status.characterlist.remove(game.players[i].name1);
                _status.characterlist.remove(game.players[i].name2);
            }
            setTimeout(function () {
                ui.arena.classList.remove("choose-character");
            }, 500);
        });
    }
    game.chooseCharacterHuanle = function () {
        var next = game.createEvent("chooseCharacter");
        next.setContent(function () {
            "step 0";
            ui.arena.classList.add("choose-character");
            game.no_continue_game = true;
            var i;
            event.list = [];
            event.list2 = [];
            event.mypool = [];
            var list4 = [];
            if (!event.map) {
                event.map = {};
            }
            for (i in lib.characterReplace) {
                var ix = lib.characterReplace[i];
                for (var j = 0; j < ix.length; j++) {
                    if (lib.filter.characterDisabled(ix[j])) {
                        ix.splice(j--, 1);
                    }
                }
                if (ix.length) {
                    var name = ix.randomGet();
                    event.list.push(name);
                    if (game.recommendDizhu.includes(name)) {
                        event.list2.push(name);
                    }
                    list4.addArray(ix);
                }
            }
            for (i in lib.character) {
                if (list4.includes(i) || lib.filter.characterDisabled(i)) {
                    continue;
                }
                event.list.push(i);
                if (game.recommendDizhu.includes(i)) {
                    event.list2.push(i);
                }
            }
            event.list.randomSort();
            _status.characterlist = event.list.slice(0);
            event.controls = ["不叫", "叫地主"];
            for (var player of game.players) {
                var id = player.playerid;
                if (!event.map[id]) {
                    event.map[id] = [];
                }
                if (player == game.me) {
                    var ownedSet = new Set(typeof game.getOwnedNames === "function" ? game.getOwnedNames() : []);
                    var mePool = event.list.filter(name => {
                        return ownedSet.has(name) && game.isUsableCharacter(name) && !game.isCharacterBanned(name) && event.list.includes(name);
                    });
                    var standard = game.shuffle(game.getStandardNames().filter(name => {
                        if (ownedSet.has(name) || !game.isUsableCharacter(name) || game.isCharacterBanned(name) || mePool.includes(name)) {
                            return false;
                        }
                        return true;
                    }));
                    event.mypool = mePool.slice();
                    // If the owned pool is too small, add some standard characters to ensure enough choices.
                    if (mePool.length < 10) {
                        mePool.addArray(standard);
                    }
                    event.map[id].addArray(mePool.randomRemove(4));
                    event.list.removeArray(event.map[id]);
                    event.mypool.removeArray(event.map[id]);
                    event.map[id].addArray(mePool.randomRemove(4 - event.map[id].length));
                    event.list2.removeArray(event.map[id]);
                    event.mypool.removeArray(event.map[id]);
                } else {
                    event.map[id].addArray(event.list2.randomRemove(1));
                    event.list.removeArray(event.map[id]);
                    event.map[id].addArray(event.list.randomRemove(4 - event.map[id].length));
                    event.list2.removeArray(event.map[id]);
                }
            }
            event.dialog = ui.create.dialog("你的选将框", [event.map[game.me.playerid], "character"]);
            event.start = game.players.randomGet();
            event.current = event.start;
            lib.init.onfree();
            game.delay(2.5);
            "step 1";
            event.current.chooseControl(event.controls).set("ai", function () {
                return Math.random() > 0.5 ? "不叫" : "叫地主";
            });
            if (event.current == game.me) {
                event.dialog.content.childNodes[0].innerHTML = "是否抢地主？";
            }
            "step 2";
            event.current.chat(result.control);
            if (result.control == "叫地主" || event.current == event.start.next) {
                game.zhu = result.control == "叫地主" ? event.current : event.current.next;
                for (var player of game.players) {
                    player.identity = player == game.zhu ? "zhu" : "fan";
                    player.showIdentity();
                }
                event.dialog.close();
                event.map[game.zhu.playerid].addArray(event.mypool.randomRemove(3));
            } else {
                event.current = event.current.next;
                event.goto(1);
                game.delay(1.5);
            }
            "step 3";
            game.me.chooseButton(["请选择你的武将", [event.map[game.me.playerid], "character"]], true);
            "step 4";
            game.me.init(result.links[0]);
            for (var player of game.players) {
                if (player != game.me) {
                    player.init(event.map[player.playerid].randomGet());
                }
            }
            if (!game.zhu.isInitFilter("noZhuHp")) {
                game.zhu.maxHp++;
                game.zhu.hp++;
                game.zhu.update();
            }
            for (var i = 0; i < game.players.length; i++) {
                _status.characterlist.remove(game.players[i].name1);
                _status.characterlist.remove(game.players[i].name2);
            }
            setTimeout(function () {
                ui.arena.classList.remove("choose-character");
            }, 500);
        });
    }
    /*
    game.chooseCharacterZhidou = function () {
        var next = game.createEvent("chooseCharacter");
        next.setContent(function () {
            "step 0";
            game.no_continue_game = true;
            lib.init.onfree();
            "step 1";
            ui.arena.classList.add("choose-character");
            var groups = [];
            event.list = [];
            event.map = {};
            //rebuild
            const blacklist = [];
            for (var i in lib.character) {
                var g = lib.character[i][1];
                if (!blacklist.includes(g)) {
                    event.list.push(i);
                    if (!groups.includes(g)) groups.push(g);
                }
            }
            event.list.randomSort();
            _status.characterlist = event.list.slice(0);
            event.controls = ["不叫地主", "一倍", "两倍", "三倍"];
            for (var player of game.players) {
                var id = player.playerid;
                player._group = groups.randomRemove(1)[0];
                if (player == game.me) {
                    var ownedSet = new Set(typeof game.getOwnedNames === "function" ? game.getOwnedNames() : []);
                    var mePool = event.list.filter(name => {
                        return ownedSet.has(name) && game.isUsableCharacter(name) && !game.isCharacterBanned(name) && lib.character[name][1] == player._group;
                    });
                    var standard = game.shuffle(game.getStandardNames().filter(name => {
                        if (ownedSet.has(name) || !game.isUsableCharacter(name) || game.isCharacterBanned(name) || lib.character[name][1] != player._group || mePool.includes(name)) {
                            return false;
                        }
                        return true;
                    }));
                    // If the owned pool is too small, add some standard characters to ensure enough choices.
                    if (mePool.length < 10) {
                        mePool.addArray(standard);
                    }
                    event.map[id] = mePool.randomGets(4);
                    //event.list.removeArray(event.map[id]);
                    player.storage.doudizhu_cardPile = get.cards(20).sort(function (a, b) {
                        if (a.name != b.name) {
                            return lib.sort.card(a.name, b.name);
                        } else if (a.suit != b.suit) {
                            return lib.suit.indexOf(a) - lib.suit.indexOf(b);
                        } else {
                            return a.number - b.number;
                        }
                    });
                } else {
                    event.map[id] = event.list.filter(name => {
                        return lib.character[name][1] == player._group;
                    }).randomGets(4);
                    player.storage.doudizhu_cardPile = get.cards(20).sort(function (a, b) {
                        if (a.name != b.name) {
                            return lib.sort.card(a.name, b.name);
                        } else if (a.suit != b.suit) {
                            return lib.suit.indexOf(a) - lib.suit.indexOf(b);
                        } else {
                            return a.number - b.number;
                        }
                    });
                }
            }
            event.dialog = ui.create.dialog("你的选将框与底牌", [event.map[game.me.playerid], "character"], game.me.storage.doudizhu_cardPile);
            event.start = game.players.randomGet();
            event.current = event.start;
            game.delay(7);
            "step 2";
            event.current.classList.add("glow_phase");
            if (event.current == game.me) {
                event.dialog.content.firstChild.innerHTML = "是否叫地主？";
            } else {
                event.dialog.content.firstChild.innerHTML = "请等待其他玩家叫地主";
                game.delay(2);
            }
            event.current.chooseControl(event.controls).set("ai", function () {
                return _status.event.getParent().controls.randomGet();
            });
            "step 3";
            event.current.classList.remove("glow_phase");
            event.current._control = result.control;
            event.current.chat(result.control);
            if (result.control == "三倍") {
                game.bonusNum = 3;
                game.zhu = event.current;
                return;
            } else if (result.control != "不叫地主") {
                event.controls.splice(1, event.controls.indexOf(result.control));
                event.tempDizhu = event.current;
                if (result.control == "二倍") {
                    game.bonusNum = 2;
                }
            }
            event.current = event.current.next;
            if (event.current == event.start && (event.start == event.tempDizhu || event.start._control == "不叫地主")) {
                game.zhu = event.tempDizhu || event.start.previous;
            } else if (event.current == event.start.next && event.current._control) {
                game.zhu = event.tempDizhu;
            } else {
                event.goto(2);
            }
            if (event.current == event.start.previous && !event.tempDizhu) {
                event.controls.remove("不叫地主");
            }
            "step 4";
            game.updateRoundNumber();
            for (var player of game.players) {
                player.identity = player == game.zhu ? "zhu" : "fan";
                player.showIdentity();
            }
            event.dialog.content.firstChild.innerHTML = "请选择" + get.cnNumber(game.me == game.zhu ? 2 : 1) + "张武将牌";
            game.me.chooseButton(event.dialog, true, game.me == game.zhu ? 2 : 1).set("filterButton", function (button) {
                return typeof button.link == "string";
            });
            "step 5";
            game.me.init(result.links[0], result.links[1]);
            for (var player of game.players) {
                if (player != game.me) {
                    if (player == game.zhu) {
                        var list = event.map[player.playerid].randomGets(2);
                        player.init(list[0], list[1]);
                    } else {
                        player.init(event.map[player.playerid].randomGet());
                    }
                }
                player.markSkill("doudizhu_cardPile");
            }
            game.zhu.hp = 4;
            game.zhu.maxHp = 4;
            game.zhu.update();
            for (var i = 0; i < game.players.length; i++) {
                _status.characterlist.remove(game.players[i].name1);
                _status.characterlist.remove(game.players[i].name2);
            }
            setTimeout(function () {
                ui.arena.classList.remove("choose-character");
            }, 500);
        });
    }*/
    for (const [name, original] of originalChoices) {
        const replacement = game[name];
        if (typeof replacement !== "function" || replacement === original) continue;
        game[name] = function (...args) {
            if (!isHideUnownedEnabled()) return typeof original === "function" ? original.apply(this, args) : undefined;
            return replacement.apply(this, args);
        };
    }
};
