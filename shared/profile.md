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
| `voice` | object | `{ "provider": "none" }` | Optional spoken voice and push-to-talk (see below). Text only unless `provider` is set. Shared by Crew Room and Tutor |
| `tutor.subject` | string | `maths` | Subject pack Tutor uses |
| `tutor.studyFolder` | string | empty (asked at first run) | Folder you pick on the first run; notes are found inside it |
| `tutor.timetable` | `none` \| adapter name | `none` | Optional timetable adapter; off by default |
| `tutor.timetableConfig` | object | `{}` | Adapter settings, e.g. blocks and done folders, the done.py command, the revision-plan path. Only used when `tutor.timetable` is `obsidian-full-calendar` |

## Voice

Voice is an optional add-on. With `provider` `none` (the default, and the same as leaving `voice` out) the apps stay text-only and never start the voice helper. Setup, gcloud, the APIs, billing and the free tiers are in [docs/INSTALL.md](../docs/INSTALL.md#voice-optional); the helper itself is [agent-kit/voice](https://github.com/Cassius2584/agent-kit/tree/main/voice).

| Key | Type | Default | Meaning |
|---|---|---|---|
| `voice.provider` | `none` \| `google-chirp` | `none` | `none` is text only. `google-chirp` speaks through the helper with Google Chirp 3 HD, using your own Google Cloud project. No Apple voices, `say` or speech synthesis are used anywhere |
| `voice.helper` | string | `~/Library/Application Support/agent-kit/voice/helper` | Path to the helper script (from `voice/setup.sh`). If nothing is there, the app stays text-only and says so in its log |
| `voice.config` | string | `~/Library/Application Support/agent-kit/voice/config.json` | The helper's config file (gcloud configuration, project, STT). Not secrets: no keys go in it |
| `voice.defaultVoice` | string | empty | The voice for a speaker with no `cast` entry, for example `en-GB-Chirp3-HD-Puck`. Empty means the helper's own default |
| `voice.cast` | object | `{}` | Voice per speaker, keyed by lower-case role id: `{ "atlas": "en-IN-Chirp3-HD-Iapetus", "forge": "en-US-Chirp3-HD-Achird" }` for Crew Room (`forge2` and the other instances use `forge`), and `tutor` for Tutor |
| `voice.lines.sessionStart` | string | empty | Tutor only. Spoken when a Tutor session starts. Empty (the default) means nothing is said |
| `voice.lines.sessionEnd` | string | empty | Tutor only. Spoken when a Tutor session ends. Empty means nothing is said |

```json
{
  "voice": {
    "provider": "google-chirp",
    "defaultVoice": "en-GB-Chirp3-HD-Puck",
    "cast": { "atlas": "en-IN-Chirp3-HD-Iapetus", "forge": "en-US-Chirp3-HD-Achird", "tutor": "en-GB-Chirp3-HD-Sulafat" },
    "lines": { "sessionStart": "placeholder: your own start line", "sessionEnd": "placeholder: your own end line" }
  }
}
```

The two apps keep each other's `voice` keys intact when they save the profile.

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
