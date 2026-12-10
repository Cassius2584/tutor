// The blocks inlined from agent-kit must match its source (and kit.lock must agree). Fix with: npm run embed
const { spawnSync } = require("child_process"), path = require("path");
const r = spawnSync(process.execPath, [path.join(__dirname, "..", "scripts", "kit.js"), "--check"], { encoding: "utf8" });
process.stdout.write(r.stdout); process.stderr.write(r.stderr);
if (r.status === 2) console.error("(agent-kit is not installed or next to this folder, so the kit check can't run)");
process.exit(r.status === 0 ? 0 : 1);
