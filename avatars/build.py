#!/usr/bin/env python3
"""Avatars for Tutor: the owl and the Librarian.

Each face is a small SVG, written here so it stays readable. Running this script turns them into CSS custom
properties (data: URIs) and writes them between the /*AVATARS:BEGIN*/ and /*AVATARS:END*/ markers in tutor.html.
The drawing helpers come from agent-kit (node_modules/agent-kit or the sibling ../agent-kit folder).

    python3 avatars/build.py          # from the repo root
"""
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(next(d for d in (ROOT / "node_modules" / "agent-kit", ROOT.parent / "agent-kit") if (d / "avatars" / "faces.py").exists()) / "avatars"))
from faces import INK, patch, svg, uri  # noqa: E402

# The Tutor: an owl in a mortarboard
TUTOR = svg("#3b6ff0", f"""
<path d='M12.5 21L13 11.5L20.5 16Z' fill='#fff'/>
<path d='M35.5 21L35 11.5L27.5 16Z' fill='#fff'/>
<ellipse cx='24' cy='28.5' rx='13' ry='12.5' fill='#fff'/>
<circle cx='18.7' cy='27' r='5.2' fill='#fff7d6'/>
<circle cx='29.3' cy='27' r='5.2' fill='#fff7d6'/>
<circle class='e' cx='19.3' cy='27.3' r='2.2' fill='{INK}' stroke='none'/>
<circle class='e' cx='28.7' cy='27.3' r='2.2' fill='{INK}' stroke='none'/>
<path d='M22 32.2H26L24 35.5Z' fill='#ff9d2e' stroke-width='1.5'/>
<path d='M9.5 13L24 7L38.5 13L24 19Z' fill='{INK}'/>
<path d='M38.5 13V20' fill='none' stroke='#ffd23f'/>
<circle cx='38.5' cy='21.3' r='1.7' fill='#ffd23f' stroke='none'/>
""", 4.4)

# The Librarian: a book with a face and a bookmark
LIBRARIAN = svg("#34b877", f"""
<rect x='10.5' y='14.5' width='27' height='21' rx='3' fill='#fff'/>
<path d='M24 14.5V35.5' fill='none' stroke-width='1.5'/>
<path d='M30.5 14.5V22.5L32.7 20.5L35 22.5V14.5' fill='#ff6a45' stroke-width='1.5'/>
<circle class='e' cx='18.5' cy='24.5' r='2' fill='{INK}' stroke='none'/>
<circle class='e' cx='29.5' cy='25.5' r='2' fill='{INK}' stroke='none'/>
<path d='M20 30Q24 33 28 30' fill='none'/>
""", 3.9)

CSS = f":root {{ --face-tutor: {uri(TUTOR)}; --face-librarian: {uri(LIBRARIAN)}; }}"

if __name__ == "__main__":
    out = ROOT / "avatars" / "preview"
    out.mkdir(exist_ok=True)
    for k, v in [("tutor", TUTOR), ("librarian", LIBRARIAN)]:
        (out / f"{k}.svg").write_text(re.sub(r">\s+<", "><", v.strip()))
    patch(ROOT, "tutor.html", CSS)
