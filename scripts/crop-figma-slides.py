"""DEPRECATED for the 34-slide deck (Dec 12): see scripts/crop-figma-slides-v34.py."""
"""Crop the Figma slide exports (2x) into web images for the portfolio site.
usage: python3 -I process.py SRC_DIR OUT_DIR"""
import sys, os, json
from PIL import Image
src, out = sys.argv[1], sys.argv[2]
BOX = (80, 64, 1840, 968)       # content box inside the 1920x1080 slide
FULL = (0, 0, 1920, 1080)
S = 2
# name -> (project, file slug, crop, mode)
PANEL = (0, 32, 1920, 1000)    # coloured slide minus its footer band
# Export name (deck numbering, Dec 12) -> (project, file, crop, mode).
# Export each slide frame from Figma at 2x as <name>.png into SRC_DIR.
SPEC = {
 'sf01': ('soccer-fours','01-brief',(1117,64,1840,968),'brief'),
 'sf02': ('soccer-fours','02-before',(1021,64,1840,968),'before'),
 'sf04': ('soccer-fours','04-process',BOX,'box'),
 'sf05': ('soccer-fours','05-logo',PANEL,'panel'),
 'sf06': ('soccer-fours','06-colour-type',PANEL,'panel'),
 'sf07': ('soccer-fours','05-poster-wall',FULL,'bleed'),
 'sf08': ('soccer-fours','06-lightbox',BOX,'box'),
 'sf09': ('soccer-fours','07-stories',BOX,'box'),
 'sf10': ('soccer-fours','08-stories-2',BOX,'box'),
 'sf11': ('soccer-fours','09-website',BOX,'box'),
 'sf12': ('soccer-fours','10-booking',BOX,'box'),
 'sf13': ('soccer-fours','11-playlists',BOX,'box'),
 'sf14': ('soccer-fours','12-brand-world',FULL,'bleed'),
 'keen01': ('keen','01-brief',(1117,64,1840,968),'brief'),
 'keen03': ('keen','03-process',FULL,'bleed'),
 'keen04': ('keen','04-logo',PANEL,'panel'),
 'keen05': ('keen','05-illustrations',PANEL,'panel'),
 'keen06': ('keen','06-flavours',BOX,'box'),
 'keen07': ('keen','07-box',FULL,'bleed'),
 'keen08': ('keen','04-website',BOX,'box'),
 'keen09': ('keen','06-bowls',FULL,'bleed'),
 'spil01': ('spil-expo','01-brief',(1117,64,1840,968),'brief'),
 'spil03': ('spil-expo','03-process',(80,0,1920,968),'box'),
 'spil04': ('spil-expo','04-logo',PANEL,'panel'),
 'spil05': ('spil-expo','05-colour-type',PANEL,'panel'),
 'spil06': ('spil-expo','04-posters',FULL,'bleed'),
 'spil07': ('spil-expo','05-arrival',BOX,'box'),
 'spil08': ('spil-expo','06-wayfinding',FULL,'bleed'),
 'spil09': ('spil-expo','08-main-stage',FULL,'bleed'),
 'spil10': ('spil-expo','07-merch',BOX,'box'),
 'spil11': ('spil-expo','11-brand-world',FULL,'bleed'),
 'ps01': ('positive-space','01-brief',(1117,64,1840,968),'brief'),
 'ps03': ('positive-space','03-process',BOX,'box'),
 'ps04': ('positive-space','04-logo',PANEL,'panel'),
 'ps05': ('positive-space','05-colour-icons',PANEL,'panel'),
 'ps06': ('positive-space','04-campaign',BOX,'box'),
 'ps07': ('positive-space','05-hoarding',FULL,'bleed'),
 'ps08': ('positive-space','06-app',FULL,'bleed'),
 'ps09': ('positive-space','07-welcome-kit',FULL,'bleed'),
# Concept-story slides added Dec 12 (58-slide deck), named by Figma node.
 'sf-insp 6283:462': ('soccer-fours','03b-inspiration',BOX,'box'),
 'sf-wire 6283:476': ('soccer-fours','03c-story-wireframes',BOX,'box'),
 'keen-insp 6283:520': ('keen','02b-inspiration',BOX,'box'),
 'keen-iter 6283:533': ('keen','03b-iterations',BOX,'box'),
 'spil-insp 5946:543': ('spil-expo','02b-inspiration',BOX,'box'),
 'spil-iter 6283:547': ('spil-expo','03b-iterations',BOX,'box'),
 'ps-insp 6283:560': ('positive-space','02b-inspiration',BOX,'box'),
 'ps-sketch 6283:574': ('positive-space','02c-sketches',BOX,'box'),
 'ps-early 6283:588': ('positive-space','02d-early-direction',BOX,'box'),
}
meta = {}
for name, (proj, slug, crop, mode) in SPEC.items():
    im = Image.open(f'{src}/{name.split()[0]}.png').convert('RGB')
    c = im.crop(tuple(v * S for v in crop))
    os.makedirs(f'{out}/{proj}', exist_ok=True)
    path = f'{out}/{proj}/{slug}.webp'
    c.save(path, 'WEBP', quality=86, method=6)
    # Is the top-left corner (where the header sits) dark?
    tl = c.resize((64, 36)).crop((0, 0, 24, 6)).convert('L')
    lum = sum(tl.get_flattened_data()) / (24 * 6)
    meta[f'{proj}/{slug}'] = dict(w=c.width, h=c.height, mode=mode, dark=lum < 110,
                                  kb=os.path.getsize(path) // 1024)
print(json.dumps(meta, indent=1))
