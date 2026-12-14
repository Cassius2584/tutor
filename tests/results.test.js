// Tests for the Results panel's chapter-note parser in tutor.html. Run: node tests/results.test.js
const fs = require("fs"), path = require("path");
const html = fs.readFileSync(path.join(__dirname, "..", "tutor.html"), "utf8");
const a = html.indexOf("/*RESULTS:BEGIN"), b = html.indexOf("/*RESULTS:END*/", a);
if (a < 0 || b < 0) throw new Error("no RESULTS block in tutor.html");
const R = new Function(html.slice(a, b) + "\nreturn { flatMd, parseResults, mdBlocks, focusChapter };")();
let fail = 0, n = 0;
const t = (name, got, want) => { n++; if (JSON.stringify(got) !== JSON.stringify(want)) { fail++; console.log("FAIL", name, "\n got ", JSON.stringify(got), "\n want", JSON.stringify(want)); } };

const note = `---
cssclasses:
  - notes
---

# MA32025 – Ch5: Relative risks

> [!summary] The chapter in one paragraph
> Not a result card.

## Setup

### The 2 × 2 table

> [!def] Notation
> $D$ is disease. See [module](../MODULE.md) and ==this==.
>
> | Disease | Unexposed | Exposed |
> |---|---|---|
> | **No** $\\textstyle \\bar D$ | $n_{00}$ | $n_{01}$ |
>
> > [!remark] A remark
> > dropped
>
> > [!caution] Careful
> > also dropped

## 5.1 Risk

### Relative risk

> [!def] §5.1 · Relative risk
>
> $$
> RR = \\frac{\\pi_1}{\\pi_0}.
> $$
>
> > [!eg] Reading it
> > dropped
>
> > [!proof]- Proof
> > dropped
>
> Where $\\pi_1$ is the exposed risk:
> - first
> - second

### Worked

> [!test] Example 5.1 · Tier A (method)
> Compute $\\widehat{RR}$.

## Self-test

> [!def] After the cut
> must not appear
`;
const r = R.parseResults(note, "ch5-relative-risks-odds-ratios.md");
t("num", r.num, "5");
t("title", r.title, "MA32025 – Ch5: Relative risks");
t("sections", r.sections.map((s) => [s.h, s.items.map((i) => [i.h, i.kind, i.label])]), [["Setup", [["The 2 × 2 table", "def", "Notation"]]], ["5.1 Risk", [["Relative risk", "def", "§5.1 · Relative risk"], ["Worked", "eg", "Example 5.1 · Tier A (method)"]]]]);
const n0 = r.sections[0].items[0].md, n1 = r.sections[1].items[0].md;
t("flat links and marks kept raw in md", /module/.test(n0), true);
t("nested callouts dropped", /dropped|remark|Careful/.test(n0 + n1), false);
t("after Self-test dropped", JSON.stringify(r).includes("After the cut"), false);
t("flatMd", R.flatMd("See [module](../MODULE.md) and [Ch3](<ch3.md#4. Diff>), ==this==, *that*, $a*b$"), "See module and Ch3, this, that, $a*b$");
t("mdBlocks display + list", R.mdBlocks(n1).map((x) => x.t), ["math", "p", "ul"]);
t("mdBlocks math text", R.mdBlocks(n1)[0].s, "RR = \\frac{\\pi_1}{\\pi_0}.");
t("mdBlocks list", R.mdBlocks(n1)[2].items, ["first", "second"]);
const tb = R.mdBlocks(n0).find((x) => x.t === "table");
t("table rows", tb.rows.length, 2);
t("table cells", tb.rows[1], ["**No** $\\textstyle \\bar D$", "$n_{00}$", "$n_{01}$"]);
t("single-line display", R.mdBlocks("$$x^2$$"), [{ t: "math", s: "x^2" }]);
t("focus", [R.focusChapter("Ch5 notes 1"), R.focusChapter("", "chapter 6 proofs"), R.focusChapter("§4.2"), R.focusChapter("nothing")], ["5", "6", "4", ""]);

// the real note, when it is on this machine
const real = path.join(process.env.HOME || "", "Claude/projects/MA32025-medical-statistics/chapters/ch5-relative-risks-odds-ratios.md");
if (fs.existsSync(real)) {
  const p = R.parseResults(fs.readFileSync(real, "utf8"), "ch5-relative-risks-odds-ratios.md");
  const items = p.sections.flatMap((s) => s.items);
  t("real ch5 has results", items.length >= 8, true);
  t("real ch5 has no proofs", items.some((i) => /\[!proof|\[!eg\]|\[!remark/.test(i.md)), false);
  t("real ch5 relative risk present", items.some((i) => /Relative risk/.test(i.label) && /RR/.test(i.md)), true);
}
console.log(`results: ${n - fail}/${n} passed`); process.exit(fail ? 1 : 0);
