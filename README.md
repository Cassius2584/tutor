# Tutor

A voice-and-whiteboard tutor for Claude Code: one HTML file, subject packs, handwriting and study sessions. Built on the same engine as [Crew Room](https://github.com/Cassius2584/crew-room), with the shared pieces in [agent-kit](https://github.com/Cassius2584/agent-kit).

**Status:** pre-release.

## Build from the shared kit

`tutor.html` stays a single file. The code it shares with Crew Room (kept sessions, the floor protocol, music ducking and two small helpers) is inlined from agent-kit at build time, between `/*KIT:<name>:BEGIN … END*/` markers, and `kit.lock` records which agent-kit version and commit was used.

- `npm run embed` re-inlines the blocks and rewrites `kit.lock`. `npm test` fails if the inlined copy is stale.
- Until agent-kit is public, clone it next to this folder (`../agent-kit`) and the scripts use that. Once it is public, `npm install` fetches the pinned version into `node_modules/agent-kit`, which takes precedence.
- Subject packs are inlined the same way: `npm run embed-pack` after editing `packs/`.

## TODO
- Install and first run (see [docs/INSTALL.md](docs/INSTALL.md))
- Tutor overview
- Safety model and full-access manifest
- Licence: MIT
