# iPad and Apple Pencil

What Tutor does on an iPad, and what it does not. Every row names the code it comes from (`tutor.html`). **I have not run Tutor on a real iPad or with an Apple Pencil.** Treat "implemented" as "the code does this and, where noted, a Node test covers the logic", not as "verified on the device".

## Architecture on an iPad

The page has three roles (comment at the top of the script): the **Mac app** runs the tutor (`window.claude` capabilities `desktop`, `db`, `assets`), and anywhere else (iPhone, iPad, browser) the same page is a **remote**: board, chat, typing, photos and handwriting. The two share one artifact database (`state/session`, `sessions/<id>/chat`, `sessions/<id>/cards`, `requests`). The iPad writes a request or a chat message; the Mac sees it, asks Claude, and writes the board card back.

- The Mac app must be open. If its heartbeat is older than 15 s the status pill reads **Mac offline** and Start is disabled.
- Claude's voice is not offered on iPad, so there is no voice window there either. With the Claude voice the Mac's voice window handles speech and dictation; if you use the advanced Google Cloud voice, it plays on the Mac. The iPad hint reads "Tap the 🎤 on your keyboard to talk. The voice plays on your Mac." (iPadOS dictation into the message box; nothing Tutor-specific.)
- Handwriting is uploaded with the `assets` capability. If a view does not have it, `sendInk` logs "handwriting can't be uploaded from this view" and nothing is sent. Whether the artifact's iPad view provides `assets` is untested.

## Pen input

| Behaviour | Where | Status |
|---|---|---|
| Pointer Events, `pointerType === "pen"` always draws | `inkAccepts`, `pad` pointer handlers | unit tested; not on a device |
| Pressure to line width: `0.45 + 1.1 x pressure` times a base width; no pressure (finger, mouse) gives the middle | `inkWidth` | unit tested |
| Pressure smoothed (average with previous sample); a held tap raises a dot's pressure | `inkAdd` | not tested |
| Coalesced events (`getCoalescedEvents`) for every sample the hardware reports | `pointermove` handler | not tested; the app logs "pen: about N samples a second (extra samples on/off, prediction on/off)" the first time a long pen stroke finishes, so you can see what your device gives |
| Predicted points (`getPredictedEvents`, up to 4) drawn on a separate "wet" canvas, redrawn each frame, to cut visible lag | `inkWetDraw` | not tested |
| Palm rejection: a finger never draws once a pen has been seen this session, while the pen is down, or within 800 ms of it lifting; two fingers never draw; a pen-down takes over from a finger stroke and drops it | `inkAccepts`, `inkDropCur` | the decision function is unit tested; the behaviour on an iPad is not |
| Eraser: the pen's eraser button (`buttons & 32`) erases while held; there is also an Erase tool | `pointerdown` | not tested. Apple Pencil has no eraser end; I do not know whether iPadOS Safari ever reports bit 32 for it, so use the Erase button |
| Sheet does not scroll, select or trigger Scribble while you write: `touch-action: none`, `-webkit-touch-callout: none`, `user-select: none`, `touchstart`/`touchmove` default prevented, context menu suppressed | CSS `.inkpad`, listeners after `pointerup` | not tested |
| Layout: on `(pointer: coarse)` screens wider than 900 px the sheet takes the full width and the conversation rail is hidden until you press Done writing | CSS media query near `.inkwrap` | checked in Chrome with a touch viewport (1180 x 820), not iPad Safari |
| Sharp rendering: canvas is sized in device pixels (`devicePixelRatio`) | `inkFit` | works in Chrome at 2x |
| Ink to image: crop to the ink plus margin, scale up to 2x but at most 1600 px on the long side, white background, PNG; up to three pages stacked under "Page N" labels | `exportPlan`, `inkPng` | `exportPlan` unit tested |
| Sheet height: draggable handle (touch and keyboard); double-tap resets; stored in `localStorage` | `inksplit` | not tested on touch |

## Apple Pencil Pro features

Squeeze, barrel roll and haptic feedback are not exposed to web pages by iPadOS Safari, so Tutor does not and cannot use them. Double-tap is likewise not exposed. Pencil hover on supporting iPads (M2 and later) is a hover pointer event in some browsers; Tutor does not use it. Tilt and azimuth are available as pointer events but are not read, so lines do not shade with tilt.

## Why it is not tested on a simulator

The iOS Simulator has no Apple Pencil. It could check page layout in Safari, but the page needs the Claude artifact runtime (`window.claude`), which a plain Safari tab does not have, so it would show "Sign in to use this". The layout check was done in desktop Chrome instead, with a touch viewport and synthetic pen events.

## If you try it on an iPad

Please tell me: whether the artifact opens in the Claude app or Safari, whether **Mac offline** clears, what the log's "pen: about N samples a second" line says, and whether the palm is ignored.
