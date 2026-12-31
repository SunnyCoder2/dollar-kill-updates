// 卡芙卡【星夜言灵】动态皮肤与技能特效。
//
// 完全由美元杀自己播放：使用扩展内置的 Spine 4.2 播放器（./spine/haitu-spine.js），
// 不需要十周年UI、皮肤切换，也不向它们的动皮注册表写入任何东西。
// 头像动皮画在武将头像节点内的 canvas 上；出框/刀刃/蛛丝特效画在全屏特效层上。
import { KAFKA_SKIN_NAME as SKIN_NAME, kafkaSkinConfig } from "./kafka-skin-config.js";
import { HaituSpineRenderer } from "./spine/haitu-spine.js";

const VERSION = "4.1.0";
const BASE_URL = new URL("./", import.meta.url).href;
const clone = value => JSON.parse(JSON.stringify(value));
const isKafka = (player, deputy) => /^haitu_kafuka(?:_|$)/.test(
    (deputy ? player?.name2 : player?.name1 || player?.name) || ""
) && !player?.isUnseen?.(deputy ? 1 : 0);

let runtimeGame = null;
let runtimeLib = null;

const normalizeSkinName = value => String(value || "")
    .replace(/__\d+$/, "")
    .replace(/[()（）\s_]/g, "")
    .replace(/动态|动/g, "");

function kafkaCharacter(player, deputy) {
    return deputy ? player?.name2 : player?.name1 || player?.name;
}

function currentSkinOf(player, deputy) {
    const character = kafkaCharacter(player, deputy);
    if (!character) return "";
    // player.skin 才是本局实时换肤结果；lib.config.skin 可能滞后。
    const slot = deputy ? "name2" : "name";
    const runtime = player?.skin?.[slot];
    if (Array.isArray(runtime) && runtime[0]) return String(runtime[0]);
    if (typeof runtime === "string") return runtime;
    const runtimeCharacter = player?.skin?.[character];
    if (Array.isArray(runtimeCharacter) && runtimeCharacter[0]) return String(runtimeCharacter[0]);
    if (typeof runtimeCharacter === "string") return runtimeCharacter;
    const value = runtimeLib?.config?.skin?.[character];
    if (Array.isArray(value) && value[0]) return String(value[0]);
    if (typeof value === "string") return value;
    return "";
}

function realSkinMode() {
    try {
        const value = runtimeGame?.getExtensionConfig?.("美元杀", "haitu_hideUnownedCharacter");
        if (value !== undefined) return value === true;
    } catch (error) {}
    return runtimeLib?.config?.extension_美元杀_haitu_hideUnownedCharacter === true;
}

function kafkaSkinUnlocked(player, deputy) {
    const toolkit = runtimeGame?.haituGalleryDraw || runtimeLib?.haituGalleryDraw;
    const character = kafkaCharacter(player, deputy);
    if (!toolkit || typeof toolkit.isSkinUnlocked !== "function" || !character) return !realSkinMode();
    const keys = [character + "::" + SKIN_NAME, character + "::星夜言灵"];
    try {
        if (keys.some(key => toolkit.isSkinUnlocked(key))) return true;
        if (typeof toolkit.getSkinCatalog === "function") {
            const item = toolkit.getSkinCatalog().find(entry =>
                entry && entry.character === character &&
                normalizeSkinName(entry.skinName) === normalizeSkinName(SKIN_NAME)
            );
            if (item && toolkit.isSkinUnlocked(item.key)) return true;
        }
    } catch (error) {}
    return false;
}

function usesKafkaSkin(player, deputy) {
    if (!isKafka(player, deputy)) return false;
    if (normalizeSkinName(currentSkinOf(player, deputy)) !== normalizeSkinName(SKIN_NAME)) return false;
    return kafkaSkinUnlocked(player, deputy);
}

export function installKafkaDynamicSkin(lib, game, ui, get) {
    runtimeGame = game;
    runtimeLib = lib;
    if (game.haituKafkaSkin?.version === VERSION) return game.haituKafkaSkin;
    game.haituKafkaSkin?.dispose?.();
    let enabled = lib.config?.extension_美元杀_haitu_kafkaDynamic !== false;
    let disposed = false;
    let fatalError = null;
    const casts = new Set(), portraits = new Map(), warnings = new Set(), attacks = new WeakSet();
    const skin = () => kafkaSkinConfig;
    let renderer = null, effect = null, effectLoading = null;

    function report(error) {
        const message = error?.message || String(error);
        if (warnings.has(message)) return;
        warnings.add(message);
        console.warn("美元杀：卡芙卡动态皮肤不可用，技能规则继续正常执行。", error);
    }
    function supported() {
        return typeof document !== "undefined" && typeof window.WebGLRenderingContext !== "undefined";
    }
    function getRenderer() {
        if (!renderer) {
            const engine = renderer = new HaituSpineRenderer(BASE_URL);
            engine.ready.catch(error => {
                if (renderer !== engine || disposed) return;
                fatalError = error;
                report(error);
            });
        }
        return renderer;
    }
    function disposeRenderer() {
        disposeEffect();
        renderer?.dispose();
        renderer = null;
    }
    function slots(player) {
        return [false, true].filter(deputy => isKafka(player, deputy));
    }
    function avatarOf(player, deputy) {
        return deputy ? player?.node?.avatar2 : player?.node?.avatar;
    }
    function allPlayers() {
        return [...(game.players || []), ...(game.dead || [])];
    }

    // ---------- 头像动皮 ----------
    function mountPortrait(player, deputy) {
        const host = avatarOf(player, deputy);
        if (!host) return null;
        const canvas = document.createElement("canvas");
        canvas.className = "haitu-kafka-portrait";
        canvas.style.cssText = "position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;border-radius:inherit;z-index:0";
        host.prepend(canvas);
        const engine = getRenderer();
        const portrait = { player, deputy, host, canvas, surface: null, background: null, actor: null, ready: false };
        portrait.surface = engine.createSurface(canvas, () => ({ width: host.clientWidth, height: host.clientHeight }));
        engine.load(skin().name).then(() => {
            if (portraits.get(player)?.get(deputy) !== portrait || engine !== renderer) return;
            const config = skin();
            portrait.background = engine.play(portrait.surface, { ...clone(config.beijing), loop: true });
            portrait.actor = engine.play(portrait.surface, { ...clone(config), loop: true });
            portrait.ready = true;
        }).catch(error => {
            // 播放器在加载途中被正常释放（如对局结束）不算故障，下次 refresh 会重建。
            if (engine === renderer && !disposed) fatalError = error;
            report(error);
            unmountPortrait(portrait);
        });
        if (!portraits.has(player)) portraits.set(player, new Map());
        portraits.get(player).set(deputy, portrait);
        return portrait;
    }
    function unmountPortrait(portrait) {
        if (!portrait) return;
        portrait.ready = false;
        portrait.canvas.remove();
        renderer?.removeSurface(portrait.surface);
        const records = portraits.get(portrait.player);
        if (records?.get(portrait.deputy) === portrait) {
            records.delete(portrait.deputy);
            if (!records.size) portraits.delete(portrait.player);
        }
    }
    function equipped(player) {
        if (!enabled || disposed) return null;
        if (!usesKafkaSkin(player, false) && !usesKafkaSkin(player, true)) return null;
        for (const deputy of slots(player)) {
            const portrait = portraits.get(player)?.get(deputy);
            if (portrait?.ready && portrait.canvas.isConnected) return { deputy, sprite: portrait };
        }
        return null;
    }
    function setActorVisible(portrait, visible) {
        if (portrait?.actor) portrait.actor.visible = visible;
    }

    function refresh() {
        if (disposed) return;
        const players = allPlayers();
        for (const [player, records] of [...portraits]) {
            for (const [deputy, portrait] of [...records]) {
                const valid = enabled && !fatalError && players.includes(player) && usesKafkaSkin(player, deputy) &&
                    portrait.host === avatarOf(player, deputy) && portrait.canvas.parentNode === portrait.host;
                if (!valid) unmountPortrait(portrait);
            }
        }
        for (const cast of [...casts]) {
            if (equipped(cast.player)?.sprite !== cast.sprite) finish(cast);
        }
        if (enabled && !fatalError && supported()) {
            for (const player of players) {
                for (const deputy of slots(player)) {
                    if (usesKafkaSkin(player, deputy) && !portraits.get(player)?.has(deputy)) mountPortrait(player, deputy);
                }
            }
        } else if (enabled && !supported()) {
            report(new Error("当前设备不支持 WebGL，卡芙卡动态皮肤不会显示。"));
        }
        // 场上没有卡芙卡时释放显存。
        if (!portraits.size && !casts.size && renderer) disposeRenderer();
    }

    // ---------- 全屏特效层 ----------
    function finish(cast) {
        if (!casts.delete(cast)) return;
        clearTimeout(cast.cueTimer);
        clearTimeout(cast.endTimer);
        releaseTransferCard(cast);
        if (cast.nodes) {
            for (const { node, restore } of cast.nodes) {
                restore?.();
                renderer?.stop(node);
            }
        }
        if (![...casts].some(other => other.sprite === cast.sprite)) setActorVisible(cast.sprite, true);
        cast.resolve();
    }
    function stopCasts() {
        for (const cast of [...casts]) finish(cast);
    }
    async function playLocal(action, player, target, cards = []) {
        if (!equipped(player)) return;
        if (action === "chanyin") return playAttackLocal(player, [target]);
        if (action === "xuanju") return playTransferLocal(player, target, cards);
        if (action === "yanling") return playControlLocal(player, target);
        report(new Error("卡芙卡动作不存在：" + action));
    }
    function loadAttack() {
        if (effectLoading) return effectLoading;
        const engine = getRenderer();
        const loading = effectLoading = (async () => {
            await engine.load(skin().name);
            if (engine !== renderer || effectLoading !== loading) throw new Error("卡芙卡特效播放器已重置。");
            if (!effect) {
                const canvas = document.createElement("canvas");
                canvas.className = "haitu-kafka-attack";
                canvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;z-index:100;pointer-events:none";
                document.body.append(canvas);
                effect = { canvas, engine, surface: engine.createSurface(canvas, () => ({ width: innerWidth, height: innerHeight })) };
            }
            return effect;
        })();
        loading.catch(() => { if (effectLoading === loading) effectLoading = null; });
        return loading;
    }
    function disposeEffect() {
        stopCasts();
        if (effect) {
            effect.engine.removeSurface(effect.surface);
            effect.canvas.remove();
        }
        effect = null;
        effectLoading = null;
    }
    function attackPosition(player, deputy, parameters = skin().gongji) {
        const avatar = deputy ? player.node?.avatar2 : player.node?.avatar;
        const rect = avatar?.getBoundingClientRect();
        if (!rect?.width || !rect.height) throw new Error("卡芙卡攻击动画缺少可见的施法者头像。");
        const { stage, margin } = skin().kafkaAttack;
        const scale = parameters.scale;
        const x = Math.max(margin + stage.x * scale, Math.min(innerWidth - margin - stage.x * scale, rect.left + rect.width / 2));
        const bottom = Math.min(innerHeight - margin, Math.max(margin, rect.bottom));
        return { x: x - stage.x * scale, y: innerHeight - bottom - stage.y * scale, scale, angle: 0 };
    }
    function playLayer(config, errorMessage) {
        const node = effect.engine.play(effect.surface, { ...config, loop: false });
        if (!node) throw new Error(errorMessage);
        return node;
    }
    function retargetBlade(node, position, target) {
        const skeleton = node.skeleton;
        const original = skeleton.updateWorldTransform;
        const { launch, target: exportedTarget } = skin().kafkaAttack;
        const from = { x: position.x + launch.x * position.scale, y: position.y + launch.y * position.scale };
        const dx = exportedTarget.x - launch.x, dy = exportedTarget.y - launch.y;
        const projectile = ["projectile", "echo_0", "echo_1"].map(name => skeleton.findBone(name));
        const impacts = ["impact_0", "impact_1", "impact_2", ...Array.from({ length: 10 }, (_, i) => "particle_" + i)].map(name => skeleton.findBone(name));
        const anchor = skeleton.findBone("target_anchor");
        if (projectile.some(bone => !bone) || impacts.some(bone => !bone) || !anchor) throw new Error("卡芙卡攻击骨骼缺少刀刃或命中锚点。");
        skeleton.updateWorldTransform = function (physics) {
            const rect = (target.node?.avatar || target)?.getBoundingClientRect();
            if (!rect?.width || !rect.height) {
                report(new Error("卡芙卡攻击目标已不可见，停止该目标的刀刃特效。"));
                node.completed = true;
                this.color.a = 0;
                return original.call(this, physics);
            }
            const to = { x: rect.left + rect.width / 2, y: innerHeight - rect.top - rect.height / 2 };
            const angle = Math.atan2(to.y - from.y, to.x - from.x) * 180 / Math.PI;
            for (const bone of projectile) {
                const progress = Math.max(0, Math.min(1, ((bone.x - launch.x) * dx + (bone.y - launch.y) * dy) / (dx * dx + dy * dy)));
                bone.x = (from.x + (to.x - from.x) * progress) / node.scale;
                bone.y = (from.y + (to.y - from.y) * progress) / node.scale;
                bone.rotation = angle;
            }
            for (const bone of impacts) {
                bone.x += to.x / node.scale - exportedTarget.x;
                bone.y += to.y / node.scale - exportedTarget.y;
            }
            anchor.x = to.x / node.scale;
            anchor.y = to.y / node.scale;
            return original.call(this, physics);
        };
        return () => { skeleton.updateWorldTransform = original; };
    }
    function stopPlayerCasts(player) {
        for (const cast of [...casts]) if (cast.player === player) finish(cast);
    }
    async function playAttackLocal(player, targets) {
        const worn = equipped(player);
        if (!worn) return;
        try {
            const { deputy, sprite } = worn;
            const visibleTargets = [...new Set(targets)].filter(target => {
                const rect = (target?.node?.avatar || target)?.getBoundingClientRect();
                return target !== player && rect?.width && rect.height;
            });
            if (!visibleTargets.length) throw new Error("卡芙卡攻击动画没有可见的实际攻击目标。");
            const layer = await loadAttack();
            if (equipped(player)?.sprite !== sprite || layer !== effect) return;
            stopPlayerCasts(player);
            const position = attackPosition(player, deputy), nodes = [];
            let resolve;
            const cue = new Promise(done => { resolve = done; });
            const cast = { action: "chanyin", player, deputy, sprite, nodes, resolve };
            casts.add(cast);
            try {
                const actor = playLayer({ ...clone(skin().gongji), ...position,
                    hideSlots: clone(skin().kafkaAttack.actorHideSlots) }, "卡芙卡出框人物未能播放。");
                nodes.push({ node: actor });
                for (const target of visibleTargets) {
                    const node = playLayer({ ...clone(skin().kafkaAttack.effect), x: 0, y: 0 }, "卡芙卡刀刃特效未能播放。");
                    const entry = { node };
                    nodes.push(entry);
                    entry.restore = retargetBlade(node, position, target);
                }
                setActorVisible(sprite, false);
                const timing = skin().kafkaSkills.chanyin;
                cast.cueTimer = setTimeout(resolve, timing.cue * 1000);
                cast.endTimer = setTimeout(() => finish(cast), timing.duration * 1000);
                return cue;
            } catch (error) { finish(cast); throw error; }
        } catch (error) { report(error); }
    }
    function judgePoint(target) {
        const node = target?.node?.judges;
        if (!node?.isConnected) throw new Error("宣剧目标缺少真实判定区。");
        const rect = node.getBoundingClientRect();
        const offset = skin().kafkaTransfer.judgeSlotSize / 2;
        // 空判定区可能高度为 0，但仍有真实的布局原点。
        return { x: rect.left + (rect.width || offset * 2) / 2, y: rect.top + (rect.height || offset * 2) / 2 };
    }
    function placeTransferCard(cast, progress) {
        const transfer = cast.transfer, to = judgePoint(transfer.target);
        const u = progress * progress * (3 - 2 * progress);
        const x = transfer.from.x + (to.x - transfer.from.x) * u;
        const y = transfer.from.y + (to.y - transfer.from.y) * u - Math.sin(Math.PI * u) * skin().kafkaTransfer.arc;
        transfer.position = { x, y };
        transfer.to = to;
        const scale = 1 + (skin().kafkaTransfer.judgeSlotSize / transfer.width - 1) * u;
        transfer.ghost.style.left = x + "px";
        transfer.ghost.style.top = y + "px";
        transfer.ghost.style.transform = `translate(-50%,-50%) scale(${scale})`;
        return transfer.position;
    }
    function releaseTransferCard(cast) {
        const transfer = cast.transfer;
        if (!transfer || transfer.released) return;
        transfer.released = true;
        transfer.ghost.remove();
        if (transfer.card.style.getPropertyValue("visibility") === "hidden") {
            if (transfer.visibility) transfer.card.style.setProperty("visibility", transfer.visibility, transfer.visibilityPriority);
            else transfer.card.style.removeProperty("visibility");
        }
    }
    function retargetThreads(node, position, cast) {
        const skeleton = node.skeleton, original = skeleton.updateWorldTransform;
        const threads = ["thread_0", "thread_1"].map(name => skeleton.findBone(name));
        const cardBone = skeleton.findBone("drag_card");
        if (threads.some(bone => !bone) || !cardBone) throw new Error("宣剧骨骼缺少蛛丝或拖牌锚点。");
        skeleton.updateWorldTransform = function (physics) {
            const timing = skin().kafkaSkills.xuanju, start = skin().kafkaTransfer.start;
            const time = skeleton.state.tracks[0]?.trackTime || 0;
            const progress = cast.transfer.arrived ? 1 : Math.max(0, Math.min(1, (time - start) / (timing.cue - start)));
            let card;
            try { card = placeTransferCard(cast, progress); }
            catch (error) {
                report(error);
                node.completed = true;
                this.color.a = 0;
                queueMicrotask(() => finish(cast));
                return original.call(this, physics);
            }
            const to = { x: card.x, y: innerHeight - card.y };
            for (const bone of threads) {
                const from = { x: position.x + bone.x * position.scale, y: position.y + bone.y * position.scale };
                bone.x = from.x / node.scale;
                bone.y = from.y / node.scale;
                bone.rotation = Math.atan2(to.y - from.y, to.x - from.x) * 180 / Math.PI;
                bone.scaleX = Math.hypot(to.x - from.x, to.y - from.y) / (skin().kafkaTransfer.threadWidth * node.scale);
            }
            cardBone.x = to.x / node.scale;
            cardBone.y = to.y / node.scale;
            return original.call(this, physics);
        };
        return () => { skeleton.updateWorldTransform = original; };
    }
    async function playTransferLocal(player, target, cards) {
        const worn = equipped(player);
        if (!worn) return;
        try {
            const { deputy, sprite } = worn;
            const card = cards[0];
            let rect = card?.getBoundingClientRect?.();
            if (!card?.isConnected || !rect?.width || !rect.height) throw new Error("宣剧未取得实际选中的手牌或装备牌，保留正常判定区结算。");
            judgePoint(target);
            const layer = await loadAttack();
            if (equipped(player)?.sprite !== sprite || layer !== effect) return;
            rect = card.getBoundingClientRect();
            if (!card.isConnected || !rect.width || !rect.height) throw new Error("宣剧选牌在动画加载时已离开可见区域，保留正常判定区结算。");
            judgePoint(target);
            const ghost = card.cloneNode(true);
            ghost.removeAttribute("id");
            ghost.querySelectorAll("[id]").forEach(node => node.removeAttribute("id"));
            ghost.classList.remove("selected", "removing", "thrown");
            ghost.classList.add("haitu-kafka-transfer-card");
            ghost.setAttribute("aria-hidden", "true");
            for (const [name, value] of Object.entries({
                position: "fixed", display: "block", width: rect.width + "px", height: rect.height + "px",
                margin: "0", transition: "none", animation: "none", "pointer-events": "none", "z-index": "101",
                visibility: "visible", opacity: "1", "transform-origin": "center",
                "box-sizing": "border-box",
                "background-image": getComputedStyle(card).backgroundImage,
            })) ghost.style.setProperty(name, value, "important");
            stopPlayerCasts(player);
            let resolve;
            const cue = new Promise(done => { resolve = done; });
            const cast = { action: "xuanju", player, deputy, sprite, nodes: [], resolve,
                transfer: { card, target, ghost, width: rect.width, from: { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 },
                    visibility: card.style.getPropertyValue("visibility"), visibilityPriority: card.style.getPropertyPriority("visibility") } };
            casts.add(cast);
            try {
                const parameters = skin().kafkaTransfer, position = attackPosition(player, deputy, parameters.actor);
                for (const config of [{ ...clone(parameters.actor), ...position }, { ...clone(parameters.effect), x: 0, y: 0 }]) {
                    const node = playLayer(config, "宣剧原生动效未能播放。");
                    cast.nodes.push({ node });
                }
                cast.nodes[1].restore = retargetThreads(cast.nodes[1].node, position, cast);
                placeTransferCard(cast, 0);
                document.body.append(ghost);
                card.style.setProperty("visibility", "hidden", "important");
                setActorVisible(sprite, false);
                const timing = skin().kafkaSkills.xuanju;
                cast.cueTimer = setTimeout(() => {
                    cast.transfer.arrived = true;
                    try { placeTransferCard(cast, 1); }
                    catch (error) { report(error); finish(cast); return; }
                    releaseTransferCard(cast);
                    resolve();
                }, timing.cue * 1000);
                cast.endTimer = setTimeout(() => finish(cast), timing.duration * 1000);
                return cue;
            } catch (error) { finish(cast); throw error; }
        } catch (error) { report(error); }
    }
    async function playControlLocal(player, target) {
        const worn = equipped(player);
        if (!worn) return;
        try {
            const { deputy, sprite } = worn;
            const layer = await loadAttack();
            if (equipped(player)?.sprite !== sprite || layer !== effect) return;
            const parameters = skin().kafkaControl;
            const position = attackPosition(player, deputy, parameters.actor);
            stopPlayerCasts(player);
            let resolve;
            const cue = new Promise(done => { resolve = done; });
            const cast = { action: "yanling", player, deputy, sprite, nodes: [], resolve };
            casts.add(cast);
            try {
                for (const config of [{ ...clone(parameters.actor), ...position }, { ...clone(parameters.effect), x: 0, y: 0 }]) {
                    const node = playLayer(config, "言灵原生动效未能播放。");
                    cast.nodes.push({ node });
                }
                const node = cast.nodes[1].node, skeleton = node.skeleton, original = skeleton.updateWorldTransform;
                const threads = ["thread_4", "thread_5", "thread_6"].map(name => skeleton.findBone(name));
                const anchor = skeleton.findBone("target_anchor"), control = skeleton.findBone("control");
                const frame = skeleton.findSlot("control_frame")?.getAttachment();
                if (!anchor || !control || !frame || threads.some(bone => !bone)) throw new Error("言灵骨骼缺少真实目标绑定锚点。");
                skeleton.updateWorldTransform = function (physics) {
                    const rect = (target?.node?.avatar || target)?.getBoundingClientRect();
                    if (!rect?.width || !rect.height) {
                        report(new Error("言灵目标已不可见，停止目标特效。"));
                        node.completed = true;
                        this.color.a = 0;
                        return original.call(this, physics);
                    }
                    const points = [{ x: rect.left, y: rect.top }, { x: rect.right, y: rect.top }, { x: rect.left + rect.width / 2, y: rect.bottom }];
                    threads.forEach((bone, index) => {
                        const from = { x: position.x + bone.x * position.scale, y: position.y + bone.y * position.scale };
                        const to = { x: points[index].x, y: innerHeight - points[index].y };
                        bone.x = from.x / node.scale;
                        bone.y = from.y / node.scale;
                        bone.rotation = Math.atan2(to.y - from.y, to.x - from.x) * 180 / Math.PI;
                        bone.scaleX = Math.hypot(to.x - from.x, to.y - from.y) / (skin().kafkaTransfer.threadWidth * node.scale);
                    });
                    anchor.x = (rect.left + rect.width / 2) / node.scale;
                    anchor.y = (innerHeight - rect.top - rect.height / 2) / node.scale;
                    control.x = control.y = 0;
                    control.scaleX = rect.width * parameters.frameScale / (frame.width * frame.scaleX * node.scale);
                    control.scaleY = rect.height * parameters.frameScale / (frame.height * frame.scaleY * node.scale);
                    return original.call(this, physics);
                };
                cast.nodes[1].restore = () => { skeleton.updateWorldTransform = original; };
                setActorVisible(sprite, false);
                const timing = skin().kafkaSkills.yanling;
                cast.cueTimer = setTimeout(resolve, timing.cue * 1000);
                cast.endTimer = setTimeout(() => finish(cast), timing.duration * 1000);
                return cue;
            } catch (error) { finish(cast); throw error; }
        } catch (error) { report(error); }
    }

    const api = {
        version: VERSION, skinName: SKIN_NAME, refresh, playLocal, playAttackLocal,
        async playAttack(player, targets, event) {
            if (!equipped(player)) return;
            if (event) {
                if (attacks.has(event)) return;
                attacks.add(event);
            }
            try {
                game.broadcast?.(function (player, targets) {
                    game.haituKafkaSkin?.playAttackLocal(player, targets);
                }, player, targets);
            } catch (error) { report(error); }
            return playAttackLocal(player, targets);
        },
        async play(action, player, target, cards = []) {
            if (!equipped(player)) return;
            try {
                game.broadcast?.(function (action, player, target, cards) {
                    game.haituKafkaSkin?.playLocal(action, player, target, cards);
                }, action, player, target, cards);
            } catch (error) { report(error); }
            return playLocal(action, player, target, cards);
        },
        setEnabled(value) {
            enabled = !!value;
            if (lib.config) lib.config.extension_美元杀_haitu_kafkaDynamic = enabled;
            if (enabled) { fatalError = null; warnings.clear(); }
            else stopCasts();
            refresh();
        },
        dispose() {
            enabled = false;
            stopCasts();
            refresh();
            disposeRenderer();
            disposed = true;
            clearInterval(timer);
            const index = lib.arenaReady?.indexOf(refresh);
            if (index >= 0) lib.arenaReady.splice(index, 1);
            game.removeGlobalSkill?.("_haitu_kafka_attack");
        },
        inspect() {
            return { version: VERSION, enabled, renderer: "美元杀内置 Spine 4.2", error: fatalError && String(fatalError.message || fatalError),
                portraits: [...portraits.values()].reduce((count, records) => count + [...records.values()].filter(p => p.ready).length, 0),
                casts: [...casts].map(cast => ({
                    action: cast.action, transfer: cast.transfer && {
                        from: cast.transfer.from, to: cast.transfer.to, position: cast.transfer.position,
                        released: !!cast.transfer.released,
                    }, nodes: cast.nodes?.map(({ node }) => ({
                        action: node.skeleton.state.tracks[0]?.animation?.name, time: node.skeleton.state.tracks[0]?.trackTime,
                        scale: node.scale, angle: node.angle,
                        hideSlots: node.hideSlots, projectile: node.skeleton.findBone("projectile") &&
                            { x: node.skeleton.findBone("projectile").worldX * node.scale, y: node.skeleton.findBone("projectile").worldY * node.scale },
                        visibleSlots: node.skeleton.slots.filter(slot => slot.getAttachment() && slot.color.a > 0.02).map(slot => slot.data.name),
                        attachedSlots: node.skeleton.slots.filter(slot => slot.getAttachment()).map(slot => slot.data.name),
                        targetAnchor: node.skeleton.findBone("target_anchor") && {
                            x: node.skeleton.findBone("target_anchor").worldX * node.scale,
                            y: node.skeleton.findBone("target_anchor").worldY * node.scale,
                        },
                    })),
                })) };
        },
    };
    game.haituKafkaSkin = api;
    lib.skill._haitu_kafka_attack = {
        trigger: { player: "useCard2" }, forced: true, silent: true, charlotte: true,
        filter(event, player) {
            if (!equipped(player) || !event.card || !event.targets?.length) return false;
            const type = get.type(event.card);
            return (type === "basic" || type === "trick") && get.tag(event.card, "damage") > 0;
        },
        content(event, trigger, player) { void game.haituKafkaSkin.playAttack(player, trigger.targets, trigger); },
    };
    game.addGlobalSkill?.("_haitu_kafka_attack");
    const timer = setInterval(() => { if (!document.hidden) refresh(); }, 900);
    lib.arenaReady?.push(refresh);
    refresh();
    return api;
}
