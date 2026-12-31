import { lib, game, get, _status } from "./engine.js";

const names = {
    zhiheng: "制衡", biyue: "闭月", keji: "克己", jiangchi: "将驰",
    yinghun: "英魂", jizhi: "集智", qicai: "奇才",
};
export const trainingEntries = Object.entries(names).map(([key, name]) => ({
    label: name + "特训", type: "特训", star: 1, from: [key], match: key,
    fromText: "任意版本【" + name + "】", to: ["haitu_sp_" + key],
    condition: "武将达到 1 星，且拥有任意版本的【" + name + "】。",
}));

export async function offerTraining(player) {
    if (!game.hasMinStar(player, 1)) return;
    for (const { match, label, to } of trainingEntries) {
        if (player.hasSkill(to[0])) continue;
        const old = player.getSkills(null, false, false).filter(id =>
            id.endsWith(match) && get.translation(id) === names[match]);
        if (!old.length) continue;
        const result = await player.chooseBool(label + "：是否替换为真" + get.poptip(to[0]) + "？")
            .set("ai", () => true).forResult();
        if (result.bool) await player.changeSkills(to, old);
    }
}

const hidden = t => t.isIn() && t.isUnseen(2);
const canHide = (p, t) => t !== p && t.isIn() && !t.isUnseen(2) && !!lib.character[t.name1];
function hide(t) {
    if (get.mode() === "guozhan" && t.hideCharacter) {
        t.hideCharacter(0);
        if (t.name2) t.hideCharacter(1);
        return;
    }
    // 与引擎 $showCharacter 的 rawHp + maxHp - 1 还原公式配对。
    game.broadcastAll(target => {
        target.storage.rawHp = target.hp;
        target.storage.rawMaxHp = target.maxHp;
        target.hp = target.maxHp = 1;
        target.classList.add("unseen");
        if (target.name2) target.classList.add("unseen2");
        target.name = target.sex = "unknown";
        target.update();
    }, t);
    t.addSkill("g_hidden_ai");
    t.addTempSkill("haitu_sp_biyue_hidden", { player: "showCharacterAfter" });
    game.addVideo("hideCharacter", t, t.name2 ? 2 : 0);
    game.log(t, "隐匿了武将牌");
}

const biyue = "haitu_sp_biyue";
// 只放宽拥有真闭月者对隐匿角色的离魂限制，沿用原离魂的翻面、次数和还牌。
export function installLihun() {
    const skill = lib.skill.lihun;
    if (!skill || skill.haituBiyue || typeof skill.filterTarget !== "function" || typeof skill.ai?.result?.target !== "function") return;
    const filter = skill.filterTarget, score = skill.ai.result.target;
    skill.filterTarget = function(card, p, t) {
        return (p !== t && hidden(t) && p.hasSkill(biyue)) || filter.call(this, card, p, t);
    };
    skill.ai.result.target = function(p, t) {
        if (hidden(t) && p.hasSkill(biyue) && t.countCards("h") > 0) return -2 - t.countCards("h");
        return score.call(this, p, t);
    };
    skill.haituBiyue = true;
}

function hideScore(t) {
    const p = get.player(), att = get.attitude(p, t);
    if (att > 0) return t.hp <= 2 ? 7 : 2;
    if (!att) return 0;
    if (p.isPhaseUsing()) {
        const attacks = p.getCards("hs", c => get.tag(c, "damage") && p.canUse(c, t, true, true)
            && get.effect(t, c, p, p) > 0);
        const stolen = p.getStorage("lihun2").includes(t);
        const hits = attacks.filter(c => get.name(c, p) !== "sha").length +
            Math.min(Math.max(0, p.getCardUsable("sha")), attacks.filter(c => get.name(c, p) === "sha").length);
        if (hits && (!stolen || hits >= t.hp - 1)) return -1;
        if (stolen) return 10;
        if (p.hasSkill("lihun") && !p.getStat("skill").lihun && p.countCards("he") && t.countCards("h")) return 9;
    }
    return 4;
}

const basicNames = () => [...new Set(lib.inpile.filter(n => get.type(n) === "basic"))];
const limit = "haitu_sp_jiangchi_limit";
const attack = "haitu_sp_jizhi_attack", hand = "haitu_sp_jizhi_hand";
const discardValue = c => 6 - get.value(c);
async function exchange(p, cards) {
    const hands = p.getCards("h");
    const bonus = hands.length > 0 && hands.every(c => cards.includes(c));
    await p.discard(cards);
    await p.draw(cards.length + Number(bonus));
}
function discarded(e, p) {
    const loss = e.getl(p);
    if (e.type !== "discard" || !loss || !p.canAddJudge("xumou_jsrg")) return [];
    return loss.cards2.filter(c => get.position(c, true) === "d");
}

export const trainingSkills = {
    haitu_sp_zhiheng: {
        audio: "zhiheng", enable: "phaseUse", usable: 1, position: "he",
        filterCard: (c, p) => lib.filter.cardDiscardable(c, p, "haitu_sp_zhiheng"),
        selectCard: [1, Infinity], discard: false, lose: false, delay: false,
        check: discardValue,
        async content(e, trigger, p) { await exchange(p, e.cards); },
        group: "haitu_sp_zhiheng_damage",
        ai: { order: 6, result: { player: 1 } },
    },
    haitu_sp_zhiheng_damage: {
        trigger: { player: "damageEnd" }, direct: true,
        filter: (e, p) => p.countDiscardableCards(p, "he") > 0,
        async content(e, trigger, p) {
            const r = await p.chooseCard("he", [1, Infinity], "制衡：弃置任意张牌并摸等量牌，弃光手牌额外摸一张")
                .set("filterCard", (c, p) => lib.filter.cardDiscardable(c, p, "haitu_sp_zhiheng"))
                .set("ai", discardValue).forResult();
            if (r.bool) {
                p.logSkill("haitu_sp_zhiheng");
                await exchange(p, r.cards);
            }
        },
    },
    haitu_sp_biyue: {
        audio: "biyue", trigger: { player: "useCardAfter" }, direct: true,
        filter: (e, p) => e.targets?.some(t => canHide(p, t)),
        async content(e, trigger, p) {
            const r = await p.chooseTarget("闭月：令一名其他目标角色隐匿", (c, p, t) =>
                get.event().candidates.includes(t)).set("candidates", trigger.targets.filter(t => canHide(p, t)))
                .set("ai", hideScore).forResult();
            if (!r.bool || !canHide(p, r.targets[0])) return;
            p.logSkill(biyue, r.targets);
            hide(r.targets[0]);
        },
        group: "haitu_sp_biyue_show",
    },
    haitu_sp_biyue_hidden: {
        charlotte: true,
        init(p, id) { p.addSkillBlocker(id); },
        onremove(p, id) { p.removeSkillBlocker(id); },
        skillBlocker(id, p) {
            return p.isUnseen(2) && !lib.skill[id]?.charlotte &&
                [p.name1, p.name2].some(n => n && get.character(n, 3)?.includes(id));
        },
    },
    haitu_sp_biyue_show: {
        trigger: { player: "phaseJieshuBegin" }, direct: true,
        filter: () => game.hasPlayer(hidden),
        async content(e, trigger, p) {
            const r = await p.chooseTarget([1, Infinity], "闭月：令任意名隐匿角色登场，你摸登场人数两倍的牌",
                (c, p, t) => t.isUnseen(2)).set("ai", t => get.attitude(get.player(), t) > 0 && t.storage.rawHp <= 1 ? -1 : 2).forResult();
            if (!r.bool) return;
            p.logSkill(biyue, r.targets);
            let count = 0;
            for (const t of r.targets.sortBySeat()) {
                if (!hidden(t)) continue;
                await t.showCharacter(2);
                t.removeSkill("g_hidden_ai");
                count++;
            }
            if (count) await p.draw(2 * count);
        },
    },
    haitu_sp_keji: {
        audio: "keji", trigger: { player: "phaseDiscardBefore" }, frequent: true,
        filter: (e, p) => p.getCardUsable("sha") > 0,
        async content(e, trigger, p) {
            trigger.cancel();
            await p.phaseDraw();
        },
    },
    haitu_sp_jiangchi: {
        audio: "jiangchi", trigger: { player: "phaseUseBegin" }, direct: true,
        filter: () => basicNames().length > 0,
        async content(e, trigger, p) {
            const names = basicNames(), max = Math.min(4, names.length);
            const controls = Array.from({ length: max }, (_, i) => "摸" + get.cnNumber(i + 1) + "张");
            const choice = await p.chooseControl(...controls, "cancel2").set("prompt", "将驰：摸牌后须禁用等量基本牌名")
                .set("ai", () => Math.max(0, max - (p.isDamaged() ? 3 : 2))).forResult();
            if (choice.control === "cancel2") return;
            const n = choice.index + 1;
            p.logSkill("haitu_sp_jiangchi");
            await p.draw(n);
            const result = await p.chooseButton(["将驰：本回合不能使用其中" + n + "种基本牌",
                [names.map(name => ["基本", "", name]), "vcard"]], n, true)
                .set("ai", b => {
                    const name = b.link[2];
                    if (name === "sha") return 1;
                    if (name === "tao" && get.player().isDamaged()) return 2;
                    return name === "shan" ? 10 : 6;
                }).forResult();
            p.addTempSkill(limit, "phaseAfter");
            p.markAuto(limit, result.links.map(link => link[2]));
        },
    },
    haitu_sp_jiangchi_limit: {
        charlotte: true, onremove: true, mark: true, marktext: "驰",
        intro: { content: "不能使用$" },
        mod: {
            cardEnabled(c, p) { if (p.getStorage(limit).includes(get.name(c, p))) return false; },
            cardSavable(c, p) { if (p.getStorage(limit).includes(get.name(c, p))) return false; },
            cardUsable(c, p, n) {
                if (typeof n === "number" && get.type(c) === "basic" && !p.getStorage(limit).includes(get.name(c, p)))
                    return n + p.getStorage(limit).length;
            },
        },
    },
    haitu_sp_yinghun: {
        audio: "yinghun", trigger: { player: "phaseZhunbeiBegin" }, direct: true,
        async content(e, trigger, p) {
            const x = Math.max(1, p.getDamagedHp());
            const r = await p.chooseControl("摸多弃一", "摸一弃多", "背水", "cancel2")
                .set("choiceList", ["令一名角色摸" + x + "张牌，然后弃一张牌", "令一名角色摸一张牌，然后弃" + x + "张牌",
                    "失去1点体力，依次执行以上两项（可选不同角色）"])
                .set("ai", () => p.hp >= 3 && x >= 2 && game.hasPlayer(t => get.attitude(p, t) < 0 && t.countCards("he") >= x - 1) ? 2 : 0)
                .set("prompt", "英魂（X＝" + x + "）").forResult();
            if (r.control === "cancel2") return;
            const steps = [];
            for (const i of r.index === 2 ? [0, 1] : [r.index]) {
                const draw = i ? 1 : x, discard = i ? x : 1;
                const result = await p.chooseTarget("英魂：令一名角色摸" + draw + "张牌，然后弃" + discard + "张牌", () => true)
                    .set("ai", t => get.attitude(get.player(), t) * (i && x > 1 ? -Math.min(x - 1, t.countCards("he")) : 1)).forResult();
                if (!result.bool) return;
                steps.push({ t: result.targets[0], draw, discard });
            }
            p.logSkill("haitu_sp_yinghun", [...new Set(steps.map(s => s.t))]);
            if (r.index === 2) await p.loseHp();
            for (const { t, draw, discard } of steps) {
                if (!t.isIn()) continue;
                await t.draw(draw);
                if (t.isIn()) await t.chooseToDiscard("he", discard, true);
            }
        },
    },
    haitu_sp_jizhi: {
        audio: "jizhi", trigger: { player: "useCard" }, frequent: true,
        filter: e => get.type2(e.card) === "trick",
        async content(e, trigger, p) {
            await p.draw();
            const r = await p.chooseToDiscard("he", "集智：可弃一张牌增加出杀次数或手牌上限，弃【杀】则两项均增加")
                .set("ai", c => {
                    const p = get.player();
                    if (_status.currentPhase !== p) return 0;
                    if (get.name(c, p) === "sha" && p.countCards("h", "sha") > 1) return 6;
                    return p.needsToDiscard() || p.countCards("h", "sha") > p.getCardUsable("sha") ? 5 - get.value(c) : 0;
                }).forResult();
            if (!r.bool) return;
            const both = get.name(r.cards[0], p) === "sha";
            const index = both ? -1 : (await p.chooseControl("出杀次数+1", "手牌上限+1")
                .set("ai", () => p.countCards("h", "sha") > p.getCardUsable("sha") ? 0 : 1).forResult()).index;
            for (const id of both ? [attack, hand] : [[attack, hand][index]]) {
                p.addTempSkill(id, "phaseAfter");
                p.addMark(id, 1, false);
            }
        },
    },
    haitu_sp_jizhi_attack: {
        charlotte: true, onremove: true, marktext: "杀", intro: { content: "使用【杀】次数上限+#" },
        mod: { cardUsable(c, p, n) { if (c.name === "sha" && typeof n === "number") return n + p.countMark(attack); } },
    },
    haitu_sp_jizhi_hand: {
        charlotte: true, onremove: true, marktext: "持", intro: { content: "手牌上限+#" },
        mod: { maxHandcard(p, n) { return n + p.countMark(hand); } },
    },
    haitu_sp_qicai: {
        audio: "qicai", locked: true,
        mod: { targetInRange(c) { if (get.type2(c) === "trick") return true; } },
        trigger: { player: "loseAfter", global: "loseAsyncAfter" }, direct: true,
        filter: (e, p) => discarded(e, p).length > 0,
        async content(e, trigger, p) {
            const cards = discarded(trigger, p);
            if (!cards.length) return;
            const r = await p.chooseButton(["奇才：可以将一张弃牌蓄谋", cards])
                .set("ai", b => {
                    const p = get.player(), c = b.link;
                    // 判定区显示的是蓄谋虚拟牌，比较其下的实体牌名。
                    if (p.getVCards("j", "xumou_jsrg").some(j => j.cards?.some(card => card.name === c.name))) return 0;
                    return Math.max(0, p.getUseValue(c));
                }).forResult();
            if (!r.bool || !discarded(trigger, p).includes(r.links[0])) return;
            p.logSkill("haitu_sp_qicai");
            await p.addJudge({ name: "xumou_jsrg" }, r.links);
        },
    },
};

export const trainingText = {
    haitu_sp_zhiheng_info: "出牌阶段限一次，或当你受到伤害后，你可以弃置任意张牌并摸等量的牌。若你以此法弃置了所有手牌，额外摸一张牌。",
    haitu_sp_biyue_info: "你使用牌结算后，可以令其中一名其他目标角色隐匿。结束阶段，你可以令任意名隐匿角色登场，然后你摸其人数两倍的牌。你可对隐匿角色发动〖离魂〗。",
    haitu_sp_keji_info: "弃牌阶段开始前，若你本回合还有使用【杀】的次数，你可以将此阶段改为摸牌阶段。",
    haitu_sp_jiangchi_info: "出牌阶段开始时，你可以摸至多四张牌，然后选择等量的基本牌名。本回合不能使用这些牌，其他基本牌的使用次数上限增加所选牌名数。",
    haitu_sp_yinghun_info: "准备阶段，你可以选择一项：①令一名角色摸X张牌，然后弃一张牌；②令一名角色摸一张牌，然后弃X张牌；③背水：失去1点体力，依次执行①②。X为发动时你已损失的体力值，至少为1。",
    haitu_sp_jizhi_info: "当你使用锦囊牌时，你可以摸一张牌，然后可以弃一张牌，令本回合使用【杀】的次数上限或手牌上限+1。背水：若弃置的是【杀】，则两项均+1。",
    haitu_sp_qicai_info: "锁定技，你使用锦囊牌无距离限制。你的牌被弃置后，你可以蓄谋其中一张。",
    haitu_sp_jizhi_attack: "集智·出杀", haitu_sp_jizhi_hand: "集智·手牌",
    haitu_sp_jiangchi_limit: "将驰", haitu_sp_zhiheng_damage: "制衡", haitu_sp_biyue_show: "闭月",
};
for (const [id, name] of Object.entries(names)) trainingText["haitu_sp_" + id] = name;
