// 新客户端由 import map 提供 noname，旧版模块客户端提供根目录 noname.js。
// 只加载同一份引擎，武将包无需依赖调试模式暴露的 window.game。
let core;
try {
    core = await import("noname");
} catch (error) {
    if (!(error instanceof TypeError)) throw error;
    core = await import("../../noname.js");
}
export const { lib, game, ui, get, ai, _status } = core;
