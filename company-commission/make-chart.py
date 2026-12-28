#!/usr/bin/env python3
"""Draws company/company.svg from the colours, fonts and sizes of @kaihacksai/khai-cvi.

python3 make-chart.py <unpacked package> <company.svg> [<company/README.md>]      needs: pip install fonttools brotli

With the overview, each box also shows who is cast. The names come from the seats that casting.ts has written there.

The words are drawn as outlines, so the chart looks the same everywhere and loads no font.
A reader who can't see it gets the title and the description.
"""
import json, re, sys
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

package, target, *overview = map(Path, sys.argv[1:4])
css = (package / 'tokens.css').read_text()
colour = dict(re.findall(r'--khai-color-([\w-]+): (#[0-9a-f]{6})', css))
version = json.loads((package / 'package.json').read_text())['version']
fonts = package / 'assets' / 'fonts'
display = instantiateVariableFont(TTFont(fonts / 'newsreader-latin-wght-normal.woff2'), {'wght': 400})
mono = TTFont(fonts / 'ibm-plex-mono-latin-400-normal.woff2')

WIDTH, HEIGHT, LEFT, SPAN = 720, 480, 39, 642
BOX, GAP, BOX_HEIGHT = 180, 51, 104 if overview else 84
out = []

def words(text, x, y, font, size, fill, anchor='middle', tracking=0):
    scale, glyphs, names = size / font['head'].unitsPerEm, font.getGlyphSet(), font.getBestCmap()
    steps = [glyphs[names[ord(c)]].width * scale + tracking for c in text]
    x -= {'start': 0, 'middle': (sum(steps) - tracking) / 2, 'end': sum(steps) - tracking}[anchor]
    pen = SVGPathPen(glyphs, ntos=lambda n: f'{n:.2f}'.rstrip('0').rstrip('.'))
    for c, step in zip(text, steps):
        glyphs[names[ord(c)]].draw(TransformPen(pen, (scale, 0, 0, -scale, x, y)))
        x += step
    out.append(f'  <path fill="{colour[fill]}" d="{pen.getCommands()}"/>')

def name(text, x, y, size=22, fill='ink', anchor='middle'):
    words(text, x, y, display, size, fill, anchor)

def label(text, x, y, fill='ink-soft', anchor='middle', size=11):
    words(text.upper(), x, y, mono, size, fill, anchor, 1.2 if size > 10 else 0.8)

def box(x, y, w, h, fill, stroke=None):
    line = f' stroke="{colour[stroke]}"' if stroke else ''
    out.append(f'  <rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{colour[fill]}"{line}/>')

def line(x1, y1, x2, y2, stroke, dash='', ends='end'):
    dashes = f' stroke-dasharray="{dash}"' if dash else ''
    marks = ''.join(f' marker-{e}="url(#{stroke})"' for e in ends.split())
    out.append(f'  <path d="M{x1} {y1}L{x2} {y2}" fill="none" stroke="{colour[stroke]}" stroke-width="1.5"{dashes}{marks}/>')

# The logo is the package's own artwork, unchanged and only scaled. It measures 232.6 by 523.6 in its box, and its k,
# which gives the clear space on each side, 208.2. At this size that is 18.3, and the nearest edge is 19 away.
mark = (package / 'assets' / 'khai-mark.svg').read_text().strip()
scale = 46 / 523.6
place = f'x="{LEFT + SPAN - (232.6 + 34) * scale:.3f}" y="{19 - (71.8 + 34) * scale:.3f}" width="{300 * scale:.3f}" height="{660 * scale:.3f}" '
out.append('  <!-- KHAI logo: assets/khai-mark.svg of the same package. All rights reserved. It is not part of this chart\'s licence. -->')
out.append('  ' + mark.replace('<svg xmlns="http://www.w3.org/2000/svg" ', '<svg ' + place, 1).replace('\n', '\n  '))

label('KHAI PLAYS', LEFT, 34, anchor='start')
name('The Company', LEFT, 63, 30, anchor='start')

box(LEFT, 88, SPAN, 56, 'brick')
name('Owner', LEFT + 20, 124, 24, 'paper-warm', 'start')
label('Authority', LEFT + SPAN - 20, 120, 'paper-warm', 'end')

seats = {seat: re.sub(r'\[(.+?)\]\(.*?\)', r'\1', persona) for seat, persona in
         re.findall(r'^### (.+)\n\n- Position: .+\n- Persona: (.+)$', overview[0].read_text(), re.M)} if overview else {}
positions = [('Intendant', 'Oversight', 'sea', ''), ('Impresario', 'Coordination', 'fjord', ''),
             ('Critic', 'Challenge', 'marsh', '6 4')]
for i, (title, relation, stroke, dash) in enumerate(positions):
    x = LEFT + i * (BOX + GAP)
    middle = x + BOX / 2
    out.append(f'  <path d="M{middle:g} 144V196" stroke="{colour["ink-mute"]}" stroke-width="1"/>')
    box(x, 196, BOX, BOX_HEIGHT, 'paper-warm', 'sea')
    label(relation, middle, 221 if seats else 228)
    name(title, middle, 250 if seats else 258)
    if seats:
        label('Persona: ' + seats[title], middle, 283, size=10)
    line(f'{middle:g}', 196 + BOX_HEIGHT, f'{middle:g}', 344, stroke, dash)
for x in (LEFT + BOX, LEFT + 2 * BOX + GAP):
    line(x + 5, 238, x + GAP - 5, 238, 'tide', '2 4', 'start end')

box(LEFT, 346, SPAN, 52, 'paper-deep')
name('The work', WIDTH / 2, 379)

entries = [('Oversight', 'sea', ''), ('Coordination', 'fjord', ''), ('Independent challenge', 'marsh', '6 4'),
           ('Relay only, no subordination', 'tide', '2 4')]
for (text, stroke, dash), x in zip(entries, (39, 152, 285, 478)):
    line(x, 437, x + 24, 437, stroke, dash)
    label(text, x + 32, 440, anchor='start', size=8.5)

markers = ''.join(f'''
    <marker id="{c}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="{colour[c]}"/></marker>''' for c in ('sea', 'fjord', 'marsh', 'tide'))
casting = ''
if seats:
    cast = '; '.join(f'{seat}: {"vacant" if persona == "Vacant" else persona}' for seat, persona in seats.items())
    casting = f' Current artistic casting: {cast}. A Persona cast in a Position gains no permission and no authority.'
body = '\n'.join(out)
target.write_text(f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {WIDTH} {HEIGHT}" width="{WIDTH * 2}" height="{HEIGHT * 2}" role="img" aria-labelledby="title description">
  <title id="title">The Company of KHAI PLAYS</title>
  <desc id="description">The Owner holds the authority. Below stand three Positions side by side, each tied directly to the Owner: the Intendant, the Impresario and the Critic. All three relate to the work. The Intendant oversees it, the Impresario coordinates it, and the Critic challenges it independently. The Impresario also relays messages to and from the other two. That is a route and no subordination.{casting} The KHAI logo stands at the top right.</desc>
  <!-- Colours, fonts and sizes: @kaihacksai/khai-cvi {version} -->
  <defs>{markers}
  </defs>
  <rect width="{WIDTH}" height="{HEIGHT}" fill="{colour['paper']}"/>
{body}
</svg>
''', newline='\n')
