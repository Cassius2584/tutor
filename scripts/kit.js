#!/usr/bin/env node
// Runs agent-kit's embed.js on this app: $AGENT_KIT_DIR if set, else node_modules/agent-kit when installed, else the sibling folder ../agent-kit.
// `npm run embed` re-inlines the shared blocks and rewrites kit.lock; `--check` (used by the tests) fails if they are stale.
const fs = require("fs"), path = require("path"), { spawnSync } = require("child_process");
const root = path.join(__dirname, "..");
const kit = [process.env.AGENT_KIT_DIR && path.resolve(process.env.AGENT_KIT_DIR), path.join(root, "node_modules", "agent-kit"), path.join(root, "..", "agent-kit")].filter(Boolean).find((d) => fs.existsSync(path.join(d, "scripts", "embed.js")));
if (!kit) { console.error("agent-kit not found: run npm install once the repo is public, or clone agent-kit next to this folder (../agent-kit)."); process.exit(2); }
process.exit(spawnSync(process.execPath, [path.join(kit, "scripts", "embed.js"), "--app", root, ...(process.env.AGENT_KIT_DIR ? ["--kit", path.resolve(process.env.AGENT_KIT_DIR)] : []), ...process.argv.slice(2)], { stdio: "inherit" }).status ?? 1);
