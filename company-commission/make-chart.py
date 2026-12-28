#!/usr/bin/env python3
"""Draws company/company.svg from the colours, fonts and sizes of @kaihacksai/khai-cvi.

python3 make-chart.py <unpacked package> <company.svg>      needs: pip install fonttools brotli

The words are drawn as outlines, so the chart looks the same everywhere and loads no font.
A reader who can't see it gets the title and the description.
"""
import json, re, sys
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

package, target = Path(sys.argv[1]), Path(sys.argv[2])
css = (package / 'tokens.css').read_text()
colour = dict(re.findall(r'--khai-color-([\w-]+): (#[0-9a-f]{6})', css))
version = json.loads((package / 'package.json').read_text())['version']
fonts = package / 'assets' / 'fonts'
display = instantiateVariableFont(TTFont(fonts / 'newsreader-latin-wght-normal.woff2'), {'wght': 400})
mono = TTFont(fonts / 'ibm-plex-mono-latin-400-normal.woff2')

WIDTH, HEIGHT, LEFT, SPAN = 720, 480, 39, 642
BOX, GAP, BOX_HEIGHT = 180, 51, 84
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

label('KHAI PLAYS', LEFT, 34, anchor='start')
name('The Company', LEFT, 63, 30, anchor='start')

box(LEFT, 88, SPAN, 56, 'brick')
name('Owner', LEFT + 20, 124, 24, 'paper-warm', 'start')
label('Authority', LEFT + SPAN - 20, 120, 'paper-warm', 'end')

positions = [('Intendant', 'Oversight', 'sea', ''), ('Impresario', 'Coordination', 'fjord', ''),
             ('Critic', 'Challenge', 'marsh', '6 4')]
for i, (title, relation, stroke, dash) in enumerate(positions):
    x = LEFT + i * (BOX + GAP)
    middle = x + BOX / 2
    out.append(f'  <path d="M{middle:g} 144V196" stroke="{colour["ink-mute"]}" stroke-width="1"/>')
    box(x, 196, BOX, BOX_HEIGHT, 'paper-warm', 'sea')
    label(relation, middle, 228)
    name(title, middle, 258)
    line(f'{middle:g}', 280, f'{middle:g}', 344, stroke, dash)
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
body = '\n'.join(out)
target.write_text(f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {WIDTH} {HEIGHT}" width="{WIDTH * 2}" height="{HEIGHT * 2}" role="img" aria-labelledby="title description">
  <title id="title">The Company of KHAI PLAYS</title>
  <desc id="description">The Owner holds the authority. Below stand three Positions side by side, each tied directly to the Owner: the Intendant, the Impresario and the Critic. All three relate to the work. The Intendant oversees it, the Impresario coordinates it, and the Critic challenges it independently. The Impresario also relays messages to and from the other two. That is a route and no subordination.</desc>
  <!-- Colours, fonts and sizes: @kaihacksai/khai-cvi {version} -->
  <defs>{markers}
  </defs>
  <rect width="{WIDTH}" height="{HEIGHT}" fill="{colour['paper']}"/>
{body}
</svg>
''', newline='\n')
