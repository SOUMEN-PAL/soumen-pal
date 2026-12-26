"""
Makes a looping AVIF with round corners from the frames that film.mjs took, and a still of it, for browsers that can't play it and
people who prefer less motion. The end fades into the beginning, so the loop has no seam.

usage: encode.py <tile> <width in px> <frames to fade> <quality> [px to add on the left] [frame for the still]
CSS says how wide it is on the page, for the corners, and GAP how much stays see-through on the left, both in CSS px. See shoot.sh.
"""
import sys, glob, os
from PIL import Image, ImageDraw
from concurrent.futures import ThreadPoolExecutor
name, width, fade = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
q = sys.argv[4] if len(sys.argv) > 4 else '70'; pad = int(sys.argv[5]) if len(sys.argv) > 5 else 0
still = int(sys.argv[6]) if len(sys.argv) > 6 else 0; radius = float(sys.argv[7]) if len(sys.argv) > 7 else 22
here = os.path.dirname(os.path.abspath(__file__)); files = sorted(glob.glob(f'{here}/frames/{name}/*.png'))
def load(f):
    im = Image.open(f).convert('RGB')
    if pad:
        wide = Image.new('RGB', (im.width + pad, im.height), im.getpixel((3, im.height // 2))); wide.paste(im, (pad, 0)); im = wide
    return im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
with ThreadPoolExecutor(8) as pool: frames = list(pool.map(load, files))
n = len(frames)
if fade: frames = frames[fade:n - fade] + [Image.blend(frames[n - fade + i], frames[i], (i + 1) / (fade + 1)) for i in range(fade)]
w, h = frames[0].size; k = 4; r = radius * width / float(os.environ.get('CSS', width / 2))
gap = round(float(os.environ.get('GAP', 0)) * width / float(os.environ.get('CSS', width / 2)))
if gap:
    def moved(f):
        g = Image.new('RGB', (w + gap, h), f.getpixel((0, h // 2))); g.paste(f, (gap, 0)); return g
    frames = [moved(f) for f in frames]
mask = Image.new('L', ((w + gap) * k, h * k), 0); ImageDraw.Draw(mask).rounded_rectangle((gap * k, 0, (w + gap) * k - 1, h * k - 1), r * k, fill=255); w += gap; mask = mask.resize((w, h), Image.LANCZOS)
for f in frames: f.putalpha(mask)
out = f'{here}/../../assets/{name}'; os.makedirs(os.path.dirname(out), exist_ok=True)
fps = float(os.environ.get('FPS', 15)); speed = int(os.environ.get('SPEED', 6))
frames[0].save(out + '.avif', save_all=True, append_images=frames[1:], duration=round(1000 / fps), quality=int(q), speed=speed, subsampling='4:2:0', codec='aom', max_threads=4)
frames[(still - fade) % len(frames)].save(out + '-still.webp', quality=82, method=6)
print(name, len(frames), 'frames', (w, h), round(os.path.getsize(out + '.avif') / 1e3), 'kB')
