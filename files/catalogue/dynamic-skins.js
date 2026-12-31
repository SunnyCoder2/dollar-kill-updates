// 美元杀 · 图鉴里的动态皮肤、实时预览与缩略图。
import { KAFKA_SKIN_NAME, kafkaSkinConfig } from "../kafka-skin-config.js";
import { fireflyPortrait } from "../firefly-skin.js";

const EXT_BASE = new URL("../", import.meta.url).href;

const DEFS = {
    haitu_firefly: fireflyPortrait,
    haitu_kafuka: {
        name: KAFKA_SKIN_NAME,
        resource: kafkaSkinConfig,
        // 骨骼 setup pose 的包围盒（skeleton.json → skeleton），用于在任意画框里居中铺满
        box: { x: -60, y: 0, width: 512.1826, height: 640 },
    },
};

const webgl = () => typeof window !== "undefined" && typeof window.WebGLRenderingContext !== "undefined";
const normalize = value => String(value || "").replace(/__\d+$/, "").replace(/[()（）\s_]/g, "").replace(/动态|动/g, "");

/** 皮肤目录里的这一款是否带动态立绘。 */
export function isDynamicSkin(character, skinName) {
    const def = DEFS[character];
    return !!def && webgl() && normalize(skinName) === normalize(def.name);
}

/** 动态皮肤写入出战配置时用的名字。 */
export function dynamicSkinName(character) {
    return DEFS[character]?.name || "";
}

export function cachedPoster(character) {
    return posterCache.get(character) || "";
}

// ---------------------------------------------------------------- 共享播放器（引用计数，用完即释放显存）
let renderer = null, users = 0, loading = null, disposeTimer = 0;

async function acquire() {
    users++;
    clearTimeout(disposeTimer);
    if (!renderer) {
        loading = loading || import("../spine/haitu-spine.js").then(module => {
            if (!renderer) renderer = new module.HaituSpineRenderer(EXT_BASE);
            return renderer;
        }).finally(() => { loading = null; });
        await loading;
    }
    if (!renderer) throw new Error("动态皮肤播放器已释放");
    return renderer;
}

/** 皮肤展示页等共用同一个播放器：acquireRenderer() 与 releaseRenderer() 必须成对调用。 */
export const acquireRenderer = () => acquire();
export const releaseRenderer = () => release();

// 没人用时稍等再释放：详情页重绘、切换皮肤时不必重新上传贴图
function release() {
    users = Math.max(0, users - 1);
    if (users) return;
    clearTimeout(disposeTimer);
    disposeTimer = setTimeout(() => {
        if (users || !renderer) return;
        const engine = renderer;
        renderer = null;
        try { engine.dispose(); } catch (e) { /* ignore */ }
    }, 4000);
}

function loadPortrait(engine, def) {
    return def.load ? def.load(engine) : engine.load(def.resource.name);
}

function playOn(engine, surface, def) {
    if (def.play) return def.play(engine, surface);
    const config = def.resource;
    const clone = value => JSON.parse(JSON.stringify(value));
    return [
        engine.play(surface, { ...clone(config.beijing), loop: true }),
        engine.play(surface, { ...clone(config), loop: true }),
    ].filter(Boolean);
}

// 让 512×640 的骨骼在 width×height 的画框里居中铺满（cover）
function fit(nodes, def, width, height) {
    if (def.fit) return def.fit(nodes, width, height);
    const box = def.box;
    const scale = Math.max(width / box.width, height / box.height);
    const x = (width - box.width * scale) / 2 - box.x * scale;
    const y = (height - box.height * scale) / 2 - box.y * scale;
    for (const node of nodes) {
        node.scale = scale;
        node.x = x;
        node.y = y;
    }
}

/**
 * 在 host 里实时播放动态皮肤。返回句柄，务必在移除 host 前 dispose()。
 * host 所在图层带 .hk-paused（被其它窗口盖住）时停止绘制。
 */
export function mountDynamicPreview(host, id, { onReady, onError } = {}) {
    const def = DEFS[id];
    if (!def || !webgl()) return null;
    const canvas = document.createElement("canvas");
    canvas.className = "hk-dyn-canvas";
    host.appendChild(canvas);
    let engine = null, surface = null, nodes = [], disposed = false, acquired = false;
    const handle = {
        dispose() {
            if (disposed) return;
            disposed = true;
            canvas.remove();
            if (surface) engine?.removeSurface(surface);
            if (acquired) release();
        },
    };
    acquire().then(async instance => {
        acquired = true;
        if (disposed) { release(); return; }
        engine = instance;
        surface = engine.createSurface(canvas, () => {
            const width = host.clientWidth, height = host.clientHeight;
            surface.hidden = !host.isConnected || !!host.closest(".hk-paused");
            if (width && height) fit(nodes, def, width, height);
            return { width, height };
        });
        await loadPortrait(engine, def);
        if (disposed) return;
        nodes = playOn(engine, surface, def);
        fit(nodes, def, host.clientWidth || 1, host.clientHeight || 1);
        onReady?.();
    }).catch(error => {
        if (disposed) return;
        console.warn("美元杀图鉴：动态皮肤预览失败", error);
        handle.dispose();
        onError?.(error);
    });
    return handle;
}

// ---------------------------------------------------------------- 缩略图：离屏渲染一帧，转成图片缓存
const posterCache = new Map();
const posterJobs = new Map();

export function dynamicPoster(id) {
    if (posterCache.has(id)) return Promise.resolve(posterCache.get(id));
    if (posterJobs.has(id)) return posterJobs.get(id);
    const def = DEFS[id];
    if (!def || !webgl()) return Promise.resolve(null);
    const job = (async () => {
        const engine = await acquire();
        const canvas = document.createElement("canvas");
        const size = { width: 240, height: 300 };
        let surface = null;
        try {
            await loadPortrait(engine, def);
            surface = engine.createSurface(canvas, () => size);
            const nodes = playOn(engine, surface, def);
            fit(nodes, def, size.width, size.height);
            // 先跑一小段让动画/物理进入姿态，再等到真正画出一帧
            const started = performance.now();
            await new Promise(resolve => setTimeout(resolve, 450));
            while (!surface.dirty && performance.now() - started < 3000) await new Promise(resolve => setTimeout(resolve, 100));
            if (!surface.dirty) return null;
            const url = canvas.toDataURL("image/jpeg", 0.86);
            posterCache.set(id, url);
            return url;
        } finally {
            if (surface) engine.removeSurface(surface);
            release();
        }
    })().catch(error => {
        console.warn("美元杀图鉴：动态皮肤缩略图生成失败", error);
        return null;
    }).finally(() => posterJobs.delete(id));
    posterJobs.set(id, job);
    return job;
}
