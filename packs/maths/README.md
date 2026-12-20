# Maths pack

The only subject pack built into Tutor. It teaches maths at university level: proofs, derivations, problem sheets, timed papers and recall drills. It assumes nothing about who you are or how your notes are organised, so a fresh install works with an empty study folder. See [packs/README.md](../README.md) for the full pack format.

## What is in it

- `pack.json`: eleven session types (open, learn, proofs, derivations, problems, consolidate, recall drill, flashcards, timed paper, marking, weak spots), each with a suggested model; a default study layout; 1.8 minutes per mark; no variants.
- `prompts/tutor.md`: the Tutor's system prompt. It defines the JSON reply (say, board, plan, log, mark, timer), the whiteboard items, the hint ladder and the quiz rules, and ends with the session type's brief.
- `prompts/mode-<id>.md`: one brief per session type.
- `prompts/partial-proof-rules*.md`: the four-stage proof method (copy with reasons, skeleton, rebuild from the skeleton, rebuild from the key idea), with and without a proof tracker.
- `prompts/mode-consolidate-methods.md`: an alternative consolidation brief for statistics-style methods. Nothing uses it until a variant points at it.
- `prompts/librarian.md`, `opener-open.md`, `opener-session.md`.

## Your notes

The notes are Markdown files; if you have slides or PDFs, [have Claude convert them first](../../docs/INSTALL.md#4-convert-your-materials-to-markdown). Pick a study folder the first time you start a session. Each folder inside it is one topic (a module, a course). The pack looks for these inside a topic folder, and works without any of them:

| Path | Used for |
|---|---|
| `MODULE.md` | Overview, read first. A `title:` line in its front matter names the topic on the start sheet. `## Log` gets a line per saved session |
| `chapters/`, `definitions/`, `lectures/`, `coursework/`, `resources/` | Notes, problem sheets, past papers and solutions |
| `flashcards/obsidian/` | One note per chapter; a card is the front, a line `?`, then the back |
| `practice.md` | `## Attempts` and `## Weak spots` tables; quizzes and marked questions are logged here, weak spots come back on their review date |
| `proof-tracker.md`, `proof-moves.md`, `proof-tiers.md`, `derivation-tiers.md` | The proof method's tracker, key ideas and tiers |
| `tutor/` | Saved session notes |

If your layout differs, change `studyLayout` in your own pack rather than moving files.

## Making your own pack

1. Copy `packs/maths/` to a folder of your own, for example `~/my-packs/chemistry/`, and set `"subject": "chemistry"`, `"name"` and `"topicWord"` in `pack.json`.
2. Point your profile at it: `"packs": ["~/my-packs"]` and `"tutor": { "subject": "chemistry" }` in `~/.config/crew-room/profile.json`.
3. Edit the prompts. Keep the JSON reply format in `tutor.md`: the app parses it. Change the teaching style, the board advice and the mode briefs freely.
4. Add, rename or disable modes in `modes[]`. Each enabled mode needs a `mode-<id>.md`.
5. Restart Tutor. Problems (a missing prompt, a bad path) are logged and the built-in maths pack is used instead.

To change only a little, build on this pack instead of copying it. A pack with `"extends": "maths"` needs only the parts that differ:

```json
{
  "extends": "maths",
  "name": "Maths",
  "subject": "my-maths",
  "perMark": { "AB10001": 1.5 },
  "studyLayout": { "root": "projects" },
  "variants": [{ "mode": "consolidate", "when": { "code": "AB10002" }, "prompt": "mode-consolidate-methods" }],
  "modes": [{ "id": "mark", "enabled": false }]
}
```

with any `prompts/*.md` files that should replace the maths ones. Set `tutor.subject` to `my-maths`.

After editing a pack inside this repo, run `node scripts/embed-pack.js` to refresh the copy in `tutor.html`.
