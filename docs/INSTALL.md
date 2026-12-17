# Install

Pre-release. These steps are what the code expects; I have followed them on one Mac only. The route is the same for any subject: get your course materials into Markdown files in one folder, then point Tutor at it.

If you use [claude-uni-workspace](https://github.com/Cassius2584/claude-uni-workspace), its `setup-tutor` skill does steps 3 to 6 for you: open a Claude Code session in the workspace and say "set up the tutor". See [UNI-WORKSPACE.md](UNI-WORKSPACE.md).

## 1. Prerequisites

- A Mac with the Claude desktop app, able to publish artifacts and install one as a Mac app.
- [Claude Code](https://claude.com/claude-code) installed and signed in (`claude` on your path, or set `claudePath` in the profile). Tutor starts it for you: Sonnet or Opus for the tutor, Haiku for the Librarian.
- Chrome, for the voice window (step 7). Without it Tutor still works as text and handwriting.
- Your course materials: lecture slides, PDFs, handouts, your own notes, problem sheets, past papers.
- Node 18+ only if you want to run the tests or rebuild.

## 2. Get the code

```bash
git clone https://github.com/Cassius2584/tutor.git
cd tutor
```

To run `npm test` or `npm run embed`, clone [agent-kit](https://github.com/Cassius2584/agent-kit) next to it (`../agent-kit`, at the tag in `kit.lock`); `tutor.html` itself needs nothing else.

## 3. Publish and install

Publish `tutor.html` as your own Claude artifact (ask Claude in the desktop app to publish the file), open it, and install it as a Mac app from the artifact's menu. It asks for the `full-access`, `menu-bar` and `shortcuts` permissions (declared in the manifest at the top of the file). Read what `full-access` means in the [README](../README.md#privacy-and-safety) first. Copy the artifact's claude.ai link: you need it for the profile and the voice window.

## 4. Convert your materials to Markdown

Tutor reads Markdown files; it does not read PDFs or slides itself. Make one study folder (anywhere, for example `~/study`) with one folder per module or course, and have Claude Code convert your materials into it.

```
~/study/
└── <CODE>-<short-name>/
    ├── MODULE.md        what the course is and how it is assessed; its title: line names it on the start sheet
    ├── chapters/        one note per chapter: every definition, result, example and proof
    ├── lectures/        one file per week, if you want a lecture log
    ├── coursework/      problem sheets, past papers, solutions
    └── resources/       the original PDFs and slides
```

Every folder and file is optional; a missing one only switches that feature off. The layout is configurable (`studyLayout` in a pack, see [packs/README.md](../packs/README.md)).

Open Claude Code in the study folder and paste this, with your own paths and module:

```text
I use a tutor app that reads Markdown files in this folder. Convert my course materials into notes for it.

Materials: ~/Downloads/<module-materials> (PDFs, slides, handouts, past papers)
Module: <CODE> <title>

Create <CODE>-<short-name>/ with:
- MODULE.md: front matter (kind: module, code, title, credits, assessment), a short description of the course, and a ## Log section.
- chapters/ch<N>-<topic>.md: one note per chapter. Keep every definition, theorem, method and worked example, in the author's order. Do not summarise anything away. Start each note with a "# Ch<N> <title>" heading. Under "##" section headings, give each result a "### Name" heading followed straight away by a card:
  > [!def] Definition 1.1   for definitions
  > [!thm] Theorem 1.2      for theorems, lemmas, propositions
  > [!test] ...             for a statistical test or method
  > [!topic] ...            for anything else
  Put worked examples inside the card as a nested "> > [!eg]" box, and fold proofs as a nested "> > [!proof]- Proof". Write maths as LaTeX: display equations with $$ alone on their own lines, inline with $...$.
- coursework/: problem sheets and past papers as Markdown, solutions in a separate file.
- resources/: copy the original PDFs and slides here unchanged.

Ask before overwriting any existing file. Put any questions the source has at the end of the chapter under "## Self-test". Leave out anything you cannot read instead of guessing it. When done, list what you converted, what you skipped and why, and anything that looked wrong in the source (scanned pages, missing symbols).
```

Check a chapter or two against the original before trusting the rest; scanned pages and handwriting are where conversion goes wrong. I have not run this prompt end to end with someone else's materials.

## 5. Profile

On first run Tutor creates `~/.config/crew-room/profile.json` (spec: [shared/profile.md](../shared/profile.md)); the file is shared with Crew Room. The keys you will want:

```json
{
  "name": "Alex",
  "locale": "en-GB",
  "tutor": {
    "studyFolder": "~/study",
    "artifactUrl": "https://claude.ai/...your own Tutor artifact link...",
    "timetable": "none"
  },
  "voice": { "provider": "claude" }
}
```

`tutor.artifactUrl` must be a `https://claude.ai/artifact/<id>` link; anything else is ignored. The first time you press Voice without it, the side panel opens with a field to paste the link and a Save button. Tutor asks for the study folder at your first session; the side panel's "Notes and timetable" section has a Choose study folder button.

## 6. Choose your study folder

Start a session. Tutor shows a folder picker; choose the study folder from step 4 (or use Choose study folder in the side panel's "Notes and timetable" section). It is saved as `tutor.studyFolder`, and each folder inside it is offered as a topic. With an empty folder you can still have free chats. If the folder is a claude-uni-workspace vault, Tutor reads topics from `projects/`, turns on the timetable adapter when `timetable/blocks/` exists (logged) and shows "Linked to your vault" on the start sheet.

## 7. Turn on voice

Press **Voice** in the app (next to Mute) or use "Voice window (Claude's voice)" in the menu bar item. Tutor opens a small Chrome window in the bottom-left corner of the main screen at your artifact link. Claude's voices and dictation work only in a normal browser tab of claude.ai, not inside an installed-app window, which is why the window exists. I have checked that the window opens, replies are spoken, Talk and Space start dictation and closing works, using fakes in a browser and real Chrome window placement. I have not yet checked real Claude speech and dictation in that window.

- Sign in to claude.ai in that Chrome if it asks, and allow the microphone when Chrome asks.
- **Pinned in the page (best with a full-screen board):** open your Tutor artifact's link in Chrome while the installed app is running. When Claude's voice is offered there, the voice sits in a slim strip above the message box, always visible with the board, so there is no separate window. Press **Start voice** once; **Talk** (or Space) answers by voice and **Stop** turns it off. The installed app keeps running the tutor in the background. Safari and the iPad do not offer Claude's voice, so they show no strip.
- Leave the window open and not minimised. It can sit behind other windows; I have not confirmed it keeps working when fully covered. Keep it where you can see it, and if it stops, bring it forward.
- Talk with the window's **Talk** button, or Space while the window is focused.
- Close it with Voice again, the menu bar item or the window's **Turn off** button. The browser defaults to Google Chrome; `voice.browser` changes it. Set `voice.provider` to `none` for text only.
- Not available on iPad.

Advanced: [your own voice provider](ADVANCED-VOICE.md) (Google Cloud).

## 8. iPad

Open the same artifact on the iPad while the Mac app is running. See [IPAD.md](IPAD.md); this is untested on a real iPad.

## 9. Troubleshooting

- *Status says "Mac offline":* the Mac app is not running or its heartbeat is stale (over 15 s).
- *Nothing starts / "claude couldn't start":* check `claude` runs in a normal terminal, or set `claudePath`. The in-app log (menu, Log) shows the error.
- *No topics on the start sheet:* the study folder has no module folders in it, or you picked a folder one level too deep. A claude-uni-workspace vault (a `projects/` folder plus `timetable/blocks/` or `projects/DEADLINES.md`) is recognised automatically; pick the vault root (see [UNI-WORKSPACE.md](UNI-WORKSPACE.md)).
- *The Results button is missing for a topic:* the topic has no `chapters/` folder, or its notes lack the `> [!def]` and `> [!thm]` cards.
- *The voice window did nothing or stopped:* check `tutor.artifactUrl` is your own artifact's link, you are signed in to claude.ai in Chrome, and the window is open and visible. If it still fails, set `voice.provider` to `none`.
- *A pack was ignored:* a missing prompt or bad path is logged and the built-in maths pack is used.
- *`npm test` fails the kit check:* your `../agent-kit` is at a different version from `kit.lock`. Check out the tag in `kit.lock`, or run `npm run embed`.
