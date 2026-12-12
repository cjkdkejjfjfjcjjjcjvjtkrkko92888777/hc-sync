const http = require("http");
const KEY = process.env.ADMIN_KEY;
if (!KEY) { console.error("Hay dat bien moi truong ADMIN_KEY"); process.exit(1); }

const ENTITIES = ["deergod", "rebound", "ripper", "shocker", "silence", "frostbite",
  "monster2", "a60", "a90", "dread", "cease", "trollface"];
let events = [];
let lastId = 0;

const PAGE = `<!doctype html><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Hardcore Sync</title>
<body style="font-family:sans-serif;max-width:420px;margin:20px auto;padding:0 12px">
<h3>Hardcore Sync</h3>
<input id="key" type="password" placeholder="Admin key" style="width:100%;padding:8px">
<input id="room" placeholder="JobId (de trong = moi server)" style="width:100%;padding:8px;margin:8px 0">
<div id="btns"></div><p id="out"></p>
<script>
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
    const list = events.filter(e => e.id > after && (!e.room || e.room === room));
    return send(200, JSON.stringify(list), "application/json");
  }

  if (req.method === "POST" && url.pathname === "/call") {
    let body = "";
    req.on("data", c => { body += c; if (body.length > 2000) req.destroy(); });
    req.on("end", () => {
      let d;
      try { d = JSON.parse(body) || {}; } catch { return send(400, "JSON loi"); }
      if (d.key !== KEY) return send(403, "Sai key");
      if (!ENTITIES.includes(d.name)) return send(400, "Entity khong hop le");
      lastId = Math.max(Date.now(), lastId + 1);
      events.push({ id: lastId, name: d.name, room: String(d.room || ""), at: Date.now() / 1000 + 5 });
      send(200, "OK, spawn sau 5 giay");
    });
    return;
  }
  send(404, "Not found");
}).listen(process.env.PORT || 3000, () => console.log("Server dang chay"));
