"""Crop the 34-slide deck exports (2x PNGs named sf02, keen03, ...) into web images.
usage: python3 -I crop-figma-slides-v34.py SRC_DIR public/work
Gallery slides are split into their pieces (boxes in Figma px)."""
import sys, os
from PIL import Image
src, out = sys.argv[1], sys.argv[2]
S=2
BOX=(80,64,1840,968); PANEL=(0,32,1920,1000); FULL=(0,0,1920,1080)
SPEC={
 'sf02':[('soccer-fours/02-concept',(1117,64,1840,968))],
 'sf03':[('soccer-fours/03-process-1',(80,121,824,911)),('soccer-fours/03-process-2',(888,122,1332,910)),('soccer-fours/03-process-3',(1396,122,1840,910))],
 'sf04':[('soccer-fours/04-system',PANEL)],
 'sf06':[('soccer-fours/06-website',(80,356,1050,878)),('soccer-fours/06-booking-1',(1106,154,1457,878)),('soccer-fours/06-booking-2',(1489,154,1840,878))],
 'sf07':[('soccer-fours/07-brand-world',FULL)],
 'keen02':[('keen/02-concept',(1117,94,1840,938))],
 'keen03':[('keen/03-process-1',(111,64,1316,968)),('keen/03-process-2',(1340,64,1810,451)),('keen/03-process-3',(1340,475,1810,968))],
 'keen04':[('keen/04-system',BOX)],
 'keen05':[('keen/05-box',(288,64,948,504)),('keen/05-chicken',(972,64,1632,504)),('keen/05-pbj',(288,528,948,968)),('keen/05-duck',(972,528,1632,968))],
 'spil02':[('spil-expo/02-concept',(1144,64,1840,968))],
 'spil03':[('spil-expo/03-process-1',(80,219,514,814)),('spil-expo/03-process-2',(538,219,976,814)),('spil-expo/03-process-3',(1000,219,1840,814))],
 'spil04':[('spil-expo/04-system',BOX)],
 'spil06':[('spil-expo/06-wayfinding',(80,227,948,806)),('spil-expo/06-main-stage',(972,227,1840,806))],
 'ps02':[('positive-space/02-concept',(1140,64,1840,968))],
 'ps03':[('positive-space/03-process',BOX)],
 'ps04':[('positive-space/04-system',BOX)],
 'ps05':[('positive-space/05-campaign-1',(80,227,948,806)),('positive-space/05-campaign-2',(972,227,1840,806))],
}
for n,items in SPEC.items():
    im=Image.open(f'{src}/{n}.png').convert('RGB')
    for path,b in items:
        c=im.crop(tuple(v*S for v in b)); p=f'{out}/{path}.webp'
        c.save(p,'WEBP',quality=86,method=6); print(f"'{path}': {{ w: {c.width}, h: {c.height} }},", os.path.getsize(p)//1024,'KB')
