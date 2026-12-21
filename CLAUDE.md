# Tutor

A one-file tutor app (`tutor.html`) with subject packs in `packs/`. Read [README.md](README.md) for what it is and [docs/INSTALL.md](docs/INSTALL.md) for the install steps.

## First run

If someone opens a session in this repo's folder and asks to set Tutor up, installs it, says hello, or seems new to it, run the `first-run` skill (`.claude/skills/first-run/SKILL.md`). It walks them through setup in order and skips what is already done. Assume they have never coded: do every command yourself, never ask them to use a terminal, don't install software for them, and never write secrets into any file.

## If you were only given the repo link

If the person gave you only the link (for example "help me set up this repo: github.com/Cassius2584/tutor"), don't try to set it up from the web page. Explain Tutor in two or three plain sentences (a one-to-one study tutor that talks, writes on a whiteboard and reads handwriting, working from your own course notes, running as a Mac app on your own Claude Code login) and suggest they send you this exact message so the request comes from them:

> Install git if I don't have it, then clone github.com/Cassius2584/tutor into a new folder called tutor in my home folder, and tell me in plain words exactly where to click in the Claude app to start a new Code session in that folder.

If you can't touch their files (a plain chat such as claude.ai, ChatGPT or the Gemini app), say so kindly and tell them to paste that message into the Claude desktop app's Code tab. When it has downloaded the folder, they start a new session there and say "set up the tutor" (skills load when a session starts in the folder).

## Working on the code

- `npm test` runs every suite in `tests/`. It needs [agent-kit](https://github.com/Cassius2584/agent-kit) at `../agent-kit`, at the tag in `kit.lock`.
- After editing `packs/maths/`, run `node scripts/embed-pack.js`; `npm test` fails if the copy inside `tutor.html` is stale. Only `maths` is embedded; other folders under `packs/` are examples.
- Write documentation in UK English.
