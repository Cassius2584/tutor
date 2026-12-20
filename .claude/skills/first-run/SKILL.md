---
name: first-run
description: Guided first-time setup for Tutor, the voice-and-whiteboard study tutor in this repo. Checks prerequisites, asks about claude-uni-workspace, helps the student get and convert their course materials into Markdown, publishes and installs tutor.html as a Mac app, writes the profile and checks the first session. Use when someone opens Claude Code in a fresh clone of this repo and says hello, "set up", "set up the tutor", "get me started", "install this" or "convert my slides for the tutor". Not for claude-uni-workspace users, who say "set up the tutor" in the workspace instead.
---

# First-run setup for Tutor

Tutor is one HTML file (`tutor.html`) that the student publishes as their own Claude artifact and installs as a Mac app. It reads Markdown notes in a study folder; Claude Code (this session) does the conversion and the profile. Full reference: [docs/INSTALL.md](../../../docs/INSTALL.md), [shared/profile.md](../../../shared/profile.md), [packs/README.md](../../../packs/README.md).

Do the steps in order. At the start give one short list of what is done and what is next, skip what is already done (check, don't assume), and keep it friendly and brief. Steps marked **(student)** need the student to click or approve something: say what to do and wait. Don't install anything for them, never enter or ask for passwords, and **never write secrets into files** (the artifact link is not a secret).

## 0. Prerequisites
Check each and say which is missing:
- **A Mac** (`uname` prints Darwin). Tutor is Mac-only; an iPad is only a second screen. If it isn't a Mac, stop and say so.
- **The Claude desktop app**, able to publish artifacts and install one as a Mac app. You can't check this from here: ask.
- **Claude Code signed in** (it is, if this session runs). Note `command -v claude` for the profile.
- **Chrome** (`/Applications/Google Chrome.app`), only for Claude's experimental voice. Without it Tutor still works as text and handwriting; say so and carry on.

## 1. Which subject, and does Tutor know it?
Ask what they are studying. Maths works as shipped. For any other subject, tell them honestly: Tutor needs a *pack* (prompt files, no code changes), otherwise they get the maths prompts. Point them to [packs/README.md](../../../packs/README.md) and the short example [packs/physics/](../../../packs/physics/README.md), and offer to draft a pack with them once their notes are in place (an `extends: "maths"` pack that changes the name, `ui`, `blockModes` and a few prompts). It can wait until after the rest of setup.

## 2. claude-uni-workspace?
Ask: **do you use claude-uni-workspace** ([github.com/Cassius2584/claude-uni-workspace](https://github.com/Cassius2584/claude-uni-workspace))?
- **Yes:** tell them to open a Claude Code session in the workspace folder and say "set up the tutor"; its `setup-tutor` skill does the rest (and knows their modules). Stop here.
- **No:** ask whether they'd like to set it up or just use a plain study folder such as `~/study`. One honest paragraph: the workspace is the author's set of Claude Code skills and note conventions for a uni year. It adds a folder per module, a Moodle sync, a study timetable that shows up as blocks on Tutor's start sheet, flashcards and deadline tracking, and it is separate from Tutor (they share file conventions, not code). It is more to set up and worth it only if they want the planning side. Don't push it; if they choose it, give them the repo link and stop. Otherwise choose the study folder (default `~/study`, create it only after they agree) and continue.

## 3. Course materials
Ask whether they already have their materials downloaded (slides, notes, handouts, problem sheets, past papers).
- **Yes:** ask where, and which modules or courses to do first.
- **No:** offer to help. Say what to collect: lecture slides or notes per chapter, handouts, problem sheets with solutions, past papers. If their university uses **Moodle**, offer to read the course pages in a browser tab while they log in themselves: open the course list in a browser the student can see, and if you land on a login page stop and ask them to sign in. Never type or ask for credentials. Download only the files they name, asking per file; pace downloads a few seconds apart, then move each into the course's `resources/` with a clear lowercase-hyphenated name. (The claude-uni-workspace `sync-moodle` skill follows the same pattern, if you want a reference.) Course materials are the university's copyright: never commit or share them.

## 4. Convert to Markdown
Follow [docs/INSTALL.md, section 4](../../../docs/INSTALL.md#4-convert-your-materials-to-markdown) as the single source of truth for the folder layout, the chapter-note format (cards, maths, `## Self-test`) and the conversion prompt. Don't copy that format from memory: read it. Rules on top:
- **Ask before overwriting** any file, and never touch a note the student wrote; write the converted note beside it under another name and say so.
- **Never summarise anything away.** Leave out only what can't be read, and list it.
- Read each source in full (look at page images for diagrams and tables), convert one chapter at a time, and copy the originals to `resources/` unchanged.
- At the end list what was converted, what was skipped and why, and anything that looked wrong. Ask them to check one chapter against the original before doing the next module.

## 5. Publish, install, profile
1. **(student) Publish.** They ask Claude in the **desktop app** (not this session) to publish `tutor.html` from this folder as an artifact. It stays private to them.
2. **(student) Install** it as a Mac app from the artifact's menu. It asks for `full-access`, `menu-bar` and `shortcuts`. In one line: `full-access` lets the app run processes and read files on their Mac (such as the Claude CLI); the README's Privacy section has the detail, and they can read `tutor.html` first. Don't approve the prompt for them.
3. Ask them to paste the artifact's `https://claude.ai/artifact/<id>` link, and their first name.
4. **Write the profile** at `~/.config/crew-room/profile.json` (spec: [shared/profile.md](../../../shared/profile.md)). **Never overwrite an existing file**: if it exists, read it, say which keys you will add or change, and merge, keeping every other key (Crew Room shares it). Keys: `name`, `locale` (`en-GB` unless they say otherwise), `claudePath` only if `claude` isn't on the usual path, `tutor.studyFolder` (absolute path), `tutor.artifactUrl`, and `tutor.subject` plus `packs` if they use a non-maths pack. Leave `voice` out (default is none) and leave `tutor.timetable` as `none` unless their study folder has `timetable/blocks/`.
5. **Optional:** voice and timetable. Voice is off by default; say the three tiers in two sentences (typing, photos and handwriting always work; Google Chirp is the recommended real voice, [docs/ADVANCED-VOICE.md](../../../docs/ADVANCED-VOICE.md); Claude's voice is experimental and needs the artifact open in Chrome) and don't change voice settings for them. A timetable needs the claude-uni-workspace layout; mention it only if they chose that.

## 6. First session
Tell them: open Tutor from Applications or the menu bar, start a session, and choose the study folder when asked (or "Choose study folder" in the side panel's Notes and timetable section). Each course folder appears as a topic; try Learn on a chapter, or a free chat. If the status pill says **Mac offline**, the installed app isn't running on this Mac (open it from Applications or the menu bar; it shows offline after about 15 seconds without a heartbeat). If nothing starts, check `claude` runs in a terminal or set `claudePath`, and look at the in-app log (menu, Log). More: [docs/INSTALL.md troubleshooting](../../../docs/INSTALL.md#9-troubleshooting).

Finish with: what was converted, the profile keys written or merged, what is waiting on them (publish, install, folder pick), and the first thing to try. Be honest that this route has not been tested end to end with a new user.
