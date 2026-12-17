// Tests for the Tutor's voice wiring: the profile's voice section (Claude's voice by default, the Google helper as the advanced option), the cast, focus and the optional session lines (with placeholder text), push-to-talk, and the voice window.
// Pulls the PACK block (and the embedded agent-kit voiceclient) out of tutor.html like the other suites. Run: node tests/voice.test.js
const fs = require("fs"), path = require("path");
const html = fs.readFileSync(path.join(__dirname, "..", "tutor.html"), "utf8");
const P = new Function(html.slice(html.indexOf("/*PACK:BEGIN"), html.indexOf("/*PACK:END*/")) + "\nreturn {parseProfile,normVoice,castVoice,sessionLine,tutorVoice};")();
const K = new Function(html.slice(html.indexOf("/*KIT:voiceclient:BEGIN"), html.indexOf("/*KIT:voiceclient:END*/")) + "\nreturn {talkStep,createVoiceClient};")();
let fail = 0, n = 0;
const t = (name, got, want) => { n++; const ok = JSON.stringify(got) === JSON.stringify(want); if (!ok) { fail++; console.log("FAIL", name, "got", JSON.stringify(got), "want", JSON.stringify(want)); } };

// ---- profile: text only by default, and no line text anywhere by default
const def = P.parseProfile("", "/Users/x").profile.voice;
t("default voice section: text only", def, { provider: "none", browser: "", helper: "", config: "", defaultVoice: "", cast: {}, lines: { sessionStart: "", sessionEnd: "" } });
t("unknown provider falls back to the default", P.parseProfile('{"voice":{"provider":"say"}}', "").profile.voice.provider, "none");
t("garbage voice falls back to the default", P.parseProfile('{"voice":"x"}', "").profile.voice.provider, "none");
t("claude is opt-in", P.parseProfile('{"voice":{"provider":"claude"}}', "").profile.voice.provider, "claude");
t("tutor.voiceProvider overrides voice.provider for Tutor only", [P.parseProfile('{"voice":{"provider":"google-chirp"},"tutor":{"voiceProvider":"claude"}}', "").profile.voice.provider, P.parseProfile('{"voice":{"provider":"google-chirp"},"tutor":{"voiceProvider":"bogus"}}', "").profile.voice.provider], ["claude", "google-chirp"]);
t("artifact link: only a claude.ai artifact link is kept", [P.parseProfile('{"tutor":{"artifactUrl":"https://claude.ai/artifact/AbCd1234xyz"}}', "").profile.tutor.artifactUrl, P.parseProfile('{"tutor":{"artifactUrl":"https://evil.example/artifact/AbCd1234xyz"}}', "").profile.tutor.artifactUrl], ["https://claude.ai/artifact/AbCd1234xyz", ""]);
const pv = P.parseProfile(JSON.stringify({ voice: { provider: "google-chirp", helper: "~/h", defaultVoice: "en-GB-Chirp3-HD-Puck", cast: { Tutor: "en-GB-Chirp3-HD-Sulafat", atlas: "x" }, lines: { sessionStart: "placeholder start", sessionEnd: "placeholder end" } } }), "").profile.voice;
t("chirp profile", [pv.provider, pv.cast.tutor, pv.lines], ["google-chirp", "en-GB-Chirp3-HD-Sulafat", { sessionStart: "placeholder start", sessionEnd: "placeholder end" }]);
t("cast: tutor, then default, then empty", [P.castVoice(pv), P.castVoice({ ...pv, cast: {} }), P.castVoice(def)], ["en-GB-Chirp3-HD-Sulafat", "en-GB-Chirp3-HD-Puck", ""]);
t("lines: none by default", [P.sessionLine(def, "start"), P.sessionLine(def, "end"), P.sessionLine(null, "start")], ["", "", ""]);
t("lines: from the profile", [P.sessionLine(pv, "start"), P.sessionLine(pv, "end")], ["placeholder start", "placeholder end"]);

// ---- focus and lines, against a fake voice client
const fakeClient = () => { const calls = []; const ok = (op) => (...a) => { calls.push([op, ...a]); return Promise.resolve({ available: true }); }; return { calls, speak: (text, o) => { calls.push(["speak", text, o]); return Promise.resolve({ available: true, status: "done" }); }, focus: ok("focus"), stop: ok("stop"), clear: ok("clear") }; };
(async () => {
  let vc = fakeClient(), tv = P.tutorVoice(vc, pv);
  tv.focus(); t("focus tells the helper the Tutor is in use", vc.calls, [["focus", "tutor"]]);
  vc = fakeClient(); tv = P.tutorVoice(vc, pv); await tv.sessionStart();
  t("session start: focus, then the line in the Tutor voice", vc.calls, [["focus", "tutor"], ["speak", "placeholder start", { app: "tutor", voice: "en-GB-Chirp3-HD-Sulafat", priority: "high" }]]);
  vc = fakeClient(); tv = P.tutorVoice(vc, pv); await tv.sessionEnd();
  t("session end: the line", vc.calls, [["speak", "placeholder end", { app: "tutor", voice: "en-GB-Chirp3-HD-Sulafat", priority: "high" }]]);
  vc = fakeClient(); tv = P.tutorVoice(vc, def); const a = await tv.sessionStart(), b = await tv.sessionEnd();
  t("public default: focus only, nothing spoken", [vc.calls, a, b], [[["focus", "tutor"]], null, null]);
  vc = fakeClient(); tv = P.tutorVoice(vc, pv); tv.bargeIn(); t("barge-in stops and clears the Tutor's queue only", vc.calls, [["stop", "tutor"], ["clear", "tutor"]]);
  vc = fakeClient(); tv = P.tutorVoice(vc, { ...pv, cast: {}, defaultVoice: "" }); await tv.speak("hi");
  t("no voice set: the helper's default", vc.calls[0][2].voice, undefined);

  // the real client with provider none: every call is a no-op that says why (typing is the fallback)
  const defNone = { ...def, provider: "none" };
  const off = K.createVoiceClient({ desktop: { childProcess: { spawn: () => { throw new Error("must not spawn"); } } }, voice: defNone, app: "tutor" });
  const tvOff = P.tutorVoice(off, defNone); await off.start();
  t("provider none: speak says why", [(await tvOff.speak("hi")).available, /text-only/.test((await tvOff.speak("hi")).reason)], [false, true]);

  // push-to-talk toggle is the shared one
  let s = { phase: "idle" }; const acts = []; for (const e of ["press", "started", "press", "finished"]) { const r = K.talkStep(s, e); s = r.s; acts.push(r.do); }
  t("toggle cycle", [acts, s.phase], [["start", null, "stop", null], "idle"]);

  // ---- the page
  t("session start calls sessionStart (after the first message)", /req\.first[^\n]*\n\s*tv\?\.sessionStart\(\)/.test(html), true);
  t("session end calls sessionEnd at the top of closeSession", /async function closeSession[^\n]*\n[^\n]*\n\s*tv\?\.sessionEnd\(\)/.test(html), true);
  t("reopening a session focuses", /tv\?\.focus\(\);\n\s*await chatAdd\(\{ from: "system", text: k\.tutorSid/.test(html), true);
  t("the window gaining focus tells the helper", /window\.addEventListener\("focus", \(\) => tv\?\.focus\(\)\)/.test(html), true);
  t("Talk button", /id="talk"/.test(html) && /\$\("talk"\)\.onclick = \(\) => talkToggle\(\)/.test(html), true);
  t("in-window keyboard toggle", /e\.ctrlKey && e\.altKey && e\.code === "KeyM"/.test(html), true);
  t("typing and the stop button barge in", /m\.from === "you" && m\.at > voiceStarted\) \{ tv\.bargeIn\(\)/.test(html) && /m\.stop && m\.at > voiceStarted\) \{ tv\.bargeIn\(\)/.test(html), true);
  t("heard text is sent as the student's message", /await say\(text, "mac-voice"\)/.test(html), true);
  t("the helper is started by the engine", /startVoice\(\)\.catch/.test(html), true);
  t("embedded from agent-kit", /\/\*KIT:voiceclient:BEGIN from agent-kit core\/voiceclient\.js/.test(html), true);
  for (const [name, re] of [["Claude voice window page", /id="voiceview"/], ["opens and closes it", /async function cvOpen/], ["speaks with Claude's tts", /await tts\.speak\(/], ["listens with Claude's dictation", /dict\.start\(\)/], ["Voice button", /id="voicewin"/], ["menu bar item", /Voice window \(Claude's voice\)/], ["voice picker", /id="cv-voice"/], ["double fn to talk", /e\.key === "Fn"[\s\S]*now - lastFn < 500/], ["Control+Option+M in the strip", /e\.ctrlKey && e\.altKey && e\.code === "KeyM"\) \{ e\.preventDefault\(\); toggle/], ["fn fn shown on the Talk button", /Talk \(fn fn\)/], ["not when google-chirp is on", /voiceState\.provider === "google-chirp"\) return;/], ["rate_limited is retried", /async function cvSpeak[\s\S]*e\.code !== "rate_limited"/], ["voice pinned in the Tutor page", /id="vdock"/ ], ["pinned only where Claude's voice is offered", /if \(!tts\) return; \/\/ not offered here/]]) t("present: " + name, re.test(html), true);
  for (const [name, re] of [["speechSynthesis", /speechSynthesis/], ["picture-in-picture", /documentPictureInPicture/], ["Space to talk", /e\.code !== "Space"/], ["say command", /exec\(`say |spawn\("say"/], ["floor files", /floorPost|floorWatch/], ["a hard-coded artifact id", /8PXVchTiSHjjBpyLeb9iff/]]) t("absent: " + name, re.test(html), false);
  t("dictation starts straight from the click (nothing awaited first)", /function toggle\(\) \{[^\n]*\n[^\n]*\n[^\n]*\n[^\n]*dict\.start\(\)/.test(html), true);
  console.log(`voice: ${n - fail}/${n} passed`); if (fail) process.exit(1);
})();
