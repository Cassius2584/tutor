# Tutor and claude-uni-workspace

[claude-uni-workspace](https://github.com/Cassius2584/claude-uni-workspace) is a set of Claude Code skills and note conventions for a university year (Obsidian vault, `projects/<CODE>-<name>/MODULE.md`, deadlines, flashcards, exam practice, a study timetable). Tutor is a separate app. **They share file formats, not code:** no workspace skill calls Tutor and Tutor runs none of them. Checked by reading both repos; I have not run them together on a fresh workspace.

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

1. **Layout root.** The maths pack expects topic folders directly inside your study folder. The workspace puts them under `projects/`. Use a pack that extends maths:
   ```json
   { "extends": "maths", "subject": "uni-maths", "studyLayout": { "root": "projects" } }
   ```
   in a folder listed in your profile's `packs`, with `tutor.subject` set to `uni-maths` and `tutor.studyFolder` set to the workspace root. Folders starting `_` (the templates) are skipped; `EXAMPLE-…` is not, so remove it or set `studyLayout.topicPattern`.
2. **Timetable.** Set `tutor.timetable` to `obsidian-full-calendar`. Defaults assume `timetable/blocks`, `timetable/done`, `timetable/done.py` and `timetable/revision-plan.md` under the study folder; override with `tutor.timetableConfig`.

## What is manual or missing

- **`chapters/` notes.** Tutor's Results panel and the "learn", "proofs" and consolidate sessions assume one note per chapter with Obsidian callouts (`> [!def]`, `[!thm]`, `[!test]` for methods, `[!eg]`). The public workspace creates `lectures/` notes, not `chapters/` notes. Without a `chapters/` folder a topic is not treated as a maths topic: the Results button stays hidden and timetable blocks for it are not offered. These notes come from my private vault's conventions; the format is parsed by `parseResults` in `tutor.html` and tested in `tests/results.test.js`.
- **Marking blocks done.** Tutor runs `<python> timetable/done.py list` and `… done <slug> [date]`. The public workspace has `timetable.py` (checks and summarises the plan) but no `done.py`. To use block-done you must supply a script that prints open blocks as `[ ] <slug> <title> (<type>)` and marks one done. Without it, sessions still run; the block is simply never ticked.
- **Proof tracker, proof moves, derivation tiers.** Optional files from my own vault; the workspace does not create them. The proof sessions work without them.
- **Course codes.** Block titles are matched with `[A-Z]{2}\d{5}` (e.g. `MA30001`). Other code formats are not recognised in timetable titles.
- **Nothing triggers Tutor.** You open it, pick the module and start. Saving a session writes a note and a log line; the workspace's weekly review does not yet read those.

## Shared profile

Tutor reads `~/.config/crew-room/profile.json`, the same file as Crew Room; the workspace does not use it. Tutor's keys are `tutor.subject`, `tutor.studyFolder`, `tutor.timetable`, `tutor.timetableConfig`, plus `name`, `about`, `locale`, `packs`, `voice`. See [shared/profile.md](../shared/profile.md).
