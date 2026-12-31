// 美元杀 · 动态皮肤展示舞台
//
// 在一个宽画面里播放：背景循环 + 待机立绘；点技能时播放骨骼里原本编排好的完整技能演出
// （出框人物、刀刃 / 蛛丝 / 言灵框，以及演示用的目标牌、判定区、计划牌），播完回到待机。
// 与图鉴预览共用同一个 Spine 播放器，关闭后释放显存。
import { kafkaSkinConfig } from "../kafka-skin-config.js";
import { acquireRenderer, releaseRenderer } from "./dynamic-skins.js";
import { fireflyPortrait, aimFireflyEffect } from "../firefly-skin.js";

const clone = value => JSON.parse(JSON.stringify(value));
const DEMO_SLOTS = ["target_card", "judgment_area", "plan_card"];

// 技能演出的取景框（骨骼坐标，y 向上）：人物在左，刀刃命中点约在 x=760
const SCENE = { x: -40, y: 20, width: 940, height: 620 };
// 背景循环的原始画框
const BACKDROP = { x: -60, y: 0, width: 512.1826, height: 640 };

export const SHOWCASE_ACTIONS = {
    yanling: kafkaSkinConfig.kafkaSkills.yanling.duration,
    xuanju: kafkaSkinConfig.kafkaSkills.xuanju.duration,
    chanyin: kafkaSkinConfig.kafkaSkills.chanyin.duration,
};

// 技能演出只隐藏背景，保留演示道具
const sceneHideSlots = () => kafkaSkinConfig.kafkaSkills.chanyin.hideSlots.filter(name => !DEMO_SLOTS.includes(name));

const webgl = () => typeof window !== "undefined" && typeof window.WebGLRenderingContext !== "undefined";

/**
 * 在 host 里建立展示舞台。返回 { ready, play(action), idle(), setSpeed(x), dispose() }。
 * host 所在图层带 .hk-paused 时停止绘制。
 */
export function mountShowcaseStage(host, { onState } = {}) {
    const backCanvas = document.createElement("canvas");
    backCanvas.className = "hk-show-back";
    const frontCanvas = document.createElement("canvas");
    frontCanvas.className = "hk-show-front";
    host.append(backCanvas, frontCanvas);

    let engine = null, back = null, front = null, backdrop = null, actor = null;
    let disposed = false, acquired = false, timer = 0, speed = 1, current = "idle";

    const measure = () => ({ width: host.clientWidth, height: host.clientHeight });
    const covered = () => !host.isConnected || !!host.closest(".hk-paused");

    function layout() {
        const { width, height } = measure();
        if (!width || !height) return;
        // 背景铺满（背景画布本身以半分辨率绘制，见 CSS）
        if (backdrop) {
            const bw = backCanvas.clientWidth || width, bh = backCanvas.clientHeight || height;
            const s = Math.max(bw / BACKDROP.width, bh / BACKDROP.height);
            backdrop.scale = s;
            backdrop.x = (bw - BACKDROP.width * s) / 2 - BACKDROP.x * s;
            backdrop.y = (bh - BACKDROP.height * s) / 2 - BACKDROP.y * s;
        }
        if (actor) {
            const s = Math.min(width / SCENE.width, height / SCENE.height);
            actor.scale = s;
            actor.x = (width - SCENE.width * s) / 2 - SCENE.x * s;
            actor.y = (height - SCENE.height * s) / 2 - SCENE.y * s;
            actor.speed = speed;
        }
    }

    function setActor(config) {
        if (actor) actor.completed = true;
        actor = engine.play(front, config);
        layout();
    }

    function idle() {
        if (disposed || !engine) return;
        clearTimeout(timer);
        current = "idle";
        setActor({ ...clone(kafkaSkinConfig), loop: true });
        onState?.(current);
    }

    function play(action) {
        if (disposed || !engine || !SHOWCASE_ACTIONS[action]) return false;
        clearTimeout(timer);
        current = action;
        setActor({ ...clone(kafkaSkinConfig), action, loop: false, hideSlots: sceneHideSlots() });
        onState?.(current);
        timer = setTimeout(idle, (SHOWCASE_ACTIONS[action] / speed) * 1000 + 350);
        return true;
    }

    const handle = {
        ready: null,
        get state() { return current; },
        play,
        idle,
        setSpeed(value) {
            speed = value > 0 ? value : 1;
            if (actor) actor.speed = speed;
            if (backdrop) backdrop.speed = speed;
            if (current !== "idle") {
                // 重新计时，保证慢放时也完整播完
                clearTimeout(timer);
                const left = Math.max(0.2, SHOWCASE_ACTIONS[current] - (actor?.skeleton?.state?.tracks?.[0]?.trackTime || 0));
                timer = setTimeout(idle, (left / speed) * 1000 + 350);
            }
        },
        dispose() {
            if (disposed) return;
            disposed = true;
            clearTimeout(timer);
            backCanvas.remove();
            frontCanvas.remove();
            if (back) engine?.removeSurface(back);
            if (front) engine?.removeSurface(front);
            if (acquired) releaseRenderer();
        },
    };

    if (!webgl()) {
        handle.ready = Promise.reject(new Error("当前设备不支持 WebGL"));
        return handle;
    }

    handle.ready = acquireRenderer().then(async instance => {
        acquired = true;
        if (disposed) { releaseRenderer(); throw new Error("已关闭"); }
        engine = instance;
        back = engine.createSurface(backCanvas, () => {
            back.hidden = covered();
            return { width: backCanvas.clientWidth, height: backCanvas.clientHeight };
        });
        front = engine.createSurface(frontCanvas, () => {
            front.hidden = covered();
            layout();
            return measure();
        });
        await engine.load(kafkaSkinConfig.name);
        if (disposed) throw new Error("已关闭");
        backdrop = engine.play(back, { ...clone(kafkaSkinConfig.beijing), loop: true });
        idle();
        return handle;
    });
    handle.ready.catch(() => {});
    return handle;
}

// 直接播放对局所用的骨骼和特效。演示坐标限制在舞台内，不调用对局技能。
export const fireflyScenes = [
    { key: "idle", name: "待机", tag: "头像动皮", desc: "星海中，流萤轻轻眨眼，蝴蝶绕身飞舞。", actor: "DaiJi" },
    { key: "orbit", name: "出框盘旋", tag: "普通回合", desc: "从武将框飞出，随蝴蝶在场上盘旋。", actor: "Orbit", duration: 6.6 },
    { key: "strike", name: "飞蝶攻击", tag: "使用杀", desc: "挥手放出蝴蝶，飞向对手。", actor: "GongJi", fx: "Strike", target: "目标", duration: 2.5 },
    { key: "fall", name: "失熵", tag: "结束阶段", desc: "青绿纹路浮现，流萤俯身坠回框内，蝴蝶砸向空置装备栏。", actor: "ShiShang", fx: "Crash", target: "装备栏", duration: 2.6 },
    { key: "kindle", name: "天火起手", tag: "天火回合", desc: "承接失熵的最后一帧，身边的蝴蝶爆燃，流萤重新升空。", actor: "TianHuoStart", fx: "Kindle", duration: 4.6 },
    { key: "ignite", name: "天火 · 扑光", tag: "普通回合 · 对敌", desc: "萤火虫在目标身上爆开，蝶群扑向紫色火光。", actor: "GongJi", fx: "Ignite", target: "目标", duration: 2.5 },
    { key: "weave", name: "天火 · 化茧", tag: "普通回合 · 对己", desc: "蝴蝶缠绕成茧，化作柔和的烛焰。", actor: "Weave", duration: 2.3 },
    { key: "dual", name: "天火 · 合击", tag: "天火回合 · 对敌", desc: "流萤与开拓者的幻影从两侧冲向目标，化作蝶群。", fx: "Dual", target: "目标", duration: 3 },
    { key: "rebirth", name: "天火 · 破茧", tag: "天火回合 · 对己", desc: "燃烧的茧爆裂，流萤随蝶群现身。", actor: "Rebirth", fx: "Emerge", duration: 2.5 },
    { key: "restore", name: "茧我", tag: "恢复装备栏", desc: "坠落的蝴蝶在装备栏上燃烧，浴火重生后飞走。", actor: "DaiJi", fx: "JianWo", target: "装备栏", duration: 2.6 },
];

export function mountFireflyStage(host, { onState } = {}) {
    function append(tag, className) {
        const node = document.createElement(tag);
        node.className = className;
        host.append(node);
        return node;
    }
    const backCanvas = append("canvas", "hk-show-back");
    const card = append("div", "hk-firefly-card");
    const target = append("div", "hk-firefly-target");
    const canvas = append("canvas", "hk-show-front");
    card.hidden = target.hidden = true;
    let engine, back, front, sky, actor, effect, started = 0, speed = 1, disposed = false;
    let scene = fireflyScenes[0];
    const source = [0, 0];
    const clock = () => sky.skeleton.state.tracks[0].trackTime;
    const covered = () => !host.isConnected || !!host.closest(".hk-paused");

    function play(key) {
        const next = fireflyScenes.find(item => item.key === key);
        if (!sky || disposed || !next) return false;
        engine.stop(actor);
        engine.stop(effect);
        scene = next;
        started = clock();
        actor = effect = null;
        if (scene.actor) {
            actor = engine.play(front, { name: "XingXiang", action: scene.actor, loop: true, speed });
            // 保留失熵的尾帧，其他短动作接回对应的待机。
            const state = actor.skeleton.state;
            if (!["DaiJi", "Orbit"].includes(scene.actor)) {
                state.tracks[0].loop = false;
                if (key !== "fall") state.addAnimation(0, ["kindle", "rebirth"].includes(key) ? "TianHuoIdle" : "DaiJi", true, 0);
            }
        }
        if (scene.fx) {
            effect = engine.play(front, { name: "TeXiao", action: scene.fx, speed });
            if (["strike", "ignite", "fall"].includes(key)) aimFireflyEffect(effect, source);
        }
        card.hidden = !["orbit", "fall", "kindle"].includes(key);
        target.hidden = !scene.target;
        target.textContent = scene.target || "";
        target.classList.toggle("is-slot", scene.target === "装备栏");
        onState?.(key);
        return true;
    }

    function layout() {
        const width = host.clientWidth, height = host.clientHeight;
        front.hidden = covered();
        if (!sky || !width || !height) return { width, height };
        const t = clock() - started;
        if (scene.duration && t >= scene.duration) {
            queueMicrotask(() => play("idle"));
        }
        const key = scene.key;
        const scale = Math.min(width / 1330, height / 1850);
        const mid = width * .5, cy = height * .5;
        const smooth = value => .5 - .5 * Math.cos(Math.PI * Math.min(1, Math.max(0, value)));
        const place = (node, x, y, size) => Object.assign(node, { x, y, scale: size });
        const homeX = width * .19, homeY = height * .34;
        const ranged = key === "strike" || key === "ignite";
        if (actor) {
            let x = mid, y = cy, size = scale;
            if (key === "orbit" || key === "kindle" || key === "fall") {
                const k = key === "fall" ? 1 - smooth(t / 1.45) : smooth(t / .85);
                const a = key === "orbit" ? Math.max(0, t - .85) * 1.1 : 0;
                x = homeX + (mid - homeX + Math.sin(a) * width * .24) * k;
                y = homeY + (cy - homeY + Math.sin(a * 2) * height * .09) * k;
                size *= .4 + k * (key === "orbit" ? .32 : .6);
                if (key !== "orbit") y += (1 - k) * 124 * size;
            } else if (ranged || key === "restore") {
                x = width * .29;
            }
            place(actor, x, y, size);
        }
        if (effect) {
            let x = mid, y = cy, size = scale;
            if (ranged) {
                x = width * .76;
                source[0] = actor.x + 124 * scale;
                source[1] = actor.y + 508 * scale;
            } else if (key === "dual") {
                size = Math.min(width / 2450, height / 1520);
            } else if (key === "fall" || key === "restore") {
                x = width * (key === "fall" ? .48 : .66);
                y = height * .29;
                size *= .72;
                source[0] = mid;
                source[1] = height * .72;
            } else if (key === "kindle") {
                x = actor.x;
                y = actor.y;
            }
            place(effect, x, y, size);
            if (!target.hidden) {
                target.style.left = x + "px";
                target.style.bottom = y + "px";
            }
        }
        return { width, height };
    }

    const handle = {
        get state() { return scene.key; },
        idle: () => play("idle"),
        play,
        setSpeed(value) {
            speed = value > 0 ? value : 1;
            for (const node of [sky, actor, effect]) if (node) node.speed = speed;
        },
        dispose() {
            if (disposed) return;
            disposed = true;
            for (const node of [backCanvas, card, target, canvas]) node.remove();
            if (back) engine.removeSurface(back);
            if (front) engine.removeSurface(front);
            releaseRenderer();
        },
    };
    handle.ready = acquireRenderer().then(async instance => {
        if (disposed) return;
        engine = instance;
        await Promise.all([fireflyPortrait.load(engine), fireflyPortrait.loadEffects(engine)]);
        if (disposed) return;
        back = engine.createSurface(backCanvas, () => {
            back.hidden = covered();
            const width = backCanvas.clientWidth, height = backCanvas.clientHeight;
            sky.scale = Math.max(width / 1000, height / 1740);
            return { width, height };
        });
        front = engine.createSurface(canvas, layout);
        sky = engine.play(back, { name: "BeiJing", action: "DaiJi", loop: true, x: [0,.5], y: [0,.5], speed });
        play("idle");
        return handle;
    });
    return handle;
}
