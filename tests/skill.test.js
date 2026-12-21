// Tests for the first-run skill and CLAUDE.md: valid front matter, and every relative link (and #section) they use exists. Run: node tests/skill.test.js
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
let fail = 0, n = 0;
const t = (name, got, want) => { n++; if (JSON.stringify(got) !== JSON.stringify(want)) { fail++; console.log("FAIL", name, "got", JSON.stringify(got), "want", JSON.stringify(want)); } };
const slug = (h) => h.toLowerCase().replace(/[^\w\s-]/g, "").trim().replace(/\s/g, "-");
const anchors = (file) => new Set([...fs.readFileSync(file, "utf8").matchAll(/^#{1,6}\s+(.+)$/gm)].map((m) => slug(m[1])));
function links(file) {
  const bad = [];
  for (const m of fs.readFileSync(file, "utf8").matchAll(/\]\(([^)\s]+)\)/g)) {
    const href = m[1]; if (/^(https?:|mailto:)/.test(href)) continue;
    const [rel, frag] = href.split("#"), target = rel ? path.resolve(path.dirname(file), rel) : file;
    let target2 = target; if (fs.existsSync(target) && fs.statSync(target).isDirectory()) target2 = path.join(target, "README.md");
    if (!fs.existsSync(target2)) { bad.push(href + " (missing file)"); continue; }
    if (frag && !anchors(target2).has(frag)) bad.push(href + " (missing section)");
  }
  return bad;
}
const skill = path.join(root, ".claude", "skills", "first-run", "SKILL.md"), text = fs.readFileSync(skill, "utf8");
const fm = /^---\n([\s\S]*?)\n---\n/.exec(text);
t("skill has front matter", !!fm, true);
const field = (k) => ((fm && new RegExp("^" + k + ":\\s*(.+)$", "m").exec(fm[1])) || [])[1] || "";
t("skill name matches its folder", field("name"), "first-run");
t("skill description is substantial and says when to use it", [field("description").length > 80, /use when/i.test(field("description"))], [true, true]);
t("skill name doesn't clash with the workspace's setup-tutor", field("name") !== "setup-tutor", true);
t("skill links all resolve", links(skill), []);
t("CLAUDE.md links all resolve", links(path.join(root, "CLAUDE.md")), []);
t("CLAUDE.md names the skill", /first-run/.test(fs.readFileSync(path.join(root, "CLAUDE.md"), "utf8")), true);
t("skill points at the INSTALL.md conversion section rather than copying the card format", [/INSTALL\.md#4-convert-your-materials-to-markdown/.test(text), /\[!thm\]/.test(text)], [true, false]);
t("INSTALL.md and README mention the route", [/first-run/.test(fs.readFileSync(path.join(root, "docs", "INSTALL.md"), "utf8")), /first-run|set up Tutor/i.test(fs.readFileSync(path.join(root, "README.md"), "utf8"))], [true, true]);
// the quick setup is near the top of the README, needs no terminal, and uses the same paste-in message as CLAUDE.md
const readme = fs.readFileSync(path.join(root, "README.md"), "utf8"), claudeMd = fs.readFileSync(path.join(root, "CLAUDE.md"), "utf8"), install = fs.readFileSync(path.join(root, "docs", "INSTALL.md"), "utf8");
const MSG = "Install git if I don't have it, then clone github.com/Cassius2584/tutor into a new folder called tutor in my home folder, and tell me in plain words exactly where to click in the Claude app to start a new Code session in that folder.";
const quick = (/## Quick setup\n([\s\S]*?)\n## /.exec(readme) || [])[1] || "";
t("README has Quick setup before How a session works", [readme.indexOf("## Quick setup") > 0, readme.indexOf("## Quick setup") < readme.indexOf("## How a session works")], [true, true]);
t("README quick setup has no code block or git clone, and uses the paste-in message", [/```/.test(quick), /git clone/.test(quick), quick.includes(MSG)], [false, false, true]);
t("CLAUDE.md and INSTALL.md use the same paste-in message", [claudeMd.includes(MSG), install.includes(MSG)], [true, true]);
t("INSTALL.md leads with the easy way, before the manual clone", [install.indexOf("## The easy way") > 0, install.indexOf("## The easy way") < install.indexOf("## 2. Get the code")], [true, true]);
t("AGENTS.md links resolve", links(path.join(root, "AGENTS.md")), []);
t("skill tells Claude to assume no terminal and covers updating", [/never used a terminal/.test(text), /## 7\. Updating later/.test(text)], [true, true]);
console.log(fail ? `${n - fail}/${n} passed, ${fail} failed` : `${n}/${n} passed`);
process.exit(fail ? 1 : 0);
