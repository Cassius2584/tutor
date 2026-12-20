# Tutor

A one-file tutor app (`tutor.html`) with subject packs in `packs/`. Read [README.md](README.md) for what it is and [docs/INSTALL.md](docs/INSTALL.md) for the install steps.

## First run

If someone opens a session in a fresh clone of this repo and asks to set Tutor up, installs it, says hello, or seems new to it, run the `first-run` skill (`.claude/skills/first-run/SKILL.md`). It walks them through setup in order and skips what is already done. Do not install software for them, and never write secrets into any file.

## Working on the code

- `npm test` runs every suite in `tests/`. It needs [agent-kit](https://github.com/Cassius2584/agent-kit) at `../agent-kit`, at the tag in `kit.lock`.
- After editing `packs/maths/`, run `node scripts/embed-pack.js`; `npm test` fails if the copy inside `tutor.html` is stale. Only `maths` is embedded; other folders under `packs/` are examples.
- Write documentation in UK English.
