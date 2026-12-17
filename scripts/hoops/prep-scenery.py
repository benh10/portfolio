import math, pickle, struct, json, os, subprocess, numpy as np
from PIL import Image
from shapely import wkb
from shapely.geometry import Point
K = math.cos(math.radians(37.7637))
M_LAT, M_LON = 110950.0, 111320.0 * K
# rim: court centroid + 11.43 m along the court's axis (bearing 175.7)
AX = math.radians(175.7)
clat, clon = 37.763706, -122.438103
rlat = clat + 11.43 * math.cos(AX) / M_LAT
rlon = clon + 11.43 * math.sin(AX) / M_LON
def game(lat, lon):
    e = (lon - rlon) * M_LON; n = (lat - rlat) * M_LAT
    x = e * math.sin(AX + math.pi/2) + n * math.cos(AX + math.pi/2)
    z = -(e * math.sin(AX) + n * math.cos(AX))
    return x, z
# --- DEM z16 ---
Z = 15; N = 2**Z
def tile_xy(lat, lon):
    return (lon+180)/360*N, (1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*N
R = 1700
x0, y0 = tile_xy(rlat + R/M_LAT, rlon - R/M_LON); x1, y1 = tile_xy(rlat - R/M_LAT, rlon + R/M_LON)
tx = range(int(x0), int(x1)+1); ty = range(int(y0), int(y1)+1)
dem = np.zeros((len(ty)*256, len(tx)*256), np.float32)
for i, X in enumerate(tx):
    for j, Y in enumerate(ty):
        f = f'/tmp/corona/tiles/{X}-{Y}.png'
        if not os.path.exists(f):
            subprocess.run(['curl','-s','-o',f,f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{X}/{Y}.png'])
        a = np.asarray(Image.open(f).convert('RGB')).astype(np.float32)
        dem[j*256:(j+1)*256, i*256:(i+1)*256] = a[...,0]*256 + a[...,1] + a[...,2]/256 - 32768
def elev(lat, lon):
    X, Y = tile_xy(lat, lon); c = (X - tx[0])*256; r = (Y - ty[0])*256
    c0, r0 = int(c), int(r); fc, fr = c-c0, r-r0
    d = dem
    return (d[r0,c0]*(1-fc)*(1-fr) + d[r0,c0+1]*fc*(1-fr) + d[r0+1,c0]*(1-fc)*fr + d[r0+1,c0+1]*fc*fr)
E0 = elev(rlat, rlon)
print('rim ground elev', E0)
def inv(x, z):  # game -> lat/lon
    # x = e*sin(AX+90)+n*cos(AX+90); -z = e*sin AX + n*cos AX
    a, b = math.sin(AX+math.pi/2), math.cos(AX+math.pi/2); c, d = math.sin(AX), math.cos(AX)
    det = a*d - b*c; e = (x*d - b*(-z))/det; n = (a*(-z) - c*x)/det
    return rlat + n/M_LAT, rlon + e/M_LON
# terrain grid in game coords: x in [-1600,1600], z in [-1700, 60], step varies: use 20 m
STEP = 20
xs = np.arange(-1600, 1600+1, STEP); zs = np.arange(-1700, 60+1, STEP)
H = np.zeros((len(zs), len(xs)), np.float32)
for j, z in enumerate(zs):
    for i, x in enumerate(xs):
        H[j, i] = elev(*inv(x, z)) - E0
# keep the court pad flat (our own floor covers it)
for j, z in enumerate(zs):
    for i, x in enumerate(xs):
        if abs(x) < 14 and -8 < z < 40: H[j, i] = min(H[j, i], -0.15)
# --- buildings as boxes ---
rows = pickle.load(open('/tmp/ov-building.pkl','rb'))
B = []
for r in rows:
    g = wkb.loads(r['geometry'])
    if g.geom_type != 'Polygon': g = max(g.geoms, key=lambda p: p.area)
    mrr = g.minimum_rotated_rectangle
    cs = list(mrr.exterior.coords)[:4]
    pts = [game(la, lo) for lo, la in cs]
    cx = sum(p[0] for p in pts)/4; cz = sum(p[1] for p in pts)/4
    if cz > 30 or math.hypot(cx, cz) > 1650 or math.hypot(cx, cz) < 18: continue
    w = math.dist(pts[0], pts[1]); d = math.dist(pts[1], pts[2])
    if w*d < 12: continue
    ang = math.atan2(pts[1][1]-pts[0][1], pts[1][0]-pts[0][0])
    la, lo = inv(cx, cz)
    base = min(elev(*inv(p[0], p[1])) for p in pts) - E0
    h = r['height'] or 8.0
    if h > 120: continue  # towers/antennas read as glitches at this scale
    B.append((cx, cz, w, d, ang, base, h))
print('buildings', len(B))
# --- trees: OSM points + a scatter in green land_use near the court ---
T = []
for r in pickle.load(open('/tmp/ov-land.pkl','rb')):
    if r['class'] == 'tree':
        g = wkb.loads(r['geometry']); x, z = game(g.y, g.x)
        if z < 30 and math.hypot(x, z) > 10: T.append((x, z, elev(g.y, g.x) - E0))
print('trees', len(T))
out = {'step': STEP, 'x0': float(xs[0]), 'z0': float(zs[0]), 'nx': len(xs), 'nz': len(zs),
       'nb': len(B), 'nt': len(T)}
buf = bytearray()
buf += np.round(H*10).astype(np.int16).tobytes()               # decimeters
b = np.array(B, np.float32)
q = np.stack([b[:,0]*4, b[:,1]*4, b[:,2]*10, b[:,3]*10, b[:,4]*1e4, b[:,5]*10, b[:,6]*10], 1)
buf += np.round(q).astype(np.int16).tobytes()                  # x,z quarter-m; w,d,base,h dm; angle 1e-4 rad
t = np.array(T, np.float32).reshape(-1, 3)
buf += np.round(t*4).astype(np.int16).tobytes()
open('/tmp/corona/corona.bin','wb').write(bytes(buf)); json.dump(out, open('/tmp/corona/corona.json','w'))
print(out, len(buf))
# sun
print('rim latlon', rlat, rlon)
