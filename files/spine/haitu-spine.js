// 美元杀自带的 Spine 4.2 播放器。
//
// 不依赖十周年UI / 皮肤切换：运行时（./spine-4.2.js）是扩展内的私有副本，
// 不读写任何全局 spine_4_2、AnimationManager、decadeUI、skinSwitch。
//
// 结构：只建一个隐藏的 WebGL 上下文（贴图只上传一次），每一帧依次把各个
// “画面”（武将头像上的动皮、全屏特效层）渲染到它上面，再用 drawImage
// 复制到各自可见的 2D canvas。这样多个卡芙卡同时在场也只占一份显存。
//
// 坐标规则与十周年UI的 APNode 相同：
//   x/y 为数字时 = 数字 * dpr；为 [px, 比例] 时 = px * dpr + 比例 * 画面像素宽/高；
//   原点在画面左下角；实际缩放 = scale * dpr。

const RUNTIME_URL = new URL("./spine-4.2.js", import.meta.url).href;
let runtimePromise = null;

export function loadSpineRuntime() {
    if (!runtimePromise) {
        runtimePromise = import(RUNTIME_URL).then(module => module.default).catch(error => {
            runtimePromise = null;
            throw error;
        });
    }
    return runtimePromise;
}

function xhr(url, type) {
    return new Promise((resolve, reject) => {
        const request = new XMLHttpRequest();
        request.open("GET", url, true);
        request.responseType = type;
        request.onload = () => {
            // file:// 在部分安卓/桌面环境下返回 status 0。
            if (request.status === 200 || (request.status === 0 && request.response)) resolve(request.response);
            else reject(new Error(`读取失败（${request.status}）：${url}`));
        };
        request.onerror = () => reject(new Error(`读取失败：${url}`));
        request.send();
    });
}

async function readFile(url, type) {
    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error(String(response.status));
        return type === "text" ? await response.text() : await response.arrayBuffer();
    } catch (error) {
        // fetch 不支持 file:// 的环境退回 XHR。
        return xhr(url, type === "text" ? "text" : "arraybuffer");
    }
}

function loadImage(url) {
    const attempt = cors => new Promise((resolve, reject) => {
        const image = new Image();
        if (cors) image.crossOrigin = "anonymous";
        image.onload = () => resolve(image);
        image.onerror = () => reject(new Error(`贴图读取失败：${url}`));
        image.src = url;
    });
    const crossOrigin = /^https?:/i.test(url) && !url.startsWith(location.origin);
    return crossOrigin ? attempt(true).catch(() => attempt(false)) : attempt(false);
}

function calc(value, refer, dpr) {
    return Array.isArray(value) ? value[0] * dpr + value[1] * refer : (value || 0) * dpr;
}

export class HaituSpineRenderer {
    /** @param {string} baseURL 骨骼文件所在目录（以 / 结尾）的绝对地址 */
    constructor(baseURL) {
        this.baseURL = baseURL;
        this.surfaces = new Set();
        this.data = new Map();
        this.loaded = new Map();
        this.requestId = null;
        this.frameTime = null;
        this.mobile = !!globalThis.matchMedia?.("(pointer: coarse)")?.matches ||
            /Android|iPhone|iPad/i.test(globalThis.navigator?.userAgent || "");
        this.visibilityChanged = () => {
            this.frameTime = null;
            if (!document.hidden && this.surfaces.size) this.start();
        };
        globalThis.document?.addEventListener?.("visibilitychange", this.visibilityChanged);
        this.disposed = false;
        this.ready = this.init();
    }

    async init() {
        const spine = await loadSpineRuntime();
        if (this.disposed) throw new Error("播放器已销毁");
        this.spine = spine;
        this.canvas = document.createElement("canvas");
        this.canvas.width = this.canvas.height = 1;
        const config = { alpha: true, premultipliedAlpha: true, antialias: true, preserveDrawingBuffer: false };
        this.context = new spine.ManagedWebGLRenderingContext(this.canvas, config);
        this.gl = this.context.gl;
        if (!this.gl) throw new Error("当前设备不支持 WebGL，无法播放动态皮肤。");
        this.shader = spine.Shader.newTwoColoredTextured(this.context);
        this.batcher = new spine.PolygonBatcher(this.context);
        this.skeletonRenderer = new spine.SkeletonRenderer(this.context);
        this.mvp = new spine.Matrix4();
        this.boundRender = timestamp => this.render(timestamp);
        return this;
    }

    /** 读取并缓存骨骼数据。name 相对 baseURL，不带扩展名，如 "kafka-dynamic/character1"。 */
    load(name) {
        if (this.data.has(name)) return this.data.get(name);
        const promise = (async () => {
            await this.ready;
            const spine = this.spine;
            const base = new URL(name, this.baseURL).href;
            const folder = base.slice(0, base.lastIndexOf("/") + 1);
            const [skel, atlasText] = await Promise.all([readFile(base + ".skel", "binary"), readFile(base + ".atlas", "text")]);
            const atlas = new spine.TextureAtlas(atlasText);
            const images = await Promise.all(atlas.pages.map(page => loadImage(folder + page.name)));
            if (this.disposed) throw new Error("播放器已销毁");
            atlas.pages.forEach((page, index) => page.setTexture(new spine.GLTexture(this.context, images[index])));
            const binary = new spine.SkeletonBinary(new spine.AtlasAttachmentLoader(atlas));
            const skeletonData = binary.readSkeletonData(new Uint8Array(skel));
            const loaded = { atlas, skeletonData, premultipliedAlpha: atlas.pages.some(page => page.pma) };
            this.loaded.set(name, loaded);
            return loaded;
        })();
        promise.catch(() => this.data.get(name) === promise && this.data.delete(name));
        this.data.set(name, promise);
        return promise;
    }

    /**
     * 建立一个可见画面。
     * @param {HTMLCanvasElement} canvas 可见的 2D canvas
     * @param {() => {width:number,height:number}} measure 返回画面 CSS 尺寸
     */
    createSurface(canvas, measure) {
        const surface = { canvas, ctx: canvas.getContext("2d"), measure, nodes: [], hidden: false, width: 0, height: 0, dpr: 1, dirty: true };
        this.surfaces.add(surface);
        return surface;
    }

    removeSurface(surface) {
        if (!surface) return;
        surface.nodes.length = 0;
        this.surfaces.delete(surface);
        surface.ctx?.clearRect(0, 0, surface.canvas.width, surface.canvas.height);
    }

    /** 在画面上播放一段动画，返回节点。骨骼必须已 load 完成（同步调用，便于与技能时序对齐）。 */
    play(surface, config) {
        const loaded = this.loaded.get(config.name);
        if (!loaded) throw new Error(`骨骼 ${config.name} 尚未加载。`);
        if (this.disposed || !this.surfaces.has(surface)) return null;
        const { skeletonData, premultipliedAlpha } = loaded;
        const spine = this.spine;
        const skeleton = new spine.Skeleton(skeletonData);
        skeleton.setToSetupPose();
        const state = new spine.AnimationState(new spine.AnimationStateData(skeletonData));
        skeleton.state = state;
        const actionName = config.action && skeletonData.findAnimation(config.action) ? config.action : skeletonData.animations[0]?.name;
        if (!actionName) throw new Error(`骨骼 ${config.name} 没有任何动画。`);
        const node = {
            name: config.name, action: actionName, skeleton,
            x: config.x, y: config.y, scale: config.scale == null ? 1 : config.scale, angle: config.angle || 0,
            speed: config.speed == null ? 1 : config.speed, opacity: config.opacity == null ? 1 : config.opacity,
            loop: !!config.loop, hideSlots: [...(config.hideSlots || [])], visible: true, completed: false,
            premultipliedAlpha: config.alpha == null ? premultipliedAlpha : !!config.alpha,
        };
        node.hiddenSlotObjects = node.hideSlots.map(slotName => skeleton.findSlot(slotName)).filter(Boolean);
        state.setAnimation(0, actionName, node.loop).mixDuration = 0;
        state.addListener({ complete: () => { if (!node.loop) node.completed = true; } });
        this.hideSlots(node);
        skeleton.updateWorldTransform(spine.Physics.update);
        surface.nodes.push(node);
        this.start();
        return node;
    }

    stop(node) {
        if (node) node.completed = true;
    }

    hideSlots(node) {
        for (const slot of node.hiddenSlotObjects) slot.setAttachment(null);
    }

    start() {
        if (this.requestId == null && !this.disposed) this.requestId = requestAnimationFrame(this.boundRender);
    }

    render(timestamp) {
        this.requestId = null;
        if (this.disposed || document.hidden) return;
        // 触屏设备限制最高绘制频率，动画进度始终使用实际经过的时间。
        if (this.mobile && this.frameTime != null && timestamp - this.frameTime < 1000 / 60 - 1) {
            this.start();
            return;
        }
        const delta = this.frameTime == null ? 0 : Math.min(timestamp - this.frameTime, 100) / 1000;
        this.frameTime = timestamp;
        let active = false;
        for (const surface of this.surfaces) {
            surface.nodes = surface.nodes.filter(node => !node.completed);
            if (!surface.nodes.length) {
                if (surface.dirty) {
                    surface.ctx.clearRect(0, 0, surface.canvas.width, surface.canvas.height);
                    surface.dirty = false;
                }
                continue;
            }
            active = true;
            try { this.renderSurface(surface, delta); }
            catch (error) {
                console.warn("美元杀：动态皮肤渲染出错，已停止该画面。", error);
                surface.nodes.length = 0;
            }
        }
        if (active) this.start();
        else this.frameTime = null;
    }

    renderSurface(surface, delta) {
        const spine = this.spine, gl = this.gl;
        const size = surface.measure();
        // 头像保持清晰，避免高 DPR 手机对全屏特效分配数倍于显示需求的缓冲区。
        const area = Math.max(1, (size?.width || 0) * (size?.height || 0));
        const budget = this.mobile ? 1280 * 720 : 2560 * 1440;
        const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 1),
            this.mobile ? 2 : 3, Math.sqrt(budget / area));
        const width = Math.max(1, Math.round((size?.width || 0) * dpr));
        const height = Math.max(1, Math.round((size?.height || 0) * dpr));
        for (const node of surface.nodes) {
            const advance = delta * node.speed;
            node.skeleton.state.update(advance);
            node.skeleton.state.apply(node.skeleton);
            this.hideSlots(node);
            node.skeleton.update?.(advance);
        }
        if (!size?.width || !size?.height || surface.hidden) {
            if (surface.dirty) surface.ctx.clearRect(0, 0, surface.canvas.width, surface.canvas.height);
            surface.dirty = false;
            return;
        }
        if (surface.canvas.width !== width || surface.canvas.height !== height) {
            surface.canvas.width = width;
            surface.canvas.height = height;
        }
        if (this.canvas.width < width || this.canvas.height < height) {
            this.canvas.width = Math.max(this.canvas.width, width);
            this.canvas.height = Math.max(this.canvas.height, height);
        }
        gl.viewport(0, 0, width, height);
        gl.enable(gl.SCISSOR_TEST);
        gl.scissor(0, 0, width, height);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        this.shader.bind();
        this.shader.setUniformi(spine.Shader.SAMPLER, 0);
        for (const node of surface.nodes) {
            const skeleton = node.skeleton;
            skeleton.color.a = node.opacity;
            skeleton.x = skeleton.y = 0;
            // 可能被调用方逐帧重写（如刀刃/蛛丝重定位），因此通过实例属性调用。
            skeleton.updateWorldTransform(spine.Physics.update);
            if (!node.visible || node.completed || skeleton.color.a <= 0) continue;
            this.setMatrix(node, width, height, dpr);
            this.shader.setUniform4x4f(spine.Shader.MVP_MATRIX, this.mvp.values);
            this.batcher.begin(this.shader);
            this.skeletonRenderer.premultipliedAlpha = node.premultipliedAlpha;
            this.skeletonRenderer.draw(this.batcher, skeleton);
            this.batcher.end();
        }
        gl.disable(gl.SCISSOR_TEST);
        surface.ctx.clearRect(0, 0, width, height);
        // WebGL 原点在左下角：渲染区域位于隐藏画布底部。
        surface.ctx.drawImage(this.canvas, 0, this.canvas.height - height, width, height, 0, 0, width, height);
        surface.dirty = true;
        surface.width = width;
        surface.height = height;
        surface.dpr = dpr;
    }

    setMatrix(node, width, height, dpr) {
        const tx = calc(node.x, width, dpr), ty = calc(node.y, height, dpr);
        const scale = node.scale * dpr, radians = (node.angle || 0) * Math.PI / 180;
        const cos = Math.cos(radians) * scale, sin = Math.sin(radians) * scale;
        const v = this.mvp.values;
        v.fill(0);
        // 正交投影(0..width, 0..height) × 平移 × 旋转 × 缩放，列主序。
        v[0] = 2 * cos / width;
        v[1] = 2 * sin / height;
        v[4] = -2 * sin / width;
        v[5] = 2 * cos / height;
        v[10] = 1;
        v[12] = 2 * tx / width - 1;
        v[13] = 2 * ty / height - 1;
        v[15] = 1;
    }

    dispose() {
        if (this.disposed) return;
        this.disposed = true;
        globalThis.document?.removeEventListener?.("visibilitychange", this.visibilityChanged);
        if (this.requestId != null) cancelAnimationFrame(this.requestId);
        for (const surface of [...this.surfaces]) this.removeSurface(surface);
        for (const promise of this.data.values()) promise.then(({ atlas }) => atlas.dispose()).catch(() => {});
        this.data.clear();
        this.loaded.clear();
        try {
            this.batcher?.dispose();
            this.shader?.dispose();
            this.gl?.getExtension("WEBGL_lose_context")?.loseContext();
        } catch (error) { /* 销毁时忽略 */ }
    }
}
