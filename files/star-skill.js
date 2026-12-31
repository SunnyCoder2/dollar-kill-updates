import { lib, game, get, _status } from "./engine.js";

import { trainingSkills, trainingText } from "./training.js";

const extensionName = "美元杀";

const getDrawToolkit = () => {
    return game.haituGalleryDraw || lib.haituGalleryDraw;
};

const getCharacterSkills = name => {
    if (typeof name !== "string" || !name) {
        return [];
    }
    try {
        const info = get.character(name);
        if (info && Array.isArray(info.skills)) {
            return info.skills.slice();
        }
        const raw = get.character(name, 3);
        return Array.isArray(raw) ? raw.slice() : [];
    } catch (error) {
        return [];
    }
};

const isOwnExtensionCharacter = name => {
    if (typeof name !== "string" || !name) {
        return false;
    }
    const packs = lib.characterPack || {};
    for (const packName in packs) {
        if (!Object.prototype.hasOwnProperty.call(packs, packName)) {
            continue;
        }
        const normalizedPack = String(packName || "").toLowerCase();
        const looksLikeOwnPack = normalizedPack.includes("美元杀")
            || normalizedPack.includes("haitu")
            || normalizedPack.includes("haiguo")
            || normalizedPack.includes("mode_extension_美元杀");
        if (!looksLikeOwnPack) {
            continue;
        }
        const packInfo = packs[packName];
        const characters = packInfo && packInfo.character && !packInfo[name] ? packInfo.character : packInfo;
        if (characters && Object.prototype.hasOwnProperty.call(characters, name)) {
            return true;
        }
    }
    return false;
};

const getCurrentIncomeOwner = () => {
    const event = _status && _status.event;
    if (!event) {
        return game && game.me ? game.me : null;
    }
    if (event.player) {
        return event.player;
    }
    if (event.source) {
        return event.source;
    }
    if (event.getParent && typeof event.getParent === "function") {
        const parent = event.getParent();
        if (parent) {
            if (parent.player) {
                return parent.player;
            }
            if (parent.source) {
                return parent.source;
            }
        }
    }
    return game && game.me ? game.me : null;
};

const getPlayerCharacterNames = player => {
    if (!player) {
        return [];
    }
    const names = [];
    const pushName = value => {
        if (typeof value === "string" && value && !names.includes(value)) {
            names.push(value);
        }
    };
    pushName(player.name1);
    pushName(player.name2);
    pushName(player.name);
    return names;
};

const getPlayerMaxStar = player => {
    const toolkit = getDrawToolkit();
    if (!toolkit || typeof toolkit.getStarCount !== "function") {
        return 0;
    }
    const names = getPlayerCharacterNames(player);
    if (!names.length) {
        return 0;
    }
    let maxStar = 0;
    for (const name of names) {
        const star = Number(toolkit.getStarCount(name) || 0);
        if (star > maxStar) {
            maxStar = star;
        }
    }
    return maxStar;
};

const hasMinStar = (player, minStar) => {
    return getPlayerMaxStar(player) >= Number(minStar || 0);
};

const getMoneyBonusMultiplier = player => {
    let multiplier = 1;
    if (hasMinStar(player, 2)) {
        multiplier += 1;
    }
    const names = getPlayerCharacterNames(player);
    if (names.some(isOwnExtensionCharacter)) {
        multiplier += 1;
    }
    return multiplier;
};

const getResettableSkillNames = player => {
    if (!player || typeof player.getSkills !== "function") {
        return [];
    }
    const stat = player.getStat && player.getStat();
    const usedMap = stat && stat.skill && typeof stat.skill === "object" ? stat.skill : {};
    const names = Array.from(new Set([
        ...(player.getSkills(null, false, false) || []),
        ...Object.keys(usedMap),
    ])).filter(name => typeof name === "string" && name);
    const banlist = ["haitu_star_neidan"];// 不能重置的技能列表
    return names.filter(name => {
        const used = Number(usedMap[name] || 0);
        if (used < 1) {
            return false;
        }
        if (banlist.includes(name)) {
            return false;
        }
        const info = get.info(name) || {};
        if (info.limited || info.juexingji || info.dutySkill || info.zhuSkill) {
            return false;
        }
        return true;
    });
};

const getInheritableCharacterSkills = player => {
    const toolkit = getDrawToolkit();
    if (!toolkit || typeof toolkit.getAllCharacters !== "function" || typeof toolkit.getStarCount !== "function") {
        return {};
    }
    const all = toolkit.getAllCharacters();
    if (!Array.isArray(all) || !all.length) {
        return {};
    }
    const inherited = {};
    for (const name of all) {
        if (Number(toolkit.getStarCount(name) || 0) < 6) {
            continue;
        }
        const skills = getCharacterSkills(name).filter((skill, index, list) => {
            if (typeof skill !== "string" || !skill || list.indexOf(skill) !== index) {
                return false;
            }
            if (skill === "haitu_star_chuancheng" || player && player.hasSkill(skill)) {
                return false;
            }
            const info = get.info(skill) || {};
            if (info.limited || info.juexingji || info.hiddenSkill) {
                return false;
            }
            return true;
        });
        if (skills.length) {
            inherited[name] = skills;
        }
    }
    return inherited;
};

const getInheritableSkills = () => {
    const characterSkills = getInheritableCharacterSkills();
    return Array.from(new Set(Object.values(characterSkills).flat()));
};

game.getPlayerMaxStar = getPlayerMaxStar;
game.hasMinStar = hasMinStar;
game.getMoneyBonusMultiplier = getMoneyBonusMultiplier;
game.getResettableSkillNames = getResettableSkillNames;
game.getInheritableCharacterSkills = getInheritableCharacterSkills;
game.getInheritableSkills = getInheritableSkills;

export const starSkills = {
    ...trainingSkills,

    // 1星：神抽
    haitu_star_shenchou: {
        enable: "phaseUse",
        //limited: true,
        charlotte: true,
        filterCard: true,
        selectCard: -1,
        filter(event, player) {
            if (player.storage.haitu_star_shenchou && player.storage.haitu_star_shenchou == true) { return false }
            if (lib.config.extension_美元杀_extra == false) { return false }
            if (game.me != player) return false;
            return game.hasMinStar(player, 1) && player.countCards("h") > 0;
        },
        content() {
            const toolkit = game.haituGalleryDraw || lib.haituGalleryDraw;
            if (toolkit && typeof toolkit.showToast === "function") {
                toolkit.showToast("神抽：弃置所有手牌并摸等量的牌", null, null, "gain");
            }
            const count = cards.length;
            if (!count) {
                return;
            }
            player.draw(count);
            player.storage.haitu_star_shenchou = true
        },
        ai: {
            order: 10,
            result: {
                player: 1,
            },
        },
    },

    // 3星：星体
    haitu_star_start_hp: {
        trigger: {
            global: "phaseBefore",
            player: "enterGame",
        },
        forced: true,
        popup: false,
        charlotte: true,
        filter(event, player) {
            if (lib.config.extension_美元杀_extra == false) { return false }
            if (!game.hasMinStar(player, 3) || game.me != player) {
                return false;
            }
            return !player.storage.haitu_star_start_hp_done && (event.name != "phase" || game.phaseNumber == 0);
        },
        content() {
            player.storage.haitu_star_start_hp_done = true;
            const toolkit = game.haituGalleryDraw || lib.haituGalleryDraw;
            if (toolkit && typeof toolkit.showToast === "function") {
                toolkit.showToast("星体：增加1点体力上限并回复1点体力", null, null, "gain");
            }
            player.gainMaxHp(1);
            player.recover(1);
        },
    },

    haitu_star_draw_plus: {
        trigger: { player: "phaseDrawBegin2" },
        forced: true,
        popup: false,
        charlotte: true,
        filter(event, player) {
            if (lib.config.extension_美元杀_extra == false) { return false }
            if (!game.hasMinStar(player, 4) || game.me != player) {
                return false;
            }
            return !event.numFixed;
        },
        content() {
            const toolkit = game.haituGalleryDraw || lib.haituGalleryDraw;
            if (toolkit && typeof toolkit.showToast === "function") {
                toolkit.showToast("星运：额外摸一张牌", null, null, "gain");
            }
            trigger.num++;
        },
    },

    haitu_star_neidan: {
        enable: "phaseUse",
        limited: true,
        charlotte: true,
        filter(event, player) {
            if (lib.config.extension_美元杀_extra == false) { return false }
            if (!game.hasMinStar(player, 5) || game.me != player) {
                return false;
            }
            if (player.storage.haitu_neidan && player.storage.haitu_neidan == true) { return false }
            return game.getResettableSkillNames(player).length > 0 || (player.storage.haitu_star_shenchou && player.storage.haitu_star_shenchou == true);
        },
        content() {
            "step 0"
            player.storage.haitu_neidan = true;
            const resetChoices = game.getResettableSkillNames(player);
            { resetChoices.remove("haitu_star_shenchou") }
            if ((player.storage.haitu_star_shenchou && player.storage.haitu_star_shenchou == true)) { resetChoices.push("神抽") }
            if (!resetChoices.length) {
                event.finish();
                return;
            }
            const toolkit = game.haituGalleryDraw || lib.haituGalleryDraw;
            if (toolkit && typeof toolkit.showToast === "function") {
                toolkit.showToast("内丹：令一个有次数限制的非限定技视为未发动过", null, null, "gain");
            }
            const resetLabels = resetChoices.map(name => get.translation(name) || name);

            player.chooseControl(resetLabels).set("prompt", "内丹：选择一个可重置的技能");
            event._haituResetChoices = resetChoices;
            event._haituResetLabels = resetLabels;
            "step 1";
            const finalResetChoices = event._haituResetChoices || [];
            const finalResetLabels = event._haituResetLabels || [];
            if (event._haituResetChoices == "神抽") { delete player.storage.haitu_star_shenchou }
            if (!result || !result.control) {
                return;
            }
            const index = finalResetLabels.indexOf(result.control);
            const skillName = index >= 0 ? finalResetChoices[index] : "";
            if (!skillName) {
                return;
            }
            const stat = player.getStat && player.getStat();
            if (stat && stat.skill && typeof stat.skill === "object") {
                stat.skill[skillName] = 0;
            }
            game.log(player, "重置了技能", "#g【" + (get.translation(skillName) || skillName) + "】");
            delete player.getStat().skill.haitu_star_shenchou;
        },
        ai: {
            order: 6,
            result: {
                player: 1,
            },
        },
    },

    haitu_star_chuancheng: {
        trigger: {
            global: "phaseBefore",
            player: "enterGame",
        },
        forced: true,
        popup: false,
        charlotte: true,
        filter(event, player) {
            if (lib.config.extension_美元杀_extra == false) { return false }
            if (game.me != player) {
                return false;
            }
            const characterSkills = game.getInheritableCharacterSkills(player);
            return !player.storage.haitu_star_chuancheng_done && Object.keys(characterSkills).length > 0 && (event.name != "phase" || game.phaseNumber == 0);
        },
        content() {
            "step 0";
            player.storage.haitu_star_chuancheng_done = true;
            const characterSkills = game.getInheritableCharacterSkills(player);
            const characters = Object.keys(characterSkills);
            if (!characters.length) {
                event.finish();
                return;
            }
            event._haituInheritCharacters = characters;
            event._haituInheritCharacterSkills = characterSkills;
            player.chooseButton(["传承：选择一名六星武将", [characters, "character"]], true);
            "step 1";
            const finalCharacters = event._haituInheritCharacters || [];
            const finalCharacterSkills = event._haituInheritCharacterSkills || {};
            const selectedCharacter = result && result.links && result.links[0];
            if (!selectedCharacter || !finalCharacters.includes(selectedCharacter)) {
                event.finish();
                return;
            }
            const inheritChoices = finalCharacterSkills[selectedCharacter] || [];
            if (!inheritChoices.length) {
                event.finish();
                return;
            }
            const inheritButtonList = inheritChoices.map(name => {
                let infoText = "暂无技能描述";
                try {
                    infoText = get.skillInfoTranslation(name, null, false) || lib.translate[name + "_info"] || "暂无技能描述";
                } catch (error) {
                    infoText = lib.translate[name + "_info"] || "暂无技能描述";
                }
                const title = get.translation(name) || name;
                const html = `<div class="popup text" style="width:calc(100% - 10px);display:inline-block"><div class="skill">【${title}】</div><div>${infoText}</div></div>`;
                return [name, html];
            });
            const characterName = get.translation(selectedCharacter) || selectedCharacter;
            player.chooseButton(["传承：选择【" + characterName + "】的一个技能", [inheritButtonList, "textbutton"]], true);
            event._haituInheritCharacter = selectedCharacter;
            event._haituInheritChoices = inheritChoices;
            "step 2";
            const finalInheritChoices = event._haituInheritChoices || [];
            if (!result || !result.links || !result.links.length) {
                return;
            }
            const selected = result.links[0];
            if (!finalInheritChoices.includes(selected)) {
                return;
            }
            if (!selected) {
                return;
            }
            if (typeof player.addSkillLog === "function") {
                player.addSkillLog(selected);
            } else {
                player.addSkill(selected);
            }
            const toolkit = game.haituGalleryDraw || lib.haituGalleryDraw;
            if (toolkit && typeof toolkit.showToast === "function") {
                toolkit.showToast("传承：获得【" + (get.translation(selected) || selected) + "】", null, null, "gain");
            }
        },
    },

    /*
    haitu_star_draw: {
        trigger: { player: "phaseUseBegin" },
        forced: true,
        popup: false,
        charlotte: true,
        filter(event, player) {
            if (!hasMinStar(player, 3)) {
                return false;
            }
            return player.countCards("h") < Math.max(1, player.maxHp || 1);
        },
        content() {
            player.draw();
        },
    },*/
};

export const starSkillTranslate = {
    ...trainingText,
    haitu_star_shenchou: "神抽",
    haitu_star_shenchou_info: "出牌阶段，每局游戏限一次，你可以弃置所有手牌并摸等量的牌。",
    haitu_star_start_hp: "星体",
    haitu_star_start_hp_info: "游戏开始时，若你的最高星级达到3星，你增加1点体力上限并回复1点体力。",
    haitu_star_draw_plus: "星运",
    haitu_star_draw_plus_info: "摸牌阶段，若你的最高星级达到4星，你额外摸一张牌。",
    haitu_star_neidan: "内丹",
    haitu_star_neidan_info: "出牌阶段，每局游戏限一次，你可以令一个有次数限制的非限定技视为未发动过。",
    haitu_star_chuancheng: "传承",
    haitu_star_chuancheng_info: "游戏开始时，若你的最高星级达到6星，你选择一名已达到六星的角色，然后获得其一个可传承技能。",
    //haitu_star_draw: "星辉",
    //haitu_star_draw_info: "当你的最高星级武将达到3星时，出牌阶段开始时，若你的手牌数小于体力上限，你摸一张牌。",
};

// 收益倍率
export const installStarSkills = () => {
    if (lib[extensionName + "_starSkillsInstalled"]) {
        return;
    }
    lib[extensionName + "_starSkillsInstalled"] = true;
    if (!lib.skill || typeof lib.skill !== "object") {
        lib.skill = {};
    }
    if (!lib.translate || typeof lib.translate !== "object") {
        lib.translate = {};
    }
    Object.assign(lib.skill, starSkills);
    Object.assign(lib.translate, starSkillTranslate);
    if (typeof game.addGlobalSkill === "function") {
        [
            "haitu_star_shenchou",
            "haitu_star_start_hp",
            "haitu_star_draw_plus",
            "haitu_star_neidan",
            "haitu_star_chuancheng",
        ].forEach(skillName => {
            game.addGlobalSkill(skillName);
        });
    }
};

export { getPlayerMaxStar, hasMinStar, getMoneyBonusMultiplier, getResettableSkillNames, getInheritableCharacterSkills, getInheritableSkills };
