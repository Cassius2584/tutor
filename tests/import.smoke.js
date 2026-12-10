// Smoke test of Settings -> Import from another Tutor, in the real page code: a synthetic export (built by the page's own export walk from a fake OLD store) goes through preview, import and reopen. Fake store, fake uploads, fake `claude` processes.
// Run: node tests/import.smoke.js      Nothing real is started: any osascript, open, say, claude or codex command is refused.
// It evaluates the page's second <script> block with a stubbed DOM (every element is a do-nothing proxy), so the UI code runs too but is not checked here.
const fs = require("fs"), os = require("os"), path = require("path"), cp = require("child_process");
const html = fs.readFileSync(path.join(__dirname, "..", "tutor.html"), "utf8");
const blocks = [...html.matchAll(/<script>\n([\s\S]*?)<\/script>/g)].map((m) => m[1]);
const rough = new Proxy(function () {}, { get: () => rough, apply: () => rough }); // the page loads roughjs from a CDN; not needed here
const TMP = fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()), "crew-smoke-")), HOME = path.join(TMP, "home");
fs.mkdirSync(path.join(HOME, ".config", "crew-room"), { recursive: true }); fs.writeFileSync(path.join(HOME, ".config", "crew-room", "profile.json"), JSON.stringify({ name: "Alex", workspace: path.join(HOME, "ws") }));
fs.mkdirSync(path.join(HOME, "projects"), { recursive: true });
Object.assign(process.env, { GIT_AUTHOR_NAME: "Smoke", GIT_AUTHOR_EMAIL: "s@example.com", GIT_COMMITTER_NAME: "Smoke", GIT_COMMITTER_EMAIL: "s@example.com", GIT_CONFIG_GLOBAL: "/dev/null" });
const sh = (cmd, cwd) => cp.execSync(cmd, { cwd, stdio: ["ignore", "pipe", "pipe"] }).toString();
let fail = 0, n = 0;
const t = (name, got, want) => { n++; const ok = JSON.stringify(got) === JSON.stringify(want); if (!ok) { fail++; console.log("FAIL", name, "got", JSON.stringify(got), "want", JSON.stringify(want)); } };
process.on("unhandledRejection", (e) => console.log("UNHANDLED", e && e.stack || e));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function until(name, fn, ms = 8000) { const t0 = Date.now(); for (;;) { let v; try { v = await fn(); } catch { v = false; } if (v) return v; if (Date.now() - t0 > ms) { t("timed out waiting for: " + name, false, true); return false; } await sleep(25); } }

// ---- a do-nothing element: any property, call or construction gives itself back
if (process.env.SMOKE_DEBUG) { const o = console.log; }
const stub = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => "" : k === Symbol.iterator ? function* () {} : k === "then" ? undefined : k === "length" ? 0 : k === "matches" ? false : stub), apply: () => stub, construct: () => stub, set: () => true });
// ---- a small in-memory store with the bits of the page's `db` that the engine uses
class Store {
  constructor() { this.docs = new Map(); this.subs = []; this.seq = 0; }
  has(p) { return this.docs.has(p); }
  put(p, data, type) { if (/^requests\//.test(p) && /undefined/.test(String(JSON.stringify(data, (k, v) => (v === undefined ? "undefined" : v))))) throw new Error("undefined field in " + p); if (process.env.SMOKE_DEBUG) console.log("put", p); const had = this.docs.has(p); this.docs.set(p, JSON.parse(JSON.stringify(data))); this.fire(p, type || (had ? "modified" : "added")); }
  del(p) { if (this.docs.delete(p)) this.fire(p, "removed"); }
  fire(p, type) { for (const s of this.subs) if (s.match(p)) queueMicrotask(() => s.emit(p, type)); }
  snapOf(p) { const d = this.docs.get(p); return { id: p.split("/").pop(), exists: !!d, data: () => (d ? JSON.parse(JSON.stringify(d)) : undefined) }; }
  inCol(col) { return [...this.docs.keys()].filter((p) => p.startsWith(col + "/") && !p.slice(col.length + 1).includes("/")); }
  doc(p) { const s = this; return { id: p.split("/").pop(), get: async () => s.snapOf(p), set: async (d) => s.put(p, d), update: async (d) => { if (!s.docs.has(p)) { const e = new Error("not found"); e.code = "not-found"; throw e; } s.put(p, { ...s.docs.get(p), ...d }); }, delete: async () => s.del(p),
    onSnapshot(cb) { const sub = { match: (x) => x === p, emit: () => cb(s.snapOf(p)) }; s.subs.push(sub); queueMicrotask(() => cb(s.snapOf(p))); return () => { s.subs = s.subs.filter((x) => x !== sub); }; } }; }
  collection(col, filt = (x) => x, order) {
    const s = this, list = () => { let r = s.inCol(col).map((p) => s.snapOf(p)); r = filt(r); if (order) r.sort((a, b) => (a.data()[order] || 0) - (b.data()[order] || 0)); return r; };
    return { add: async (d) => { const id = "d" + ++s.seq + Math.random().toString(36).slice(2, 5); s.put(`${col}/${id}`, d); return { id }; }, get: async () => ({ docs: list(), empty: !list().length }),
      where: (f, op, v) => s.collection(col, (r) => filt(r).filter((x) => x.data()[f] === v), order), orderBy: (f) => s.collection(col, filt, f),
      onSnapshot(cb) { const sub = { match: (x) => x.startsWith(col + "/") && !x.slice(col.length + 1).includes("/"), emit: (p, type) => cb({ docChanges: () => [{ type, doc: s.snapOf(p) }], docs: list() }) }; s.subs.push(sub); queueMicrotask(() => cb({ docChanges: () => list().map((d) => ({ type: "added", doc: d })), docs: list() })); return () => { s.subs = s.subs.filter((x) => x !== sub); }; } };
  }
}
const store = new Store();
// ---- fake `claude` processes: the Tutor answers its first message with one line to say; the librarian says nothing
const procs = [];
function fakeSpawn(_sh, args, opts) {
  const p = { out: null, exit: null, got: [], args };
  const child = { stdin: { write: async (s) => { for (const line of String(s).split("\n").filter(Boolean)) { const m = JSON.parse(line); if (m.type !== "user") continue; p.got.push(m.message.content); const tutor = /\/tutor$/.test(String(opts && opts.cwd)); setTimeout(() => p.out && p.out(JSON.stringify({ type: "result", subtype: "success", result: JSON.stringify(/End of session/.test(m.message.content) ? { summary: "s", log: "l" } : tutor ? { say: "Let's start with the first step." } : {}) }) + "\n"), 5); } } },
    stdout: { on: (e, cb) => { if (e === "data") p.out = cb; } }, stderr: { on() {} }, on: (e, cb) => { if (e === "exit") p.exit = cb; }, kill: async () => { setTimeout(() => p.exit && p.exit(0), 0); } };
  procs.push(p); setTimeout(() => p.out && p.out(JSON.stringify({ type: "system", subtype: "init", session_id: "00000000-0000-4000-8000-" + String(procs.length).padStart(12, "0") }) + "\n"), 0);
  return child;
}
const helpers = [];
function fakeHelper() {
  const c = { written: [], out: null, exit: null }; c.stdout = { on: (e, cb) => { if (e === "data") c.out = cb; } }; c.stderr = { on() {} }; c.on = (e, cb) => { if (e === "exit") c.exit = cb; };
  c.stdin = { write: async (s) => { for (const l of String(s).split("\n").filter(Boolean)) c.written.push(JSON.parse(l)); } }; c.kill = async () => {}; c.say = (o) => c.out(JSON.stringify(o) + "\n"); helpers.push(c); return c;
}
const spawnAny = (cmd, args, opts) => (args && args[0] === "/fake/voice/helper" ? fakeHelper() : fakeSpawn(cmd, args, opts));
const trays = [], shortcuts = {}, notes = [], shows = [];
const realDesktop = {
  tray: { set: async (o) => { trays.push(o); } }, globalShortcut: { register: async (acc, fn) => { shortcuts[acc] = fn; return true; } }, window: { show: async () => { shows.push(1); } }, notification: { show: async (o) => { notes.push(o.body); } },
  os: { homedir: async () => HOME, tmpdir: async () => path.join(TMP, "systmp") },
  fs: { mkdir: async (p) => fs.mkdirSync(p, { recursive: true }), exists: async (p) => p === "/fake/voice/helper" || fs.existsSync(p), readFile: async (p, enc) => fs.readFileSync(p, enc), writeFile: async (p, d) => fs.writeFileSync(p, d), rm: async (p) => fs.rmSync(p, { recursive: true, force: true }),
    readdir: async (p) => fs.readdirSync(p, { withFileTypes: true }).map((d) => ({ name: d.name, isDirectory: d.isDirectory(), isSymbolicLink: d.isSymbolicLink() })) },
  childProcess: { spawn: spawnAny, exec: (cmd) => /osascript|\bopen\b|\bsay\b|\bclaude\b|\bcodex\b|pgrep/.test(String(cmd)) && !/^git /.test(String(cmd)) ? Promise.resolve({ code: 1, stdout: "", stderr: "refused in tests" }) : new Promise((res) => cp.exec(cmd, { maxBuffer: 1 << 24 }, (err, stdout, stderr) => res({ code: err ? err.code ?? 1 : 0, stdout, stderr }))) },
};
const pstub = new Proxy(function () {}, { get: (_, k) => (k === "then" || k === "catch" || k === "finally" ? (...a) => Promise.resolve(stub)[k](...a) : k === Symbol.toPrimitive ? () => "" : k === Symbol.iterator ? function* () {} : k === "length" ? 0 : pstub), apply: () => Promise.resolve(stub), construct: () => stub, set: () => true });
{ const ex = realDesktop.childProcess.exec; realDesktop.childProcess.exec = (cmd, o) => (/^\/bin\/zsh -lc .*(command -v claude|--version|--max-turns 1)/.test(String(cmd)) ? Promise.resolve({ code: 1, stdout: "", stderr: "" }) : ex(cmd, o)); } // the engine's preflight must not run a real claude
const desktop = new Proxy(realDesktop, { get: (t, k) => (k in t ? t[k] : k === "then" ? undefined : pstub) });

const uploaded = []; const fakeAssets = { upload: async (blob) => { const bytes = new Uint8Array(await blob.arrayBuffer()); const id = "new" + (uploaded.length + 1) + "x".repeat(6); uploaded.push({ id, type: blob.type, bytes }); return { id }; } };
const win = { claude: { use: async (name) => (name === "db" ? store : name === "desktop" ? desktop : name === "assets" ? fakeAssets : stub) }, addEventListener() {} };
const elOf = (over) => new Proxy(function () {}, { get: (_, k) => (k in over ? over[k] : stub[k]), set: (_, k, v) => { over[k] = v; return true; }, apply: () => stub });
const els = { "drawer": elOf({ hidden: false }), "imp-path": elOf({ value: "" }), "imp-note": elOf({ textContent: "" }), "imp-over": elOf({ checked: false }), "imp-run": elOf({ disabled: false }), "imp-bar": elOf({ hidden: true, value: 0, max: 1 }) };
let ticked = [];
const doc = new Proxy({ visibilityState: "hidden", hidden: true, hasFocus: () => false, documentElement: stub, addEventListener() {}, getElementById: (id) => els[id] || stub, querySelectorAll: (sel) => (/input\[data-key\]/.test(sel) ? ticked.map((k) => ({ checked: true, dataset: { key: k } })) : []) }, { get: (t, k) => (k in t ? t[k] : stub) });
const src = (blocks[0] + "\n" + blocks[1]) + "\n;let __rh = 0; { const orig = renderHistory; renderHistory = (...a) => { __rh++; return orig(...a); }; } globalThis.__eng = { rhCount: () => __rh, getSession: () => session, imp, impLoadText, impPreview, impRun, impOpen, reopenAsk, request, engineLive, impFindLatest, dbportBuildExport, dbportFinishExport, getHist: () => pastSessions };";
new Function("document", "window", "localStorage", "location", "navigator", "matchMedia", "ResizeObserver", "requestAnimationFrame", "getComputedStyle", "innerHeight", "innerWidth", "Option", "rough", src)(
  doc, win, { getItem: () => null, setItem() {} }, { hash: "", href: "" }, { userAgent: "node" }, () => ({ matches: false, addEventListener() {} }), class { observe() {} }, (f) => setTimeout(f, 0), () => ({ display: "block" }), 800, 1200, function Option() { return stub; }, rough);
const E = () => globalThis.__eng;
const requests = async (r) => store.collection("requests").add({ ...r, at: Date.now() });

// ---- the OLD app's store, synthetic
const U = "0b6f3c8e-1d2a-4f5b-9c7d-112233445566";
const old = new Store(); const put = (p, d) => old.put(p, d);
put("state/history", { at: 1, list: [{ id: "202601010900-live", topic: "Open topic", code: "MA1", moduleTitle: "Module One", folder: "MA1-module-one", mode: "learn", model: "sonnet", startedAt: 3000, live: true, kept: true, boards: 2 }, { id: "202601010800-clos", topic: "Closed topic", code: "MA1", moduleTitle: "Module One", folder: "MA1-module-one", mode: "proofs", model: "opus", startedAt: 1000, endedAt: 2000, savedTo: "", kept: true, nSids: 1 }] });
put("state/session", { active: true, id: "202601010900-live", status: "ready", mode: "learn", model: "sonnet", code: "MA1", moduleTitle: "Module One", folder: "MA1-module-one", topic: "Open topic", plan: { goals: ["g1"], done: [] }, sids: [U], tutorSid: U, librarianSid: "", startedAt: 3000, hasTracker: false });
put("state/settings", { rate: 1.3, voice: "buttery", at: 2 });
for (const x of ["engine", "voice", "hold", "preview", "pack", "modules", "blocks"]) put("state/" + x, { at: 1, junk: true });
put("kept/202601010800-clos", { session: { id: "202601010800-clos", active: false, status: "none", mode: "proofs", model: "opus", code: "MA1", moduleTitle: "Module One", folder: "MA1-module-one", topic: "Closed topic", sids: [U], tutorSid: U, startedAt: 1000, endedAt: 2000 }, at: 2000 });
put("sessions/202601010900-live/chat/c1", { at: 3010, from: "tutor", text: "Welcome back", say: "Welcome back.", via: "voice" });
put("sessions/202601010900-live/chat/c2", { at: 3020, from: "you", via: "photo", text: "my working", assetId: "old-asset-1" });
put("sessions/202601010900-live/cards/k1", { at: 3030, title: "Board card", items: [{ text: "a line" }, { assetId: "old-asset-1" }] });
put("sessions/202601010800-clos/chat/d1", { at: 1010, from: "tutor", text: "old chat", say: "Old.", spokenAt: 1011 });
const PNG = Uint8Array.from([137, 80, 78, 71, 13, 10, 26, 10, 9, 8, 7, 6]);

(async () => {
  await until("engine up", () => E() && store.has("state/engine"), 15000);
  store.put("state/history", { at: 1, list: [{ id: "202602020900-mine", topic: "Already here", kept: true, startedAt: 9000, mode: "learn" }] });
  store.put("state/settings", { rate: 1.1, at: 1 });
  await sleep(50);
  const built = await E().dbportBuildExport({ app: "tutor", db: old, fetchAsset: async (ref) => (ref === "old-asset-1" ? { name: "w.png", type: "image/png", bytes: PNG } : null), now: 1796900000000 });
  const fin = E().dbportFinishExport(built, {});
  fs.mkdirSync(path.join(HOME, "Downloads"), { recursive: true });
  const file = path.join(HOME, "Downloads", "tutor-export-2026-12-10.json"); fs.writeFileSync(file, fin.json);
  fs.writeFileSync(path.join(HOME, "Downloads", "crew-export-2026-12-11.json"), "{}"); // another app's file in the same folder is not offered
  t("the old walk found both sessions (history and the open one)", built.ids, ["202601010800-clos", "202601010900-live"]);
  t("one image, embedded", [built.assets.length, fin.mode], [1, "embedded"]);
  t("the newest TUTOR export in ~/Downloads is found", await E().impFindLatest(), file);
  await E().impOpen(); t("the path box is prefilled", els["imp-path"].value, "~/Downloads/tutor-export-2026-12-10.json");

  // the Past sessions list is redrawn when the Mac app's heartbeat flips (it was drawn stale before the first beat arrived)
  store.put("state/engine", { beat: Date.now() - 60000, id: "x", startedAt: 1 }); await sleep(100); const rh0 = E().rhCount();
  store.put("state/engine", { beat: Date.now(), id: "x", startedAt: 1 });
  await until("history redrawn when the engine becomes live", () => E().rhCount() > rh0, 5000);
  t("history is redrawn when the heartbeat flips", E().rhCount() > rh0, true);
  const before = JSON.stringify([...store.docs]);
  const plan = await E().impPreview();
  t("preview is ok", plan.ok, true);
  t("preview: counts", [plan.counts.units, plan.counts.kept, plan.counts.byKind.chat, plan.counts.byKind.cards, plan.counts.historyAdded, plan.counts.assets], [2, 2, 3, 1, 2, 1]);
  t("preview: left behind (voice, engine, hold, preview, pack, modules, blocks, the open-session doc)", plan.counts.dropped, 8);
  t("preview: the old voice name is not offered as a setting", plan.settings.differs.map((d) => d.key), ["rate"]);
  t("preview wrote nothing", JSON.stringify([...store.docs]), before);
  const wrong = await E().impLoadText(JSON.stringify({ ...JSON.parse(fin.json), app: "crew" })); t("a Crew Room export is refused here", [wrong.ok, /Crew Room/.test(wrong.errors[0])], [false, true]);
  await E().impPreview();

  const res = await E().impRun();
  t("import: nothing failed", [res.failed.length, res.assetsFailed.length, res.assetsUploaded], [0, 0, 1]);
  t("import: the photo was re-uploaded byte for byte", [uploaded.length, uploaded[0].type, Array.from(uploaded[0].bytes)], [1, "image/png", Array.from(PNG)]);
  const newId = uploaded[0].id;
  t("import: asset ids rewritten in chat and cards", [store.docs.get("sessions/202601010900-live/chat/c2").assetId, store.docs.get("sessions/202601010900-live/cards/k1").items[1].assetId], [newId, newId]);
  t("import: the open session came across as a kept one", [store.docs.get("kept/202601010900-live").session.active, store.docs.get("kept/202601010900-live").session.tutorSid, store.docs.get("kept/202601010900-live").session.plan.goals], [false, U, ["g1"]]);
  t("import: unspoken lines are marked spoken", store.docs.get("sessions/202601010900-live/chat/c1").spokenAt, 3010);
  t("import: voice, hold, pack, modules, blocks did not come across", ["state/voice", "state/hold", "state/preview", "state/pack", "state/modules", "state/blocks"].some((p) => store.has(p) && /junk/.test(JSON.stringify(store.docs.get(p)))), false);
  t("import: the app's own session still first, nothing live", [E().getHist().map((h) => h.id), E().getHist().some((h) => h.live)], [["202602020900-mine", "202601010900-live", "202601010800-clos"], false]);
  t("import: settings untouched by default", store.docs.get("state/settings"), { rate: 1.1, at: 1 });

  const snap = JSON.stringify([...store.docs]); const p2 = await E().impPreview();
  t("second preview: everything is already here", [p2.counts.docs, p2.counts.historyAdded, p2.counts.historyHad], [0, 0, 2]);
  const r2 = await E().impRun(); t("second import writes nothing", [r2.written, uploaded.length, JSON.stringify([...store.docs]) === snap], [0, 1, true]);

  // reopen: the session comes back with its chat, plan and the tutor's saved conversation id
  const h0 = E().getHist().find((h) => h.id === "202601010900-live"); t("reopen button path: the imported open entry has no saved log, as the old app left it", [h0.kept, h0.live], [true, false]);
  t("the engine counts as live, so Reopen is enabled", E().engineLive(), true);
  E().reopenAsk(h0); // what the Reopen button calls; the request goes through the strict store
  const s = await until("the imported open session is reopened", () => E().getSession()?.active && E().getSession().id === "202601010900-live" && E().getSession(), 15000);
  t("reopen: the plan comes back", s.plan.goals, ["g1"]);
  await until("the tutor is started on its saved conversation", () => procs.some((p) => p.args.includes("--resume") && p.args[p.args.indexOf("--resume") + 1] === U), 10000);
  t("reopen: the tutor resumes its own conversation", true, true);
  await until("listed as live", () => E().getHist().find((h) => h.id === "202601010900-live")?.live === true, 10000);
  t("reopen: the chat of the old app is what the page binds to", store.inCol("sessions/202601010900-live/chat").length >= 2, true);
  await E().request({ kind: "reopen", id: "202601010800-clos", prev: "save" });
  await until("the closed one reopens after the open one is saved", () => E().getSession()?.id === "202601010800-clos" && E().getSession().active, 20000);
  t("reopen: the closed session opens from its kept doc", E().getSession().topic, "Closed topic");
  t("nothing real was started", true, true);
  console.log(`${n - fail}/${n} passed`);
  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch {}
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.log("harness error", e); process.exit(1); });
setTimeout(() => { console.log("harness timeout"); process.exit(1); }, 90000).unref();
