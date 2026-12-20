# Packs

A pack tells Tutor what it is teaching: the prompts, the session types and where your notes live. The core app knows nothing about any one subject, so Tutor works for any subject that has a pack. `packs/maths/` is the only pack built into the app; [its README](maths/README.md) explains how to make your own, and [`packs/physics/`](physics/README.md) is a short example of one built on it (a folder to copy, not built in).

## Which pack loads

Tutor reads `~/.config/crew-room/profile.json` (spec in [shared/profile.md](../shared/profile.md)) when the Mac app starts. These fields matter here:

| Field | Meaning |
|---|---|
| `tutor.subject` | The pack to use. Default `maths` |
| `packs` | Folders to look in first. Each is either a pack itself, or holds a `<subject>/` pack folder |
| `name`, `about`, `locale` | Fill `{{name}}`, `{{about}}` and the spelling in the prompts. With no name, messages are tagged `[You · …]` |
| `claudePath` | The Claude CLI. Empty means `command -v claude` |
| `workspace` | Where sessions, the inbox and agent working folders live. Default `~/Library/Application Support/crew-room` |
| `tutor.studyFolder` | The folder holding your course materials as Markdown (see [INSTALL.md](../docs/INSTALL.md#4-convert-your-materials-to-markdown)). Asked on the first session (a folder picker), then saved here |
| `tutor.timetable` | `none` (default) or `obsidian-full-calendar` |
| `tutor.timetableConfig` | Optional overrides for the timetable paths (see below) |

If no folder in `packs` has a matching pack, the copy inside `tutor.html` is used (only `maths` is built in, so another subject needs its folder in `packs`, or the app falls back to maths). That copy is generated from `packs/maths` by `node scripts/embed-pack.js` (run it after editing it; `npm test` fails if it is stale). Other folders under `packs/` are examples and are not embedded.

## Pack format

```
my-pack/
├── pack.json
└── prompts/
    ├── tutor.md                 the Tutor's system prompt (required)
    ├── librarian.md             the Librarian's system prompt (required)
    ├── mode-<id>.md             one per session type (mode-open.md is required)
    ├── opener-open.md           the first message of an open session
    ├── opener-session.md        the first message of any other session
    └── partial-*.md             pieces the mode prompts include (maths: proof rules)
```

### pack.json

| Key | Meaning |
|---|---|
| `name` | Shown in the UI and substituted for `{{subject}}` |
| `subject` | Short id, matches `tutor.subject`. Defaults to `name` |
| `topicWord` | What one folder of notes is called on the start sheet: `module`, `course`, `topic` |
| `modes[]` | Session types: `id`, `label`, `blurb`, `model` (`sonnet`, `opus` or empty: the suggested model), `enabled`. A mode needs `prompts/mode-<id>.md`; `open` must exist and can't be disabled |
| `studyLayout` | Where things are, relative to one topic folder (see below) |
| `defaultPerMark`, `perMark` | Minutes per mark in timed papers: a default, and a map from topic code to minutes |
| `variants[]` | `{ "mode", "prompt", "when": { "code": ["AB1"], "folderMatch": "^AB" } }`: use another prompt file for a mode when the topic matches. The first match wins; a variant with no `when` never applies |
| `blockModes[]` | Which session type a timetable block runs as: `{ "match": "lab (report\|write-?up)", "mode": "lab" }`. `match` is a regular expression, tested case-insensitively against the block's task text (the part of the title after the topic code). The first match wins and the list is checked before the built-in maths rules, which still apply to anything it doesn't match. An invalid regular expression, or a mode that doesn't exist or is disabled, is ignored with a warning |
| `ui` | Words in the app: `messagePlaceholder` (the hint in the message box) and `emptyText` (shown on the empty board before a session). Strings of at most 300 characters; anything omitted gets a neutral default |
| `timetable` | Per-adapter path defaults (see below) |
| `extends` | The id of another pack to build on. Your `pack.json` fields override the base's (modes by id, `studyLayout` and `perMark` key by key, `variants` and `blockModes` ahead of the base's, `ui` key by key) and your prompt files replace the base's by name |

### studyLayout

The study folder you pick holds one folder per topic. `root` is an optional extra folder between them (`"projects"`). Everything else is a path inside a topic folder, and every one is optional: a missing file just switches that feature off for that topic.

`topicPattern` (regular expression, optional) limits which folders are offered as topics. The keys are `overview`, `chapters`, `definitions`, `lectures`, `coursework`, `resources`, `flashcards`, `practice` (weak spots and attempts tables), `proofTracker`, `proofMoves`, `proofTiers`, `derivationTiers`, `sessions` (where saved session notes go) and `concepts` (a folder in the study folder, not the topic folder; empty means none).

### Prompt placeholders

Templates use `{{name}}`, and `{{#if x}}…{{else}}…{{/if}}` (nestable; `{{#if !x}}` negates). An unknown name renders as nothing.

| Placeholder | Value |
|---|---|
| `name`, `names`, `speaker`, `about`, `english` | From the profile: the name (or "the student"), its possessive, the message tag name, the about line, "UK English" or similar |
| `subject`, `topicWord`, `studyFolder` | Pack name, pack word, the study folder |
| `hasNotes`, `P`, `code`, `moduleTitle`, `topic`, `hasTracker` | Whether the session has a notes folder, its absolute path, and the session's details |
| every `studyLayout` key | The relative name, e.g. `{{chapters}}` |
| `conceptsDir` | Absolute path of the concepts folder, or empty |
| `timetable`, `revisionPlan`, `studyMethod` | Whether a timetable adapter is on, and the two files it names (empty if unset) |
| `perMark`, `modeLabel`, `blockTask`, `multiTopic` | Timing, session type name, the block's task, whether the block names several topics |
| mode prompts only: `stageText`, `hasStages`, `proofRules` | Proof stages named by the block, and the rendered `partial-proof-rules` (with a tracker) or `partial-proof-rules-notracker` |
| `tutor.md` only: `modeBrief` | The rendered mode prompt |

`tests/tutor-pack.test.js` checks every placeholder a shipped prompt uses is one of these.

## Timetable (optional)

With `tutor.timetable: "none"` (the default) the start sheet offers a topic folder or a free chat, and nothing reads a timetable. `obsidian-full-calendar` reads Full Calendar notes and marks blocks done through a script. Its paths come from the pack's `timetable["obsidian-full-calendar"]`, overridden by `tutor.timetableConfig`, and are relative to the study folder unless absolute:

| Key | Default | Meaning |
|---|---|---|
| `dir`, `blocks`, `done` | `timetable`, `blocks`, `done` | Folders of block notes (open, finished) |
| `doneScript`, `python` | `timetable/done.py`, `python3` | Run as `<python> <doneScript> list` and `… done <slug> [date]` |
| `revisionPlan` | `timetable/revision-plan.md` | A checklist the finished block ticks. Empty switches it off |
| `studyMethod` | empty | A note describing your proof method; named in proof sessions |
