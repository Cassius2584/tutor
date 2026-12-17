# Tutor and claude-uni-workspace

[claude-uni-workspace](https://github.com/Cassius2584/claude-uni-workspace) is a set of Claude Code skills and note conventions for a university year (Obsidian vault, `projects/<CODE>-<name>/MODULE.md`, deadlines, flashcards, exam practice, a study timetable). Tutor is a separate app. **They share file formats, not code:** no workspace skill calls Tutor and Tutor runs none of them. Checked by reading both repos; I have not run them together on a fresh workspace.

## Attaching Tutor to your workspace

In Tutor's start sheet, choose the workspace folder as your study folder. If `<folder>/timetable/blocks/` exists, Tutor switches on the timetable adapter (`tutor.timetable: "obsidian-full-calendar"`) by itself (it is logged), so today's study blocks appear on the start sheet. Tutor also recognises the workspace layout and reads topics from `projects/`. The side panel's "Notes and timetable" section has a Choose study folder button and explains this, and the start sheet shows a one-line "Linked to your vault" note. One thing still needs doing: converting your slides and PDFs into `chapters/` notes (below). The workspace's `setup-tutor` skill does that when you say "set up the tutor" in a Claude Code session in the workspace; it also writes the profile and walks you through publishing and installing the app.

What the public workspace creates: `projects/<CODE>-<name>/MODULE.md`, `lectures/`, `coursework/`, `resources/`, `assessments/`, `timetable/blocks/` and `TIMETABLE.md`, and with the optional skills `flashcards/obsidian/` and `practice.md`. What it does not create: `chapters/` notes, `timetable/done.py`, `timetable/revision-plan.md`, a proof tracker or tiers for proofs you have not asked for.

## What lines up

| Workspace produces | Tutor reads | Notes |
|---|---|---|
| `projects/<CODE>-<name>/MODULE.md` | `overview` (`MODULE.md`): read first; its `title:` front-matter names the topic; Tutor appends a line to `## Log` when a session is saved | |
| `flashcards/obsidian/` (create-flashcards, one note per chapter) | the Flashcard quiz session | card format `front / ? / back` is what the quiz prompt expects |
| `practice.md` with `## Weak spots` and `## Attempts` tables (exam-practice) | weak-spots session, due-for-review count on the start sheet, log of quizzes and marked questions | both sides write the same tables |
| `<label>-tiers.md`, e.g. `proof-tiers.md` (create-flashcards) | which proofs to reproduce | |
| `timetable/blocks/*.md`, Full Calendar "Full Note" blocks titled `Study - <CODE> - <task>` (create-study-timetable) | Timetable start sheet: today's blocks, the session type from the task text | `tutor.timetable: "obsidian-full-calendar"` |
| `lectures/`, `coursework/`, `resources/` | read as needed | |

## What needs configuring

1. **Layout root.** Nothing to set. If the pack's `studyLayout.root` is empty and the study folder has `projects/` plus either `timetable/blocks/` or `projects/DEADLINES.md`, Tutor recognises a claude-uni-workspace vault and reads topics from `projects/`. Folders starting `_` (the templates) are skipped; `EXAMPLE-…` is not, so remove it or set `studyLayout.topicPattern`.
2. **Timetable.** `tutor.timetable` is `obsidian-full-calendar`: switched on automatically when you pick a folder that has `timetable/blocks/`, or set it yourself. Defaults assume `timetable/blocks`, `timetable/done`, `timetable/done.py` and `timetable/revision-plan.md` under the study folder; override with `tutor.timetableConfig`. The public workspace has neither `done.py` nor `revision-plan.md`; at startup Tutor switches off whatever is missing (it logs a line), so there is nothing to configure.

## What is manual or missing

- **`chapters/` notes.** The `setup-tutor` skill converts your materials into these. Tutor's Results panel and the "learn", "proofs" and consolidate sessions assume one note per chapter with Obsidian callouts (`> [!def]`, `[!thm]`, `[!test]` for methods, `[!eg]`). The public workspace's own skills create `lectures/` notes, not `chapters/` notes. Without a `chapters/` folder a topic is not treated as a maths topic: the Results button stays hidden and timetable blocks for it are not offered. The format comes from my private vault's conventions; it is parsed by `parseResults` in `tutor.html` and tested in `tests/results.test.js`.
- **Marking blocks done.** Tutor runs `<python> timetable/done.py list` and `… done <slug> [date]`. The public workspace has `timetable.py` (checks and summarises the plan) but no `done.py`. To use block-done you must supply a script that prints open blocks as `[ ] <slug> <title> (<type>)` and marks one done. Without a done script, blocks can't be marked done from Tutor: it simply doesn't offer it, and sessions run as normal. The same goes for a missing `revision-plan.md` (no revision-plan prompt) or study-method note.
- **Proof tracker, proof moves, derivation tiers.** Optional files from my own vault; the workspace does not create them. The proof sessions work without them.
- **Course codes.** Block titles are matched with `[A-Z]{2}\d{5}` (e.g. `MA30001`). Other code formats are not recognised in timetable titles.
- **Nothing triggers Tutor.** You open it, pick the module and start. Saving a session writes a note and a log line; the workspace's weekly review does not yet read those.

## Shared profile

Tutor reads `~/.config/crew-room/profile.json`, the same file as Crew Room; the workspace does not use it. Tutor's keys are `tutor.subject`, `tutor.studyFolder`, `tutor.artifactUrl`, `tutor.voiceProvider` (overrides `voice.provider` for Tutor only; the default is `none`, no voice), `tutor.timetable`, `tutor.timetableConfig`, plus `name`, `about`, `locale`, `packs`, `voice`. See [shared/profile.md](../shared/profile.md).
