"""Crop the Dec 15 deck rows (Portfolio Playground: SOCCER FOURS 6660:10918,
KEEN v2 6853:11668, SPIL 6749:11967, POSITIVE SPACE 6844:11411) into web
images. Export each slide frame from Figma at 2x as <name>.png (sf04, keen03 …).
usage: python3 -I crop-figma-slides-dec15.py SRC_DIR OUT_DIR
Rects are in slide px (1920x1080). 'trim' crops are tightened to their content.
'paint' rects are filled with the colour at their top-left corner first, to
remove deck text the site sets live (concept titles) or "[Ben: …]" notes."""
import sys, os, json
from PIL import Image, ImageChops, ImageDraw
src, out = sys.argv[1], sys.argv[2]
S = 2
FULL = (0, 0, 1920, 1080)
COLS = [(80, 502), (526, 948), (972, 1394), (1418, 1840)]
def cols(y0, y1):
    return [(a, y0, b, y1) for a, b in COLS]
# slide -> (paint rects, [(file, rect, trim)])
SPEC = {
 'sf04': ([], [('soccer-fours/street-posters', FULL, False)]),
 'sf05': ([], [('soccer-fours/stories-2', FULL, False)]),
 'sf06': ([], [('soccer-fours/website', (40, 100, 1880, 960), True)]),
 'sf07': ([], [('soccer-fours/at-the-event', FULL, False)]),
 'sf09': ([], [('soccer-fours/color', FULL, False)]),
 'sf10': ([], [('soccer-fours/identity-flatlay', FULL, False)]),
 'sf11': ([], [('soccer-fours/arrival', FULL, False)]),
 'keen03': ([(60, 600, 1010, 1060)], [('keen/concept-beg-face', FULL, False)]),
 'keen04': ([], [('keen/jolt', FULL, False)]),
 'keen05': ([], [('keen/website', FULL, False)]),
 'keen06': ([], [('keen/process', FULL, False)]),
 'keen07': ([], [('keen/color', FULL, False)]),
 'keen08': ([], [('keen/identity', FULL, False)]),
 'keen09': ([], [('keen/closer', FULL, False)]),
 'spil03': ([(60, 600, 1010, 1060)], [('spil-expo/concept-tape', FULL, False)]),
 'spil04': ([], [('spil-expo/posters', FULL, False)]),
 'spil05': ([], [('spil-expo/generator', FULL, False)]),
 'spil06': ([], [('spil-expo/brand-world', FULL, False)]),
 'spil07': ([], [('spil-expo/wayfinding', FULL, False)]),
 'spil08': ([], [('spil-expo/main-stage', FULL, False)]),
 'spil09': ([], [(f'spil-expo/process-{i+1}', r, True) for i, r in enumerate(cols(380, 830))]),
 'spil10': ([], [('spil-expo/color', FULL, False)]),
 'spil11': ([], [('spil-expo/identity', (40, 30, 1880, 676), True)]),
 'ps04': ([], [('positive-space/billboard', FULL, False)]),
 'ps05': ([], [('positive-space/poster-wall', FULL, False)]),
 'ps06': ([(880, 80, 1900, 140)], [('positive-space/app', FULL, False)]),
 'ps07': ([], [('positive-space/welcome-kit', FULL, False)]),
 'ps08': ([], [('positive-space/process', FULL, False)]),
 'ps09': ([], [('positive-space/identity', (40, 30, 1880, 676), True)]),
}
def trim(im):
    bg = Image.new('RGB', im.size, im.getpixel((2, 2)))
    diff = ImageChops.difference(im, bg).convert('L').point(lambda v: 255 if v > 18 else 0)
    box = diff.getbbox()
    return im.crop(box) if box else im
meta = {}
for name, (paint, items) in SPEC.items():
    if not os.path.exists(f'{src}/{name}.png'):
        continue
    im = Image.open(f'{src}/{name}.png').convert('RGB')
    d = ImageDraw.Draw(im)
    for r in paint:
        x0, y0, x1, y1 = (v * S for v in r)
        d.rectangle((x0, y0, x1, y1), fill=im.getpixel((x0, y0)))
    for path, r, t in items:
        c = im.crop(tuple(v * S for v in r))
        if t: c = trim(c)
        if c.width > 3200: c = c.resize((3200, round(c.height * 3200 / c.width)), Image.LANCZOS)
        os.makedirs(os.path.dirname(f'{out}/{path}'), exist_ok=True)
        c.save(f'{out}/{path}.webp', 'WEBP', quality=84, method=4)
        meta[path] = [c.width, c.height]
print(json.dumps(meta))
