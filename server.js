const http = require("http");
const KEY = process.env.ADMIN_KEY;
if (!KEY) { console.error("Hay dat bien moi truong ADMIN_KEY"); process.exit(1); }

const ENTITIES = ["deergod", "rebound", "ripper", "shocker", "silence", "frostbite",
  "monster2", "a60", "a90", "dread", "cease", "trollface"];
let events = [];
let lastId = 0;
const clients = new Map();

const PAGE = `<!doctype html><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Hardcore Sync</title>
<body style="font-family:sans-serif;max-width:420px;margin:20px auto;padding:0 12px">
<h3>Hardcore Sync</h3>
<input id="key" type="password" placeholder="Admin key" style="width:100%;padding:8px">
<input id="room" placeholder="JobId (de trong = moi server)" style="width:100%;padding:8px;margin:8px 0">
<input id="msg" maxlength="150" placeholder="Nội dung caption" style="width:100%;padding:8px">
<button id="sendMsg" style="padding:12px;margin:8px 4px">Gửi caption</button>
<div id="btns"></div><p id="out"></p>
<h4>Client đang chơi</h4><div id="list"></div>
<script>
sendMsg.onclick = async () => {
  const r = await fetch("/call", { method: "POST",
    body: JSON.stringify({ key: key.value, room: room.value.trim(), name: "caption", text: msg.value }) });
  out.textContent = "caption: " + await r.text();
};
async function refresh() {
  if (!key.value) return;
  const r = await fetch("/clients", { method: "POST", body: JSON.stringify({ key: key.value }) });
  if (!r.ok) { list.textContent = await r.text(); return; }
  const data = await r.json();
  list.textContent = data.length ? "" : "Chưa có ai";
  for (const c of data) {
    const d = document.createElement("div");
    d.style.cssText = "border:1px solid #999;padding:8px;margin:6px 0;word-break:break-all";
    d.textContent = c.user + " | cửa " + c.door + " | HP " + c.hp + " | " + c.room;
    d.onclick = () => { room.value = c.room; };
    list.append(d);
  }
}
setInterval(refresh, 3000);
for (const name of ${JSON.stringify(ENTITIES)}) {
  const b = document.createElement("button");
  b.textContent = name;
  b.style.cssText = "padding:12px;margin:4px";
  b.onclick = async () => {
    const r = await fetch("/call", { method: "POST",
      body: JSON.stringify({ key: key.value, room: room.value.trim(), name }) });
    out.textContent = name + ": " + await r.text();
  };
  btns.append(b);
}
</script>`;

http.createServer((req, res) => {
  const url = new URL(req.url, "http://x");
  const send = (code, body, type = "text/plain") => {
    res.writeHead(code, { "Content-Type": type + "; charset=utf-8", "Cache-Control": "no-store" });
    res.end(body);
  };
  events = events.filter(e => e.at > Date.now() / 1000 - 60);

  if (req.method === "GET" && url.pathname === "/") return send(200, PAGE, "text/html");

  if (req.method === "GET" && url.pathname === "/events") {
    const room = url.searchParams.get("room");
    const after = Number(url.searchParams.get("after")) || 0;
    const user = (url.searchParams.get("user") || "").slice(0, 40);
    if (user && room && (clients.size < 200 || clients.has(room + user))) {
      const door = (url.searchParams.get("door") || "").slice(0, 5);
      const hp = (url.searchParams.get("hp") || "?").slice(0, 5);
      clients.set(room + user, { user, room: room.slice(0, 64), door, hp, seen: Date.now() });
    }
    const list = events.filter(e => e.id > after && (!e.room || e.room === room));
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
        for (const [id, c] of clients) if (Date.now() - c.seen > 10000) clients.delete(id);
        return send(200, JSON.stringify([...clients.values()]), "application/json");
      }
      const isCaption = d.name === "caption";
      if (!isCaption && !ENTITIES.includes(d.name)) return send(400, "Entity khong hop le");
      const text = isCaption ? String(d.text || "").trim().slice(0, 150) : "";
      if (isCaption && !text) return send(400, "Chua nhap noi dung");
      const wait = isCaption ? 3 : 5;
      lastId = Math.max(Date.now(), lastId + 1);
      events.push({ id: lastId, name: d.name, room: String(d.room || ""), at: Date.now() / 1000 + wait, text });
      send(200, "OK, sau " + wait + " giay");
    });
    return;
  }
  send(404, "Not found");
}).listen(process.env.PORT || 3000, () => console.log("Server dang chay"));
