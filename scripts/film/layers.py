"""Cuts the five stills of the layers from the frames of `film.mjs layers 3 "" 2`. Look at the frames first: the numbers say which."""
import os
from PIL import Image, ImageDraw
here = os.path.dirname(os.path.abspath(__file__))
# The layer, its frame, and how far down its middle is, of 254.
for name, frame, middle in [('ui', 5, 72), ('state', 10, 102), ('domain', 14, 127), ('protocol', 20, 146), ('transport', 23, 165)]:
    im = Image.open(f'{here}/frames/layers/{frame:04d}.png').convert('RGB')
    k = im.height / 254
    high = round(150 * k)
    top = max(0, min(im.height - high, round((middle - 75) * k)))
    im = im.crop((0, top, im.width, top + high)).resize((760, round(760 * high / im.width)), Image.LANCZOS)
    mask = Image.new('L', (im.width * 4, im.height * 4), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, mask.width - 1, mask.height - 1), 44 * 4, fill=255)
    im.putalpha(mask.resize(im.size, Image.LANCZOS))
    im.save(f'{here}/../../assets/layers/{name}.webp', quality=84, method=6)
