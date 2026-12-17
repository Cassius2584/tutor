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
| `voice` | object | `{ "provider": "none" }` | Spoken voice and push-to-talk (see below). Shared by Crew Room and Tutor |
| `tutor.subject` | string | `maths` | Subject pack Tutor uses |
| `tutor.studyFolder` | string | empty (asked at first run) | Folder you pick on the first run; notes are found inside it |
| `tutor.voiceProvider` | `claude` \| `google-chirp` \| `none` | empty (use `voice.provider`) | Overrides `voice.provider` for Tutor only. Use it when the profile is shared with Crew Room, which reads `voice.provider` too and treats anything but `google-chirp` as off |
| `tutor.artifactUrl` | string | empty (asked on first use of Voice) | The `https://claude.ai/artifact/<id>` link of your own published Tutor artifact; anything else is ignored. Only the corner voice window needs it. The first Voice press without it opens the side panel with a field to paste it |
| `tutor.timetable` | `none` \| adapter name | `none` | Optional timetable adapter; off by default. Picking a study folder that has `timetable/blocks/` switches it to `obsidian-full-calendar` |
| `tutor.timetableConfig` | object | `{}` | Adapter settings, e.g. blocks and done folders, the done.py command, the revision-plan path. Only used when `tutor.timetable` is `obsidian-full-calendar` |

## Voice

`voice.provider` chooses how Tutor speaks and listens. `tutor.voiceProvider` overrides it for Tutor only.

| Value | Meaning |
|---|---|
| `none` (default) | No voice in the Mac app. Everything works with typing, photos and handwriting. Experimental: if you open your Tutor artifact's link in Chrome (or the Claude desktop app's main window) while the app runs, a voice strip using Claude's own voice appears above the message box when Claude's voice is offered there. Talk button, double-tap fn or Control+Option+M answer by voice (fn is unconfirmed; Control+Option+M is dependable) |
| `claude` | Same strip as `none`, plus the opt-in corner voice window that the installed app opens from its Voice button or menu bar item: a small Chrome window loading your own Tutor artifact (needs `tutor.artifactUrl`; `voice.browser` picks the browser). Not available on iPad |
| `google-chirp` | Google Cloud Chirp 3 HD through the agent-kit helper, under your own Google Cloud project; real voice in the Mac app and push-to-talk on ⌃⌥M. Needs billing enabled (free tier available). The voice strip is not shown, so two voices never speak at once. Setup is in [docs/ADVANCED-VOICE.md](../docs/ADVANCED-VOICE.md) |

The keys below apply to `google-chirp` only, except `voice.browser`, which is for the `claude` corner window (the helper itself is [agent-kit/voice](https://github.com/Cassius2584/agent-kit/tree/main/voice)). With `claude` or `none` the apps never start the helper.

| Key | Type | Default | Meaning |
|---|---|---|---|
| `voice.provider` | `none` \| `claude` \| `google-chirp` | `none` | See the table above. No Apple voices, `say` or speech synthesis are used anywhere |
| `voice.browser` | string | `Google Chrome` | `claude` corner window only: the browser the voice window opens in |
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
