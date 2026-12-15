"""Crop the Dec 14 deck (Portfolio Playground, cover/brief/concept/identity/rollout
layout) into web images. Export each slide frame from Figma at 2x as <name>.png.
usage: python3 -I crop-figma-slides-dec14.py SRC_DIR OUT_DIR
Slides missing from SRC_DIR are skipped.
Rects are in slide px (1920x1080). 'trim' crops are tightened to their content."""
import sys, os, json
from PIL import Image, ImageChops
src, out = sys.argv[1], sys.argv[2]
S = 2
COLS = [(80, 502), (526, 948), (972, 1394), (1418, 1840)]
def cols(y0, y1):
    return [(a, y0, b, y1) for a, b in COLS]
# name -> list of (file, rect, trim)
SPEC = {
 # Soccer Fours: Dec 14 layout iteration (section 6660:10918), slides 03-10.
 'sf03': [('soccer-fours/concept-photo', (0, 0, 1920, 1080), False)],
 'sf04': [('soccer-fours/street-posters', (0, 0, 1920, 1080), False)],
 'sf05': [('soccer-fours/process-sketches', (80, 260, 812, 770), True),
          ('soccer-fours/process-logo', (823, 215, 1860, 810), True)],
 'sf06': [('soccer-fours/stories', (80, 311, 1840, 721), False)],
 'sf07': [('soccer-fours/website', (80, 142, 1840, 891), False)],
 'sf08': [('soccer-fours/at-the-event', (0, 0, 1920, 1080), False)],
 'sf09': [('soccer-fours/identity', (80, 64, 1840, 968), False)],
 'sf10': [('soccer-fours/arrival', (0, 0, 1920, 1080), False)],
 'keen03': [('keen/concept', (972, 64, 1840, 932), False)],
 'keen04': [(f'keen/process-{i+1}', r, True) for i, r in enumerate(cols(520, 830))],
 'keen05': [(f'keen/crit-{i+1}', r, True) for i, r in enumerate(cols(420, 830)[:3])],
 'keen06': [('keen/logo', (80, 64, 948, 659), False),
            ('keen/illustration', (972, 64, 1394, 659), False),
            ('keen/flavours', (1418, 64, 1840, 659), False)],
 'keen07': [('keen/packaging', (288, 64, 1632, 968), False)],
 'keen08': [('keen/website', (80, 100, 1840, 990), True)],
 'keen09': [('keen/merch', (160, 64, 1760, 964), False)],
 'keen10': [('keen/brand-world-slide', (0, 0, 1920, 984), False)],
 'spil03': [('spil-expo/concept', (1237, 64, 1840, 968), False)],
 'spil04': [(f'spil-expo/process-{i+1}', r, True) for i, r in enumerate(cols(380, 830))],
 'spil05': [('spil-expo/logo', (80, 64, 948, 659), False),
            ('spil-expo/lockup', (972, 64, 1394, 659), False),
            ('spil-expo/colours', (1418, 64, 1840, 659), False)],
 'spil06': [('spil-expo/posters', (0, 0, 1920, 984), False)],
 'spil07': [('spil-expo/wayfinding-stage', (80, 227, 1840, 850), False)],
 'spil08': [('spil-expo/brand-world-slide', (0, 0, 1920, 984), False)],
 'ps03': [('positive-space/concept', (1117, 64, 1840, 968), False)],
 'ps04': [(f'positive-space/process-{i+1}', r, True) for i, r in enumerate(cols(380, 830))],
 'ps05': [('positive-space/logo', (80, 64, 948, 659), False),
          ('positive-space/icons', (972, 64, 1394, 659), False),
          ('positive-space/colours', (1418, 64, 1840, 659), False)],
 'ps06': [('positive-space/campaign', (80, 227, 1840, 806), False)],
 'ps07': [('positive-space/app', (0, 200, 1920, 980), False)],
 'ps08': [('positive-space/welcome-kit', (0, 0, 1920, 984), False)],
}
def trim(im):
    bg = Image.new('RGB', im.size, im.getpixel((2, 2)))
    diff = ImageChops.difference(im, bg).convert('L').point(lambda v: 255 if v > 18 else 0)
    box = diff.getbbox()
    return im.crop(box) if box else im
meta = {}
for name, items in SPEC.items():
    if not os.path.exists(f'{src}/{name}.png'):
        continue  # only re-crop the slides that were exported
    im = Image.open(f'{src}/{name}.png').convert('RGB')
    for path, r, t in items:
        c = im.crop(tuple(v * S for v in r))
        if t: c = trim(c)
        if c.width > 3200: c = c.resize((3200, round(c.height * 3200 / c.width)), Image.LANCZOS)
        os.makedirs(os.path.dirname(f'{out}/{path}'), exist_ok=True)
        c.save(f'{out}/{path}.webp', 'WEBP', quality=86, method=6)
        meta[path] = [c.width, c.height]
print(json.dumps(meta))
