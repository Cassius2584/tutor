// Tests for the handwriting logic (the INK block of tutor.html): pressure width, palm rejection, simplifying, packing, crop, eraser hit-test, auto-send timing. Run: node tests/ink.test.js
const fs = require("fs"), path = require("path");
const html = fs.readFileSync(path.join(__dirname, "..", "tutor.html"), "utf8");
const a = html.indexOf("/*INK:BEGIN"), b = html.indexOf("/*INK:END*/", a);
if (a < 0 || b < 0) throw new Error("no INK block in tutor.html");
const P = new Function(html.slice(a, b) + "\nreturn {inkWidth,inkAccepts,simplifyPoints,packStrokes,unpackStrokes,strokesBBox,exportPlan,strokeHit,inkIdleDue,inkIdleMs,inkPoints,INK_MAX_CHARS,INK_EXPORT_MAX};")();
let fail = 0, n = 0;
const t = (name, got, want) => { n++; const ok = JSON.stringify(got) === JSON.stringify(want); if (!ok) { fail++; console.log("FAIL", name, "got", JSON.stringify(got), "want", JSON.stringify(want)); } };

// pressure to width
t("light < middle < hard", P.inkWidth(0.1) < P.inkWidth(0.5) && P.inkWidth(0.5) < P.inkWidth(0.9), true);
t("no pressure gets the middle width", [P.inkWidth(0), P.inkWidth(undefined), P.inkWidth(NaN)].every((w) => w === P.inkWidth(0.5)), true);
t("width scales with base and is clamped", [P.inkWidth(0.5, 4), P.inkWidth(5) === P.inkWidth(1), P.inkWidth(0.5) > 0], [4, true, true]);

// palm rejection
const base = { penSeen: false, penDown: false, penAt: 0, now: 10000, touches: 1 };
t("pen always draws", P.inkAccepts({ ...base, type: "pen", penSeen: true, penDown: true }), "draw");
t("mouse draws with the left button only", [P.inkAccepts({ ...base, type: "mouse", buttons: 1 }), P.inkAccepts({ ...base, type: "mouse", buttons: 0 }), P.inkAccepts({ ...base, type: "mouse", buttons: 2 })], ["draw", "ignore", "ignore"]);
t("finger draws when no pen has been used", P.inkAccepts({ ...base, type: "touch" }), "draw");
t("finger ignored once a pen was seen", P.inkAccepts({ ...base, type: "touch", penSeen: true }), "ignore");
t("finger ignored while the pen is down", P.inkAccepts({ ...base, type: "touch", penDown: true }), "ignore");
t("finger ignored just after the pen lifts", P.inkAccepts({ ...base, type: "touch", penAt: 9500 }), "ignore");
t("two fingers never draw (a palm is not a stroke, and nothing on the pad scrolls)", [P.inkAccepts({ ...base, type: "touch", touches: 2 }), P.inkAccepts({ ...base, type: "touch", touches: 2, penSeen: true, penDown: true })], ["ignore", "ignore"]);

// simplify
const line = Array.from({ length: 50 }, (_, i) => ({ x: i / 49, y: 0.5 + (i % 2) * 0.00001, p: 0.5, t: i * 8 }));
const sl = P.simplifyPoints(line, 0.001);
t("straight line collapses to its ends", [sl.length, sl[0] === line[0], sl[1] === line[49]], [2, true, true]);
const corner = [{ x: 0, y: 0, p: 1, t: 0 }, { x: 0.5, y: 0, p: 1, t: 1 }, { x: 0.5, y: 0.5, p: 1, t: 2 }];
t("a corner is kept", P.simplifyPoints(corner, 0.001).length, 3);
t("short or untoleranced input is returned whole", [P.simplifyPoints(corner.slice(0, 2), 0.5).length, P.simplifyPoints(corner, 0).length, P.simplifyPoints(null, 1)], [2, 3, []]);

// pack / unpack
const circle = Array.from({ length: 400 }, (_, i) => ({ x: 0.5 + 0.2 * Math.cos(i / 20), y: 0.5 + 0.2 * Math.sin(i / 20), p: 0.3 + 0.4 * (i % 10) / 10, t: i * 7 }));
const strokes = [{ c: "blue", pts: circle }, { c: "bogus", pts: [{ x: 0.1, y: 0.1, p: 0.5, t: 0 }] }];
const packed = P.packStrokes(strokes, 1.5);
t("pack keeps colours, unknown becomes ink", packed.map((s) => s.c), ["blue", "ink"]);
t("pack drops points", packed[0].p.length / 4 < circle.length, true);
const back = P.unpackStrokes(packed);
t("round trip keeps the shape within a pixel or so", Math.max(...back[0].pts.map((q) => Math.min(...circle.map((c) => Math.hypot(c.x - q.x, c.y - q.y))))) < 0.002, true);
t("round trip keeps pressure and the single dot", [Math.abs(back[0].pts[0].p - circle[0].p) < 0.011, back[1].pts.length], [true, 1]);
const many = Array.from({ length: 300 }, (_, k) => ({ c: "ink", pts: Array.from({ length: 200 }, (_, i) => ({ x: Math.random(), y: Math.random(), p: Math.random(), t: i * 5 })) }));
const small = P.packStrokes(many, 1.5, 20000);
t("pack always fits the doc limit", JSON.stringify(small).length <= 20000, true);
t("pack tolerates junk", [P.packStrokes(null), P.packStrokes([null, { pts: [] }, { c: "red" }]), P.unpackStrokes("x"), P.unpackStrokes([null, { p: [1] }])], [[], [], [], []]);
t("packed strokes are integers", packed[0].p.every(Number.isInteger), true);

// bounding box and crop
const bb = P.strokesBBox([{ c: "ink", pts: [{ x: 0.1, y: 0.2 }, { x: 0.6, y: 0.4 }] }], 1000, 500);
t("bbox in pad pixels", bb, { x0: 100, y0: 100, x1: 600, y1: 200 });
t("no ink, no box", [P.strokesBBox([], 10, 10), P.exportPlan(null, 10, 10)], [null, null]);
const plan = P.exportPlan(bb, 1000, 500);
t("crop adds a margin (and a minimum height)", [plan.sx, plan.sy, plan.sw, plan.sh], [72, 70, 556, 160]);
t("small ink scales up to at most 2x", plan.k, 2);
const huge = P.exportPlan({ x0: 0, y0: 0, x1: 3000, y1: 2000 }, 3000, 2000);
t("long side capped near 1600", Math.max(huge.outW, huge.outH) <= P.INK_EXPORT_MAX, true);
const dot = P.exportPlan({ x0: 500, y0: 250, x1: 500, y1: 250 }, 1000, 500);
t("a dot still gets a usable crop inside the pad", [dot.sw >= 160, dot.sh >= 160, dot.sx >= 0, dot.sx + dot.sw <= 1000, dot.sy + dot.sh <= 500], [true, true, true, true, true]);
const edge = P.exportPlan({ x0: 0, y0: 0, x1: 10, y1: 10 }, 1000, 500);
t("crop stays inside the pad at the edge", [edge.sx, edge.sy], [0, 0]);

// eraser
const bar = { c: "ink", pts: [{ x: 0.1, y: 0.5 }, { x: 0.9, y: 0.5 }] };
t("eraser hits near the middle of a segment", P.strokeHit(bar, 0.5, 0.5 + 5 / 500, 12, 1000, 500), true);
t("eraser misses far away", P.strokeHit(bar, 0.5, 0.9, 12, 1000, 500), false);
t("eraser misses beyond the end", P.strokeHit(bar, 0.99, 0.5, 12, 1000, 500), false);
t("eraser hits a dot", P.strokeHit({ c: "ink", pts: [{ x: 0.5, y: 0.5 }] }, 0.5, 0.5, 12, 1000, 500), true);

// auto-send decision
const due = (o) => P.inkIdleDue({ now: 10000, lastInkAt: 5000, lastSentAt: 0, drawing: false, strokes: 3, idleMs: 4000, ...o });
t("due after the pen has been idle long enough", due({}), true);
t("not due before the idle time", due({ now: 8900 }), false);
t("not due with nothing new since the last send", due({ lastSentAt: 5000 }), false);
t("due again after more ink", due({ lastSentAt: 5000, lastInkAt: 5500 }), true);
t("not due mid-stroke or with no strokes", [due({ drawing: true }), due({ strokes: 0 })], [false, false]);
t("idle setting clamps and defaults", [P.inkIdleMs(4), P.inkIdleMs("2"), P.inkIdleMs(0), P.inkIdleMs(500), P.inkIdleMs("x"), P.inkIdleMs(undefined)], [4000, 2000, 1000, 30000, 4000, 4000]);

console.log(`${n - fail}/${n} passed`);
if (fail) process.exit(1);
