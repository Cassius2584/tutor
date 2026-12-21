# Tutor

A one-to-one tutor that talks, writes on a hand-drawn whiteboard, and reads your handwriting. You work on paper or in a Write sheet (pencil, finger or mouse); Tutor sends the page to Claude, which marks it against your own course materials and carries on.

It is one HTML file (`tutor.html`) that runs as a Claude artifact app on a Mac, uses your own [Claude Code](https://claude.com/claude-code) login for the tutoring, and can be used from an iPad as a second screen. Teaching behaviour lives in **subject packs** (prompts plus a small JSON file), so it works for any subject. Maths is the pack built in; other subjects need a pack of their own, which is prompt files rather than code changes (see [Subject packs](#subject-packs)). It is for any student who has course materials to hand over: lecture slides, PDFs, handouts, notes, past papers. Claude converts them into Markdown files in a study folder, and Tutor reads that folder.

![A tutoring session: whiteboard, plan, quiz score and conversation](docs/screenshots/session-board.jpg)

*Screenshots are frames from a screen recording of a demo session on a sample first-year calculus module (invented notes, no real coursework), except the Results panel, which is from a scripted demo.*

## Quick setup

You set Tutor up by chatting with Claude in the desktop app. It takes about 15 minutes, plus a few minutes per course to turn your notes into something Tutor can read. Tutor needs a Mac; an iPad is optional.

1. **Install the [Claude desktop app](https://claude.com/download)** and sign in with an account that has access to Claude Code.
2. **Download Tutor.** Open the app's **Code** tab (any folder is fine) and paste this:

   > Install git if I don't have it, then clone github.com/Cassius2584/tutor into a new folder called tutor in my home folder, and tell me in plain words exactly where to click in the Claude app to start a new Code session in that folder.

   If git is missing, Claude sets it up (on a Mac you click **Install** in Apple's dialog and wait a few minutes). Claude may ask permission to download files: say yes. You don't need a GitHub account.
3. **Start a new Code session in the `tutor` folder and say "set up the tutor".** In the Code tab, start a new session, choose the `tutor` folder in your home folder when it asks which folder to work in, then type `set up the tutor`. Claude guides you from there, one step at a time:
   - checks your Mac is ready and asks what you are studying;
   - helps you get your course materials (slides, notes, handouts, past papers), including from Moodle if your university uses it: you log in yourself, Claude never sees your password;
   - turns them into notes Tutor can read;
   - publishes Tutor as your own private Claude app, then you click once to install it as a Mac app;
   - writes your settings (name, study folder) for you.

   Interrupted? Say "set up the tutor" again and it carries on where it stopped.
4. **Open Tutor** from your Applications folder, start a session and pick your course. The iPad as a writing screen and spoken replies are optional extras (see [iPad and Apple Pencil](#ipad-and-apple-pencil) and [Voice](#voice)).

To update later, open a session in the `tutor` folder and say "update Tutor". Prefer to do it by hand, or want to work on the code? See [docs/INSTALL.md](docs/INSTALL.md).

## How a session works

1. **Start.** Pick a topic folder from your study folder (or a free chat), a session type, and Sonnet or Opus. The maths pack's sessions are: open, learn new results, proofs, derivations, problems, consolidate, recall drill, flashcard quiz, timed paper, marking and weak spots. If you use a timetable, a study block can start the right session type for you.
2. **The tutor reads your notes first** (read-only: `Read`, `Grep`, `Glob`), then replies with a JSON message: something to say, optionally a board to write, a plan, a quiz mark, a timer. The app speaks the first part while it draws the rest.
3. **The whiteboard** shows definitions, displayed maths (MathJax), and small diagrams drawn in a hand-drawn style. Tap a board line to ask about it. Each board can be pinned; "Write again, slower" replays the writing.
4. **You answer** by typing, by photo, by sharing a window, by voice (optional, see below) or by handwriting. Quizzes are one question at a time and marked right, partial or wrong; the running score is in the top bar.
5. **Hints** come in three steps (a nudge, the next step, the full solution). The prompts tell the tutor to teach new material before quizzing on it and not to show an answer before you have tried. That is an instruction to the model, not something the app enforces.
6. **Plan and Results.** The tutor sets three to five goals for the session and ticks one only when you produced it yourself. A **Results** panel docks beside the board with the definitions, results and methods from your chapter note, so the tutor can point to them instead of rewriting them.
7. **Save.** A session is saved to your study folder (a note under `tutor/` and a log line in `MODULE.md`) and stays in Past sessions to reopen.

![The Results panel beside the board](docs/screenshots/results-panel.jpg)

![Starting a session](docs/screenshots/start-sheet.jpg)

### Handwriting

Press **Write** to open a ruled sheet under the board. Up to three pages. Strokes are drawn as smooth, pressure-width lines; pen, eraser, three colours, undo and clear. **Send** crops to your ink, renders it to a PNG on white (at most 1600 px on the long side; several pages are stacked under "Page N" labels, and only pages with ink are sent) and posts it to the tutor as a message. It also stays on the board as an "ink card" you can scroll back to. **Send when I pause** sends automatically after 2 to 10 seconds without a stroke. The board/sheet divider is draggable and the height is remembered.

<img src="docs/screenshots/ipad-write.jpg" alt="Writing on an iPad" width="420">

![Handwriting arrives on the board as an ink card, and the tutor replies](docs/screenshots/ink-card.jpg)

## Voice

Three tiers. Tutor works fully without voice; you can add either of the others.

1. **No voice (the default).** `voice.provider` is `none`. Everything works with typing, photos and handwriting.
2. **Google Chirp: the recommended route for real voice.** Real spoken replies in the Mac app, plus push-to-talk (⌃⌥M). It needs a Google Cloud project with billing enabled, the gcloud CLI and the agent-kit helper. Usage within Google's free tier costs nothing, but billing has to be switched on. Setup is in [docs/ADVANCED-VOICE.md](docs/ADVANCED-VOICE.md); set `voice.provider` to `google-chirp`.
3. **Claude's voice: experimental, in a browser tab.** No setup and no account beyond Claude. Open your Tutor artifact's link in Chrome (or in the main window of the Claude desktop app) while the installed app is running. When Claude's voice is offered there, a voice strip appears above the message box. It appears whenever the voice provider is `none` or `claude`, and not with `google-chirp`, so two voices never speak at once. Press **Start voice**. To answer by voice press **Talk** or tap the **fn key twice**; **Stop** turns it off. Control+Option+M also works in the strip and is the dependable key. Double-fn works while that page is focused, but macOS can use double-fn for its own Dictation or emoji picker, so change that setting if it clashes. I have not confirmed that Chrome delivers the fn key to the page.

   It is experimental because it is Claude's own platform feature: it can rate-limit (Tutor retries a line a few times), it needs the page open and visible, and it is not offered on iPad or in Safari. Typing in the app always works.

   If you would rather have the voice outside the browser, the installed app can open a small voice window in the corner of the screen at your artifact link. Opt in with `voice.provider` or `tutor.voiceProvider` set to `claude` and `tutor.artifactUrl` (a `https://claude.ai/artifact/<id>` link; the first Voice press without it opens the side panel with a field to paste it). The **Voice** button next to Mute and the "Voice window (Claude's voice)" menu bar item open and close it; keep it where you can see it. `voice.browser` changes the browser (default "Google Chrome").

`tutor.voiceProvider` overrides `voice.provider` for Tutor only, which helps when the profile is shared with Crew Room. Voice is not available on iPad, which is a writing and second screen.

## iPad and Apple Pencil

Tutor treats an iPad as a second screen and writing tablet. The tutoring itself (the Claude CLI, your notes, the voice) runs on the Mac and the page on the iPad talks to it through the artifact's shared storage. Details, with the code each claim comes from, are in [docs/IPAD.md](docs/IPAD.md). The short version:

| | |
|---|---|
| **Implemented** | Pointer Events (`pointerType: pen`), pen pressure to line width, coalesced samples and predicted points for low latency, finger ignored once a pen has been seen, while the pen is down and for 0.8 s after it lifts (palm), two-finger touches never draw, the pen's eraser button (`buttons & 32`) erases, `touch-action: none` and cancelled `touchstart`/`touchmove` on the sheet so the page does not scroll or hand the touch to Scribble, full-width sheet with the conversation rail hidden on coarse-pointer screens, 2x canvas for retina, strokes to PNG |
| **Not exposed to web pages, so not supported** | Apple Pencil Pro squeeze, barrel roll and haptic feedback; double-tap. Safari does not give pages these events |
| **Not used (could be)** | Tilt/azimuth (no shading), Pencil hover |
| **Tested** | Used daily by the author on a real iPad with an Apple Pencil in the Claude app. The palm-rejection decision, pressure mapping, stroke simplifying/packing and crop logic are also unit tested (`tests/ink.test.js`), and the layout was checked in desktop Chrome with a touch viewport of 1180 x 820 and synthetic pen events |
| **Not checked** | One iPad and Pencil only (the author's); iPad Safari rather than the Claude app; no measured pen sample rate or latency |

## What it remembers

Sessions leave a record that the next one uses.

- **Weak spots.** After each marked question, and once at the end of a flashcard quiz, the tutor logs the question, the score, a one-line note and every point where marks were lost, with the percentage scored on it. The app writes this into the module's `practice.md` (an Attempts table and a Weak spots table with next-review dates).
- **Planning from them.** When the tutor sets a session's goals it checks `practice.md` for weak spots that are due. The weak spots session starts from the due ones, and the start sheet shows how many are due.
- **Sessions.** Each session is saved as a note under `tutor/` with a summary, plus a log line in `MODULE.md`, and stays in Past sessions to reopen.
- **Timetable.** If your study folder has timetable blocks, a block starts the matching session type, and the tutor marks the block done when its work is finished.

Limits: it only logs if the module has a `practice.md` (otherwise the activity log says the result was not logged). Records are per module, with no profile across modules. It tracks weak spots and scores, not a separate list of strong areas. Only questions the tutor marks are logged, not free explanation. Tutor does not edit your timetable or plan weeks; for that use the `create-study-timetable` skill in claude-uni-workspace.

## Subject packs

A pack is a folder: `pack.json` (name, session types, where things are in your notes, timing) and `prompts/*.md` (the tutor's system prompt and one brief per session type). The core app knows nothing about any one subject; `packs/maths/` is the only pack built into `tutor.html`. Another subject needs a pack of prompt files, not code changes: [`packs/physics/`](packs/physics/README.md) is a short example you can copy. To make your own, copy it or build on it with `"extends": "maths"` and change only what differs. Format, placeholders and an example are in [packs/README.md](packs/README.md) and [packs/maths/README.md](packs/maths/README.md). `npm test` checks every shipped placeholder is one the app fills in and that the pack holds nothing personal.

## Your notes, and claude-uni-workspace

Tutor reads a study folder with one folder per module or course: `MODULE.md`, `chapters/`, `definitions/`, `lectures/`, `coursework/`, `flashcards/obsidian/`, `practice.md` (weak spots with review dates and attempts), optional proof tracker and tiers. Every path is configurable and every file optional. You do not need Obsidian: the files are plain Markdown, and the study folder can be any folder.

**Getting your materials in.** Give Claude Code your slides, PDFs, handouts, notes and past papers and have it convert them into Markdown inside the study folder. [docs/INSTALL.md](docs/INSTALL.md) has a ready-to-paste prompt and the note format Tutor expects.

**If you use claude-uni-workspace.** [claude-uni-workspace](https://github.com/Cassius2584/claude-uni-workspace) is my set of Claude Code skills and conventions for a uni year. You can attach Tutor to it in one step: in Tutor's start sheet, choose the workspace folder as your study folder. If `<folder>/timetable/blocks/` exists, Tutor also switches on the timetable adapter (`tutor.timetable: "obsidian-full-calendar"`), so your study blocks appear on the start sheet. Tutor also recognises the workspace layout and reads topics from `projects/`, and says "Linked to your vault" on the start sheet. The workspace has a `setup-tutor` skill ("set up the tutor") that does the whole setup, including converting your materials. The two share **file conventions, not code**: nothing in the workspace calls Tutor, and Tutor calls none of its skills. Several workspace outputs are what Tutor reads (`MODULE.md`, flashcard notes, `practice.md`, Full Calendar study blocks); some of what Tutor needs (a `chapters/` folder, a block-done script) the public workspace does not create. What matches, what needs a small config and what is manual is in [docs/UNI-WORKSPACE.md](docs/UNI-WORKSPACE.md). I have not run the two end to end against a fresh workspace.

## Requirements and manual install

Needs a Mac with the Claude desktop app and the [Claude Code](https://claude.com/claude-code) CLI signed in. Chrome is optional (for Claude's experimental voice), and Node 18+ is only for the tests and build scripts. The [quick setup](#quick-setup) above is the easy route; [docs/INSTALL.md](docs/INSTALL.md) has the manual steps and troubleshooting. In outline: publish `tutor.html` as your own Claude artifact, install it as a Mac app from the artifact menu (it asks for `full-access`, `menu-bar` and `shortcuts`), convert your course materials into Markdown in a study folder, create the profile, choose the folder on the first session, and optionally turn on a voice (see [Voice](#voice)). Without the Mac app the page still opens but cannot run the tutor: it shows "Mac offline".

## Privacy and safety

- **Your notes stay on your Mac** except what the tutor reads into a Claude request. The Tutor agent has read-only tools (`Read`, `Grep`, `Glob`) on your study folder and its own inbox. The app itself (not the model) writes the session note and log line. Claude Code's permission mode is `default`.
- **A second agent, the Librarian** (Haiku) also has `WebSearch` and `WebFetch`, so a question you ask it can reach the web.
- **Everything you type, photograph or write goes to Claude** through your own Claude Code login, under your account's terms. Board cards, chat, ink strokes and uploaded images are stored in the artifact's storage (which is what lets an iPad see the session); that is on Anthropic's side, not purely local.
- **Voice.** With the default (`none`) nothing is spoken or recorded. With Claude's experimental voice, the text Tutor speaks is spoken through Claude's platform and what you say is transcribed by Claude's dictation. With Google Chirp, speech and recordings go to Google Cloud Text-to-Speech and Speech-to-Text under your own project (see [docs/ADVANCED-VOICE.md](docs/ADVANCED-VOICE.md)); Google Cloud is not involved otherwise. The page loads the Figtree/Bricolage/JetBrains Mono fonts from Google Fonts and MathJax from cdnjs when it opens.
- **`full-access` is a broad permission:** the app can run processes and read files on your Mac (it starts the Claude CLI, the Google voice helper if you turn it on, can open a voice window in Chrome and, to turn Spotify/Music down while the tutor speaks, `osascript`). Read `tutor.html` before you publish it.
- The profile (`~/.config/crew-room/profile.json`) is outside the repo and git-ignored.

## Tests

```bash
npm test
```

Runs nine suites in Node, no browser: ink logic, timetable block parsing and session types, the Results note parser, kept-session bookkeeping, the pack and its prompts, the voice client, the first-run skill, and a check that the inlined agent-kit blocks match their source. `npm test` needs `../agent-kit` (or `node_modules/agent-kit`) at the pinned version, or the kit check fails. `node tests/voice.smoke.js` and `node tests/import.smoke.js` exercise the engine code against fake processes and a fake store. They are not part of `npm test`. There are no tests of the UI in a real browser, of the iPad, or of the voice helper with real audio.

## What is untested

- Other iPads and Pencils, iPad Safari, and the points listed under "Not checked" above. The author's own iPad and Pencil in the Claude app are used daily.
- Any subject other than maths is only lightly covered. The pack mechanism is tested and [`packs/physics/`](packs/physics/README.md) is a small example, but there is no fully written non-maths pack: other subjects get the maths prompts with your changes on top until someone writes one.
- Anyone else's study folder. The layout was built around one student's Obsidian vault and is configurable, but it is tested only against the shipped defaults. Converting slides and PDFs into the expected Markdown with Claude, as described in the install guide, is a path I have not run end to end with someone else's materials.
- Claude's voice: real Claude speech and dictation in the voice strip and in the corner window, the fn-fn shortcut (whether Chrome delivers fn to the page), the strip in the Claude desktop app's main window, the rate-limit retry, and whether the corner window keeps working when fully covered.
- Google Chirp with real audio (the helper is not covered by the test suite).
- Whether it teaches well. The prompts encode ideas about retrieval practice and hints; I have not measured learning.
- Windows, Linux and Intel Macs (voice ducking and the desktop app features are macOS-specific).

## About

I built Tutor for my own exam revision. I couldn't find a tool that turned my course materials into interactive tutoring sessions on top of an AI subscription I already had, so I made one, and I use it day to day, mostly for maths. I'm sharing it in case it helps other students, or gets people thinking about how AI can teach rather than just give answers. It is a personal project: feedback and ideas are welcome as GitHub issues. If you also use [claude-uni-workspace](https://github.com/Cassius2584/claude-uni-workspace), my set of Claude Code skills for a uni year, Tutor can attach to it (see above).

## Licence

MIT, see [LICENSE](LICENSE). `tutor.html` embeds Rough.js (MIT) and the Shantell Sans font (SIL OFL 1.1) via agent-kit; their notices are in [agent-kit's NOTICE](https://github.com/Cassius2584/agent-kit/blob/main/NOTICE).
