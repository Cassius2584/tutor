# Profile spec

Tutor loads one profile on startup from `~/.config/crew-room/profile.json`. The file is shared with [Crew Room](https://github.com/Cassius2584/crew-room) (same location, same top-level fields), it is generated on first run and never committed (`profile.json` is git-ignored). Fields Tutor does not use are kept as they are when Tutor saves. This is a spec, not code.

## Fields

| Field | Type | Default | Meaning |
|---|---|---|---|
| `name` | string | none | What Tutor calls you. Also the speaker tag on your messages |
| `about` | string | empty | One line about you, added to the prompts |
| `locale` | string | `en-GB` | Spelling and date style, e.g. `en-GB`, `en-US` |
| `claudePath` | string | empty | Path to the Claude CLI. If empty, auto-detected with `command -v claude` |
| `workspace` | string | `~/Library/Application Support/crew-room` | Where sessions, the inbox and working folders live. Shared with Crew Room, so the two apps' voices can take turns (`floor/`) |
| `packs` | string[] | `[]` | Folder paths of subject packs to load before the one shipped in `packs/` |
| `tutor.subject` | string | `maths` | Subject pack Tutor uses |
| `tutor.studyFolder` | string | empty (asked at first run) | Folder you pick on the first run; notes are found inside it |
| `tutor.timetable` | `none` \| adapter name | `none` | Optional timetable adapter; off by default |
| `tutor.timetableConfig` | object | `{}` | Adapter settings, e.g. blocks and done folders, the done.py command, the revision-plan path. Only used when `tutor.timetable` is `obsidian-full-calendar` |

## Example

```json
{
  "name": "Alex",
  "about": "Second-year student who likes worked examples.",
  "locale": "en-GB",
  "claudePath": "",
  "workspace": "~/Library/Application Support/crew-room",
  "packs": ["~/my-packs"],
  "tutor": {
    "studyFolder": "~/Documents/study",
    "timetableConfig": {},
    "timetable": "none",
    "subject": "maths"
  }
}
```
