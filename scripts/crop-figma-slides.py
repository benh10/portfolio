"""Crop the Figma slide exports (2x) into web images for the portfolio site.
usage: python3 -I process.py SRC_DIR OUT_DIR"""
import sys, os, json
from PIL import Image
src, out = sys.argv[1], sys.argv[2]
BOX = (80, 64, 1840, 968)       # content box inside the 1920x1080 slide
FULL = (0, 0, 1920, 1080)
S = 2
# name -> (project, file slug, crop, mode)
SPEC = {
 'sf01': ('soccer-fours','01-brief',(1117,64,1840,968),'brief'),
 'sf02': ('soccer-fours','02-before',(1021,64,1840,968),'before'),
 'sf04': ('soccer-fours','04-process',BOX,'box'),
 'sf05': ('soccer-fours','05-poster-wall',FULL,'bleed'),
 'sf06': ('soccer-fours','06-lightbox',BOX,'box'),
 'sf07': ('soccer-fours','07-stories',BOX,'box'),
 'sf08': ('soccer-fours','08-stories-2',BOX,'box'),
 'sf09': ('soccer-fours','09-website',BOX,'box'),
 'sf10': ('soccer-fours','10-booking',BOX,'box'),
 'sf11': ('soccer-fours','11-playlists',BOX,'box'),
 'sf12': ('soccer-fours','12-brand-world',FULL,'bleed'),
 'keen01': ('keen','01-brief',(1117,64,1840,968),'brief'),
 'keen03': ('keen','03-process',FULL,'bleed'),
 'keen04': ('keen','04-website',BOX,'box'),
 'keen05': ('keen','05-packaging',BOX,'box'),
 'keen06': ('keen','06-bowls',FULL,'bleed'),
 'spil01': ('spil-expo','01-brief',(1117,64,1840,968),'brief'),
 'spil03': ('spil-expo','03-process',(80,0,1920,968),'box'),
 'spil04': ('spil-expo','04-posters',FULL,'bleed'),
 'spil05': ('spil-expo','05-arrival',BOX,'box'),
 'spil06': ('spil-expo','06-wayfinding',FULL,'bleed'),
 'spil07': ('spil-expo','07-merch',BOX,'box'),
 'spil08': ('spil-expo','08-main-stage',FULL,'bleed'),
 'ps01': ('positive-space','01-brief',(1117,64,1840,968),'brief'),
 'ps03': ('positive-space','03-process',BOX,'box'),
 'ps04': ('positive-space','04-campaign',BOX,'box'),
 'ps05': ('positive-space','05-hoarding',FULL,'bleed'),
 'ps06': ('positive-space','06-app',FULL,'bleed'),
 'ps07': ('positive-space','07-welcome-kit',FULL,'bleed'),
}
meta = {}
for name, (proj, slug, crop, mode) in SPEC.items():
    im = Image.open(f'{src}/{name}.png').convert('RGB')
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
