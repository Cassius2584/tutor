#!/usr/bin/env node
// Copies the shipped subject packs (packs/<subject>/pack.json + prompts/*.md) into tutor.html, so the app works as a single file
// without knowing where the repo is. Run after editing a pack: `node scripts/embed-pack.js`. `--check` exits 1 if tutor.html is out of date.
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
// only these packs are built into tutor.html; any other folder under packs/ is an example to copy (users point `packs` at it)
const SHIPPED = ["maths"];
function readPacks() {
  const out = {}, dir = path.join(root, "packs");
  for (const d of fs.readdirSync(dir).sort()) {
    if (!SHIPPED.includes(d)) continue;
    const p = path.join(dir, d); if (!fs.statSync(p).isDirectory() || !fs.existsSync(path.join(p, "pack.json"))) continue;
    const prompts = {}, pd = path.join(p, "prompts");
    for (const f of fs.existsSync(pd) ? fs.readdirSync(pd).sort() : []) if (f.endsWith(".md")) prompts[f.slice(0, -3)] = fs.readFileSync(path.join(pd, f), "utf8");
    out[d] = { pack: JSON.parse(fs.readFileSync(path.join(p, "pack.json"), "utf8")), prompts };
  }
  return out;
}
function embedded(html) {
  const a = html.indexOf("/*PACKDATA:BEGIN"), b = html.indexOf("/*PACKDATA:END*/", a);
  if (a < 0 || b < 0) throw new Error("no PACKDATA block in tutor.html");
  const s = html.indexOf("\n", a) + 1;
  return { a, s, b, text: html.slice(s, b) };
}
const line = (packs) => "const BUILTIN_PACKS = " + JSON.stringify(packs).replace(/</g, "\\u003c") + ";\n";
if (require.main === module) {
  const file = path.join(root, "tutor.html"), html = fs.readFileSync(file, "utf8"), e = embedded(html), want = line(readPacks());
  if (process.argv.includes("--check")) { if (e.text !== want) { console.error("tutor.html is out of date: run node scripts/embed-pack.js"); process.exit(1); } console.log("tutor.html matches packs/"); }
  else { fs.writeFileSync(file, html.slice(0, e.s) + want + html.slice(e.b)); console.log("embedded: " + Object.keys(readPacks()).join(", ")); }
}
module.exports = { SHIPPED, readPacks, embedded, line };
