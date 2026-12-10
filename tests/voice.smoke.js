// Smoke test of the voice wiring in Tutor's real engine code: a FAKE voice helper (no audio, no Google), fake `claude` processes, a fake store, a fake tray and shortcuts.
// Run: node tests/voice.smoke.js      Nothing real is started: any osascript, open, say, claude or codex command is refused.
// It evaluates the page's second <script> block with a stubbed DOM (every element is a do-nothing proxy), so the UI code runs too but is not checked here.
const fs = require("fs"), os = require("os"), path = require("path"), cp = require("child_process");
const html = fs.readFileSync(path.join(__dirname, "..", "tutor.html"), "utf8");
const blocks = [...html.matchAll(/<script>\n([\s\S]*?)<\/script>/g)].map((m) => m[1]);
const rough = new Proxy(function () {}, { get: () => rough, apply: () => rough }); // the page loads roughjs from a CDN; not needed here
const TMP = fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()), "crew-smoke-")), HOME = path.join(TMP, "home");
fs.mkdirSync(path.join(HOME, ".config", "crew-room"), { recursive: true }); fs.writeFileSync(path.join(HOME, ".config", "crew-room", "profile.json"), JSON.stringify({ name: "Alex", workspace: path.join(HOME, "ws"), voice: { provider: "google-chirp", helper: "/fake/voice/helper", defaultVoice: "en-GB-Chirp3-HD-Puck", cast: { tutor: "en-GB-Chirp3-HD-Sulafat" }, lines: { sessionStart: "placeholder start line", sessionEnd: "placeholder end line" } } }));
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
  put(p, data, type) { if (process.env.SMOKE_DEBUG) console.log("put", p); const had = this.docs.has(p); this.docs.set(p, JSON.parse(JSON.stringify(data))); this.fire(p, type || (had ? "modified" : "added")); }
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
  const p = { out: null, exit: null, got: [] };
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
const winL = {}, docL = {};
const win = { claude: { use: async (name) => (name === "db" ? store : name === "desktop" ? desktop : stub) }, addEventListener: (e, fn) => { (winL[e] ||= []).push(fn); } };
const elOfX = 0; const elOf = (over) => new Proxy(function () {}, { get: (_, k) => (k in over ? over[k] : stub[k]), set: (_, k, v) => { over[k] = v; return true; }, apply: () => stub });
const talkEl = elOf({ hidden: true, dataset: {} });
const submitted = [], msgEl = elOf({ value: "" }), formEl = elOf({ requestSubmit() { submitted.push(msgEl.value); } });
const doc = new Proxy({ visibilityState: "hidden", hidden: true, hasFocus: () => false, documentElement: stub, addEventListener: (e, fn) => { (docL[e] ||= []).push(fn); }, getElementById: (id) => (id === "msg" ? msgEl : id === "inputbar" ? formEl : id === "talk" ? talkEl : stub) }, { get: (t, k) => (k in t ? t[k] : stub) });
const dbg = (x) => (process.env.SMOKE_DEBUG ? x.replace("[db, assets, desktop] = await", "console.log(\"boot\"); [db, assets, desktop] = await").replace("if (!db) {", "console.log(\"db\", !!db, !!desktop?.fs); if (!db) {") : x);
const src = dbg(blocks[0] + "\n" + blocks[1]).replace("const APPROVE_WAIT_MS = 45000;", "const APPROVE_WAIT_MS = 400;") + "\n;globalThis.__eng = { getSession: () => session };";
new Function("document", "window", "localStorage", "location", "navigator", "matchMedia", "ResizeObserver", "requestAnimationFrame", "getComputedStyle", "innerHeight", "innerWidth", "Option", "rough", src)(
  doc, win, { getItem: () => null, setItem() {} }, { hash: "", href: "" }, { userAgent: "node" }, () => ({ matches: false, addEventListener() {} }), class { observe() {} }, (f) => setTimeout(f, 0), () => ({ display: "block" }), 800, 1200, function Option() { return stub; }, rough);
const E = () => globalThis.__eng;
const requests = async (r) => store.collection("requests").add({ ...r, at: Date.now() });


(async () => {
  await until("engine up", () => E() && store.has("state/engine"), 15000);
  const H = await until("the helper was started", () => helpers[0], 15000);
  H.say({ event: "ready", version: "t", provider: "google-chirp", pid: 1 });
  await until("status asked", () => H.written.some((w) => w.op === "status"));
  H.say({ event: "status", id: H.written.find((w) => w.op === "status").id, provider: "google-chirp", voices_ok: true, stt_enabled: true });
  await until("state/voice says it is on", () => store.docs.get("state/voice")?.available === true);
  t("the Talk button is shown on the Mac", talkEl.hidden, false);
  t("Control+Option+M is registered", typeof shortcuts["Control+Alt+M"], "function");
  t("the page listens for the window gaining focus", (winL.focus || []).length >= 1, true);
  // focus: the window gaining focus tells the helper
  winL.focus.forEach((f) => f());
  await until("focus(tutor) sent on window focus", () => H.written.some((w) => w.op === "focus" && w.app === "tutor"));

  // session start: focus, the line from the profile, then the tutor's reply in the Tutor voice
  const nFocus = H.written.filter((w) => w.op === "focus").length;
  await requests({ kind: "start", folder: "", topic: "smoke", via: "phone" });
  const line = await until("the session-start line reached the helper", () => H.written.find((w) => w.op === "speak" && w.text === "placeholder start line"), 15000);
  t("start line: Tutor app, Tutor voice, high priority", [line.app, line.voice, line.priority], ["tutor", "en-GB-Chirp3-HD-Sulafat", "high"]);
  t("focus(tutor) sent again at session start", H.written.filter((w) => w.op === "focus").length > nFocus, true);
  const reply = await until("the tutor's reply reached the helper", () => H.written.find((w) => w.op === "speak" && /first step/.test(w.text)), 15000);
  t("reply: Tutor app and voice", [reply.app, reply.voice], ["tutor", "en-GB-Chirp3-HD-Sulafat"]);
  H.say({ event: "started", id: reply.id, app: "tutor" }); H.say({ event: "done", id: reply.id, app: "tutor" });
  await until("the reply is marked spoken", () => store.inCol(`sessions/${E().getSession().id}/chat`).map((p) => store.docs.get(p)).find((m) => m.from === "tutor" && m.spokenAt));

  // push-to-talk: the Talk button and the shortcut are the same toggle; talking stops the tutor first (the helper does that)
  talkEl.onclick();
  await until("listen.start sent", () => H.written.some((w) => w.op === "listen.start"));
  H.say({ event: "listening" });
  await until("the Talk button shows listening", () => talkEl.dataset.on === "1", 5000);
  shortcuts["Control+Alt+M"]();
  const stop = await until("listen.stop sent", () => H.written.find((w) => w.op === "listen.stop"));
  H.say({ event: "heard", id: stop.id, text: "why is p odd", model: "chirp_3" });
  const heard = await until("the heard text became the student's message", () => store.inCol(`sessions/${E().getSession().id}/chat`).map((p) => store.docs.get(p)).find((m) => m.from === "you" && m.text === "why is p odd"));
  t("heard text is sent as a Mac voice message", heard.via, "mac-voice");
  await until("the button is back to Talk", () => talkEl.dataset.on === "0", 5000);
  // barge-in: the student's message stops the Tutor's queue
  await until("the barge-in stop and clear were sent", () => H.written.some((w) => w.op === "stop" && w.app === "tutor") && H.written.some((w) => w.op === "clear" && w.app === "tutor"));
  // the in-window keyboard toggle
  const kd = { ctrlKey: true, altKey: true, code: "KeyM", repeat: false, preventDefault() {} }; const nl = H.written.filter((w) => w.op === "listen.start").length;
  docL.keydown.forEach((f) => f(kd));
  await until("the keyboard toggle starts listening", () => H.written.filter((w) => w.op === "listen.start").length > nl);
  H.say({ event: "error", id: H.written.filter((w) => w.op === "listen.start").pop().id, code: "mic_denied", message: "Microphone access was refused." });
  await sleep(100);
  // typing is the fallback: a refused mic leaves the toggle usable
  shortcuts["Control+Alt+M"](); await until("the toggle works again after a refusal", () => H.written.filter((w) => w.op === "listen.start").length > nl + 1);

  // session end: the end line
  await requests({ kind: "end" });
  const endLine = await until("the session-end line reached the helper", () => H.written.find((w) => w.op === "speak" && w.text === "placeholder end line"), 15000);
  t("end line: Tutor app and voice", [endLine.app, endLine.voice], ["tutor", "en-GB-Chirp3-HD-Sulafat"]);
  console.log(`${n - fail}/${n} passed`);
  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch {}
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.log("harness error", e); process.exit(1); });
setTimeout(() => { console.log("harness timeout"); process.exit(1); }, 90000).unref();
