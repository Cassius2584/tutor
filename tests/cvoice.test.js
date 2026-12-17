// Tests for the Claude voice window's pure helpers (the CVOICE block of tutor.html): the artifact link, the window URL, the browser name, the corner and the AppleScript. Run: node tests/cvoice.test.js
const fs = require("fs"), path = require("path");
const html = fs.readFileSync(path.join(__dirname, "..", "tutor.html"), "utf8");
const a = html.indexOf("/*CVOICE:BEGIN"), b = html.indexOf("/*CVOICE:END*/", a);
if (a < 0 || b < 0) throw new Error("no CVOICE block in tutor.html");
const C = new Function(html.slice(a, b) + "\nreturn {cvArtifactId,cvUrl,cvBrowser,cvBounds,cvScript,CV_VOICES,CV_W,CV_H};")();
let fail = 0, n = 0;
const t = (name, got, want) => { n++; if (JSON.stringify(got) !== JSON.stringify(want)) { fail++; console.log("FAIL", name, "got", JSON.stringify(got), "want", JSON.stringify(want)); } };

t("artifact id from a link", C.cvArtifactId("https://claude.ai/artifact/LqXXQgWmKdrRgddauNh117"), "LqXXQgWmKdrRgddauNh117");
t("artifact id ignores a hash, query and spaces", [C.cvArtifactId(" https://claude.ai/artifact/AbCd1234?x=1#voice "), C.cvArtifactId("https://claude.ai/artifacts/AbCd1234/")], ["AbCd1234", "AbCd1234"]);
t("not an artifact link", [C.cvArtifactId(""), C.cvArtifactId(null), C.cvArtifactId("http://claude.ai/artifact/AbCd1234"), C.cvArtifactId("https://example.com/artifact/AbCd1234"), C.cvArtifactId("https://claude.ai/chat/AbCd1234"), C.cvArtifactId("https://claude.ai/artifact/ab")], ["", "", "", "", "", ""]);
t("a lookalike host is refused", C.cvArtifactId("https://claude.ai.evil.com/artifact/AbCd1234"), "");
t("window url", C.cvUrl("https://claude.ai/artifact/AbCd1234?x=1"), "https://claude.ai/artifact/AbCd1234#voice");
t("window url is empty for a bad link", C.cvUrl("nope"), "");
t("browser name: default, kept, cleaned", [C.cvBrowser(""), C.cvBrowser("Brave Browser"), C.cvBrowser('Chrome" & do shell script "x')], ["Google Chrome", "Brave Browser", "Chrome do shell script x"]);
t("corner: bottom-left of the screen with a margin", C.cvBounds({ vx: 0, vy: 25, vw: 1440, vh: 800 }), [14, 601, 314, 811]);
t("corner: second screen offset", C.cvBounds({ vx: 1440, vy: 0, vw: 1920, vh: 1080 }), [1454, 856, 1754, 1066]);
const sc = C.cvScript("Google Chrome", "AbCd1234", "  close found");
t("script: targets the browser, the id and #voice", [sc.includes('tell application "Google Chrome"'), sc.includes('u contains "AbCd1234"'), sc.includes('u contains "#voice"'), sc.includes("  close found"), sc.includes('return "none"')], [true, true, true, true, true]);
t("script: an id can't break out of the string", C.cvScript("Google Chrome", 'a" & (do shell script "x") & "', "").includes('do shell script'), false);
t("voices", C.CV_VOICES, ["buttery", "airy", "glassy", "rounded"]);
t("window is small", [C.CV_W <= 340, C.CV_H <= 240], [true, true]);
console.log(`cvoice: ${n - fail}/${n} passed`); if (fail) process.exit(1);
