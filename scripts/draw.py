"""
Draws the README's buttons and the toy keyboard in assets/, and writes scripts/letters.json, the letters that live.mjs
sets the notifications in. The words are outlines, since a picture on GitHub can't load a font.

Run it when a button or a key changes:  python3 scripts/draw.py <folder with special_gothic.ttf and special_gothic_expanded_one.ttf>
The fonts (SIL Open Font License) are in https://github.com/SOUMEN-PAL/Potfolio/tree/main/fonts. Needs fontTools.
"""
import json, os, random, sys
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

FONTS = sys.argv[1]
ASSETS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets')
INK, PAPER, PERSIMMON, BUTTER, COBALT, SKY, LILAC, PINK, LEAF = '#17181C', '#FFFFFF', '#FF5A36', '#FFC42E', '#2347F5', '#BFE0FF', '#CDBDFF', '#FFB5CC', '#2FA36B'
EDGE = {INK: '#000000', PAPER: '#C9CAC8', PERSIMMON: '#CC3D1D', BUTTER: '#D89A0C', COBALT: '#1530B8', SKY: '#8DBCE6', LILAC: '#A08BE0', PINK: '#E588A6'}


class Face:
    def __init__(self, file, **axes):
        font = TTFont(os.path.join(FONTS, file))
        self.font = instantiateVariableFont(font, axes) if axes else font
        self.glyphs, self.names, self.cap = self.font.getGlyphSet(), self.font.getBestCmap(), self.font['OS/2'].sCapHeight

    def width(self, text, size):
        return sum(self.glyphs[self.names[ord(c)]].width for c in text) * size / 1000

    def path(self, text, x, y, size):
        """The outline of text, its baseline starting at x, y."""
        pen, k = SVGPathPen(self.glyphs, ntos=lambda v: f'{v:.1f}'.rstrip('0').rstrip('.')), size / 1000
        for c in text:
            glyph = self.glyphs[self.names[ord(c)]]
            glyph.draw(TransformPen(pen, (k, 0, 0, -k, x, y)))
            x += glyph.width * k
        return pen.getCommands()


bold = Face('special_gothic.ttf', wght=700, wdth=100)
wide = Face('special_gothic_expanded_one.ttf')


def write(name, svg):
    with open(os.path.join(ASSETS, name), 'w') as f:
        f.write(svg + '\n')


def button(name, text, colour, words, order):
    size, h, lip = 19, 46, 5
    w = round(wide.width(text, size) + 44)
    y = h / 2 + wide.cap * size / 2000
    write(f'buttons/{name}.svg', f'''<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h + lip}" viewBox="0 0 {w} {h + lip}"><title>{text}</title>
<style>.k{{animation:press 9s {1.5 + order * 0.16:.2f}s infinite}}@keyframes press{{0%,3.4%,100%{{transform:none}}1.4%{{transform:translateY({lip - 1}px)}}}}@media (prefers-reduced-motion:reduce){{.k{{animation:none}}}}</style>
<rect y="{lip}" width="{w}" height="{h}" rx="14" fill="{EDGE[colour]}"/>
<g class="k"><rect width="{w}" height="{h}" rx="14" fill="{colour}"/><path fill="{words}" d="{wide.path(text, 22, y, size)}"/></g></svg>''')


KEYS = ['Kotlin', 'Compose Multiplatform', 'Android', 'iOS', 'Swift', 'Java', 'Spring Boot', 'Firebase', 'Bluetooth LE', 'Postgres', 'TypeScript',
        'React', 'Node.js', 'MongoDB', 'Gradle', 'Docker', 'Git', 'Linux', 'Figma', 'C++', 'Python']
PAINTED = {'Kotlin': (PERSIMMON, INK), 'Compose Multiplatform': (BUTTER, INK), 'Spring Boot': (PINK, INK), 'Bluetooth LE': (SKY, INK), 'Gradle': (LILAC, INK)}


def keyboard(name, across, size, key):
    """A typewriter's keys on its blue body, each row stretched to the full width."""
    pad, gap, lip, side = key * 0.55, key * 0.2, key * 0.13, key * 0.42
    room = across - 2 * pad
    natural = {k: bold.width(k, size) + 2 * side for k in KEYS}
    count = max(1, round(sum(natural.values()) / room + 0.35))
    # The rows that leave the least to stretch, in the order of the list.
    best = None

    def split(start, left, rows):
        nonlocal best
        if left == 1:
            tried = rows + [KEYS[start:]]
            spare = [room - sum(natural[k] for k in r) - gap * (len(r) - 1) for r in tried]
            if tried[-1] and min(spare) >= 0 and (best is None or max(spare) < best[0]):
                best = (max(spare), tried)
            return
        for end in range(start + 1, len(KEYS)):
            if sum(natural[k] for k in KEYS[start:end]) + gap * (end - start - 1) > room:
                break
            split(end, left - 1, rows + [KEYS[start:end]])

    while best is None:
        split(0, count, [])
        count += 1
    rows = best[1]
    high = round(2 * pad + len(rows) * (key + lip) + (len(rows) - 1) * gap)
    dice, out, order = random.Random(7), [], list(range(len(KEYS)))
    dice.shuffle(order)
    for r, row in enumerate(rows):
        extra = (room - sum(natural[k] for k in row) - gap * (len(row) - 1)) / len(row)
        x, y = pad, pad + r * (key + lip + gap)
        for k in row:
            w, (colour, words) = natural[k] + extra, PAINTED.get(k, (PAPER, INK))
            tx, ty = x + (w - bold.width(k, size)) / 2, y + key / 2 + bold.cap * size / 2000
            delay = order[KEYS.index(k)] * 0.31
            out.append(f'<rect x="{x:.1f}" y="{y + lip:.1f}" width="{w:.1f}" height="{key}" rx="{key * .3:.1f}" fill="{EDGE[colour]}"/>'
                       f'<g class="k" style="animation-delay:{delay:.2f}s"><rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{key}" rx="{key * .3:.1f}" fill="{colour}"/>'
                       f'<path fill="{words}" d="{bold.path(k, tx, ty, size)}"/></g>')
            x += w + gap
    nl = '\n'
    write(name, f'''<svg xmlns="http://www.w3.org/2000/svg" width="{across}" height="{high}" viewBox="0 0 {across} {high}"><title>{", ".join(KEYS)}</title>
<style>.k{{animation:press 6.5s infinite}}@keyframes press{{0%,5%,100%{{transform:none}}2%{{transform:translateY({lip * .8:.1f}px)}}}}@media (prefers-reduced-motion:reduce){{.k{{animation:none}}}}</style>
<rect width="{across}" height="{high}" rx="22" fill="{COBALT}"/>
{nl.join(out)}</svg>''')


for i, b in enumerate([('portfolio', 'Play with my portfolio', PERSIMMON, INK), ('resume', 'Résumé', LILAC, INK), ('linkedin', 'LinkedIn', COBALT, PAPER),
                       ('medium', 'Medium', PINK, INK), ('email', 'Email', BUTTER, INK)]):
    button(*b, i)
keyboard('keys.svg', 846, 17.5, 42)
keyboard('keys-phone.svg', 420, 17.5, 42)

# For live.mjs: how wide each letter is and its outline, 1000 to the em, for the first line of a notification and for the rest.
text = Face('special_gothic.ttf', wght=450, wdth=100)
CHARS = [chr(c) for c in range(32, 127)] + list('éüöñ–—‘’“”…·→×')


def letters(face):
    def whole(c):
        pen = SVGPathPen(face.glyphs, ntos=lambda v: str(round(v)))
        glyph = face.glyphs[face.names[ord(c)]]
        glyph.draw(TransformPen(pen, (1, 0, 0, -1, 0, 0)))
        return [round(glyph.width), pen.getCommands()]
    return {c: whole(c) for c in CHARS if ord(c) in face.names}


with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'letters.json'), 'w') as f:
    json.dump({'bold': letters(bold), 'text': letters(text)}, f, separators=(',', ':'), ensure_ascii=False)
