// 美元杀扩展入口。
//
// 正常启动时让浏览器并行加载 main.js 的依赖。只有失败才逐个定位缺失模块。
export const type = "extension";

const MODULES = [
    "./engine.js",
    "./spine/haitu-spine.js",
    "./firefly-skin.js",
    "./kafka-skin-config.js",
    "./kafka-skin.js",
    "./version.js",
    "./updater.js",
    "./character.js",
    "./cards.js",
    "./choose-character.js",
    "./ban.js",
    "./training.js",
    "./star-skill.js",
    "./gelin/buff.js",
    "./gelin/galgame.js",
    "./gelin/gouzhu.js",
    "./gelin/gelin.js",
    "./xiulian/xiulian.js",
    "./virtual-acc/items.js",
    "./virtual-acc/virtual-acc.js",
    "./task-system.js",
    "./catalogue/game-icons.js",
    "./catalogue/dynamic-skins.js",
    "./catalogue/neon-recolor.js",
    "./catalogue/skin-showcase.js",
    "./catalogue/social-phone.js",
    "./catalogue/library.js",
    "./catalogue/catalogue.js",
];

const MAX_ATTEMPTS = 3;

const isFetchError = error => {
    const message = String((error && error.message) || error);
    return /Failed to fetch dynamically imported module|Failed to load module script|error loading dynamically imported module|Importing a module script failed/i.test(message);
};

async function importModule(path, attempts = MAX_ATTEMPTS) {
    let lastError;
    for (let attempt = 0; attempt < attempts; attempt++) {
        try {
            return await import(new URL(path, import.meta.url).href);
        } catch (error) {
            lastError = error;
            // 只有“取不到文件”才重试；语法错误/运行时报错重试也没用，直接抛出。
            if (!isFetchError(error) || attempt === attempts - 1) {
                throw error;
            }
            await new Promise(resolve => setTimeout(resolve, 200 * (attempt + 1)));
        }
    }
    throw lastError;
}

export default async function (...args) {
    let factory;
    try {
        ({ default: factory } = await importModule("./main.js"));
    } catch (cause) {
        let file = "./main.js", reason = cause;
        if (isFetchError(cause)) {
            for (const path of MODULES) {
                try { await importModule(path, 1); }
                catch (error) { file = path; reason = error; break; }
            }
        }
        console.error("美元杀：模块加载失败", file, reason);
        throw new Error([
            "美元杀无法加载 " + file,
            "请使用支持 ES 模块的无名杀，检查 extension/美元杀/ 下是否直接包含 extension.js 和 info.json。",
            "若导入中断，请关闭游戏后完整解压通用包，避免重复嵌套美元杀目录。",
            String(reason?.message || reason),
        ].join("\n"));
    }
    if (typeof factory !== "function") {
        throw new Error("美元杀扩展的 main.js 没有导出默认函数，请重新解压完整安装包。");
    }
    return await factory(...args);
}
