const http = require("http");
const KEY = process.env.ADMIN_KEY;
if (!KEY) { console.error("Hay dat bien moi truong ADMIN_KEY"); process.exit(1); }

const DISCORD_TOKEN = process.env.DISCORD_TOKEN;
const OWNER_ID = "1386205856781303808";
const SITE_URL = (process.env.SITE_URL || "https://hc-sync.onrender.com").replace(/\/$/, "");
const avatarCache = new Map(); // username -> { url, at }

if (!DISCORD_TOKEN) {
  console.error("Thieu bien moi truong DISCORD_TOKEN");
  process.exit(1);
}

const { Client, GatewayIntentBits, Events } = require("discord.js");

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

client.once(Events.ClientReady, c => {
  loadScripts().catch(e => console.error("Script store error", e));
  console.log("Discord bot online: " + c.user.tag);
});

client.login(DISCORD_TOKEN).catch(console.error);

// ===== KHO MODULE (dán khối này lên ĐẦU server.js) =====
const fs = require("fs");
const path = require("path");
const MODULE_DIR = path.join(__dirname, "modules");
const MODULE_LIST = {
  "Torment": "https://raw.githubusercontent.com/cjkdkejjfjfjcjjjcjvjtkrkko92888777/HAXRHCHHCHCHJSJSLKKKJDPQOIJXHBS/refs/heads/main/Torment.lua",
  "Rupture": "https://raw.githubusercontent.com/cjkdkejjfjfjcjjjcjvjtkrkko92888777/HAXRHCHHCHCHJSJSLKKKJDPQOIJXHBS/refs/heads/main/Rupture.lua",
  "Shocker": "https://raw.githubusercontent.com/cakmay227-svg/REBLAHARDCOREDI/refs/heads/main/Shocker",
  "DeerGod": "https://raw.githubusercontent.com/cakmay227-svg/REBLAHARDCOREDI/refs/heads/main/DeerGod",
  "Ripper": "https://raw.githubusercontent.com/cakmay227-svg/REBLAHARDCOREDI/refs/heads/main/Ripper",
  "SilencePick": "https://raw.githubusercontent.com/PAKKALCKKWKKJXIODKRBFHHAUJCJJJSNDJ/HAXRHCHHCHCHJSJSLKKKJDPQOIJXHBS/refs/heads/main/SilencePick",
  "Rebound": "https://raw.githubusercontent.com/cakmay227-svg/REBLAHARDCOREDI/refs/heads/main/Rebound",
  "Cease": "https://raw.githubusercontent.com/cakmay227-svg/REBLAHARDCOREDI/refs/heads/main/Cease",
  "Frostbite": "https://raw.githubusercontent.com/iccdjkkkkskskhdgdgegvbfbgncjjdudejdjvi/REBLAHARDCOREDI/refs/heads/main/Frostbite",
  "ModifierSystem": "https://raw.githubusercontent.com/PAKKALCKKWKKJXIODKRBFHHAUJCJJJSNDJ/HAXRHCHHCHCHJSJSLKKKJDPQOIJXHBS/refs/heads/main/ModifierSystem.lua",
  "RipperHidingSubroom": "https://raw.githubusercontent.com/KJXJSJJCHHCHFHDHHJCJJDKSKDKOPAPPJD/HAXRHCHHCHCHJSJSLKKKJDPQOIJXHBS/refs/heads/main/RipperHidingSubroom",
  "Hidable-Table": "https://raw.githubusercontent.com/cakmay227-svg/REBLAHARDCOREDI/refs/heads/main/Hidable-Table",
  "Hidable-Window": "https://raw.githubusercontent.com/cakmay227-svg/REBLAHARDCOREDI/refs/heads/main/Hidable-Window",
  "MovingPrompt": "https://raw.githubusercontent.com/KJXJSJJCHHCHFHDHHJCJJDKSKDKOPAPPJD/HAXRHCHHCHCHJSJSLKKKJDPQOIJXHBS/refs/heads/main/MovingPrompt",
  "Light-Model-Changer": "https://raw.githubusercontent.com/cakmay227-svg/REBLAHARDCOREDI/refs/heads/main/Light-Model-Changer",
  "SprintBar": "https://raw.githubusercontent.com/cakmay227-svg/REBLAHARDCOREDI/refs/heads/main/SprintBar",
  "Interacting-System": "https://raw.githubusercontent.com/PAKKALCKKWKKJXIODKRBFHHAUJCJJJSNDJ/HAXRHCHHCHCHJSJSLKKKJDPQOIJXHBS/refs/heads/main/Interacting-System",
  "RushAmbush": "https://raw.githubusercontent.com/vokfhehnbfhixiusushiicshshjjjssGSHHDXGX/REBLAHARDCOREDI/refs/heads/main/RushAmbush",
  "Eyes": "https://raw.githubusercontent.com/vokfhehnbfhixiusushiicshshjjjssGSHHDXGX/REBLAHARDCOREDI/refs/heads/main/Eyes",
  "Limbo": "https://raw.githubusercontent.com/cakmay227-svg/REBLAHARDCOREDI/refs/heads/main/Limbo",
  "silentrushlikea60hcfansaid": "https://raw.githubusercontent.com/KJXJSJJCHHCHFHDHHJCJJDKSKDKOPAPPJD/HAXRHCHHCHCHJSJSLKKKJDPQOIJXHBS/refs/heads/main/silentrushlikea60hcfansaid",
  "Surge": "https://raw.githubusercontent.com/KJXJSJJCHHCHFHDHHJCJJDKSKDKOPAPPJD/HAXRHCHHCHCHJSJSLKKKJDPQOIJXHBS/refs/heads/main/Surge.lua",
  "Singularity-2": "https://raw.githubusercontent.com/vokfhehnbfhixiusushiicshshjjjssGSHHDXGX/REBLAHARDCOREDI/refs/heads/main/Singularity-2",
  "PrimeRipper": "https://raw.githubusercontent.com/PAKKALCKKWKKJXIODKRBFHHAUJCJJJSNDJ/HAXRHCHHCHCHJSJSLKKKJDPQOIJXHBS/refs/heads/main/PrimeRipper",
  "multimonstet": "https://raw.githubusercontent.com/PAKKALCKKWKKJXIODKRBFHHAUJCJJJSNDJ/HAXRHCHHCHCHJSJSLKKKJDPQOIJXHBS/refs/heads/main/multimonstet", 
  "3ARCHITECTS": "https://raw.githubusercontent.com/iccdjkkkkskskhdgdgegvbfbgncjjdudejdjvi/REBLAHARDCOREDI/refs/heads/main/3ARCHITECTS",
  "CeaseMimic": "https://raw.githubusercontent.com/iccdjkkkkskskhdgdgegvbfbgncjjdudejdjvi/REBLAHARDCOREDI/refs/heads/main/CeaseMimic",
  "RipperMimic": "https://raw.githubusercontent.com/iccdjkkkkskskhdgdgegvbfbgncjjdudejdjvi/REBLAHARDCOREDI/refs/heads/main/RipperMimic",
  "ReboundMimic": "https://raw.githubusercontent.com/iccdjkkkkskskhdgdgegvbfbgncjjdudejdjvi/REBLAHARDCOREDI/refs/heads/main/ReboundMimic",
  "HaltMimic": "https://raw.githubusercontent.com/PAKKALCKKWKKJXIODKRBFHHAUJCJJJSNDJ/HAXRHCHHCHCHJSJSLKKKJDPQOIJXHBS/refs/heads/main/Haltmimic",
  "SilenceMimic": "https://raw.githubusercontent.com/PAKKALCKKWKKJXIODKRBFHHAUJCJJJSNDJ/HAXRHCHHCHCHJSJSLKKKJDPQOIJXHBS/refs/heads/main/SilenceMimic",
  "DeerMimic": "https://raw.githubusercontent.com/PAKKALCKKWKKJXIODKRBFHHAUJCJJJSNDJ/HAXRHCHHCHCHJSJSLKKKJDPQOIJXHBS/refs/heads/main/deergodmimic",
  "reboundbla1": "https://raw.githubusercontent.com/PAKKALCKKWKKJXIODKRBFHHAUJCJJJSNDJ/HAXRHCHHCHCHJSJSLKKKJDPQOIJXHBS/refs/heads/main/reboundmimic1",
  "a60spanwritsslf": "https://raw.githubusercontent.com/PAKKALCKKWKKJXIODKRBFHHAUJCJJJSNDJ/HAXRHCHHCHCHJSJSLKKKJDPQOIJXHBS/refs/heads/main/a60spanwritsslf",
  "Flingingstuff": "https://raw.githubusercontent.com/iccdjkkkkskskhdgdgegvbfbgncjjdudejdjvi/REBLAHARDCOREDI/refs/heads/main/Flingingstuff"
};
const moduleCache = {};

async function loadModule(name) {
  if (moduleCache[name]) return;
  const file = path.join(MODULE_DIR, name + ".lua");
  try {
    if (fs.existsSync(file)) {
      moduleCache[name] = fs.readFileSync(file, "utf8");
      return;
    }
    const res = await fetch(MODULE_LIST[name], { signal: AbortSignal.timeout(15000) });
    if (!res.ok) throw new Error("HTTP " + res.status);
    moduleCache[name] = await res.text();
    fs.mkdirSync(MODULE_DIR, { recursive: true });
    fs.writeFileSync(file, moduleCache[name]);
  } catch (e) {
    console.error("[modules]", name, e.message);
  }
}
const loadModules = () => Promise.all(Object.keys(MODULE_LIST).map(loadModule));
const modulesReady = loadModules();

// ===== CHỜ THAY VÌ HỎI LẶP (long-polling) =====
// Request có wait=1 được giữ lại, có dữ liệu thì trả ngay. Không có wait=1 thì như cũ.
const waiters = new Set();
function hold(res, ms, ready, reply, beat) {
  if (ready()) return reply();
  const w = { beat };
  const drop = () => { clearTimeout(timer); waiters.delete(w); };
  const finish = () => { drop(); reply(); };
  w.check = () => { if (ready()) finish(); };
  const timer = setTimeout(finish, ms);
  waiters.add(w);
  res.on("close", drop); // client ngắt kết nối
}
function wake() { for (const w of [...waiters]) w.check(); }
setInterval(() => { // giữ heartbeat cho client đang chờ + bắt thay đổi theo thời gian
  for (const w of waiters) if (w.beat) w.beat();
  wake();
}, 1000);

const seeds = new Map(); // "room|key" -> { seed, at, expires }
function sharedSeed(room, key) {
  const now = Date.now() / 1000;
  for (const [k, v] of seeds) if (v.expires < now) seeds.delete(k);
  const id = room.slice(0, 64) + "|" + key.slice(0, 32);
  if (!seeds.has(id)) {
    seeds.set(id, { seed: Math.floor(Math.random() * 2147483646) + 1, at: now + 3, expires: now + 60 });
  }
  return seeds.get(id);
}

// ===== CHỖ TRỐN DÙNG CHUNG =====
const hideSpots = new Map(); // "JobId|spot" -> { token, seen }
const HIDE_TTL = 8000; // client mất kết nối quá 8s thì tự nhả chỗ
function serveHide(url, send) {
  const now = Date.now();
  for (const [k, v] of hideSpots) if (now - v.seen > HIDE_TTL) hideSpots.delete(k);

  const q = k => (url.searchParams.get(k) || "").slice(0, 100);
  const room = q("room"), spot = q("spot"), token = q("token");
  const json = data => send(200, JSON.stringify(data), "application/json");
  if (!room || !spot || !token) return send(400, "Thieu du lieu");
  const id = room + "|" + spot;
  const cur = hideSpots.get(id);

  if (url.pathname === "/m/hide/claim") { // vừa xin chỗ, vừa làm heartbeat
    if (cur && cur.token !== token) return json({ ok: false });
    if (!cur && hideSpots.size >= 5000) return json({ ok: false });
    hideSpots.set(id, { token, seen: now });
    return json({ ok: true });
  }
  if (url.pathname === "/m/hide/release") {
    if (cur && cur.token === token) hideSpots.delete(id);
    return json({ ok: true });
  }
  send(404, "Not found");
}

// ===== TRẠNG THÁI CỬA DÙNG CHUNG =====
const doorRooms = new Map(); // JobId -> { seq, used, spots: Map }
const DOOR_EPOCH = Date.now(); // đổi khi server khởi động lại
const DOOR_WAIT = 20000; // giữ request poll tối đa 20s
function serveDoor(url, send) {
  const now = Date.now();
  for (const [k, r] of doorRooms) if (now - r.used > 1800000) doorRooms.delete(k);

  const q = k => (url.searchParams.get(k) || "").slice(0, 100);
  const room = q("room"), token = q("token");
  const json = data => send(200, JSON.stringify(data), "application/json");
  if (!room || !token) return send(400, "Thieu du lieu");
  let r = doorRooms.get(room);
  if (!r) {
    if (doorRooms.size >= 500) return send(503, "Day");
    doorRooms.set(room, r = { seq: 0, used: now, spots: new Map(), waiters: new Set() });
  }
  r.used = now;

  if (url.pathname === "/m/door/set") {
    const spot = q("spot"), state = q("state");
    if (spot && ["open", "close", "inside"].includes(state) && (r.spots.has(spot) || r.spots.size < 2000)) {
      r.spots.set(spot, { spot, state, arg: Number(q("arg")) || 0, seq: ++r.seq, token });
      for (const wake of [...r.waiters]) wake(); // đẩy ngay cho client đang chờ
    }
    return json({ ok: true });
  }
  if (url.pathname === "/m/door/poll") {
    const after = Number(q("after")) || 0;
    const pending = () => [...r.spots.values()]
      .filter(e => e.seq > after && e.token !== token)
      .sort((a, b) => a.seq - b.seq)
      .map(({ spot, state, arg }) => ({ spot, state, arg }));
    const reply = () => json({ epoch: DOOR_EPOCH, seq: r.seq, items: pending() });
    // có dữ liệu sẵn, hoặc server vừa khởi động lại => trả luôn
    if (after > r.seq || pending().length) return reply();

    let timer;
    const wake = force => {
      if (!force && !pending().length) return; // thay đổi của chính mình
      clearTimeout(timer);
      r.waiters.delete(wake);
      r.used = Date.now();
      reply();
    };
    timer = setTimeout(wake, DOOR_WAIT, true);
    r.waiters.add(wake);
    return;
  }
  send(404, "Not found");
}

// ===== SEED DÙNG CHUNG, THẢ CÙNG LÚC =====
const syncs = new Map(); // "JobId|key" -> { seed, releaseAt, expires }
const SYNC_LEAD = 1500; // chờ các client khác kịp gửi request
function serveSync(url, send) {
  const now = Date.now();
  for (const [k, v] of syncs) if (v.expires < now) syncs.delete(k);
  const q = k => (url.searchParams.get(k) || "").slice(0, 100);
  const id = q("room") + "|" + q("key");
  const peek = q("peek") === "1"; // chỉ chờ seed người khác tạo, không tự tạo
  if (!peek && !syncs.has(id) && syncs.size < 5000) {
    syncs.set(id, { seed: Math.floor(Math.random() * 2147483000) + 1, releaseAt: now + SYNC_LEAD, expires: now + 30000, by: Number(q("by")) || 0 });
    setTimeout(wake, SYNC_LEAD + 5);
  }
  const ready = () => syncs.has(id) && Date.now() >= syncs.get(id).releaseAt;
  const ms = peek ? 5000 : Math.max((syncs.get(id)?.releaseAt || now) - now, 0);
  hold(send.res, ms, ready,
    () => send(200, JSON.stringify({ seed: syncs.get(id)?.seed, by: syncs.get(id)?.by }), "application/json"));
}

// Dán NGAY TRÊN dòng "function serveModules"
const ceaseRooms = new Map(); // JobId -> lượt Cease hiện tại
function serveCease(url, send) {
  const now = Date.now();
  for (const [k, v] of ceaseRooms) if (now - v.created > 180000) ceaseRooms.delete(k);

  const q = k => url.searchParams.get(k) || "";
  const room = q("room").slice(0, 64);
  const json = data => send(200, JSON.stringify(data), "application/json");
  let s = ceaseRooms.get(room);

  if (url.pathname === "/m/cease/join") {
    if (!s || now - s.created > 30000) {
      s = { id: now, seed: Math.floor(Math.random() * 2147483646) + 1, created: now, events: [] };
      ceaseRooms.set(room, s);
    }
    return json({ id: s.id, seed: s.seed });
  }
  if (!s || String(s.id) !== q("id")) return json([]);

  if (url.pathname === "/m/cease/send") {
    const type = q("type"), num = Number(q("num")), user = q("user").slice(0, 40);
    if (["slow", "checking", "charging"].includes(type) && Number.isFinite(num) && s.events.length < 100) {
      s.events.push({ n: s.events.length + 1, type, num, user });
      wake();
    }
    return json([]);
  }
  const fresh = () => s.events.filter(e => e.n > (Number(q("after")) || 0));
  if (q("wait") !== "1") return json(fresh());
  hold(send.res, 20000, () => fresh().length > 0, () => json(fresh()));
}

const http = require("http");
const KEY = process.env.ADMIN_KEY;
if (!KEY) { console.error("Hay dat bien moi truong ADMIN_KEY"); process.exit(1); }

const DISCORD_TOKEN = process.env.DISCORD_TOKEN;
const OWNER_ID = "1386205856781303808";
const SITE_URL = (process.env.SITE_URL || "https://hc-sync.onrender.com").replace(/\/$/, "");
const avatarCache = new Map(); // username -> { url, at }

if (!DISCORD_TOKEN) {
  console.error("Thieu bien moi truong DISCORD_TOKEN");
  process.exit(1);
}

const { Client, GatewayIntentBits, Events } = require("discord.js");

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

client.once(Events.ClientReady, c => {
  loadScripts().catch(e => console.error("Script store error", e));
  console.log("Discord bot online: " + c.user.tag);
});

client.login(DISCORD_TOKEN).catch(console.error);

// ===== KHO MODULE (dán khối này lên ĐẦU server.js) =====
const fs = require("fs");
const path = require("path");
const MODULE_DIR = path.join(__dirname, "modules");
const MODULE_LIST = {
  "Torment": "https://raw.githubusercontent.com/cjkdkejjfjfjcjjjcjvjtkrkko92888777/HAXRHCHHCHCHJSJSLKKKJDPQOIJXHBS/refs/heads/main/Torment.lua",
  "Rupture": "https://raw.githubusercontent.com/cjkdkejjfjfjcjjjcjvjtkrkko92888777/HAXRHCHHCHCHJSJSLKKKJDPQOIJXHBS/refs/heads/main/Rupture.lua",
  "Shocker": "https://raw.githubusercontent.com/cakmay227-svg/REBLAHARDCOREDI/refs/heads/main/Shocker",
  "DeerGod": "https://raw.githubusercontent.com/cakmay227-svg/REBLAHARDCOREDI/refs/heads/main/DeerGod",
  "Ripper": "https://raw.githubusercontent.com/cakmay227-svg/REBLAHARDCOREDI/refs/heads/main/Ripper",
  "SilencePick": "https://raw.githubusercontent.com/PAKKALCKKWKKJXIODKRBFHHAUJCJJJSNDJ/HAXRHCHHCHCHJSJSLKKKJDPQOIJXHBS/refs/heads/main/SilencePick",
  "Rebound": "https://raw.githubusercontent.com/cakmay227-svg/REBLAHARDCOREDI/refs/heads/main/Rebound",
  "Cease": "https://raw.githubusercontent.com/cakmay227-svg/REBLAHARDCOREDI/refs/heads/main/Cease",
  "Frostbite": "https://raw.githubusercontent.com/iccdjkkkkskskhdgdgegvbfbgncjjdudejdjvi/REBLAHARDCOREDI/refs/heads/main/Frostbite",
  "ModifierSystem": "https://raw.githubusercontent.com/PAKKALCKKWKKJXIODKRBFHHAUJCJJJSNDJ/HAXRHCHHCHCHJSJSLKKKJDPQOIJXHBS/refs/heads/main/ModifierSystem.lua",
  "RipperHidingSubroom": "https://raw.githubusercontent.com/KJXJSJJCHHCHFHDHHJCJJDKSKDKOPAPPJD/HAXRHCHHCHCHJSJSLKKKJDPQOIJXHBS/refs/heads/main/RipperHidingSubroom",
  "Hidable-Table": "https://raw.githubusercontent.com/cakmay227-svg/REBLAHARDCOREDI/refs/heads/main/Hidable-Table",
  "Hidable-Window": "https://raw.githubusercontent.com/cakmay227-svg/REBLAHARDCOREDI/refs/heads/main/Hidable-Window",
  "MovingPrompt": "https://raw.githubusercontent.com/KJXJSJJCHHCHFHDHHJCJJDKSKDKOPAPPJD/HAXRHCHHCHCHJSJSLKKKJDPQOIJXHBS/refs/heads/main/MovingPrompt",
  "Light-Model-Changer": "https://raw.githubusercontent.com/cakmay227-svg/REBLAHARDCOREDI/refs/heads/main/Light-Model-Changer",
  "SprintBar": "https://raw.githubusercontent.com/cakmay227-svg/REBLAHARDCOREDI/refs/heads/main/SprintBar",
  "Interacting-System": "https://raw.githubusercontent.com/PAKKALCKKWKKJXIODKRBFHHAUJCJJJSNDJ/HAXRHCHHCHCHJSJSLKKKJDPQOIJXHBS/refs/heads/main/Interacting-System",
  "RushAmbush": "https://raw.githubusercontent.com/vokfhehnbfhixiusushiicshshjjjssGSHHDXGX/REBLAHARDCOREDI/refs/heads/main/RushAmbush",
  "Eyes": "https://raw.githubusercontent.com/vokfhehnbfhixiusushiicshshjjjssGSHHDXGX/REBLAHARDCOREDI/refs/heads/main/Eyes",
  "Limbo": "https://raw.githubusercontent.com/cakmay227-svg/REBLAHARDCOREDI/refs/heads/main/Limbo",
  "silentrushlikea60hcfansaid": "https://raw.githubusercontent.com/KJXJSJJCHHCHFHDHHJCJJDKSKDKOPAPPJD/HAXRHCHHCHCHJSJSLKKKJDPQOIJXHBS/refs/heads/main/silentrushlikea60hcfansaid",
  "Surge": "https://raw.githubusercontent.com/KJXJSJJCHHCHFHDHHJCJJDKSKDKOPAPPJD/HAXRHCHHCHCHJSJSLKKKJDPQOIJXHBS/refs/heads/main/Surge.lua",
  "Singularity-2": "https://raw.githubusercontent.com/vokfhehnbfhixiusushiicshshjjjssGSHHDXGX/REBLAHARDCOREDI/refs/heads/main/Singularity-2",
  "PrimeRipper": "https://raw.githubusercontent.com/PAKKALCKKWKKJXIODKRBFHHAUJCJJJSNDJ/HAXRHCHHCHCHJSJSLKKKJDPQOIJXHBS/refs/heads/main/PrimeRipper",
  "multimonstet": "https://raw.githubusercontent.com/PAKKALCKKWKKJXIODKRBFHHAUJCJJJSNDJ/HAXRHCHHCHCHJSJSLKKKJDPQOIJXHBS/refs/heads/main/multimonstet", 
  "3ARCHITECTS": "https://raw.githubusercontent.com/iccdjkkkkskskhdgdgegvbfbgncjjdudejdjvi/REBLAHARDCOREDI/refs/heads/main/3ARCHITECTS",
  "CeaseMimic": "https://raw.githubusercontent.com/iccdjkkkkskskhdgdgegvbfbgncjjdudejdjvi/REBLAHARDCOREDI/refs/heads/main/CeaseMimic",
  "RipperMimic": "https://raw.githubusercontent.com/iccdjkkkkskskhdgdgegvbfbgncjjdudejdjvi/REBLAHARDCOREDI/refs/heads/main/RipperMimic",
  "ReboundMimic": "https://raw.githubusercontent.com/iccdjkkkkskskhdgdgegvbfbgncjjdudejdjvi/REBLAHARDCOREDI/refs/heads/main/ReboundMimic",
  "HaltMimic": "https://raw.githubusercontent.com/PAKKALCKKWKKJXIODKRBFHHAUJCJJJSNDJ/HAXRHCHHCHCHJSJSLKKKJDPQOIJXHBS/refs/heads/main/Haltmimic",
  "SilenceMimic": "https://raw.githubusercontent.com/PAKKALCKKWKKJXIODKRBFHHAUJCJJJSNDJ/HAXRHCHHCHCHJSJSLKKKJDPQOIJXHBS/refs/heads/main/SilenceMimic",
  "DeerMimic": "https://raw.githubusercontent.com/PAKKALCKKWKKJXIODKRBFHHAUJCJJJSNDJ/HAXRHCHHCHCHJSJSLKKKJDPQOIJXHBS/refs/heads/main/deergodmimic",
  "reboundbla1": "https://raw.githubusercontent.com/PAKKALCKKWKKJXIODKRBFHHAUJCJJJSNDJ/HAXRHCHHCHCHJSJSLKKKJDPQOIJXHBS/refs/heads/main/reboundmimic1",
  "a60spanwritsslf": "https://raw.githubusercontent.com/PAKKALCKKWKKJXIODKRBFHHAUJCJJJSNDJ/HAXRHCHHCHCHJSJSLKKKJDPQOIJXHBS/refs/heads/main/a60spanwritsslf",
  "Flingingstuff": "https://raw.githubusercontent.com/iccdjkkkkskskhdgdgegvbfbgncjjdudejdjvi/REBLAHARDCOREDI/refs/heads/main/Flingingstuff"
};
const moduleCache = {};

async function loadModule(name) {
  if (moduleCache[name]) return;
  const file = path.join(MODULE_DIR, name + ".lua");
  try {
    if (fs.existsSync(file)) {
      moduleCache[name] = fs.readFileSync(file, "utf8");
      return;
    }
    const res = await fetch(MODULE_LIST[name], { signal: AbortSignal.timeout(15000) });
    if (!res.ok) throw new Error("HTTP " + res.status);
    moduleCache[name] = await res.text();
    fs.mkdirSync(MODULE_DIR, { recursive: true });
    fs.writeFileSync(file, moduleCache[name]);
  } catch (e) {
    console.error("[modules]", name, e.message);
  }
}
const loadModules = () => Promise.all(Object.keys(MODULE_LIST).map(loadModule));
const modulesReady = loadModules();

// ===== CHỜ THAY VÌ HỎI LẶP (long-polling) =====
// Request có wait=1 được giữ lại, có dữ liệu thì trả ngay. Không có wait=1 thì như cũ.
const waiters = new Set();
function hold(res, ms, ready, reply, beat) {
  if (ready()) return reply();
  const w = { beat };
  const drop = () => { clearTimeout(timer); waiters.delete(w); };
  const finish = () => { drop(); reply(); };
  w.check = () => { if (ready()) finish(); };
  const timer = setTimeout(finish, ms);
  waiters.add(w);
  res.on("close", drop); // client ngắt kết nối
}
function wake() { for (const w of [...waiters]) w.check(); }
setInterval(() => { // giữ heartbeat cho client đang chờ + bắt thay đổi theo thời gian
  for (const w of waiters) if (w.beat) w.beat();
  wake();
}, 1000);

const seeds = new Map(); // "room|key" -> { seed, at, expires }
function sharedSeed(room, key) {
  const now = Date.now() / 1000;
  for (const [k, v] of seeds) if (v.expires < now) seeds.delete(k);
  const id = room.slice(0, 64) + "|" + key.slice(0, 32);
  if (!seeds.has(id)) {
    seeds.set(id, { seed: Math.floor(Math.random() * 2147483646) + 1, at: now + 3, expires: now + 60 });
  }
  return seeds.get(id);
}

// ===== CHỖ TRỐN DÙNG CHUNG =====
const hideSpots = new Map(); // "JobId|spot" -> { token, seen }
const HIDE_TTL = 8000; // client mất kết nối quá 8s thì tự nhả chỗ
function serveHide(url, send) {
  const now = Date.now();
  for (const [k, v] of hideSpots) if (now - v.seen > HIDE_TTL) hideSpots.delete(k);

  const q = k => (url.searchParams.get(k) || "").slice(0, 100);
  const room = q("room"), spot = q("spot"), token = q("token");
  const json = data => send(200, JSON.stringify(data), "application/json");
  if (!room || !spot || !token) return send(400, "Thieu du lieu");
  const id = room + "|" + spot;
  const cur = hideSpots.get(id);

  if (url.pathname === "/m/hide/claim") { // vừa xin chỗ, vừa làm heartbeat
    if (cur && cur.token !== token) return json({ ok: false });
    if (!cur && hideSpots.size >= 5000) return json({ ok: false });
    hideSpots.set(id, { token, seen: now });
    return json({ ok: true });
  }
  if (url.pathname === "/m/hide/release") {
    if (cur && cur.token === token) hideSpots.delete(id);
    return json({ ok: true });
  }
  send(404, "Not found");
}

// ===== TRẠNG THÁI CỬA DÙNG CHUNG =====
const doorRooms = new Map(); // JobId -> { seq, used, spots: Map }
const DOOR_EPOCH = Date.now(); // đổi khi server khởi động lại
const DOOR_WAIT = 20000; // giữ request poll tối đa 20s
function serveDoor(url, send) {
  const now = Date.now();
  for (const [k, r] of doorRooms) if (now - r.used > 1800000) doorRooms.delete(k);

  const q = k => (url.searchParams.get(k) || "").slice(0, 100);
  const room = q("room"), token = q("token");
  const json = data => send(200, JSON.stringify(data), "application/json");
  if (!room || !token) return send(400, "Thieu du lieu");
  let r = doorRooms.get(room);
  if (!r) {
    if (doorRooms.size >= 500) return send(503, "Day");
    doorRooms.set(room, r = { seq: 0, used: now, spots: new Map(), waiters: new Set() });
  }
  r.used = now;

  if (url.pathname === "/m/door/set") {
    const spot = q("spot"), state = q("state");
    if (spot && ["open", "close", "inside"].includes(state) && (r.spots.has(spot) || r.spots.size < 2000)) {
      r.spots.set(spot, { spot, state, arg: Number(q("arg")) || 0, seq: ++r.seq, token });
      for (const wake of [...r.waiters]) wake(); // đẩy ngay cho client đang chờ
    }
    return json({ ok: true });
  }
  if (url.pathname === "/m/door/poll") {
    const after = Number(q("after")) || 0;
    const pending = () => [...r.spots.values()]
      .filter(e => e.seq > after && e.token !== token)
      .sort((a, b) => a.seq - b.seq)
      .map(({ spot, state, arg }) => ({ spot, state, arg }));
    const reply = () => json({ epoch: DOOR_EPOCH, seq: r.seq, items: pending() });
    // có dữ liệu sẵn, hoặc server vừa khởi động lại => trả luôn
    if (after > r.seq || pending().length) return reply();

    let timer;
    const wake = force => {
      if (!force && !pending().length) return; // thay đổi của chính mình
      clearTimeout(timer);
      r.waiters.delete(wake);
      r.used = Date.now();
      reply();
    };
    timer = setTimeout(wake, DOOR_WAIT, true);
    r.waiters.add(wake);
    return;
  }
  send(404, "Not found");
}

// ===== SEED DÙNG CHUNG, THẢ CÙNG LÚC =====
const syncs = new Map(); // "JobId|key" -> { seed, releaseAt, expires }
const SYNC_LEAD = 1500; // chờ các client khác kịp gửi request
function serveSync(url, send) {
  const now = Date.now();
  for (const [k, v] of syncs) if (v.expires < now) syncs.delete(k);
  const q = k => (url.searchParams.get(k) || "").slice(0, 100);
  const id = q("room") + "|" + q("key");
  const peek = q("peek") === "1"; // chỉ chờ seed người khác tạo, không tự tạo
  if (!peek && !syncs.has(id) && syncs.size < 5000) {
    syncs.set(id, { seed: Math.floor(Math.random() * 2147483000) + 1, releaseAt: now + SYNC_LEAD, expires: now + 30000, by: Number(q("by")) || 0 });
    setTimeout(wake, SYNC_LEAD + 5);
  }
  const ready = () => syncs.has(id) && Date.now() >= syncs.get(id).releaseAt;
  const ms = peek ? 5000 : Math.max((syncs.get(id)?.releaseAt || now) - now, 0);
  hold(send.res, ms, ready,
    () => send(200, JSON.stringify({ seed: syncs.get(id)?.seed, by: syncs.get(id)?.by }), "application/json"));
}

// Dán NGAY TRÊN dòng "function serveModules"
const ceaseRooms = new Map(); // JobId -> lượt Cease hiện tại
function serveCease(url, send) {
  const now = Date.now();
  for (const [k, v] of ceaseRooms) if (now - v.created > 180000) ceaseRooms.delete(k);

  const q = k => url.searchParams.get(k) || "";
  const room = q("room").slice(0, 64);
  const json = data => send(200, JSON.stringify(data), "application/json");
  let s = ceaseRooms.get(room);

  if (url.pathname === "/m/cease/join") {
    if (!s || now - s.created > 30000) {
      s = { id: now, seed: Math.floor(Math.random() * 2147483646) + 1, created: now, events: [] };
      ceaseRooms.set(room, s);
    }
    return json({ id: s.id, seed: s.seed });
  }
  if (!s || String(s.id) !== q("id")) return json([]);

  if (url.pathname === "/m/cease/send") {
    const type = q("type"), num = Number(q("num")), user = q("user").slice(0, 40);
    if (["slow", "checking", "charging"].includes(type) && Number.isFinite(num) && s.events.length < 100) {
      s.events.push({ n: s.events.length + 1, type, num, user });
      wake();
    }
    return json([]);
  }
  const fresh = () => s.events.filter(e => e.n > (Number(q("after")) || 0));
  if (q("wait") !== "1") return json(fresh());
  hold(send.res, 20000, () => fresh().length > 0, () => json(fresh()));
}




// GET /m/bundle và /m/get/<tên>. Trả về true nếu đã xử lý request.
function serveModules(req, url, send) {
  if (req.method !== "GET" || !url.pathname.startsWith("/m/")) return false;
  // Trong serveModules, dán NGAY SAU dòng: if (req.method !== "GET" ...) return false;
  if (url.pathname.startsWith("/m/cease/")) {
    serveCease(url, send);
    return true;
  }
  if (url.pathname.startsWith("/m/hide/")) {
    serveHide(url, send);
    return true;
  }
  if (url.pathname.startsWith("/m/door/")) {
    serveDoor(url, send);
    return true;
  }
  if (url.pathname === "/m/sync") {
    serveSync(url, send);
    return true;
  }
  if (url.pathname === "/m/seed") {
    const { seed, at } = sharedSeed(url.searchParams.get("room") || "", url.searchParams.get("key") || "");
    send(200, JSON.stringify({ seed, at }), "application/json");
    return true;
  }
  modulesReady.then(loadModules).then(() => { // thử lại module còn thiếu
    if (url.pathname === "/m/bundle") return send(200, JSON.stringify(moduleCache), "application/json");
    const name = url.pathname.slice("/m/get/".length);
    if (url.pathname.startsWith("/m/get/") && Object.hasOwn(moduleCache, name)) return send(200, moduleCache[name]);
    send(404, "Not found");
  });
  return true;
}

// node server.js --modules : chỉ tải module về thư mục modules/ rồi thoát
if (process.argv.includes("--modules")) {
  modulesReady.then(() => console.log(Object.keys(moduleCache).length + "/" + Object.keys(MODULE_LIST).length + " module"));
  return;
}
// ===== HẾT KHO MODULE =====


async function getAvatar(username) {
  const hit = avatarCache.get(username);
  if (hit && Date.now() - hit.at < 3600000) return hit.url;
  try {
    const r1 = await fetch("https://users.roblox.com/v1/usernames/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ usernames: [username], excludeBannedUsers: false }),
    });
    const id = (await r1.json()).data?.[0]?.id;
    if (!id) return null;
    const r2 = await fetch("https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds="
      + id + "&size=150x150&format=Png&isCircular=false");
    const url = (await r2.json()).data?.[0]?.imageUrl || null;
    if (url) avatarCache.set(username, { url, at: Date.now() });
    return url;
  } catch { return null; }
}


const LEAVE_AFTER = 7000;   // ms không thấy client => coi như đã thoát
const UPDATE_EVERY = 5000;   // ms giữa các lần kiểm tra cập nhật
const sessions = new Map();  // "room|user" -> trạng thái tin nhắn Discord
let dmChannelId = null;

function discordApi(method, path, body) {
  return fetch("https://discord.com/api/v10" + path, {
    method,
    headers: { "Content-Type": "application/json", Authorization: "Bot " + DISCORD_TOKEN },
    body: body ? JSON.stringify(body) : undefined,
  });
}

async function getDmChannel() {
  if (dmChannelId) return dmChannelId;
  const r = await discordApi("POST", "/users/@me/channels", { recipient_id: OWNER_ID });
  if (!r.ok) { console.error("Discord DM error", r.status, await r.text()); return null; }
  dmChannelId = (await r.json()).id;
  return dmChannelId;
}

function buildEmbed(s, left) {
  const embed = {
    title: s.user + (left ? " left the game" : " is playing Hardcore " + s.ver.toUpperCase()),
    color: left ? 0x95a5a6 : (s.ver === "v6" ? 0xe74c3c : 0x3498db),
    fields: [
      { name: "Mode", value: s.ver.toUpperCase(), inline: true },
      { name: "Door", value: s.door, inline: true },
      { name: "HP", value: s.hp, inline: true },
      { name: "Status", value: left ? "🔴 Left the game" : "🟢 Playing", inline: true },
      { name: "JobId", value: "`" + s.room + "`" },
    ],
    timestamp: new Date().toISOString(),
  };
  if (s.avatar) embed.thumbnail = { url: s.avatar };
  return embed;
}

function buildComponents(s) {
  const link = SITE_URL + "/?ver=" + encodeURIComponent(s.ver)
    + "&room=" + encodeURIComponent(s.room)
    + "&user=" + encodeURIComponent(s.user);
  return [{ type: 1, components: [{ type: 2, style: 5, label: "Open Hc Sync", url: link }] }];
}

async function editSession(s, left) {
  try {
    const r = await discordApi("PATCH", "/channels/" + s.channelId + "/messages/" + s.messageId, {
      embeds: [buildEmbed(s, left)],
      components: buildComponents(s),
    });
    if (!r.ok) console.error("Discord edit error", r.status, await r.text());
    return r.ok;
  } catch (e) { console.error("Discord edit error", e); return false; }
}

async function notifyDiscord(ver, room, user) {
  if (!DISCORD_TOKEN || !OWNER_ID) return;
  const key = room + "|" + user;
  if (sessions.has(key)) return;

  const s = { key, cid: room + user, ver, room, user, door: "?", hp: "?",
    avatar: null, channelId: null, messageId: null };
  sessions.set(key, s); // đặt ngay để không bị gửi trùng

  await new Promise(r => setTimeout(r, 4000)); // chờ client gửi đủ cửa / máu
  const c = clients.get(s.cid);
  if (c) { s.door = String(c.door || "?"); s.hp = String(c.hp || "?"); }
  s.avatar = await getAvatar(user);

  try {
    s.channelId = await getDmChannel();
    if (!s.channelId) { sessions.delete(key); return; }
    const res = await discordApi("POST", "/channels/" + s.channelId + "/messages", {
      embeds: [buildEmbed(s, false)],
      components: buildComponents(s),
    });
    if (!res.ok) {
      console.error("Discord error", res.status, await res.text());
      sessions.delete(key);
      return;
    }
    s.messageId = (await res.json()).id;
  } catch (e) {
    console.error("Discord error", e);
    sessions.delete(key);
  }
}

async function endSession(s) {
  sessions.delete(s.key); // vào lại sẽ tạo tin nhắn mới
  await editSession(s, true);
  try {
    await discordApi("POST", "/channels/" + s.channelId + "/messages", {
      content: "🔴 **" + s.user + "** has left the game (Mode " + s.ver.toUpperCase()
        + ", Door " + s.door + ", HP " + s.hp + ").",
    });
  } catch (e) { console.error("Discord error", e); }
}

let discordTicking = false;
setInterval(async () => {
  if (discordTicking) return;
  discordTicking = true;
  try {
    for (const s of [...sessions.values()]) {
      if (!s.messageId) continue; // tin nhắn đầu chưa gửi xong
      const c = clients.get(s.cid);
      if (!c || Date.now() - c.seen > LEAVE_AFTER) { await endSession(s); continue; }
      const door = String(c.door || "?"), hp = String(c.hp || "?");
      if (door !== s.door || hp !== s.hp) {
        const old = { door: s.door, hp: s.hp };
        s.door = door; s.hp = hp;
        if (!(await editSession(s, false))) { s.door = old.door; s.hp = old.hp; } // lỗi (vd rate limit) thì thử lại lần sau
      }
    }
  } finally { discordTicking = false; }
}, UPDATE_EVERY);


const COMMON = ["deergod", "rebound", "ripper", "shocker", "silence", "frostbite",
  "monster2", "a60", "a90", "dread", "cease", "trollface", "rupture", "torment"];
const ENTITIES = { v5: COMMON, v6: [...COMMON, "b60", "a150"] };

// ===== LỊCH SPAWN TỰ ĐỘNG (server quyết định, mọi client cùng server nhận cùng lúc) =====
// min/max: lặp lại, mỗi lần cách nhau ngẫu nhiên trong khoảng đó (giây).
// onceAt: chỉ xảy ra đúng 1 lần, sau đúng bấy nhiêu giây kể từ lúc bắt đầu theo dõi phòng.
// waitDoor: hết cooldown thì CHỜ cửa kế tiếp mở mới thực sự spawn (giống bản gốc).
// gate: "darkDepths" = chỉ được spawn sau khi phòng đã qua cửa 53.
// stopAfterFire: true = sau khi spawn được 1 lần thì dừng hẳn, không lặp lại nữa.
const TIMING = {
  v5: {
    deergod: { min: 280, max: 385 },
    rebound: { min: 264, max: 300, waitDoor: true }, // waitDoor: chỉ để client biết, server không dùng
    ripper: { min: 120, max: 179, waitDoor: true },
    shocker: { min: 6, max: 100 },
    silence: { min: 380, max: 560 },
    frostbite: { min: 210, max: 500, waitDoor: true },
    monster2: { min: 500, max: 500 },
    a60: { onceAt: 680 },
    a90: { min: 90, max: 125, gate: "darkDepths" },
    dread: { min: 140, max: 185, gate: "darkDepths", stopAfterFire: true },
  },
  v6: {
    deergod: { min: 280, max: 385 },
    rebound: { min: 264, max: 300, waitDoor: true },
    ripper: { min: 120, max: 179, waitDoor: true },
    shocker: { min: 6, max: 100 },
    silence: { min: 380, max: 560 },
    frostbite: { min: 210, max: 500, waitDoor: true },
    monster2: { min: 500, max: 500 },
    a60: { onceAt: 680 },
    b60: { onceAt: 800 },
    a150: { min: 400, max: 600, waitDoor: true },
    a90: { min: 90, max: 125, gate: "darkDepths" },
    dread: { min: 140, max: 185, gate: "darkDepths", stopAfterFire: true },
  },
};
// Ghi chú: "skipSeek" (bỏ lượt khi đang Seek / phòng 50) của bản gốc KHÔNG được
// tái hiện ở đây, vì server không biết trạng thái Seek của phòng (client không
// gửi thông tin đó lên). Những entity vốn có skipSeek vẫn spawn bình thường dù
// đang Seek. Muốn tái hiện đủ, cần sửa thêm web_sync để gửi trạng thái Seek.
//
// "waitDoor" ở đây CHỈ là nhãn để client tự biết cần latestRoom.Changed:Wait()
// trước khi chạy entity đó - server không còn tự đoán "cửa vừa mở" qua so sánh
// số cửa giữa các lần poll nữa (cách cũ dễ sai lệch, độ trễ tới 2s mỗi lần poll).
// Phần chờ cửa chính xác giờ nằm hoàn toàn ở client (xem web_sync).

const AUTO_LEAD = 5; // giây báo trước, để client kịp caption trước khi entity thực sự xuất hiện
let events = [];
let lastId = 0;
const clients = new Map();
const autoRooms = new Map(); // "ver:room" -> trạng thái lịch của 1 phòng
const shockResults = new Map(); // "room|user" -> { result: "charge"|"escape", at }
const SHOCK_TTL = 15000; // ms, kết quả cũ hơn thì bỏ qua
const watched = new Map(); // client đang được xem bản đồ
const chatRooms = new Map(); // jobId -> tin nhắn
const chatLast = new Map();  // "jobId|user" -> thời điểm gửi gần nhất
let chatId = Date.now();
const CHAT_BLOCKED = /(https?:|www\.|discord|\.gg|\.com|zalo|facebook|\d{8,})/i;

// dọn tin cũ để không đầy bộ nhớ
setInterval(() => {
  const old = Date.now() - 60000;
  for (const [room, list] of chatRooms) {
    const fresh = list.filter(m => m.time > old);
    if (fresh.length) chatRooms.set(room, fresh); else chatRooms.delete(room);
  }
  for (const [k, t] of chatLast) if (t < old) chatLast.delete(k);
}, 30000);
function rnd(t) { return t.min === t.max ? t.min : t.min + Math.random() * (t.max - t.min); }

function freshEntityState(t, now) {
  if (t.onceAt !== undefined) return now + t.onceAt;
  return now + rnd(t);
}

function ensureRoom(ver, room) {
  const key = ver + ":" + room;
  if (!autoRooms.has(key)) {
    const now = Date.now() / 1000;
    const entities = {};
    for (const [name, t] of Object.entries(TIMING[ver])) {
      entities[name] = freshEntityState(t, now);
    }
    autoRooms.set(key, {
      auto: true,
      entities, // name -> mốc sẵn sàng tiếp theo, hoặc null nếu đã xong vĩnh viễn (once/stopAfterFire)
      darkDepths: false,
    });
  }
  return autoRooms.get(key);
}

function fireEvent(ver, room, name) {
  lastId = Math.max(Date.now(), lastId + 1);
  events.push({ id: lastId, ver, name, room, text: "", manual: false, at: Date.now() / 1000 + AUTO_LEAD });
  wake();
}

// Gọi mỗi khi nhận được số cửa hiện tại của 1 client, chỉ còn dùng để bật cờ
// darkDepths khi phòng đã >= 53, giống latestRoom.Value >= 53 ở bản gốc.
function reportDoor(ver, room, door) {
  if (!room || !Number.isFinite(door)) return;
  const state = ensureRoom(ver, room);
  if (door >= 53) state.darkDepths = true;
}

setInterval(() => {
  const now = Date.now() / 1000;
  for (const [key, state] of autoRooms) {
    if (!state.auto) continue;
    const [ver, room] = [key.slice(0, 2), key.slice(3)];
    for (const [name, dueAt] of Object.entries(state.entities)) {
      if (dueAt === null || dueAt > now) continue;
      const t = TIMING[ver][name];

      if (t.gate === "darkDepths" && !state.darkDepths) {
        // chưa tới Dark Depths: bỏ lượt này, thử lại ở chu kỳ kế tiếp
        state.entities[name] = now + rnd(t);
        continue;
      }

      // waitDoor entity: server chỉ báo "hết cooldown", client tự chờ cửa kế
      // tiếp mở (latestRoom.Changed:Wait()) rồi mới thực sự chạy entity.
      fireEvent(ver, room, name);
      if (t.onceAt !== undefined || t.stopAfterFire) {
        state.entities[name] = null; // xong vĩnh viễn
      } else {
        state.entities[name] = now + rnd(t);
      }
    }
  }
}, 1000);

// ===== CUSTOM SCRIPTS (lưu vĩnh viễn trong 1 tin nhắn ghim ở DM Discord) =====
const STORE_NAME = "hc_scripts.json";
const MAX_SOURCE = 100000; // ký tự
const MAX_SCRIPTS = 50;    // mỗi phiên bản
let scripts = { v5: [], v6: [] };
let storeMessageId = null;
let storeLoading = null;
let saveQueue = Promise.resolve();

function loadScripts() {
  if (!storeLoading) {
    storeLoading = (async () => {
      const channel = await getDmChannel();
      if (!channel) throw new Error("Khong mo duoc DM Discord");
      const r = await discordApi("GET", "/channels/" + channel + "/messages/pins?limit=50");
      if (!r.ok) throw new Error("Discord pins " + r.status);
      for (const { message } of (await r.json()).items) {
        const file = (message.attachments || []).find(a => a.filename === STORE_NAME);
        if (!file) continue;
        const f = await fetch(file.url);
        if (!f.ok) throw new Error("Discord file " + f.status);
        const data = await f.json();
        scripts = { v5: data.v5 || [], v6: data.v6 || [] };
        storeMessageId = message.id;
        break;
      }
    })().catch(e => { storeLoading = null; throw e; }); // lỗi thì lần sau thử lại, không ghi đè dữ liệu cũ
  }
  return storeLoading;
}

async function writeStore(data) {
  const channel = await getDmChannel();
  const upload = (method, path) => {
    const form = new FormData();
    form.append("payload_json", JSON.stringify({
      content: "Kho custom script - đừng xóa hoặc bỏ ghim tin nhắn này",
      attachments: [{ id: 0, filename: STORE_NAME }],
    }));
    form.append("files[0]", new Blob([JSON.stringify(data)], { type: "application/json" }), STORE_NAME);
    return fetch("https://discord.com/api/v10" + path,
      { method, headers: { Authorization: "Bot " + DISCORD_TOKEN }, body: form });
  };
  const base = "/channels/" + channel + "/messages";
  if (storeMessageId) {
    const r = await upload("PATCH", base + "/" + storeMessageId);
    if (r.ok) return;
    if (r.status !== 404) throw new Error("Discord save " + r.status);
    storeMessageId = null;
  }
  const r = await upload("POST", base);
  if (!r.ok) throw new Error("Discord save " + r.status);
  const id = (await r.json()).id;
  const pin = await discordApi("PUT", base + "/pins/" + id);
  if (!pin.ok) throw new Error("Discord pin " + pin.status);
  storeMessageId = id;
}

// sửa lần lượt từng yêu cầu; chỉ cập nhật bộ nhớ khi đã lưu thành công
function changeScripts(change) {
  const job = saveQueue.then(async () => {
    await loadScripts();
    const next = structuredClone(scripts);
    change(next);
    await writeStore(next);
    scripts = next;
  });
  saveQueue = job.catch(() => {});
  return job;
}

function handleScripts(req, res, send) {
  let body = "";
  req.setEncoding("utf8");
  req.on("data", c => { body += c; if (body.length > 700000) req.destroy(); });
  req.on("end", async () => {
    let d;
    try { d = JSON.parse(body) || {}; } catch { return send(400, "JSON error"); }
    if (d.key !== KEY) return send(403, "Invalid key! ");
    try {
      if (d.action === "list") {
        await loadScripts();
        return send(200, JSON.stringify(scripts), "application/json");
      }
      if (!Object.hasOwn(ENTITIES, d.ver)) return send(400, "Phien ban khong hop le");
      if (d.action === "delete") {
        await changeScripts(s => { s[d.ver] = s[d.ver].filter(x => x.id !== d.id); });
        return send(200, "Deleted");
      }
      if (d.action !== "save") return send(400, "Unknown action");
      const name = String(d.name || "").trim().slice(0, 40);
      const source = String(d.source || "");
      if (!name || !source.trim()) return send(400, "Thieu ten hoac script");
      if (source.length > MAX_SOURCE) return send(400, "Script qua dai");
      let problem = "";
      await changeScripts(s => {
        const list = s[d.ver];
        const old = list.find(x => x.id === d.id);
        if (old) Object.assign(old, { name, source });
        else if (d.id) problem = "Script khong con ton tai";
        else if (list.length >= MAX_SCRIPTS) problem = "Danh sach da day";
        else list.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), name, source });
      });
      return problem ? send(409, problem) : send(200, "Saved");
    } catch (e) {
      console.error("Script store error", e);
      return send(503, "Khong luu/doc duoc tu Discord: " + e.message);
    }
  });
}

const PAGE = `<!doctype html><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Hardcore Sync</title>
<body style="font-family:sans-serif;max-width:420px;margin:20px auto;padding:0 12px">
<h3>Hardcore Sync</h3>
<input id="key" type="password" placeholder="Admin key" style="width:100%;padding:8px">
<div id="sections"></div>
<dialog id="dlg" style="width:90%;max-width:400px">
<h4 id="dtitle"></h4>
<input id="sname" maxlength="40" placeholder="Tên script" style="width:100%;padding:8px;box-sizing:border-box">
<textarea id="ssource" rows="12" placeholder="Dán script vào đây" spellcheck="false" style="width:100%;margin:6px 0;box-sizing:border-box;font-family:monospace"></textarea>
<p id="derr" style="color:#c33"></p>
<button id="dclose" style="padding:10px 16px">Close</button>
<button id="dadd" style="padding:10px 16px">Add</button>
</dialog>
<h4>Client is playing</h4><div id="list"></div>
<h4 id="who">Click a client to check their map</h4>
<div style="display:flex;gap:6px;margin-bottom:6px">
<button id="fbtn" style="flex:1;padding:10px;background:#2a5">Follow: BẬT</button>
<button id="zin" style="padding:10px 16px">+</button>
<button id="zout" style="padding:10px 16px">-</button>
</div>
<canvas id="map" width="360" height="360" style="width:100%;background:#111;touch-action:none"></canvas>
<script>
const rooms = {};
let selected = "";
function el(tag, props, parent) {
  const e = Object.assign(document.createElement(tag), props);
  parent.append(e);
  return e;
}
let follow = true, cam = null, S = 2;
function draw(m) {
  const g = map.getContext("2d");
  g.clearRect(0, 0, 360, 360);
  if (!m || !m.p) return;
  if (follow || !cam) cam = { x: m.p[0], z: m.p[1] };
  const s = S, X = x => 180 + (x - cam.x) * s, Z = z => 180 + (z - cam.z) * s;
  g.strokeStyle = "#888";
  for (const [x, z, w, d, a] of m.r || []) {
    g.save(); g.translate(X(x), Z(z)); g.rotate(-a);
    g.strokeRect(-w * s / 2, -d * s / 2, w * s, d * s); g.restore();
  }
  g.font = "12px sans-serif";
  const mark = (x, y, color, label) => {
    g.fillStyle = color; g.fillRect(x - 5, y - 5, 10, 10); g.fillText(label, x + 8, y + 4);
  };
  for (const room of m.r || []) {
    const esp = room[5];
    if (!esp) continue;
    for (const [x, z] of esp.w || []) mark(X(x), Z(z), "#fa0", "Wardrobe");
    if (esp.i) mark(X(esp.i[0]), Z(esp.i[1]), "#0cf", "IN");
    if (esp.o) mark(X(esp.o[0]), Z(esp.o[1]), "#f0f", "OUT");
  }
  const dot = (x, y, color) => { g.fillStyle = color; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); };
  for (const [name, x, z] of m.e || []) { dot(X(x), Z(z), "red"); g.fillText(name, X(x) + 8, Z(z) + 4); }
  const px = X(m.p[0]), pz = Z(m.p[1]);
  dot(px, pz, "lime");
  g.strokeStyle = "lime"; g.beginPath(); g.moveTo(px, pz);
  g.lineTo(px + m.p[2] * 24, pz + m.p[3] * 24); g.stroke();
}

const setFollow = on => {
  follow = on;
  fbtn.textContent = on ? "Follow: BẬT" : "Follow: TẮT (kéo để xem map)";
  fbtn.style.background = on ? "#2a5" : "#a52";
};
fbtn.onclick = () => setFollow(!follow);
zin.onclick = () => { S = Math.min(8, S * 1.25); };
zout.onclick = () => { S = Math.max(0.3, S / 1.25); };
map.onwheel = e => { e.preventDefault(); S = Math.min(8, Math.max(0.3, S * (e.deltaY < 0 ? 1.1 : 0.9))); };
let drag = null;
map.onpointerdown = e => {
  if (follow) return;
  drag = { x: e.clientX, y: e.clientY };
  map.setPointerCapture(e.pointerId);
};
map.onpointermove = e => {
  if (!drag || !cam) return;
  const k = 360 / map.clientWidth / S;
  cam.x -= (e.clientX - drag.x) * k;
  cam.z -= (e.clientY - drag.y) * k;
  drag = { x: e.clientX, y: e.clientY };
};
map.onpointerup = map.onpointercancel = () => { drag = null; };
const lists = {}, runners = {};
let editing = null;
async function api(data) {
  return fetch("/scripts", { method: "POST", body: JSON.stringify(Object.assign({ key: key.value }, data)) });
}
function openDialog(ver, s) {
  editing = { ver, id: s ? s.id : "" };
  dtitle.textContent = (s ? "Edit script " : "Add script ") + ver.toUpperCase();
  dadd.textContent = s ? "Update" : "Add";
  sname.value = s ? s.name : "";
  ssource.value = s ? s.source : "";
  derr.textContent = "";
  dlg.showModal();
}
async function loadList() {
  if (!key.value) return;
  const r = await api({ action: "list" });
  const data = r.ok ? await r.json() : null;
  const error = r.ok ? "" : await r.text();
  for (const ver in lists) {
    const box = lists[ver];
    box.textContent = error;
    for (const s of data ? data[ver] : []) {
      const row = el("div", {}, box);
      row.style.cssText = "display:flex;gap:4px;align-items:center;margin:4px 0";
      el("span", { textContent: s.name }, row).style.cssText = "flex:1;word-break:break-all";
      el("button", { textContent: "Run", onclick: () => runners[ver](s) }, row);
      el("button", { textContent: "Edit", onclick: () => openDialog(ver, s) }, row);
      el("button", { textContent: "Delete", onclick: async () => {
        if (!confirm("Xóa script " + s.name + "?")) return;
        const res = await api({ action: "delete", ver, id: s.id });
        if (!res.ok) alert(await res.text());
        loadList();
      } }, row);
    }
  }
}
dclose.onclick = () => dlg.close();
dadd.onclick = async () => {
  dadd.disabled = true;
  try {
    const r = await api({ action: "save", ver: editing.ver, id: editing.id, name: sname.value, source: ssource.value });
    if (r.ok) { dlg.close(); loadList(); } else derr.textContent = await r.text();
  } catch { derr.textContent = "Không kết nối được server"; }
  dadd.disabled = false;
};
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
  const autoBtn = el("button", {}, box);
  autoBtn.style.cssText = "padding:12px;margin:4px;background:#2a5";
  autoBtn.onclick = async () => {
    const r = room.value.trim();
    if (!r) { out.textContent = "Enter JobId before turning on/off the automatic schedule"; return; }
    const on = autoBtn.textContent !== "Automatic schedule: OFF";
    const res = await fetch("/auto", { method: "POST",
      body: JSON.stringify({ key: key.value, ver, room: r, on }) });
    out.textContent = await res.text();
    autoBtn.textContent = on ? "Automatic schedule: OFF" : "Automatic schedule: ON";
  };
  autoBtn.textContent = "Automatic schedule: ON";
  el("hr", {}, box);
  names.forEach(n => button(n, n));
  el("hr", {}, box);
  el("button", { textContent: "Add Scripts", onclick: () => openDialog(ver) }, box).style.cssText = "padding:12px;margin:4px";
  lists[ver] = el("div", {}, box);
  runners[ver] = async s => {
    const r = await fetch("/call", { method: "POST", body: JSON.stringify(
      { key: key.value, ver, name: "custom", id: s.id, room: room.value.trim() }) });
    out.textContent = s.name + ": " + await r.text();
  };
  box.append(out);
}
async function refresh() {
  if (!key.value) return;
  const r = await fetch("/clients", { method: "POST", body: JSON.stringify({ key: key.value }) });
  if (!r.ok) { list.textContent = await r.text(); return; }
  render(await r.json());
}
function render(data) {
  list.textContent = data.length ? "" : "No one is playing. ";
  for (const c of data) {
    const d = el("div", { textContent: "[" + c.ver.toUpperCase() + "] " + c.user + " | Door " + c.door +
      " | HP " + c.hp + " | " + c.ago + "s trước | " + c.room }, list);
    d.style.cssText = "border:1px solid #999;padding:8px;margin:6px 0;word-break:break-all";
    d.onclick = () => { rooms[c.ver].value = c.room; selected = c.room + c.user; setFollow(true); if (watchCtrl) watchCtrl.abort(); refresh(); };
  }
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function pollClients() {
  let sig = "";
  for (;;) {
    try {
      if (!key.value) { await sleep(500); continue; }
      const r = await fetch("/clients", { method: "POST", body: JSON.stringify({ key: key.value, wait: true, sig }) });
      if (!r.ok) { list.textContent = await r.text(); await sleep(2000); continue; }
      const data = await r.json();
      sig = data.sig;
      render(data.list);
    } catch { await sleep(2000); }
  }
}

let goal = null, shown = null, watchCtrl = null;
async function watch() {
  let last = "", since = 0;
  for (;;) {
    try {
      if (!selected || !key.value) { await sleep(200); continue; }
      const id = selected;
      if (id !== last) { last = id; since = 0; goal = null; }
      watchCtrl = new AbortController();
      const r = await fetch("/map", { method: "POST", signal: watchCtrl.signal,
        body: JSON.stringify({ key: key.value, id, wait: true, since }) });
      if (!r.ok) { await sleep(2000); continue; }
      const m = await r.json();
      if (id === selected) { since = m.at; goal = m.map; }
    } catch (e) { if (e.name !== "AbortError") await sleep(1000); }
  }
}
function frame() {
  if (goal && goal.p) {
    const mix = (a, b) => Math.abs(b - a) > 60 ? b : a + (b - a) * 0.2;
    const old = shown || goal;
    const left = [...(old.e || [])];
    shown = { r: goal.r, p: goal.p.map((v, i) => mix(old.p[i], v)),
      e: (goal.e || []).map(([n, x, z]) => {
        const i = left.findIndex(o => o[0] === n);
        const o = i < 0 ? [n, x, z] : left.splice(i, 1)[0];
        return [n, mix(o[1], x), mix(o[2], z)];
      }) };
  } else shown = null;
  draw(shown);
  requestAnimationFrame(frame);
}
try { key.value = localStorage.getItem("hckey") || ""; } catch {}
key.oninput = () => { try { localStorage.setItem("hckey", key.value); } catch {} };
key.onchange = loadList;
loadList();
{
  const p = new URLSearchParams(location.search);
  const u = p.get("user"), rm = p.get("room"), v = p.get("ver");
  if (u && rm) {
    if (v && rooms[v]) rooms[v].value = rm;
    selected = rm + u;
    document.getElementById("who").textContent = "Checking on: " + u;
    setFollow(true);
    refresh();
  }
}
pollClients();
watch();
frame();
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
  send.res = res;
    events = events.filter(e => e.at > Date.now() / 1000 - 60);
  if (serveModules(req, url, send)) return;

  if (req.method === "GET" && url.pathname === "/") return send(200, PAGE, "text/html");

  if (req.method === "GET" && url.pathname === "/pos") {
    const id = q("room").slice(0, 64) + q("user").slice(0, 40);
    const c = clients.get(id);
    if (c) { try { c.map = JSON.parse(q("map").slice(0, 12000)); c.mapAt = c.seen = Date.now(); wake(); } catch {} }
    const isWatched = () => Date.now() - (watched.get(id) || 0) < 3000;
    const reply = () => send(200, isWatched() ? "1" : "0");
    if (q("wait") !== "1" || !c) return reply();
    return hold(res, 5000, isWatched, reply, () => { const x = clients.get(id); if (x) x.seen = Date.now(); });
  }

  // Danh sách username đang được xác nhận là "mode player" (v5 hoặc v6) trong
  // 1 JobId, công khai, không cần admin key - Shocker.lua và các entity khác
  // dùng để biết nên áp dụng hiệu ứng hình ảnh cho ai ngoài local player.
  // Kết quả encounter Shocker của 1 người (charge = nhìn quá lâu bị lao vào,
  // escape = quay đi kịp), để máy khác biết cosmetic bản sao nên kết thúc
  // kiểu nào. Công khai, không cần admin key.
  if (req.method === "GET" && url.pathname === "/shock-result") {
    const room = q("room").slice(0, 64), user = q("user").slice(0, 40);
    const since = Number(q("since")) || 0;
    const current = () => {
      const r = shockResults.get(room + "|" + user);
      return r && r.at > since && Date.now() - r.at < SHOCK_TTL ? r : null;
    };
    const reply = () => send(200, JSON.stringify(current()), "application/json");
    if (q("wait") !== "1") return reply();
    return hold(res, 15000, () => current() !== null, reply);
  }

  if (req.method === "GET" && url.pathname === "/roster") {
    const room = q("room").slice(0, 64);
    if (!room) return send(200, "[]", "application/json");
    const users = () => [...new Set(activeClients().filter(c => c.room === room).map(c => c.user))].sort();
    const reply = () => send(200, JSON.stringify(users()), "application/json");
    if (q("wait") !== "1") return reply();
    return hold(res, 20000, () => users().join(",") !== q("have"), reply);
  }

  if (req.method === "GET" && url.pathname === "/events") {
    const room = q("room").slice(0, 64), ver = q("ver"), user = q("user").slice(0, 40);
    if (!Object.hasOwn(ENTITIES, ver)) return send(200, "[]", "application/json");
    if (room) {
      ensureRoom(ver, room);
      const doorRaw = q("door");
      if (doorRaw !== "") {
        const door = Number(doorRaw);
        if (Number.isFinite(door)) reportDoor(ver, room, door);
      }
    }
        if (user && room && (clients.size < 200 || clients.has(room + user))) {
            const isNew = !sessions.has(room + "|" + user);
      const map = clients.get(room + user)?.map || null;
      const mapAt = clients.get(room + user)?.mapAt || 0;
      clients.set(room + user, { map, mapAt, user, room, ver, door: q("door").slice(0, 5),
        hp: q("hp").slice(0, 5) || "?", seen: Date.now() });
              if (isNew) notifyDiscord(ver, room, user);
      wake();
    }
    const after = Number(q("after")) || 0;
    const list = () => events.filter(e => e.id > after && e.ver === ver && (!e.room || e.room === room));
    const reply = () => send(200, JSON.stringify(list()), "application/json");
    if (q("wait") !== "1") return reply();
    // giữ tối đa 5s để cửa / HP vẫn được gửi lên đều đặn
    return hold(res, 5000, () => list().length > 0, reply,
      () => { const c = clients.get(room + user); if (c) c.seen = Date.now(); });
  }

  if (req.method === "POST" && url.pathname === "/scripts") return handleScripts(req, res, send);

  if (req.method === "POST" && url.pathname === "/shock-result") {
    let body = "";
    req.on("data", c => { body += c; if (body.length > 1000) req.destroy(); });
    req.on("end", () => {
      let d;
      try { d = JSON.parse(body) || {}; } catch { return send(400, "JSON error"); }
      const room = String(d.room || "").slice(0, 64);
      const user = String(d.user || "").slice(0, 40);
      if (!room || !user) return send(400, "Not enough room/user");
      const result = d.result === "charge" ? "charge" : "escape";
      shockResults.set(room + "|" + user, { result, at: Date.now() });
      wake();
      send(200, "ok");
    });
    return;
  }

  if (req.method === "POST" && ["/call", "/clients", "/map", "/auto"].includes(url.pathname)) {
    let body = "";
    req.on("data", c => { body += c; if (body.length > 2000) req.destroy(); });
    req.on("end", () => {
      let d;
      try { d = JSON.parse(body) || {}; } catch { return send(400, "JSON error"); }
      if (d.key !== KEY) return send(403, "Invalid key! ");

      if (url.pathname === "/auto") {
        const room = String(d.room || "");
        if (!Object.hasOwn(ENTITIES, d.ver) || !room) return send(400, "Thieu ver/room");
        ensureRoom(d.ver, room).auto = !!d.on;
        return send(200, d.on ? "Turned on automatic schedule" : "Turned off schedule");
      }
      if (url.pathname === "/map") {
        const id = String(d.id);
        const c = clients.get(id);
        const touch = () => { if (clients.has(id)) watched.set(id, Date.now()); };
        touch();
        wake(); // đánh thức client đang chờ có người xem
        const current = () => clients.get(id);
        if (!d.wait) return send(200, JSON.stringify(current()?.map || null), "application/json");
        const since = Number(d.since) || 0;
        return hold(res, 2000, () => (current()?.mapAt || 0) > since,
          () => send(200, JSON.stringify({ at: current()?.mapAt || 0, map: current()?.map || null }), "application/json"),
          touch);
      }
      if (url.pathname === "/clients") {
        const list = () => activeClients().map(({ map, mapAt, ...c }) => ({ ...c, ago: Math.round((Date.now() - c.seen) / 1000) }));
        const sig = () => JSON.stringify(activeClients().map(c => [c.ver, c.room, c.user, c.door, c.hp]));
        if (!d.wait) return send(200, JSON.stringify(list()), "application/json");
        return hold(res, 5000, () => sig() !== d.sig,
          () => send(200, JSON.stringify({ sig: sig(), list: list() }), "application/json"));
      }

      if (!Object.hasOwn(ENTITIES, d.ver)) return send(400, "Phien ban khong hop le");
      const isCaption = d.name === "caption";
      const isCustom = d.name === "custom";
      const custom = isCustom ? scripts[d.ver].find(x => x.id === d.id) : null;
      if (isCustom && !custom) return send(404, "Script khong ton tai, hay tai lai trang");
      if (!isCaption && !isCustom && !ENTITIES[d.ver].includes(d.name)) return send(400, "Entity isn't valid");
      const text = isCaption ? String(d.text || "").trim().slice(0, 150) : "";
      if (isCaption && !text) return send(400, "There is nothing added. ");
      const room = String(d.room || "");
      if (room) {
        const inRoom = activeClients().filter(c => c.room === room);
        if (!inRoom.some(c => c.ver === d.ver)) {
          return send(409, inRoom.length
            ? "Denied: JobId này đang đứng" + inRoom[0].ver + ", not " + d.ver
            : "Denied: There's no client with this JobId");
        }
      }
      lastId = Math.max(Date.now(), lastId + 1);
      events.push({ id: lastId, ver: d.ver, name: d.name, room, text, manual: true, at: Date.now() / 1000,
        ...(custom && { title: custom.name, code: custom.source }) });
      wake();
      send(200, "OK");
    });
    return;
  }
    if (req.method === "GET" && url.pathname === "/chat/poll") {
    const since = Number(q("since")) || 0;
    const room = q("jobId").slice(0, 64);
    const fresh = () => since ? (chatRooms.get(room) || []).filter(m => m.id > since) : [];
    const reply = () => send(200, JSON.stringify({ last: chatId, messages: fresh() }), "application/json");
    if (q("wait") !== "1" || !since) return reply();
    return hold(res, 20000, () => fresh().length > 0, reply);
  }

  if (req.method === "POST" && url.pathname === "/chat/send") {
    let body = "";
    req.setEncoding("utf8"); // tránh vỡ chữ tiếng Việt
    req.on("data", c => { body += c; if (body.length > 2000) req.destroy(); });
    req.on("end", () => {
      let d;
      try { d = JSON.parse(body) || {}; } catch { return send(400, "JSON loi"); }
      const room = String(d.jobId || "").slice(0, 64);
      const username = String(d.username || "").slice(0, 20);
      const text = String(d.text || "").trim();
      if (!room || !username || !text) return send(400, "Thieu du lieu");
      if (text.length > 200) return send(400, "Qua dai");
     
      const who = room + "|" + username;
      if (Date.now() - (chatLast.get(who) || 0) < 1500) return send(429, "Send more slowly please. ");
      chatLast.set(who, Date.now());
      const list = chatRooms.get(room) || [];
      list.push({ id: ++chatId, username, text, time: Date.now() });
      chatRooms.set(room, list.slice(-50));
      wake();
      send(200, "ok");
    });
    return;
  }
  send(404, "Not found");
}).listen(process.env.PORT || 3000, () => console.log("Server is running. "));

// jậ


// GET /m/bundle và /m/get/<tên>. Trả về true nếu đã xử lý request.
function serveModules(req, url, send) {
  if (req.method !== "GET" || !url.pathname.startsWith("/m/")) return false;
  // Trong serveModules, dán NGAY SAU dòng: if (req.method !== "GET" ...) return false;
  if (url.pathname.startsWith("/m/cease/")) {
    serveCease(url, send);
    return true;
  }
    if (url.pathname === "/m/silence") {
    serveSilence(url, send);
    return true;
  }
  if (url.pathname.startsWith("/m/hide/")) {
    serveHide(url, send);
    return true;
  }
  if (url.pathname.startsWith("/m/door/")) {
    serveDoor(url, send);
    return true;
  }
  if (url.pathname === "/m/sync") {
    serveSync(url, send);
    return true;
  }
  if (url.pathname === "/m/seed") {
    const { seed, at } = sharedSeed(url.searchParams.get("room") || "", url.searchParams.get("key") || "");
    send(200, JSON.stringify({ seed, at }), "application/json");
    return true;
  }
  modulesReady.then(loadModules).then(() => { // thử lại module còn thiếu
    if (url.pathname === "/m/bundle") return send(200, JSON.stringify(moduleCache), "application/json");
    const name = url.pathname.slice("/m/get/".length);
    if (url.pathname.startsWith("/m/get/") && Object.hasOwn(moduleCache, name)) return send(200, moduleCache[name]);
    send(404, "Not found");
  });
  return true;
}

// node server.js --modules : chỉ tải module về thư mục modules/ rồi thoát
if (process.argv.includes("--modules")) {
  modulesReady.then(() => console.log(Object.keys(moduleCache).length + "/" + Object.keys(MODULE_LIST).length + " module"));
  return;
}
// ===== HẾT KHO MODULE =====


async function getAvatar(username) {
  const hit = avatarCache.get(username);
  if (hit && Date.now() - hit.at < 3600000) return hit.url;
  try {
    const r1 = await fetch("https://users.roblox.com/v1/usernames/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ usernames: [username], excludeBannedUsers: false }),
    });
    const id = (await r1.json()).data?.[0]?.id;
    if (!id) return null;
    const r2 = await fetch("https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds="
      + id + "&size=150x150&format=Png&isCircular=false");
    const url = (await r2.json()).data?.[0]?.imageUrl || null;
    if (url) avatarCache.set(username, { url, at: Date.now() });
    return url;
  } catch { return null; }
}


const LEAVE_AFTER = 7000;   // ms không thấy client => coi như đã thoát
const UPDATE_EVERY = 5000;   // ms giữa các lần kiểm tra cập nhật
const sessions = new Map();  // "room|user" -> trạng thái tin nhắn Discord
let dmChannelId = null;

function discordApi(method, path, body) {
  return fetch("https://discord.com/api/v10" + path, {
    method,
    headers: { "Content-Type": "application/json", Authorization: "Bot " + DISCORD_TOKEN },
    body: body ? JSON.stringify(body) : undefined,
  });
}

async function getDmChannel() {
  if (dmChannelId) return dmChannelId;
  const r = await discordApi("POST", "/users/@me/channels", { recipient_id: OWNER_ID });
  if (!r.ok) { console.error("Discord DM error", r.status, await r.text()); return null; }
  dmChannelId = (await r.json()).id;
  return dmChannelId;
}

function buildEmbed(s, left) {
  const embed = {
    title: s.user + (left ? " left the game" : " is playing Hardcore " + s.ver.toUpperCase()),
    color: left ? 0x95a5a6 : (s.ver === "v6" ? 0xe74c3c : 0x3498db),
    fields: [
      { name: "Mode", value: s.ver.toUpperCase(), inline: true },
      { name: "Door", value: s.door, inline: true },
      { name: "HP", value: s.hp, inline: true },
      { name: "Status", value: left ? "🔴 Left the game" : "🟢 Playing", inline: true },
      { name: "JobId", value: "`" + s.room + "`" },
    ],
    timestamp: new Date().toISOString(),
  };
  if (s.avatar) embed.thumbnail = { url: s.avatar };
  return embed;
}

function buildComponents(s) {
  const link = SITE_URL + "/?ver=" + encodeURIComponent(s.ver)
    + "&room=" + encodeURIComponent(s.room)
    + "&user=" + encodeURIComponent(s.user);
  return [{ type: 1, components: [{ type: 2, style: 5, label: "Open Hc Sync", url: link }] }];
}

async function editSession(s, left) {
  try {
    const r = await discordApi("PATCH", "/channels/" + s.channelId + "/messages/" + s.messageId, {
      embeds: [buildEmbed(s, left)],
      components: buildComponents(s),
    });
    if (!r.ok) console.error("Discord edit error", r.status, await r.text());
    return r.ok;
  } catch (e) { console.error("Discord edit error", e); return false; }
}

async function notifyDiscord(ver, room, user) {
  if (!DISCORD_TOKEN || !OWNER_ID) return;
  const key = room + "|" + user;
  if (sessions.has(key)) return;

  const s = { key, cid: room + user, ver, room, user, door: "?", hp: "?",
    avatar: null, channelId: null, messageId: null };
  sessions.set(key, s); // đặt ngay để không bị gửi trùng

  await new Promise(r => setTimeout(r, 4000)); // chờ client gửi đủ cửa / máu
  const c = clients.get(s.cid);
  if (c) { s.door = String(c.door || "?"); s.hp = String(c.hp || "?"); }
  s.avatar = await getAvatar(user);

  try {
    s.channelId = await getDmChannel();
    if (!s.channelId) { sessions.delete(key); return; }
    const res = await discordApi("POST", "/channels/" + s.channelId + "/messages", {
      embeds: [buildEmbed(s, false)],
      components: buildComponents(s),
    });
    if (!res.ok) {
      console.error("Discord error", res.status, await res.text());
      sessions.delete(key);
      return;
    }
    s.messageId = (await res.json()).id;
  } catch (e) {
    console.error("Discord error", e);
    sessions.delete(key);
  }
}

async function endSession(s) {
  sessions.delete(s.key); // vào lại sẽ tạo tin nhắn mới
  await editSession(s, true);
  try {
    await discordApi("POST", "/channels/" + s.channelId + "/messages", {
      content: "🔴 **" + s.user + "** has left the game (Mode " + s.ver.toUpperCase()
        + ", Door " + s.door + ", HP " + s.hp + ").",
    });
  } catch (e) { console.error("Discord error", e); }
}

let discordTicking = false;
setInterval(async () => {
  if (discordTicking) return;
  discordTicking = true;
  try {
    for (const s of [...sessions.values()]) {
      if (!s.messageId) continue; // tin nhắn đầu chưa gửi xong
      const c = clients.get(s.cid);
      if (!c || Date.now() - c.seen > LEAVE_AFTER) { await endSession(s); continue; }
      const door = String(c.door || "?"), hp = String(c.hp || "?");
      if (door !== s.door || hp !== s.hp) {
        const old = { door: s.door, hp: s.hp };
        s.door = door; s.hp = hp;
        if (!(await editSession(s, false))) { s.door = old.door; s.hp = old.hp; } // lỗi (vd rate limit) thì thử lại lần sau
      }
    }
  } finally { discordTicking = false; }
}, UPDATE_EVERY);


const COMMON = ["deergod", "rebound", "ripper", "shocker", "silence", "frostbite",
  "monster2", "a60", "a90", "dread", "cease", "trollface", "rupture", "torment"];
const ENTITIES = { v5: COMMON, v6: [...COMMON, "b60", "a150"] };

// ===== LỊCH SPAWN TỰ ĐỘNG (server quyết định, mọi client cùng server nhận cùng lúc) =====
// min/max: lặp lại, mỗi lần cách nhau ngẫu nhiên trong khoảng đó (giây).
// onceAt: chỉ xảy ra đúng 1 lần, sau đúng bấy nhiêu giây kể từ lúc bắt đầu theo dõi phòng.
// waitDoor: hết cooldown thì CHỜ cửa kế tiếp mở mới thực sự spawn (giống bản gốc).
// gate: "darkDepths" = chỉ được spawn sau khi phòng đã qua cửa 53.
// stopAfterFire: true = sau khi spawn được 1 lần thì dừng hẳn, không lặp lại nữa.
const TIMING = {
  v5: {
    deergod: { min: 280, max: 385 },
    rebound: { min: 264, max: 300, waitDoor: true }, // waitDoor: chỉ để client biết, server không dùng
    ripper: { min: 120, max: 179, waitDoor: true },
    shocker: { min: 6, max: 100 },
    silence: { min: 380, max: 560 },
    frostbite: { min: 210, max: 500, waitDoor: true },
    monster2: { min: 500, max: 500 },
    a60: { onceAt: 680 },
    a90: { min: 90, max: 125, gate: "darkDepths" },
    dread: { min: 140, max: 185, gate: "darkDepths", stopAfterFire: true },
  },
  v6: {
    deergod: { min: 280, max: 385 },
    rebound: { min: 264, max: 300, waitDoor: true },
    ripper: { min: 120, max: 179, waitDoor: true },
    shocker: { min: 6, max: 100 },
    silence: { min: 380, max: 560 },
    frostbite: { min: 210, max: 500, waitDoor: true },
    monster2: { min: 500, max: 500 },
    a60: { onceAt: 680 },
    b60: { onceAt: 800 },
    a150: { min: 400, max: 600, waitDoor: true },
    a90: { min: 90, max: 125, gate: "darkDepths" },
    dread: { min: 140, max: 185, gate: "darkDepths", stopAfterFire: true },
  },
};
// Ghi chú: "skipSeek" (bỏ lượt khi đang Seek / phòng 50) của bản gốc KHÔNG được
// tái hiện ở đây, vì server không biết trạng thái Seek của phòng (client không
// gửi thông tin đó lên). Những entity vốn có skipSeek vẫn spawn bình thường dù
// đang Seek. Muốn tái hiện đủ, cần sửa thêm web_sync để gửi trạng thái Seek.
//
// "waitDoor" ở đây CHỈ là nhãn để client tự biết cần latestRoom.Changed:Wait()
// trước khi chạy entity đó - server không còn tự đoán "cửa vừa mở" qua so sánh
// số cửa giữa các lần poll nữa (cách cũ dễ sai lệch, độ trễ tới 2s mỗi lần poll).
// Phần chờ cửa chính xác giờ nằm hoàn toàn ở client (xem web_sync).

const AUTO_LEAD = 5; // giây báo trước, để client kịp caption trước khi entity thực sự xuất hiện
let events = [];
let lastId = 0;
const clients = new Map();
const autoRooms = new Map(); // "ver:room" -> trạng thái lịch của 1 phòng
const shockResults = new Map(); // "room|user" -> { result: "charge"|"escape", at }
const SHOCK_TTL = 15000; // ms, kết quả cũ hơn thì bỏ qua
const watched = new Map(); // client đang được xem bản đồ
const chatRooms = new Map(); // jobId -> tin nhắn
const chatLast = new Map();  // "jobId|user" -> thời điểm gửi gần nhất
let chatId = Date.now();
const CHAT_BLOCKED = /(https?:|www\.|discord|\.gg|\.com|zalo|facebook|\d{8,})/i;

// dọn tin cũ để không đầy bộ nhớ
setInterval(() => {
  const old = Date.now() - 60000;
  for (const [room, list] of chatRooms) {
    const fresh = list.filter(m => m.time > old);
    if (fresh.length) chatRooms.set(room, fresh); else chatRooms.delete(room);
  }
  for (const [k, t] of chatLast) if (t < old) chatLast.delete(k);
}, 30000);
function rnd(t) { return t.min === t.max ? t.min : t.min + Math.random() * (t.max - t.min); }

function freshEntityState(t, now) {
  if (t.onceAt !== undefined) return now + t.onceAt;
  return now + rnd(t);
}

function ensureRoom(ver, room) {
  const key = ver + ":" + room;
  if (!autoRooms.has(key)) {
    const now = Date.now() / 1000;
    const entities = {};
    for (const [name, t] of Object.entries(TIMING[ver])) {
      entities[name] = freshEntityState(t, now);
    }
    autoRooms.set(key, {
      auto: true,
      entities, // name -> mốc sẵn sàng tiếp theo, hoặc null nếu đã xong vĩnh viễn (once/stopAfterFire)
      darkDepths: false,
    });
  }
  return autoRooms.get(key);
}

function fireEvent(ver, room, name) {
  lastId = Math.max(Date.now(), lastId + 1);
  events.push({ id: lastId, ver, name, room, text: "", manual: false, at: Date.now() / 1000 + AUTO_LEAD });
  wake();
}

// Gọi mỗi khi nhận được số cửa hiện tại của 1 client, chỉ còn dùng để bật cờ
// darkDepths khi phòng đã >= 53, giống latestRoom.Value >= 53 ở bản gốc.
function reportDoor(ver, room, door) {
  if (!room || !Number.isFinite(door)) return;
  const state = ensureRoom(ver, room);
  if (door >= 53) state.darkDepths = true;
}

setInterval(() => {
  const now = Date.now() / 1000;
  for (const [key, state] of autoRooms) {
    if (!state.auto) continue;
    const [ver, room] = [key.slice(0, 2), key.slice(3)];
    for (const [name, dueAt] of Object.entries(state.entities)) {
      if (dueAt === null || dueAt > now) continue;
      const t = TIMING[ver][name];

      if (t.gate === "darkDepths" && !state.darkDepths) {
        // chưa tới Dark Depths: bỏ lượt này, thử lại ở chu kỳ kế tiếp
        state.entities[name] = now + rnd(t);
        continue;
      }

      // waitDoor entity: server chỉ báo "hết cooldown", client tự chờ cửa kế
      // tiếp mở (latestRoom.Changed:Wait()) rồi mới thực sự chạy entity.
      fireEvent(ver, room, name);
      if (t.onceAt !== undefined || t.stopAfterFire) {
        state.entities[name] = null; // xong vĩnh viễn
      } else {
        state.entities[name] = now + rnd(t);
      }
    }
  }
}, 1000);

// ===== CUSTOM SCRIPTS (lưu vĩnh viễn trong 1 tin nhắn ghim ở DM Discord) =====
const STORE_NAME = "hc_scripts.json";
const MAX_SOURCE = 100000; // ký tự
const MAX_SCRIPTS = 50;    // mỗi phiên bản
let scripts = { v5: [], v6: [] };
let storeMessageId = null;
let storeLoading = null;
let saveQueue = Promise.resolve();

function loadScripts() {
  if (!storeLoading) {
    storeLoading = (async () => {
      const channel = await getDmChannel();
      if (!channel) throw new Error("Khong mo duoc DM Discord");
      const r = await discordApi("GET", "/channels/" + channel + "/messages/pins?limit=50");
      if (!r.ok) throw new Error("Discord pins " + r.status);
      for (const { message } of (await r.json()).items) {
        const file = (message.attachments || []).find(a => a.filename === STORE_NAME);
        if (!file) continue;
        const f = await fetch(file.url);
        if (!f.ok) throw new Error("Discord file " + f.status);
        const data = await f.json();
        scripts = { v5: data.v5 || [], v6: data.v6 || [] };
        storeMessageId = message.id;
        break;
      }
    })().catch(e => { storeLoading = null; throw e; }); // lỗi thì lần sau thử lại, không ghi đè dữ liệu cũ
  }
  return storeLoading;
}

async function writeStore(data) {
  const channel = await getDmChannel();
  const upload = (method, path) => {
    const form = new FormData();
    form.append("payload_json", JSON.stringify({
      content: "Kho custom script - đừng xóa hoặc bỏ ghim tin nhắn này",
      attachments: [{ id: 0, filename: STORE_NAME }],
    }));
    form.append("files[0]", new Blob([JSON.stringify(data)], { type: "application/json" }), STORE_NAME);
    return fetch("https://discord.com/api/v10" + path,
      { method, headers: { Authorization: "Bot " + DISCORD_TOKEN }, body: form });
  };
  const base = "/channels/" + channel + "/messages";
  if (storeMessageId) {
    const r = await upload("PATCH", base + "/" + storeMessageId);
    if (r.ok) return;
    if (r.status !== 404) throw new Error("Discord save " + r.status);
    storeMessageId = null;
  }
  const r = await upload("POST", base);
  if (!r.ok) throw new Error("Discord save " + r.status);
  const id = (await r.json()).id;
  const pin = await discordApi("PUT", base + "/pins/" + id);
  if (!pin.ok) throw new Error("Discord pin " + pin.status);
  storeMessageId = id;
}

// sửa lần lượt từng yêu cầu; chỉ cập nhật bộ nhớ khi đã lưu thành công
function changeScripts(change) {
  const job = saveQueue.then(async () => {
    await loadScripts();
    const next = structuredClone(scripts);
    change(next);
    await writeStore(next);
    scripts = next;
  });
  saveQueue = job.catch(() => {});
  return job;
}

function handleScripts(req, res, send) {
  let body = "";
  req.setEncoding("utf8");
  req.on("data", c => { body += c; if (body.length > 700000) req.destroy(); });
  req.on("end", async () => {
    let d;
    try { d = JSON.parse(body) || {}; } catch { return send(400, "JSON error"); }
    if (d.key !== KEY) return send(403, "Invalid key! ");
    try {
      if (d.action === "list") {
        await loadScripts();
        return send(200, JSON.stringify(scripts), "application/json");
      }
      if (!Object.hasOwn(ENTITIES, d.ver)) return send(400, "Phien ban khong hop le");
      if (d.action === "delete") {
        await changeScripts(s => { s[d.ver] = s[d.ver].filter(x => x.id !== d.id); });
        return send(200, "Deleted");
      }
      if (d.action !== "save") return send(400, "Unknown action");
      const name = String(d.name || "").trim().slice(0, 40);
      const source = String(d.source || "");
      if (!name || !source.trim()) return send(400, "Thieu ten hoac script");
      if (source.length > MAX_SOURCE) return send(400, "Script qua dai");
      let problem = "";
      await changeScripts(s => {
        const list = s[d.ver];
        const old = list.find(x => x.id === d.id);
        if (old) Object.assign(old, { name, source });
        else if (d.id) problem = "Script khong con ton tai";
        else if (list.length >= MAX_SCRIPTS) problem = "Danh sach da day";
        else list.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), name, source });
      });
      return problem ? send(409, problem) : send(200, "Saved");
    } catch (e) {
      console.error("Script store error", e);
      return send(503, "Khong luu/doc duoc tu Discord: " + e.message);
    }
  });
}

const PAGE = `<!doctype html><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Hardcore Sync</title>
<body style="font-family:sans-serif;max-width:420px;margin:20px auto;padding:0 12px">
<h3>Hardcore Sync</h3>
<input id="key" type="password" placeholder="Admin key" style="width:100%;padding:8px">
<div id="sections"></div>
<dialog id="dlg" style="width:90%;max-width:400px">
<h4 id="dtitle"></h4>
<input id="sname" maxlength="40" placeholder="Tên script" style="width:100%;padding:8px;box-sizing:border-box">
<textarea id="ssource" rows="12" placeholder="Dán script vào đây" spellcheck="false" style="width:100%;margin:6px 0;box-sizing:border-box;font-family:monospace"></textarea>
<p id="derr" style="color:#c33"></p>
<button id="dclose" style="padding:10px 16px">Close</button>
<button id="dadd" style="padding:10px 16px">Add</button>
</dialog>
<h4>Client is playing</h4><div id="list"></div>
<h4 id="who">Click a client to check their map</h4>
<div style="display:flex;gap:6px;margin-bottom:6px">
<button id="fbtn" style="flex:1;padding:10px;background:#2a5">Follow: BẬT</button>
<button id="zin" style="padding:10px 16px">+</button>
<button id="zout" style="padding:10px 16px">-</button>
</div>
<canvas id="map" width="360" height="360" style="width:100%;background:#111;touch-action:none"></canvas>
<script>
const rooms = {};
let selected = "";
function el(tag, props, parent) {
  const e = Object.assign(document.createElement(tag), props);
  parent.append(e);
  return e;
}
let follow = true, cam = null, S = 2;
function draw(m) {
  const g = map.getContext("2d");
  g.clearRect(0, 0, 360, 360);
  if (!m || !m.p) return;
  if (follow || !cam) cam = { x: m.p[0], z: m.p[1] };
  const s = S, X = x => 180 + (x - cam.x) * s, Z = z => 180 + (z - cam.z) * s;
  g.strokeStyle = "#888";
  for (const [x, z, w, d, a] of m.r || []) {
    g.save(); g.translate(X(x), Z(z)); g.rotate(-a);
    g.strokeRect(-w * s / 2, -d * s / 2, w * s, d * s); g.restore();
  }
  g.font = "12px sans-serif";
  const mark = (x, y, color, label) => {
    g.fillStyle = color; g.fillRect(x - 5, y - 5, 10, 10); g.fillText(label, x + 8, y + 4);
  };
  for (const room of m.r || []) {
    const esp = room[5];
    if (!esp) continue;
    for (const [x, z] of esp.w || []) mark(X(x), Z(z), "#fa0", "Wardrobe");
    if (esp.i) mark(X(esp.i[0]), Z(esp.i[1]), "#0cf", "IN");
    if (esp.o) mark(X(esp.o[0]), Z(esp.o[1]), "#f0f", "OUT");
  }
  const dot = (x, y, color) => { g.fillStyle = color; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); };
  for (const [name, x, z] of m.e || []) { dot(X(x), Z(z), "red"); g.fillText(name, X(x) + 8, Z(z) + 4); }
  const px = X(m.p[0]), pz = Z(m.p[1]);
  dot(px, pz, "lime");
  g.strokeStyle = "lime"; g.beginPath(); g.moveTo(px, pz);
  g.lineTo(px + m.p[2] * 24, pz + m.p[3] * 24); g.stroke();
}

const setFollow = on => {
  follow = on;
  fbtn.textContent = on ? "Follow: BẬT" : "Follow: TẮT (kéo để xem map)";
  fbtn.style.background = on ? "#2a5" : "#a52";
};
fbtn.onclick = () => setFollow(!follow);
zin.onclick = () => { S = Math.min(8, S * 1.25); };
zout.onclick = () => { S = Math.max(0.3, S / 1.25); };
map.onwheel = e => { e.preventDefault(); S = Math.min(8, Math.max(0.3, S * (e.deltaY < 0 ? 1.1 : 0.9))); };
let drag = null;
map.onpointerdown = e => {
  if (follow) return;
  drag = { x: e.clientX, y: e.clientY };
  map.setPointerCapture(e.pointerId);
};
map.onpointermove = e => {
  if (!drag || !cam) return;
  const k = 360 / map.clientWidth / S;
  cam.x -= (e.clientX - drag.x) * k;
  cam.z -= (e.clientY - drag.y) * k;
  drag = { x: e.clientX, y: e.clientY };
};
map.onpointerup = map.onpointercancel = () => { drag = null; };
const lists = {}, runners = {};
let editing = null;
async function api(data) {
  return fetch("/scripts", { method: "POST", body: JSON.stringify(Object.assign({ key: key.value }, data)) });
}
function openDialog(ver, s) {
  editing = { ver, id: s ? s.id : "" };
  dtitle.textContent = (s ? "Edit script " : "Add script ") + ver.toUpperCase();
  dadd.textContent = s ? "Update" : "Add";
  sname.value = s ? s.name : "";
  ssource.value = s ? s.source : "";
  derr.textContent = "";
  dlg.showModal();
}
async function loadList() {
  if (!key.value) return;
  const r = await api({ action: "list" });
  const data = r.ok ? await r.json() : null;
  const error = r.ok ? "" : await r.text();
  for (const ver in lists) {
    const box = lists[ver];
    box.textContent = error;
    for (const s of data ? data[ver] : []) {
      const row = el("div", {}, box);
      row.style.cssText = "display:flex;gap:4px;align-items:center;margin:4px 0";
      el("span", { textContent: s.name }, row).style.cssText = "flex:1;word-break:break-all";
      el("button", { textContent: "Run", onclick: () => runners[ver](s) }, row);
      el("button", { textContent: "Edit", onclick: () => openDialog(ver, s) }, row);
      el("button", { textContent: "Delete", onclick: async () => {
        if (!confirm("Xóa script " + s.name + "?")) return;
        const res = await api({ action: "delete", ver, id: s.id });
        if (!res.ok) alert(await res.text());
        loadList();
      } }, row);
    }
  }
}
dclose.onclick = () => dlg.close();
dadd.onclick = async () => {
  dadd.disabled = true;
  try {
    const r = await api({ action: "save", ver: editing.ver, id: editing.id, name: sname.value, source: ssource.value });
    if (r.ok) { dlg.close(); loadList(); } else derr.textContent = await r.text();
  } catch { derr.textContent = "Không kết nối được server"; }
  dadd.disabled = false;
};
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
  const autoBtn = el("button", {}, box);
  autoBtn.style.cssText = "padding:12px;margin:4px;background:#2a5";
  autoBtn.onclick = async () => {
    const r = room.value.trim();
    if (!r) { out.textContent = "Enter JobId before turning on/off the automatic schedule"; return; }
    const on = autoBtn.textContent !== "Automatic schedule: OFF";
    const res = await fetch("/auto", { method: "POST",
      body: JSON.stringify({ key: key.value, ver, room: r, on }) });
    out.textContent = await res.text();
    autoBtn.textContent = on ? "Automatic schedule: OFF" : "Automatic schedule: ON";
  };
  autoBtn.textContent = "Automatic schedule: ON";
  el("hr", {}, box);
  names.forEach(n => button(n, n));
  el("hr", {}, box);
  el("button", { textContent: "Add Scripts", onclick: () => openDialog(ver) }, box).style.cssText = "padding:12px;margin:4px";
  lists[ver] = el("div", {}, box);
  runners[ver] = async s => {
    const r = await fetch("/call", { method: "POST", body: JSON.stringify(
      { key: key.value, ver, name: "custom", id: s.id, room: room.value.trim() }) });
    out.textContent = s.name + ": " + await r.text();
  };
  box.append(out);
}
async function refresh() {
  if (!key.value) return;
  const r = await fetch("/clients", { method: "POST", body: JSON.stringify({ key: key.value }) });
  if (!r.ok) { list.textContent = await r.text(); return; }
  render(await r.json());
}
function render(data) {
  list.textContent = data.length ? "" : "No one is playing. ";
  for (const c of data) {
    const d = el("div", { textContent: "[" + c.ver.toUpperCase() + "] " + c.user + " | Door " + c.door +
      " | HP " + c.hp + " | " + c.ago + "s trước | " + c.room }, list);
    d.style.cssText = "border:1px solid #999;padding:8px;margin:6px 0;word-break:break-all";
    d.onclick = () => { rooms[c.ver].value = c.room; selected = c.room + c.user; setFollow(true); if (watchCtrl) watchCtrl.abort(); refresh(); };
  }
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function pollClients() {
  let sig = "";
  for (;;) {
    try {
      if (!key.value) { await sleep(500); continue; }
      const r = await fetch("/clients", { method: "POST", body: JSON.stringify({ key: key.value, wait: true, sig }) });
      if (!r.ok) { list.textContent = await r.text(); await sleep(2000); continue; }
      const data = await r.json();
      sig = data.sig;
      render(data.list);
    } catch { await sleep(2000); }
  }
}

let goal = null, shown = null, watchCtrl = null;
async function watch() {
  let last = "", since = 0;
  for (;;) {
    try {
      if (!selected || !key.value) { await sleep(200); continue; }
      const id = selected;
      if (id !== last) { last = id; since = 0; goal = null; }
      watchCtrl = new AbortController();
      const r = await fetch("/map", { method: "POST", signal: watchCtrl.signal,
        body: JSON.stringify({ key: key.value, id, wait: true, since }) });
      if (!r.ok) { await sleep(2000); continue; }
      const m = await r.json();
      if (id === selected) { since = m.at; goal = m.map; }
    } catch (e) { if (e.name !== "AbortError") await sleep(1000); }
  }
}
function frame() {
  if (goal && goal.p) {
    const mix = (a, b) => Math.abs(b - a) > 60 ? b : a + (b - a) * 0.2;
    const old = shown || goal;
    const left = [...(old.e || [])];
    shown = { r: goal.r, p: goal.p.map((v, i) => mix(old.p[i], v)),
      e: (goal.e || []).map(([n, x, z]) => {
        const i = left.findIndex(o => o[0] === n);
        const o = i < 0 ? [n, x, z] : left.splice(i, 1)[0];
        return [n, mix(o[1], x), mix(o[2], z)];
      }) };
  } else shown = null;
  draw(shown);
  requestAnimationFrame(frame);
}
try { key.value = localStorage.getItem("hckey") || ""; } catch {}
key.oninput = () => { try { localStorage.setItem("hckey", key.value); } catch {} };
key.onchange = loadList;
loadList();
{
  const p = new URLSearchParams(location.search);
  const u = p.get("user"), rm = p.get("room"), v = p.get("ver");
  if (u && rm) {
    if (v && rooms[v]) rooms[v].value = rm;
    selected = rm + u;
    document.getElementById("who").textContent = "Checking on: " + u;
    setFollow(true);
    refresh();
  }
}
pollClients();
watch();
frame();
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
  send.res = res;
    events = events.filter(e => e.at > Date.now() / 1000 - 60);
  if (serveModules(req, url, send)) return;

  if (req.method === "GET" && url.pathname === "/") return send(200, PAGE, "text/html");

  if (req.method === "GET" && url.pathname === "/pos") {
    const id = q("room").slice(0, 64) + q("user").slice(0, 40);
    const c = clients.get(id);
    if (c) { try { c.map = JSON.parse(q("map").slice(0, 12000)); c.mapAt = c.seen = Date.now(); wake(); } catch {} }
    const isWatched = () => Date.now() - (watched.get(id) || 0) < 3000;
    const reply = () => send(200, isWatched() ? "1" : "0");
    if (q("wait") !== "1" || !c) return reply();
    return hold(res, 5000, isWatched, reply, () => { const x = clients.get(id); if (x) x.seen = Date.now(); });
  }

  // Danh sách username đang được xác nhận là "mode player" (v5 hoặc v6) trong
  // 1 JobId, công khai, không cần admin key - Shocker.lua và các entity khác
  // dùng để biết nên áp dụng hiệu ứng hình ảnh cho ai ngoài local player.
  // Kết quả encounter Shocker của 1 người (charge = nhìn quá lâu bị lao vào,
  // escape = quay đi kịp), để máy khác biết cosmetic bản sao nên kết thúc
  // kiểu nào. Công khai, không cần admin key.
  if (req.method === "GET" && url.pathname === "/shock-result") {
    const room = q("room").slice(0, 64), user = q("user").slice(0, 40);
    const since = Number(q("since")) || 0;
    const current = () => {
      const r = shockResults.get(room + "|" + user);
      return r && r.at > since && Date.now() - r.at < SHOCK_TTL ? r : null;
    };
    const reply = () => send(200, JSON.stringify(current()), "application/json");
    if (q("wait") !== "1") return reply();
    return hold(res, 15000, () => current() !== null, reply);
  }

  if (req.method === "GET" && url.pathname === "/roster") {
    const room = q("room").slice(0, 64);
    if (!room) return send(200, "[]", "application/json");
    const users = () => [...new Set(activeClients().filter(c => c.room === room).map(c => c.user))].sort();
    const reply = () => send(200, JSON.stringify(users()), "application/json");
    if (q("wait") !== "1") return reply();
    return hold(res, 20000, () => users().join(",") !== q("have"), reply);
  }

  if (req.method === "GET" && url.pathname === "/events") {
    const room = q("room").slice(0, 64), ver = q("ver"), user = q("user").slice(0, 40);
    if (!Object.hasOwn(ENTITIES, ver)) return send(200, "[]", "application/json");
    if (room) {
      ensureRoom(ver, room);
      const doorRaw = q("door");
      if (doorRaw !== "") {
        const door = Number(doorRaw);
        if (Number.isFinite(door)) reportDoor(ver, room, door);
      }
    }
        if (user && room && (clients.size < 200 || clients.has(room + user))) {
            const isNew = !sessions.has(room + "|" + user);
      const map = clients.get(room + user)?.map || null;
      const mapAt = clients.get(room + user)?.mapAt || 0;
      clients.set(room + user, { map, mapAt, user, room, ver, door: q("door").slice(0, 5),
        hp: q("hp").slice(0, 5) || "?", seen: Date.now() });
              if (isNew) notifyDiscord(ver, room, user);
      wake();
    }
    const after = Number(q("after")) || 0;
    const list = () => events.filter(e => e.id > after && e.ver === ver && (!e.room || e.room === room));
    const reply = () => send(200, JSON.stringify(list()), "application/json");
    if (q("wait") !== "1") return reply();
    // giữ tối đa 5s để cửa / HP vẫn được gửi lên đều đặn
    return hold(res, 5000, () => list().length > 0, reply,
      () => { const c = clients.get(room + user); if (c) c.seen = Date.now(); });
  }

  if (req.method === "POST" && url.pathname === "/scripts") return handleScripts(req, res, send);

  if (req.method === "POST" && url.pathname === "/shock-result") {
    let body = "";
    req.on("data", c => { body += c; if (body.length > 1000) req.destroy(); });
    req.on("end", () => {
      let d;
      try { d = JSON.parse(body) || {}; } catch { return send(400, "JSON error"); }
      const room = String(d.room || "").slice(0, 64);
      const user = String(d.user || "").slice(0, 40);
      if (!room || !user) return send(400, "Not enough room/user");
      const result = d.result === "charge" ? "charge" : "escape";
      shockResults.set(room + "|" + user, { result, at: Date.now() });
      wake();
      send(200, "ok");
    });
    return;
  }

  if (req.method === "POST" && ["/call", "/clients", "/map", "/auto"].includes(url.pathname)) {
    let body = "";
    req.on("data", c => { body += c; if (body.length > 2000) req.destroy(); });
    req.on("end", () => {
      let d;
      try { d = JSON.parse(body) || {}; } catch { return send(400, "JSON error"); }
      if (d.key !== KEY) return send(403, "Invalid key! ");

      if (url.pathname === "/auto") {
        const room = String(d.room || "");
        if (!Object.hasOwn(ENTITIES, d.ver) || !room) return send(400, "Thieu ver/room");
        ensureRoom(d.ver, room).auto = !!d.on;
        return send(200, d.on ? "Turned on automatic schedule" : "Turned off schedule");
      }
      if (url.pathname === "/map") {
        const id = String(d.id);
        const c = clients.get(id);
        const touch = () => { if (clients.has(id)) watched.set(id, Date.now()); };
        touch();
        wake(); // đánh thức client đang chờ có người xem
        const current = () => clients.get(id);
        if (!d.wait) return send(200, JSON.stringify(current()?.map || null), "application/json");
        const since = Number(d.since) || 0;
        return hold(res, 2000, () => (current()?.mapAt || 0) > since,
          () => send(200, JSON.stringify({ at: current()?.mapAt || 0, map: current()?.map || null }), "application/json"),
          touch);
      }
      if (url.pathname === "/clients") {
        const list = () => activeClients().map(({ map, mapAt, ...c }) => ({ ...c, ago: Math.round((Date.now() - c.seen) / 1000) }));
        const sig = () => JSON.stringify(activeClients().map(c => [c.ver, c.room, c.user, c.door, c.hp]));
        if (!d.wait) return send(200, JSON.stringify(list()), "application/json");
        return hold(res, 5000, () => sig() !== d.sig,
          () => send(200, JSON.stringify({ sig: sig(), list: list() }), "application/json"));
      }

      if (!Object.hasOwn(ENTITIES, d.ver)) return send(400, "Phien ban khong hop le");
      const isCaption = d.name === "caption";
      const isCustom = d.name === "custom";
      const custom = isCustom ? scripts[d.ver].find(x => x.id === d.id) : null;
      if (isCustom && !custom) return send(404, "Script khong ton tai, hay tai lai trang");
      if (!isCaption && !isCustom && !ENTITIES[d.ver].includes(d.name)) return send(400, "Entity isn't valid");
      const text = isCaption ? String(d.text || "").trim().slice(0, 150) : "";
      if (isCaption && !text) return send(400, "There is nothing added. ");
      const room = String(d.room || "");
      if (room) {
        const inRoom = activeClients().filter(c => c.room === room);
        if (!inRoom.some(c => c.ver === d.ver)) {
          return send(409, inRoom.length
            ? "Denied: JobId này đang đứng" + inRoom[0].ver + ", not " + d.ver
            : "Denied: There's no client with this JobId");
        }
      }
      lastId = Math.max(Date.now(), lastId + 1);
      events.push({ id: lastId, ver: d.ver, name: d.name, room, text, manual: true, at: Date.now() / 1000,
        ...(custom && { title: custom.name, code: custom.source }) });
      wake();
      send(200, "OK");
    });
    return;
  }
    if (req.method === "GET" && url.pathname === "/chat/poll") {
    const since = Number(q("since")) || 0;
    const room = q("jobId").slice(0, 64);
    const fresh = () => since ? (chatRooms.get(room) || []).filter(m => m.id > since) : [];
    const reply = () => send(200, JSON.stringify({ last: chatId, messages: fresh() }), "application/json");
    if (q("wait") !== "1" || !since) return reply();
    return hold(res, 20000, () => fresh().length > 0, reply);
  }

  if (req.method === "POST" && url.pathname === "/chat/send") {
    let body = "";
    req.setEncoding("utf8"); // tránh vỡ chữ tiếng Việt
    req.on("data", c => { body += c; if (body.length > 2000) req.destroy(); });
    req.on("end", () => {
      let d;
      try { d = JSON.parse(body) || {}; } catch { return send(400, "JSON loi"); }
      const room = String(d.jobId || "").slice(0, 64);
      const username = String(d.username || "").slice(0, 20);
      const text = String(d.text || "").trim();
      if (!room || !username || !text) return send(400, "Thieu du lieu");
      if (text.length > 200) return send(400, "Qua dai");
     
      const who = room + "|" + username;
      if (Date.now() - (chatLast.get(who) || 0) < 1500) return send(429, "Send more slowly please. ");
      chatLast.set(who, Date.now());
      const list = chatRooms.get(room) || [];
      list.push({ id: ++chatId, username, text, time: Date.now() });
      chatRooms.set(room, list.slice(-50));
      wake();
      send(200, "ok");
    });
    return;
  }
  send(404, "Not found");
}).listen(process.env.PORT || 3000, () => console.log("Server is running. "));

// jậ
