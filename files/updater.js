/** 美元杀手动增量更新。只信任内置公钥签发的固定仓库版本。 */
const repo = "SunnyCoder2/dollar-kill-updates";
const pub = "MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEajv3bZgQwnrzpiUwaVi0EutlhjTMHLjizYryjOLL0d3+6GNBLmePTwYtn4Z8wag0JZ6yFEE2vQIplsy1NghgYw==";
const root = "extension/美元杀/";
const bytes = b64 => Uint8Array.from(atob(b64), c => c.charCodeAt(0));
const text = data => new TextDecoder().decode(data);
const mb = 1024 * 1024;
const size = n => n >= mb ? (n / mb).toFixed(2) + " MB" : Math.ceil(n / 1024) + " KB";
const versionPattern = /^(0|[1-9]\d{0,5})(\.(0|[1-9]\d{0,5})){2}$/;
function compare(a, b) {
    const parts = b.split(".");
    return a.split(".").map((v,i) => Number(v) - Number(parts[i])).find(Boolean) || 0;
}
async function digest(data) {
    const value = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(value), b => b.toString(16).padStart(2,"0")).join("");
}
const invalid = () => { throw Error("更新清单异常，已停止。"); };
function validate(list) {
    if (list.name !== "美元杀" || !versionPattern.test(list.version) || !/^[a-f0-9]{40}$/.test(list.commit) ||
        !Array.isArray(list.files) || list.files.length > 8000 || typeof list.notes !== "string") invalid();
    const seen = new Set();
    for (const {path, hash, length} of list.files) {
        if (typeof path !== "string" || path.length > 240 || /[\\:%?#<>|"*\x00-\x1f]/.test(path) ||
            path.split("/").some(part => !part || /^[. ]|[. ]$/.test(part) || /^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i.test(part)) ||
            /(^|\/)(data|ban-data|xiulian)\.json$|^(tests|virtual-acc\/virtual-acc)\//i.test(path) ||
            !/\.(js|css|md|json|png|jpg|jpeg|webp|svg|gif|mp3|mp4|ogg|wav|atlas|skel|woff2|txt)$/i.test(path) ||
            seen.has(path.toLowerCase()) || !/^[a-f0-9]{64}$/.test(hash) ||
            !Number.isSafeInteger(length) || length < 0 || length > 64 * mb) invalid();
        seen.add(path.toLowerCase());
    }
    if (!seen.has("info.json") || !seen.has("version.js")) invalid();
    return list;
}
export async function verifyManifest(raw) {
    const {payload, signature} = JSON.parse(text(raw));
    const key = await crypto.subtle.importKey("spki", bytes(pub), {name:"ECDSA", namedCurve:"P-256"}, false, ["verify"]);
    const body = bytes(payload);
    if (!await crypto.subtle.verify({name:"ECDSA", hash:"SHA-256"}, key, bytes(signature), body))
        throw Error("更新签名不匹配，已拒绝安装。");
    return validate(JSON.parse(text(body)));
}

async function download(ref, path, max, verify) {
    const suffix = path.split("/").map(encodeURIComponent).join("/");
    const urls = ["https://raw.githubusercontent.com/" + repo + "/" + ref + "/" + suffix];
    if (ref === "main") {
        urls[0] += "?t=" + Date.now();
        urls.push("https://api.github.com/repos/" + repo + "/contents/latest.json?ref=main");
    } else urls.push("https://cdn.jsdelivr.net/gh/" + repo + "@" + ref + "/" + suffix);
    let last;
    for (const url of urls) {
        const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), max > 4*mb ? 90000 : 25000);
        try {
            const res = await fetch(url, {signal:ctrl.signal, credentials:"omit", cache:"no-store",
                headers: url.includes("api.github.com/") ? {Accept:"application/vnd.github.raw+json"} : {}});
            if (!res.ok) throw Error("HTTP " + res.status);
            if (Number(res.headers.get("content-length")) > max) throw Error("文件过大");
            const data = new Uint8Array(await res.arrayBuffer());
            if (data.length > max) throw Error("文件过大");
            return await verify(data);
        } catch (err) { last = err; }
        finally { clearTimeout(timer); }
    }
    throw Error("无法获取 " + path + "，请检查 GitHub 网络连接后重试。\n" + last.message);
}

function localFiles(game) {
    if (!["readFile","writeFile","removeFile"].every(k => typeof game[k] === "function"))
        throw Error("此客户端不支持本地文件更新，请使用完整安装包。");
    const read = path => new Promise((resolve,reject) => game.readFile(root + path,
        data => resolve(new Uint8Array(data)), err => {
            if (["ENOENT","NOT_FOUND",1].includes(err?.code)) resolve(null);
            else reject(Error("读取失败：" + path + " " + (err?.message || "")));
        }));
    const remove = path => new Promise((resolve,reject) => game.removeFile(root + path, err => err ? reject(err) : resolve()));
    async function write(path, data) {
        const i = path.lastIndexOf("/");
        await new Promise((resolve,reject) => game.writeFile(data.slice().buffer,
            root.slice(0,-1) + (i < 0 ? "" : "/" + path.slice(0,i)), path.slice(i+1),
            err => err && err.type !== "writeend" ? reject(Error("写入失败：" + path)) : resolve()));
        const saved = await read(path);
        if (!saved || await digest(saved) !== await digest(data)) throw Error("写入校验失败：" + path);
    }
    return {read, write, remove};
}

export async function update(game, version, show, ask) {
    if (!globalThis.crypto?.subtle) throw Error("当前环境缺少签名校验功能，请在支持 Web Crypto 的无名杀客户端更新。");
    show("正在检查 GitHub 上的最新版本…");
    const list = await download("main", "latest.json", 3*mb, verifyManifest);
    if (compare(list.version, version) <= 0) return "当前已是最新版本 v" + version;
    const io = localFiles(game);
    const changes = [];
    let total = 0;
    for (const [i, file] of list.files.entries()) {
        show("正在比对本地文件 " + (i+1) + "/" + list.files.length);
        const previous = await io.read(file.path);
        if (previous && previous.length === file.length && await digest(previous) === file.hash) continue;
        total += file.length;
        changes.push({...file, previous});
    }
    if (!changes.length) return "磁盘已是 v" + list.version + "，请重启游戏。";
    if (!ask("美元杀 v" + version + " → v" + list.version + "\n" + list.notes.slice(0,500) +
        "\n\n仅下载 " + changes.length + " 个文件，共 " + size(total) + "。\n请在对局外更新，安装过程中不要退出游戏。现在更新吗？")) return;
    const priority = name => ({"extension.js":1,"info.json":2,"version.js":3})[name] || 0;
    changes.sort((a,b) => priority(a.path) - priority(b.path));
    for (const [i, file] of changes.entries()) {
        show("下载并校验 " + (i+1) + "/" + changes.length + " · " + file.path);
        file.data = await download(list.commit, "files/" + file.path, file.length, async data => {
            if (data.length !== file.length || await digest(data) !== file.hash) throw Error("文件校验失败");
            return data;
        });
    }
    const info = changes.find(f => f.path === "info.json");
    if (info && JSON.parse(text(info.data)).version !== list.version) invalid();
    const done = [];
    try {
        for (const [i, file] of changes.entries()) {
            show("正在安装 " + (i+1) + "/" + changes.length + " · 请勿退出");
            done.push(file);
            await io.write(file.path, file.data);
        }
    } catch (err) {
        show("安装失败，正在恢复原文件…");
        const failed = [];
        for (const {path, previous} of done.reverse()) {
            try {
                if (previous) await io.write(path, previous);
                else if (await io.read(path)) await io.remove(path);
            } catch { failed.push(path); }
        }
        throw Error(err.message + (failed.length ? "\n请用完整包修复：" + failed.join("、") : "\n已还原本次更改。"));
    }
    return {version:list.version, count:changes.length, total};
}

let busy = false, installed = "";
export async function checkDollarUpdate(game, version) {
    if (busy) return;
    if (installed) {
        if (confirm("已安装 v" + installed + "，现在重启游戏吗？")) game.reload();
        return;
    }
    busy = true;
    const box = document.createElement("div");
    box.style.cssText = "position:fixed;z-index:2147483647;inset:0;background:#090d16ca;display:flex;align-items:center;justify-content:center;color:white;font:18px sans-serif;text-align:center;overflow-wrap:anywhere;padding:20px";
    document.body.appendChild(box);
    try {
        const result = await update(game, version, msg => box.textContent = msg, msg => confirm(msg));
        if (!result) return;
        if (typeof result === "string") return alert(result);
        installed = result.version;
        if (confirm("美元杀 v" + installed + " 安装完成，已更新 " + result.count + " 个文件。现在重启游戏生效吗？")) game.reload();
    } catch (err) { alert("美元杀更新失败\n" + err.message); }
    finally { box.remove(); busy = false; }
}
