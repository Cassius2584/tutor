# Install

## The easy way: set it up by chatting with Claude

You don't need a terminal or any coding. This is the same route as the [README's quick setup](../README.md#quick-setup).

1. **Install the [Claude desktop app](https://claude.com/download)** (Mac) and sign in with the account you use for Claude Code.
2. **Open the Code tab** (any folder is fine) and paste:

   > Install git if I don't have it, then clone github.com/Cassius2584/tutor into a new folder called tutor in my home folder, and tell me in plain words exactly where to click in the Claude app to start a new Code session in that folder.

   Claude checks for git and sets it up if needed (on a Mac, click **Install** in Apple's dialog), then downloads Tutor into `~/tutor`. No GitHub account is needed. It keeps the folder's hidden `.git` directory, which is how you get updates later.
3. **Start a new Code session in the `tutor` folder** (in the Code tab, start a new session and choose the `tutor` folder in your home folder when it asks which folder to work in). Claude loads the repo's `first-run` skill when a session starts there, so don't try to continue in the first session. Say **"set up the tutor"** (or just "hello").
4. **Follow along.** Claude does these in order, skips anything already done and waits where you need to click or approve something:
   - checks your Mac, Claude Code and (optionally) Chrome for voice;
   - asks what you are studying and whether you also use [claude-uni-workspace](https://github.com/Cassius2584/claude-uni-workspace);
   - helps you get your course materials, including from Moodle if your university uses it (you log in; Claude never types or sees your password);
   - converts them into Markdown notes in a study folder (default `~/study`);
   - publishes `tutor.html` as your own private Claude artifact, and you click **Install as Mac app** from its menu (it asks for `full-access`, `menu-bar` and `shortcuts`: Claude explains what that means first);
   - writes `~/.config/crew-room/profile.json` for you, merging into an existing one, never overwriting it;
   - walks you through your first session.

   Interrupted? Open a new session in `~/tutor` and say "set up the tutor" again.
5. **Updating.** Open a session in `~/tutor` and say "update Tutor". Claude downloads the latest version and, if you agree, publishes it as a new version of your artifact so the installed app updates.

I have followed the manual route below on one Mac only, and I have not run this guided route end to end with a new user. If you use claude-uni-workspace, its `setup-tutor` skill does the same job from inside the workspace: open a session there and say "set up the tutor" (see [UNI-WORKSPACE.md](UNI-WORKSPACE.md)).

## The manual route and reference

Sections 1 to 9 below are the reference the guided route follows, and the route for anyone who prefers to do it by hand or wants to work on the code. The route is the same for any subject: get your course materials into Markdown files in one folder, then point Tutor at it.

## 1. Prerequisites

- A Mac with the Claude desktop app, able to publish artifacts and install one as a Mac app.
- [Claude Code](https://claude.com/claude-code) installed and signed in (`claude` on your path, or set `claudePath` in the profile). Tutor starts it for you: Sonnet or Opus for the tutor, Haiku for the Librarian.
- Chrome, only if you want Claude's experimental voice (step 7). Without it Tutor still works as text and handwriting.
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

Open Claude Code and paste this, with your own paths and module (the guided route above does this step for you):

```text
I use a tutor app that reads Markdown files in this folder. Convert my course materials into notes for it.

Materials: ~/Downloads/<module-materials> (PDFs, slides, handouts, past papers)
Module: <CODE> <title>

Create <CODE>-<short-name>/ with:
- MODULE.md: front matter (kind: module, code, title, credits, assessment; leave out any the materials don't state), a short description of the course, and a ## Log section.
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
  "voice": { "provider": "none" }
}
```

`tutor.artifactUrl` must be a `https://claude.ai/artifact/<id>` link; anything else is ignored. It is only needed for the corner voice window (step 7); the first Voice press without it opens the side panel with a field to paste the link and a Save button. Tutor asks for the study folder at your first session; the side panel's "Notes and timetable" section has a Choose study folder button.

## 6. Choose your study folder

Start a session. Tutor shows a folder picker; choose the study folder from step 4 (or use Choose study folder in the side panel's "Notes and timetable" section). It is saved as `tutor.studyFolder`, and each folder inside it is offered as a topic. With an empty folder you can still have free chats. If the folder is a claude-uni-workspace vault, Tutor reads topics from `projects/`, turns on the timetable adapter when `timetable/blocks/` exists (logged) and shows "Linked to your vault" on the start sheet.

## 7. Voice (optional)

Tutor works without voice. There are three tiers; the full description is in the [README](../README.md#voice).

**No voice (default).** `voice.provider` is `none`. Nothing to do.

**Google Chirp: the recommended route for real voice.** Needs a Google Cloud project with billing enabled, gcloud and the agent-kit helper; within the free tier it costs nothing, but billing must be on. Follow [ADVANCED-VOICE.md](ADVANCED-VOICE.md), then set `voice.provider` to `google-chirp`. Push-to-talk is ⌃⌥M.

**Claude's voice: experimental.** No setup beyond Claude.

1. With the installed app running, open your Tutor artifact's link in Chrome (or in the Claude desktop app's main window).
2. When Claude's voice is offered there, a voice strip appears above the message box. It shows whenever the voice provider is `none` or `claude`, and not with `google-chirp`. Sign in to claude.ai in that Chrome if asked and allow the microphone.
3. Press **Start voice**. Answer with the **Talk** button, by tapping **fn** twice, or with Control+Option+M. Control+Option+M is the dependable key: I have not confirmed Chrome passes fn to the page, and macOS can use double-fn for its own Dictation or emoji picker (change that setting if it clashes). **Stop** turns it off.
4. It is Claude's own platform feature, so it can rate-limit (Tutor retries a line a few times), it needs the page open and visible, and it is not offered on iPad or in Safari. Space no longer toggles Talk.

*Corner window instead.* To have the voice outside the browser, set `voice.provider` (or `tutor.voiceProvider`, which overrides it for Tutor only) to `claude` and `tutor.artifactUrl` to your artifact's link. The **Voice** button next to Mute, or "Voice window (Claude's voice)" in the menu bar item, opens a small Chrome window in the bottom-left corner of the main screen. Keep it open and visible; I have not confirmed it keeps working when fully covered. The **Turn off** button, the Voice button or the menu item closes it, and `voice.browser` changes the browser. I have checked the placement in real Chrome and the rest with fakes, not yet real Claude speech and dictation in it.

## 8. iPad

Open the same artifact on the iPad while the Mac app is running. See [IPAD.md](IPAD.md); the author uses this daily with an Apple Pencil in the Claude app.

## 9. Troubleshooting

- *Status says "Mac offline":* the Mac app is not running or its heartbeat is stale (over 15 s).
- *Nothing starts / "claude couldn't start":* check `claude` runs in a normal terminal, or set `claudePath`. The in-app log (menu, Log) shows the error.
- *No topics on the start sheet:* the study folder has no module folders in it, or you picked a folder one level too deep. A claude-uni-workspace vault (a `projects/` folder plus `timetable/blocks/` or `projects/DEADLINES.md`) is recognised automatically; pick the vault root (see [UNI-WORKSPACE.md](UNI-WORKSPACE.md)).
- *The Results button is missing for a topic:* the topic has no `chapters/` folder, or its notes lack the `> [!def]` and `> [!thm]` cards.
- *No voice strip, or Claude's voice stopped:* the page has to be open and visible in Chrome, you have to be signed in to claude.ai, and the provider must be `none` or `claude` (not `google-chirp`). It can also be rate-limited; wait and press Start voice again. For the corner window, check `tutor.artifactUrl` is your own artifact's link. Typing always works.
- *A pack was ignored:* a missing prompt or bad path is logged and the built-in maths pack is used.
- *`npm test` fails the kit check:* your `../agent-kit` is at a different version from `kit.lock`. Check out the tag in `kit.lock`, or run `npm run embed`.
