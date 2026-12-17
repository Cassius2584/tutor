# Voice: Google Cloud (Chirp 3 HD)

This is the recommended route for real voice in the Mac app. It needs a Google Cloud project with billing enabled (usage within the free tier costs nothing, but billing has to be on), gcloud and the agent-kit helper. It is the author's own setup. If you don't want that, Tutor works without voice, and Claude's experimental voice needs no setup (see the [README](../README.md#voice)).

With `voice.provider` set to `google-chirp`, Tutor starts a helper process and speaks and listens in the Tutor window itself. The Claude voice strip is not shown, so two voices never speak at once.

## 1. Set up the helper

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

## 2. Turn it on in the profile

Add a `voice` section to `~/.config/crew-room/profile.json` (the keys are in [shared/profile.md](../shared/profile.md)): set `provider` to `google-chirp`, and optionally `helper` (default `~/Library/Application Support/agent-kit/voice/helper`; point it at `<agent-kit>/voice/helper` if you run the helper from the clone), `config`, `defaultVoice` and `cast`. Restart Tutor. The log shows `voice: ready` with whether the voices and speech-to-text check out. If the helper is missing or its config is wrong, Tutor stays text only and the log says why in plain words.

## 3. Using it

- **Talk:** use the **Talk** button next to Send, or press **⌃⌥M** (this global shortcut works with this option and also in the Claude voice strip) (a toggle: press to start, press again to stop). Starting to talk stops the tutor at once (barge-in). What was heard is sent to the tutor as if you had typed it. Typing always works.
- **Speaking:** the tutor's replies play from the helper in the Tutor voice (`voice.cast.tutor`). When Tutor is the window you are using, it tells the helper (`focus tutor`) so its speech takes priority over Crew Room's.
- **Optional spoken lines:** `voice.lines.sessionStart` and `voice.lines.sessionEnd` are spoken when a Tutor session starts and ends. They are off by default; there is no built-in wording.

The first time you talk, macOS asks for microphone access for the app that started the helper (Claude). Recording only runs between the two presses (55 seconds at most), goes to a private temporary file, and is deleted after it is transcribed. Text that is spoken, and recordings, are processed by Google Cloud under your own project; nothing goes anywhere else, and no key or token is written to disk.
