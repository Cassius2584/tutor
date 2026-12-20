// Tests for Tutor's profile, subject packs, prompt templates and speaker tag (the PACK block of tutor.html, plus packs/maths). Run: node tests/tutor-pack.test.js
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(root, "tutor.html"), "utf8");
const cut = (a, b) => { const i = html.indexOf(a), j = html.indexOf(b, i); if (i < 0 || j < 0) throw new Error("no " + a + " block in tutor.html"); return html.slice(i, j); };
const P = new Function(cut("/*PACK:BEGIN", "/*PACK:END*/") + cut("/*MODES:BEGIN", "/*MODES:END*/") + "\nreturn {parseProfile,renderTemplate,buildPack,mergePackSources,packSearchDirs,pickModePrompt,timetableConfig,claudeLaunchScript,userTag,isUserMsg,speakerOf,possessive,englishName,topicInfo,joinPath,expandHome,applyPack,promptVars,modeBrief,modeOpener,buildTutorPrompt,buildLibrarianPrompt,packSummary,MODES,MODE_ORDER,modeEnabled,modeKey};")();
let fail = 0, n = 0;
const t = (name, got, want) => { n++; const ok = JSON.stringify(got) === JSON.stringify(want); if (!ok) { fail++; console.log("FAIL", name, "got", JSON.stringify(got), "want", JSON.stringify(want)); } };
const HOME = "/Users/test";

// profile
const d = P.parseProfile("", HOME);
t("empty profile: defaults", [d.profile.name, d.profile.locale, d.profile.tutor.subject, d.profile.tutor.timetable, d.profile.tutor.studyFolder, d.profile.packs, d.warnings], ["", "en-GB", "maths", "none", "", [], []]);
t("default workspace", d.profile.workspace, HOME + "/Library/Application Support/crew-room");
const full = P.parseProfile(JSON.stringify({ name: "Alex", about: "likes  worked examples", locale: "en-US", claudePath: "~/bin/claude", workspace: "~/ws/", plan: "max5", packs: ["~/p1", "", 5, "/abs/p2/"], tutor: { subject: "Chemistry", timetable: "obsidian-full-calendar", studyFolder: "~/Notes/", timetableConfig: { dir: "tt", bad: 4 } } }), HOME).profile;
t("full profile", [full.name, full.about, full.locale, full.claudePath, full.workspace, full.plan, full.packs], ["Alex", "likes worked examples", "en-US", HOME + "/bin/claude", HOME + "/ws", "max5", [HOME + "/p1", "/abs/p2"]]);
t("tutor block", [full.tutor.subject, full.tutor.timetable, full.tutor.studyFolder, full.tutor.timetableConfig], ["chemistry", "obsidian-full-calendar", HOME + "/Notes", { dir: "tt" }]);
const bad = P.parseProfile("{nope", HOME); t("invalid JSON: defaults and a warning", [bad.profile.tutor.subject, bad.warnings.length], ["maths", 1]);
t("array is not a profile", P.parseProfile("[1]", HOME).warnings.length, 1);
t("subject can't escape a folder", P.parseProfile('{"tutor":{"subject":"../x"}}', HOME).profile.tutor.subject, "maths");
t("name can't break the speaker tag", P.parseProfile('{"name":"A]l · ex\\n"}', HOME).profile.name, "A l ex");
t("tutor not an object", P.parseProfile('{"tutor":"x"}', HOME).profile.tutor.timetable, "none");

// speaker tag
t("speaker defaults to You", [P.speakerOf(null), P.speakerOf({ name: "" }), P.speakerOf({ name: "Alex" })], ["You", "You", "Alex"]);
t("tag", P.userTag("Alex", "typed", "09:05, 33 min left in the block"), "[Alex · typed · 09:05, 33 min left in the block]");
t("tag skips empty parts", P.userTag("You", "photo of their working", ""), "[You · photo of their working]");
t("tag defaults the speaker", P.userTag("", "typed"), "[You · typed]");
t("own message recognised", P.isUserMsg(P.userTag("Alex", "voice", "09:00"), "Alex"), true);
t("default speaker recognised", P.isUserMsg("[You · typed · 09:00] hi", "You"), true);
t("librarian note is not the person", P.isUserMsg("[Librarian] found it", "You"), false);
t("system note is not the person", P.isUserMsg("[System] reopened", "You"), false);
t("another name is not the person", P.isUserMsg("[Alexander · typed] x", "Alex"), false);
t("a person called Librarian still works", [P.isUserMsg("[Librarian · typed] x", "Librarian"), P.isUserMsg("[Librarian] x", "Librarian")], [true, false]);
t("names with regex characters", P.isUserMsg(P.userTag("A.(b)+", "typed"), "A.(b)+"), true);
t("unicode names", P.isUserMsg(P.userTag("Zoë", "typed"), "Zoë"), true);
t("text that merely mentions the tag", P.isUserMsg("note: [You · typed] x", "You"), false);
t("possessive", [P.possessive("Alex"), P.possessive("Chris"), P.possessive("")], ["Alex's", "Chris'", "the student's"]);
t("english", [P.englishName("en-GB"), P.englishName("en-US"), P.englishName("en"), P.englishName("fr-FR")], ["UK English", "US English", "US English", "the language of the locale fr-FR"]);

// templates
const R = P.renderTemplate;
t("variables", R("Hi {{name}}, {{ n }}!", { name: "Al", n: 3 }), "Hi Al, 3!");
t("unknown variable is empty", R("a{{nope}}b", {}), "ab");
t("if true/false", [R("{{#if x}}yes{{/if}}", { x: 1 }), R("{{#if x}}yes{{/if}}", { x: "" })], ["yes", ""]);
t("else", [R("{{#if x}}A{{else}}B{{/if}}", { x: false }), R("{{#if x}}A{{else}}B{{/if}}", { x: "z" })], ["B", "A"]);
t("negation", R("{{#if !x}}no x{{/if}}", {}), "no x");
t("nested", [R("{{#if a}}1{{#if b}}2{{else}}3{{/if}}4{{/if}}", { a: 1, b: 0 }), R("{{#if a}}1{{#if b}}2{{else}}3{{/if}}4{{/if}}", { a: 0, b: 1 })], ["134", ""]);
t("values are not re-expanded", R("{{x}}", { x: "{{#if y}}boom{{/if}} {{y}}", y: 1 }), "{{#if y}}boom{{/if}} {{y}}");
t("false and zero are empty", [R("{{#if z}}Z{{/if}}", { z: 0 }), R("[{{f}}]", { f: false })], ["", "[]"]);
t("empty array is false", R("{{#if l}}L{{/if}}", { l: [] }), "");
t("stray tags stay as text", R("a {{/if}} b {{else}} c", {}), "a {{/if}} b {{else}} c");
t("unclosed if closes at the end", R("a{{#if x}}b", { x: 1 }), "ab");
t("JSON braces survive", R('{"say": {"a": 1}} {{x}}', { x: "ok" }), '{"say": {"a": 1}} ok');
t("dotted names", R("{{a.b}}", { a: { b: "deep" } }), "deep");
t("blank lines collapse", R("a\n\n\n\nb  \nc", {}), "a\n\nb\nc");

// packs
const readDir = (name) => { const dir = path.join(root, "packs", name), prompts = {}; for (const f of fs.readdirSync(path.join(dir, "prompts"))) prompts[f.replace(/\.md$/, "")] = fs.readFileSync(path.join(dir, "prompts", f), "utf8"); return { raw: JSON.parse(fs.readFileSync(path.join(dir, "pack.json"), "utf8")), prompts }; };
const src = readDir("maths"), B = P.buildPack(src.raw, src.prompts);
t("maths pack builds cleanly", [!!B.pack, B.warnings], [true, []]);
t("maths pack has 11 modes, all enabled", [B.pack.modes.length, B.pack.modes.every((m) => m.enabled)], [11, true]);
t("maths pack ships no personal settings", [B.pack.perMark, B.pack.variants, B.pack.studyLayout.root, B.pack.studyLayout.concepts, B.pack.timetable["obsidian-full-calendar"].studyMethod], [{}, [], "", "", ""]);
t("every mode has a prompt", B.pack.modes.every((m) => !!B.pack.prompts["mode-" + m.id]), true);
const PERSONAL = /cassius|\bbath\b|MA320\d\d|\/Users\/|~\/Claude|\bhis\b|\bhe\b|\bhim\b/i;
t("pack prompts and json hold nothing personal", Object.entries({ ...src.prompts, "pack.json": JSON.stringify(src.raw) }).filter(([, v]) => PERSONAL.test(v)).map(([k]) => k), []);
// every placeholder a prompt uses is one the app fills in
const ctx = { pack: B.pack, profile: { name: "Alex" }, study: "/S", tt: { kind: "obsidian-full-calendar", revisionPlan: "/S/rp.md", studyMethod: "/S/m.md" }, folder: "f", code: "C1", moduleTitle: "T", mode: "open" };
const known = new Set([...Object.keys(P.promptVars(ctx)), "stageText", "hasStages", "proofRules", "modeBrief"]);
const used = new Set(); for (const v of Object.values(src.prompts)) for (const m of v.matchAll(/\{\{\s*(?:#if\s+!?)?([\w.]+)\s*\}\}/g)) used.add(m[1]);
t("prompts use only known placeholders", [...used].filter((k) => !known.has(k) && !["else"].includes(k)), []);
t("tutor prompt uses the name and speaker", (() => { const p = P.buildTutorPrompt({ ...ctx, tt: { kind: "none" } }); return [p.includes("Alex's one-to-one Maths sessions"), p.includes('"[Alex · <how> · <clock>] text"')]; })(), [true, true]);
t("tutor prompt, no profile name", P.buildTutorPrompt({ ...ctx, profile: {}, tt: { kind: "none" } }).includes('"[You · <how> · <clock>] text"'), true);
t("tutor prompt carries about", P.buildTutorPrompt({ ...ctx, profile: { name: "Alex", about: "second-year student" } }).includes("About Alex: second-year student"), true);
t("timetable lines only with an adapter", [P.buildTutorPrompt(ctx).includes("blockdone: in a timetable block"), P.buildTutorPrompt({ ...ctx, tt: { kind: "none" } }).includes("blockdone: not used")], [true, true]);
t("librarian prompt", P.buildLibrarianPrompt(ctx).startsWith("You are the Librarian for a Maths tutor. Find what the Tutor asks for in Alex's study folder at /S"), true);
t("applyPack sets MODES in order", (P.applyPack(B.pack), [P.MODE_ORDER.length, P.MODE_ORDER[0], P.MODES.fix.label]), [11, "open", "Weak spots"]);

// refusing and repairing packs
t("no tutor prompt: refused", P.buildPack(src.raw, { ...src.prompts, tutor: "" }).pack, null);
t("no librarian prompt: refused", P.buildPack(src.raw, { ...src.prompts, librarian: undefined }).pack, null);
t("not an object", P.buildPack("x", {}).pack, null);
const noOpen = P.buildPack({ ...src.raw, modes: src.raw.modes.filter((m) => m.id !== "open") }, src.prompts); t("no open mode: refused", noOpen.pack, null);
const missingMode = P.buildPack(src.raw, { ...src.prompts, "mode-fix": undefined }); t("mode without a prompt is dropped", [missingMode.pack.modes.some((m) => m.id === "fix"), missingMode.warnings.length], [false, 1]);
t("bad mode ids skipped", P.buildPack({ ...src.raw, modes: [...src.raw.modes, { id: "Bad Id" }, { id: "open" }] }, src.prompts).pack.modes.length, 11);
t("layout paths must be relative", (() => { const r = P.buildPack({ ...src.raw, studyLayout: { chapters: "../x", practice: "/etc/y", overview: "README.md" } }, src.prompts); return [r.pack.studyLayout.chapters, r.pack.studyLayout.practice, r.pack.studyLayout.overview, r.warnings.length]; })(), ["chapters", "practice.md", "README.md", 2]);
t("bad topicPattern dropped", P.buildPack({ ...src.raw, studyLayout: { topicPattern: "(" } }, src.prompts).pack.studyLayout.topicPattern, "");
t("open can't be disabled", P.buildPack({ ...src.raw, modes: [{ id: "open", enabled: false }, ...src.raw.modes.slice(1)] }, src.prompts).pack.modes[0].enabled, true);
t("junk perMark ignored", P.buildPack({ ...src.raw, perMark: { A: 2, B: -1, C: "x" } }, src.prompts).pack.perMark, { A: 2 });
t("variants need a real mode and prompt", P.buildPack({ ...src.raw, variants: [{ mode: "fix", prompt: "nope" }, { mode: "zzz", prompt: "tutor" }, { mode: "fix", prompt: "mode-open", when: { code: "A" } }] }, src.prompts).pack.variants.length, 1);

// extends
const over = { raw: { extends: "maths", name: "Mine", modes: [{ id: "fix", enabled: false }, { id: "extra", label: "Extra" }], perMark: { X1: 2 }, variants: [{ mode: "open", prompt: "mode-extra", when: { code: "X1" } }], studyLayout: { root: "courses" } }, prompts: { "mode-extra": "EXTRA {{name}}", "mode-open": "OVERRIDDEN" } };
const M2 = P.mergePackSources(src, over), B2 = P.buildPack(M2.raw, M2.prompts);
t("extends: merged pack builds", [!!B2.pack, B2.pack.name, B2.pack.subject, M2.raw.extends], [true, "Mine", "maths", undefined]);
t("extends: modes merged, one disabled, one added", [B2.pack.modes.length, B2.pack.modes.find((m) => m.id === "fix").enabled, B2.pack.modes.find((m) => m.id === "fix").label, B2.pack.modes.at(-1).id], [12, false, "Weak spots", "extra"]);
t("extends: prompt overridden", B2.pack.prompts["mode-open"], "OVERRIDDEN");
t("extends: layout field by field", [B2.pack.studyLayout.root, B2.pack.studyLayout.chapters], ["courses", "chapters"]);
t("variant picked by code", [P.pickModePrompt(B2.pack, "open", { code: "X1" }), P.pickModePrompt(B2.pack, "open", { code: "Y" })], ["EXTRA {{name}}", "OVERRIDDEN"]);
t("variant by folder pattern", P.pickModePrompt(P.buildPack({ ...M2.raw, variants: [{ mode: "open", prompt: "mode-extra", when: { folderMatch: "^X" } }] }, M2.prompts).pack, "open", { folder: "X-1" }), "EXTRA {{name}}");
t("a variant with no condition never applies", P.pickModePrompt(P.buildPack({ ...M2.raw, variants: [{ mode: "open", prompt: "mode-extra" }] }, M2.prompts).pack, "open", { code: "X1" }), "OVERRIDDEN");
t("summary for other devices", (() => { const s = P.packSummary(B.pack, { kind: "none" }); return [s.subject, s.timetable, s.modes.length, "prompts" in s]; })(), ["maths", "none", 11, false]);

// where packs are searched, and the timetable adapter
t("search order", P.packSearchDirs({ packs: ["/a", "/b"], tutor: { subject: "chem" } }), ["/a", "/a/chem", "/b", "/b/chem"]);
const tt0 = P.timetableConfig(B.pack, d.profile, "/S"); t("timetable off by default", tt0, { kind: "none", warning: "" });
t("unknown adapter is off", P.timetableConfig(B.pack, { tutor: { timetable: "gcal" } }, "/S").kind, "none");
t("adapter needs a study folder", P.timetableConfig(B.pack, { tutor: { timetable: "obsidian-full-calendar" } }, "").kind, "none");
const tt1 = P.timetableConfig(B.pack, { tutor: { timetable: "obsidian-full-calendar", timetableConfig: {} } }, "/S");
t("adapter defaults resolve against the study folder", [tt1.kind, tt1.blocksDir, tt1.doneDir, tt1.doneScript, tt1.revisionPlan, tt1.studyMethod, tt1.python, tt1.cwd], ["obsidian-full-calendar", "/S/timetable/blocks", "/S/timetable/done", "/S/timetable/done.py", "/S/timetable/revision-plan.md", "", "python3", "/S"]);
const tt2 = P.timetableConfig(B.pack, { tutor: { timetable: "obsidian-full-calendar", timetableConfig: { dir: "plan", doneScript: "/opt/done.py", python: "python3.12", revisionPlan: "", studyMethod: "method.md" } } }, "/S");
t("adapter config overrides, absolute paths kept", [tt2.blocksDir, tt2.doneScript, tt2.python, tt2.revisionPlan, tt2.studyMethod], ["/S/plan/blocks", "/opt/done.py", "python3.12", "", "/S/method.md"]);

// the Claude launcher and topic folders
t("launcher auto-detects", /command -v claude/.test(P.claudeLaunchScript("")) && !/\.local\/bin\/claude/.test(P.claudeLaunchScript("")), true);
t("launcher uses the profile path, quoted", P.claudeLaunchScript("/x y/it's/claude").endsWith(`exec '/x y/it'\\''s/claude' "$@"`), true);
t("topic folder names", [P.topicInfo("AB12345-linear-algebra"), P.topicInfo("linear-algebra"), P.topicInfo("Physics")], [{ code: "AB12345", title: "linear algebra" }, { code: "", title: "linear algebra" }, { code: "", title: "Physics" }]);
t("joinPath", P.joinPath("/a/", "", "b", "c//d"), "/a/b/c/d");

// the copy of each shipped pack inside tutor.html matches packs/
const { readPacks, embedded, line } = require("../scripts/embed-pack.js");
t("embedded packs are up to date", embedded(html).text === line(readPacks()), true);
t("packs/README.md and packs/maths/README.md exist", [fs.existsSync(path.join(root, "packs", "README.md")), fs.existsSync(path.join(root, "packs", "maths", "README.md"))], [true, true]);

// blockModes and ui: validated, merged through extends
const bm = P.buildPack({ ...src.raw, blockModes: [{ match: "^essay", mode: "learn" }, { match: "(", mode: "learn" }, { match: "x", mode: "nope" }, { match: "y" }, "junk"] }, src.prompts);
t("blockModes: valid kept, bad regex / unknown mode / junk dropped with warnings", [bm.pack.blockModes, bm.warnings.length], [[{ match: "^essay", mode: "learn" }], 4]);
t("blockModes: a disabled mode is refused", P.buildPack({ ...src.raw, modes: src.raw.modes.map((m) => (m.id === "exam" ? { ...m, enabled: false } : m)), blockModes: [{ match: "paper", mode: "exam" }] }, src.prompts).pack.blockModes, []);
t("blockModes: none by default", B.pack.blockModes, []);
const ex = P.mergePackSources(src, { raw: { extends: "maths", name: "X", blockModes: [{ match: "^lab", mode: "learn" }], ui: { emptyText: "Hi" } }, prompts: {} });
t("extends: blockModes ahead of the base's, ui key by key", [ex.raw.blockModes.length, ex.raw.blockModes[0].match, ex.raw.ui.emptyText, ex.raw.ui.messagePlaceholder === src.raw.ui.messagePlaceholder], [1, "^lab", "Hi", true]);
t("ui: maths values kept", [B.pack.ui.messagePlaceholder, B.pack.ui.emptyText === src.raw.ui.emptyText], [src.raw.ui.messagePlaceholder, true]);
const uiNeutral = P.buildPack({ ...src.raw, ui: undefined }, src.prompts).pack.ui;
t("ui: neutral defaults when omitted", [uiNeutral.messagePlaceholder, /maths/i.test(uiNeutral.emptyText)], ["Type to your tutor", false]);
const uiBad = P.buildPack({ ...src.raw, ui: { messagePlaceholder: 5, emptyText: "x".repeat(400), other: "y" } }, src.prompts);
t("ui: non-strings and over-long text fall back, unknown keys ignored", [uiBad.pack.ui.messagePlaceholder, uiBad.pack.ui.emptyText === uiNeutral.emptyText, "other" in uiBad.pack.ui, uiBad.warnings.length], ["Type to your tutor", true, false, 2]);
t("summary carries ui", P.packSummary(B.pack, { kind: "none" }).ui.messagePlaceholder, B.pack.ui.messagePlaceholder);

// the example physics pack (not built into the app) builds on maths
const phys = readDir("physics"), PB = (() => { const m = P.mergePackSources(src, phys); return P.buildPack(m.raw, m.prompts); })();
t("physics example builds cleanly", [!!PB.pack, PB.warnings], [true, []]);
t("physics example: names, ui, modes", [PB.pack.subject, PB.pack.topicWord, PB.pack.ui.messagePlaceholder.includes("$F = ma$"), PB.pack.modes.find((m) => m.id === "proofs").enabled, PB.pack.modes.find((m) => m.id === "lab").enabled, PB.pack.modes.find((m) => m.id === "derive").label], ["physics", "course", true, false, true, "Derivations and limits"]);
t("physics example: blockModes and prompt overrides", [PB.pack.blockModes.length, PB.pack.prompts["mode-lab"].startsWith("LAB REPORT"), PB.pack.prompts["mode-derive"].includes("dimensions"), PB.pack.prompts.tutor === src.prompts.tutor], [3, true, true, true]);
t("physics example holds nothing personal", Object.entries({ ...phys.prompts, "pack.json": JSON.stringify(phys.raw) }).filter(([, v]) => PERSONAL.test(v)).map(([k]) => k), []);
t("physics example is not embedded, maths is", [Object.keys(readPacks()), fs.existsSync(path.join(root, "packs", "physics", "README.md"))], [["maths"], true]);

console.log(`${n - fail}/${n} passed`);
if (fail) process.exit(1);
