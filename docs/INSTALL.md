# Install

Pre-release. These steps are what the code expects; I have followed them on one Mac only.

## 1. Prerequisites

- A Mac with the Claude desktop app, able to publish artifacts and install one as a Mac app.
- [Claude Code](https://claude.com/claude-code) installed and signed in (`claude` on your path, or set `claudePath` in the profile). Tutor starts it for you: Sonnet or Opus for the tutor, Haiku for the Librarian.
- Node 18+ if you want to run the tests or rebuild.

## 2. Get the code

```bash
git clone https://github.com/Cassius2584/tutor.git
cd tutor
```

To run `npm test` or `npm run embed`, clone [agent-kit](https://github.com/Cassius2584/agent-kit) next to it (`../agent-kit`, at the tag in `kit.lock`); `tutor.html` itself needs nothing else.

## 3. Publish and install

Publish `tutor.html` as your own Claude artifact (ask Claude in the desktop app to publish the file), open it, and install it as a Mac app from the artifact's menu. It asks for the `full-access`, `menu-bar` and `shortcuts` permissions (declared in the manifest at the top of the file). Read what `full-access` means in the [README](../README.md#privacy-and-safety) first.

## 4. Profile and first session

On first run Tutor creates `~/.config/crew-room/profile.json` (spec: [shared/profile.md](../shared/profile.md)); it is shared with Crew Room. Set at least `name`. Start a session: Tutor asks for your study folder with a folder picker and saves it as `tutor.studyFolder`. With an empty folder you can still have free chats.

## 5. Subject pack and notes

The shipped maths pack works with an empty folder. To have it read your notes, see [packs/README.md](../packs/README.md) and, if you use claude-uni-workspace, [UNI-WORKSPACE.md](UNI-WORKSPACE.md).

## 6. iPad

Open the same artifact on the iPad while the Mac app is running. See [IPAD.md](IPAD.md); this is untested on a real iPad.

## 7. Troubleshooting

- *Status says "Mac offline":* the Mac app is not running or its heartbeat is stale (over 15 s).
- *Nothing starts / "claude couldn't start":* check `claude` runs in a normal terminal, or set `claudePath`. The in-app log (menu, Log) shows the error.
- *A pack was ignored:* a missing prompt or bad path is logged and the built-in maths pack is used.
- *`npm test` fails the kit check:* your `../agent-kit` is at a different version from `kit.lock`. Check out the tag in `kit.lock`, or run `npm run embed`.

## Voice (optional)

Voice is an add-on. The default is text only: with `voice.provider` set to `none` (or left out of the profile) Tutor never starts the voice helper, speaks nothing and records nothing. There is no floating window: voice is in the Tutor window.

### 1. Set up the helper

The helper is a small background process in [agent-kit](https://github.com/Cassius2584/agent-kit) (`voice/`). It streams Google Cloud Text-to-Speech (Chirp 3 HD voices) and sends push-to-talk recordings to Google Speech-to-Text, all under your own Google Cloud project.

1. Install the tools: `brew install sox` (records the mic) and the [Google Cloud CLI](https://cloud.google.com/sdk/docs/install).
2. From your agent-kit folder run `voice/setup.sh` once. It builds the helper's own Python environment, so nothing else on your Mac changes.
3. Use a separate gcloud configuration, so your normal one is untouched:
   `gcloud config configurations create tts && gcloud auth login && gcloud config set project YOUR_PROJECT`
4. Enable the two APIs on that project, and link billing to it (both APIs need billing enabled, even inside the free tier; [billing console](https://console.cloud.google.com/billing)):
   `gcloud services enable texttospeech.googleapis.com speech.googleapis.com --project YOUR_PROJECT`
5. Write the helper's config at `~/Library/Application Support/agent-kit/voice/config.json`:

```json
{
  "provider": "google-chirp",
  "gcloudConfig": "tts",
  "projectId": "YOUR_PROJECT",
  "defaultVoice": "en-GB-Chirp3-HD-Puck",
  "stt": { "enabled": true, "model": "chirp_3", "location": "us", "languageCode": "en-GB" }
}
```

6. Check it: `voice/status`, then `voice/say "Hello" --voice en-GB-Chirp3-HD-Puck`. The helper never enables an API or turns billing on for you.

Free tiers (check current pricing before relying on them): Chirp 3 HD gets 1 million characters a month free ([Text-to-Speech pricing](https://cloud.google.com/text-to-speech/pricing)); Speech-to-Text gets 60 minutes a month free ([Speech-to-Text pricing](https://cloud.google.com/speech-to-text/pricing)). Past that you pay Google directly.

### 2. Turn it on in the profile

Add a `voice` section to `~/.config/crew-room/profile.json` (the keys are in [shared/profile.md](../shared/profile.md)): set `provider` to `google-chirp`, and optionally `helper` (default `~/Library/Application Support/agent-kit/voice/helper`; point it at `<agent-kit>/voice/helper` if you run the helper from the clone), `config`, `defaultVoice` and `cast`. Restart Tutor. The log shows `voice: ready` with whether the voices and speech-to-text check out. If the helper is missing or its config is wrong, Tutor stays text only and the log says why in plain words.

### 3. Using it

- **Talk:** use the **Talk** button next to Send, or press **⌃⌥M** (a toggle: press to start, press again to stop). Starting to talk stops the tutor at once (barge-in). What was heard is sent to the tutor as if you had typed it. Typing always works.
- **Speaking:** the tutor's replies play from the helper in the Tutor voice (`voice.cast.tutor`). When Tutor is the window you are using, it tells the helper (`focus tutor`) so its speech takes priority over Crew Room's.
- **Optional spoken lines:** `voice.lines.sessionStart` and `voice.lines.sessionEnd` are spoken when a Tutor session starts and ends. They are off by default; there is no built-in wording.

The first time you talk, macOS asks for microphone access for the app that started the helper (Claude). Recording only runs between the two presses (55 seconds at most), goes to a private temporary file, and is deleted after it is transcribed. Text that is spoken, and recordings, are processed by Google Cloud under your own project; nothing goes anywhere else, and no key or token is written to disk.
