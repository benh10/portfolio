import numpy as np
from PIL import Image
W,H=2048,1024
r=(np.arange(H)+0.5)/H*np.pi
c=(np.arange(W)+0.5)/W*2*np.pi
th,ph=np.meshgrid(r,c,indexing='ij')
x=-np.cos(ph)*np.sin(th); y=np.cos(th); z=np.sin(ph)*np.sin(th)
# --- seams (8-panel ball): two perpendicular great circles + two saddle curves
d1=np.abs(np.arcsin(np.clip(x,-1,1)))  # great circle x=0 (pole to pole)
d2=np.abs(np.arcsin(np.clip(y,-1,1)))  # equator y=0
# curved seams wrap the +-z axes, bowing out at the equator, tucking in near the poles
phi=np.arctan2(y,z)
tz=np.arccos(np.clip(np.abs(x),0,1))
t0=np.radians(57.5)-np.radians(17.5)*np.cos(2*phi)  # 40 deg at the equator, 75 deg near the poles
d3=np.abs(tz-t0)
d=np.minimum(np.minimum(d1,d2),d3)
HW=0.022  # seam half width, rad (about 5 mm on a 12 cm ball)
px=np.pi/H
seam=np.clip((HW+px-d)/(2*px),0,1)
groove=np.clip((HW*2.2-d)/(HW*1.2),0,1)  # soft shoulder by the channel
# --- pebbles: 3D Worley so they don't stretch at the poles
F=30.0
P=np.stack([x,y,z],-1)*F
cell=np.floor(P)
def h3(i,j,k,s):
    n=(i*73856093 ^ j*19349663 ^ k*83492791 ^ s*2654435761)&0xffffffff
    n=(n*1103515245+12345)&0x7fffffff
    return (n/0x7fffffff)
f1=np.full(x.shape,9.0); f2=np.full(x.shape,9.0)
ci=cell.astype(np.int64)
for a in (-1,0,1):
  for b in (-1,0,1):
    for e in (-1,0,1):
      I,J,K=ci[...,0]+a,ci[...,1]+b,ci[...,2]+e
      fp=np.stack([I+h3(I,J,K,1),J+h3(I,J,K,2),K+h3(I,J,K,3)],-1)
      dd=np.sqrt(((fp-P)**2).sum(-1))
      f2=np.where(dd<f1,f1,np.minimum(f2,dd)); f1=np.minimum(f1,dd)
edge=np.clip((f2-f1)/0.18,0,1)        # 0 on the cracks between pebbles
dome=np.clip(1-f1/0.75,0,1)            # pebble tops
# --- broad painted tone, low frequency
def vnoise(Q):
    return (np.sin(Q[...,0]*1.7+np.sin(Q[...,1]*2.3))+np.sin(Q[...,1]*1.3+Q[...,2]*2.1)+np.sin(Q[...,2]*1.9-Q[...,0]*1.1))/3
tone=vnoise(np.stack([x,y,z],-1)*2.2)
base=np.array([0xe0,0x74,0x3a],float)
warm=np.array([0xe9,0x84,0x47],float); deep=np.array([0xd3,0x63,0x2e],float)
col=base+(np.where(tone[...,None]>0,warm-base,deep-base))*np.abs(tone[...,None])*1.3
# posterize the tone a little so it stays painterly
# pebble shading, subtle
col=col*(0.9+0.1*edge[...,None])+np.array([18,12,6])*(dome[...,None]**2)*0.35
seamc=np.array([0x2b,0x21,0x1c],float)
col=col*(1-0.12*groove[...,None])
col=col*(1-seam[...,None])+seamc*seam[...,None]
Image.fromarray(np.clip(col,0,255).astype(np.uint8)).save("ball.png")
bump=0.55+0.35*np.sqrt(dome)*edge-0.55*np.maximum(seam,0.5*groove)
Image.fromarray(np.clip(bump*255,0,255).astype(np.uint8),'L').save("ball-bump.png")
print('ok')
