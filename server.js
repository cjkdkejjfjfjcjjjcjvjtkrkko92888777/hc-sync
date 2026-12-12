const http = require("http");
const KEY = process.env.ADMIN_KEY;
if (!KEY) { console.error("Hay dat bien moi truong ADMIN_KEY"); process.exit(1); }

const COMMON = ["deergod", "rebound", "ripper", "shocker", "silence", "frostbite",
  "monster2", "a60", "a90", "dread", "cease", "trollface"];
const ENTITIES = { v5: COMMON, v6: [...COMMON, "b60", "a150"] };
let events = [];
let lastId = 0;
const clients = new Map();

const PAGE = `<!doctype html><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Hardcore Sync</title>
<body style="font-family:sans-serif;max-width:420px;margin:20px auto;padding:0 12px">
<h3>Hardcore Sync</h3>
<input id="key" type="password" placeholder="Admin key" style="width:100%;padding:8px">
<div id="sections"></div>
<h4>Client đang chơi</h4><div id="list"></div>
<script>
const rooms = {};
function el(tag, props, parent) {
  const e = Object.assign(document.createElement(tag), props);
  parent.append(e);
  return e;
}
for (const [ver, names] of Object.entries(${JSON.stringify(ENTITIES)})) {
  const box = el("fieldset", {}, sections);
  el("legend", { textContent: "Spawner " + ver.toUpperCase() }, box);
  const room = el("input", { placeholder: "JobId (để trống = mọi client " + ver + ")" }, box);
  const msg = el("input", { placeholder: "Nội dung caption", maxLength: 150 }, box);
  room.style.cssText = msg.style.cssText = "width:100%;padding:8px;margin:4px 0;box-sizing:border-box";
  rooms[ver] = room;
  const out = document.createElement("p");
  async function call(name) {
    const r = await fetch("/call", { method: "POST", body: JSON.stringify(
      { key: key.value, ver, name, room: room.value.trim(), text: msg.value }) });
    out.textContent = name + ": " + await r.text();
  }
  const button = (label, name) => {
    el("button", { textContent: label, onclick: () => call(name) }, box).style.cssText = "padding:12px;margin:4px";
  };
  button("Gửi caption", "caption");
  el("hr", {}, box);
  names.forEach(n => button(n, n));
  box.append(out);
}
async function refresh() {
  if (!key.value) return;
  const r = await fetch("/clients", { method: "POST", body: JSON.stringify({ key: key.value }) });
  if (!r.ok) { list.textContent = await r.text(); return; }
  const data = await r.json();
  list.textContent = data.length ? "" : "Chưa có ai";
  for (const c of data) {
    const d = el("div", { textContent: "[" + c.ver.toUpperCase() + "] " + c.user + " | cửa " + c.door +
      " | HP " + c.hp + " | " + c.ago + "s trước | " + c.room }, list);
    d.style.cssText = "border:1px solid #999;padding:8px;margin:6px 0;word-break:break-all";
    d.onclick = () => { rooms[c.ver].value = c.room; };
  }
}
setInterval(refresh, 3000);
</script>`;

function activeClients() {
  for (const [id, c] of clients) if (Date.now() - c.seen > 60000) clients.delete(id);
  return [...clients.values()];
}

http.createServer((req, res) => {
  const url = new URL(req.url, "http://x");
  const q = k => url.searchParams.get(k) || "";
  const send = (code, body, type = "text/plain") => {
    res.writeHead(code, { "Content-Type": type + "; charset=utf-8", "Cache-Control": "no-store" });
    res.end(body);
  };
  events = events.filter(e => e.at > Date.now() / 1000 - 60);

  if (req.method === "GET" && url.pathname === "/") return send(200, PAGE, "text/html");

  if (req.method === "GET" && url.pathname === "/events") {
    const room = q("room").slice(0, 64), ver = q("ver"), user = q("user").slice(0, 40);
    if (!Object.hasOwn(ENTITIES, ver)) return send(200, "[]", "application/json");
    if (user && room && (clients.size < 200 || clients.has(room + user))) {
      clients.set(room + user, { user, room, ver, door: q("door").slice(0, 5),
        hp: q("hp").slice(0, 5) || "?", seen: Date.now() });
    }
    const after = Number(q("after")) || 0;
    const list = events.filter(e => e.id > after && e.ver === ver && (!e.room || e.room === room));
    return send(200, JSON.stringify(list), "application/json");
  }

  if (req.method === "POST" && (url.pathname === "/call" || url.pathname === "/clients")) {
    let body = "";
    req.on("data", c => { body += c; if (body.length > 2000) req.destroy(); });
    req.on("end", () => {
      let d;
      try { d = JSON.parse(body) || {}; } catch { return send(400, "JSON loi"); }
      if (d.key !== KEY) return send(403, "Sai key");
      if (url.pathname === "/clients") {
        const list = activeClients().map(c => ({ ...c, ago: Math.round((Date.now() - c.seen) / 1000) }));
        return send(200, JSON.stringify(list), "application/json");
      }
      if (!Object.hasOwn(ENTITIES, d.ver)) return send(400, "Phien ban khong hop le");
      const isCaption = d.name === "caption";
      if (!isCaption && !ENTITIES[d.ver].includes(d.name)) return send(400, "Entity khong hop le");
      const text = isCaption ? String(d.text || "").trim().slice(0, 150) : "";
      if (isCaption && !text) return send(400, "Chua nhap noi dung");
      const room = String(d.room || "");
      if (room) {
        const inRoom = activeClients().filter(c => c.room === room);
        if (!inRoom.some(c => c.ver === d.ver)) {
          return send(409, inRoom.length
            ? "Tu choi: JobId nay dang dung " + inRoom[0].ver + ", khong phai " + d.ver
            : "Tu choi: khong thay client nao voi JobId nay");
        }
      }
      const wait = isCaption ? 3 : 5;
      lastId = Math.max(Date.now(), lastId + 1);
      events.push({ id: lastId, ver: d.ver, name: d.name, room, text, at: Date.now() / 1000 + wait });
      send(200, "OK, sau " + wait + " giay");
    });
    return;
  }
  send(404, "Not found");
}).listen(process.env.PORT || 3000, () => console.log("Server dang chay"));
