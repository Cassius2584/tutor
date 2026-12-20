# Physics pack (an example)

A short example of a pack built on another: it says `"extends": "maths"`, so it inherits every prompt and setting and changes only what differs. Copy this folder to start a pack for your own subject.

What it changes:

- `name`, `subject`, `topicWord`: the words shown in the app and in the prompts.
- `ui`: the message box hint and the empty-board text.
- `modes`: turns the proofs session off, relabels derivations, and adds a **Lab report** session (`prompts/mode-lab.md`).
- `blockModes`: timetable blocks whose title says "Lab report" or "practical" start a lab session, "Problem sheet" starts problems, "derive" starts a derivation. Anything else falls back to the maths pack's rules.
- `prompts/mode-derive.md` replaces the maths derivation brief with one that checks dimensions and limiting cases.

It is not built into `tutor.html`. To use it, put the folder where Tutor can find it and point `packs` at that folder in `~/.config/crew-room/profile.json`, then set the subject:

```json
{ "packs": ["~/Code/tutor/packs"], "tutor": { "subject": "physics" } }
```

(`packs` may name this repo's `packs` folder, or any folder holding a `physics/` folder.) The base pack, `maths`, is found inside the app. Format and field list: [packs/README.md](../README.md).
