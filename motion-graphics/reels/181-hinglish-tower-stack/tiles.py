"""Draws the cement tile of this courtyard (own pattern, pressed in four pigments) as colour, height and gloss maps.
One picture = 4 x 4 tiles, each worn a little differently. python tiles.py <folder>"""
import sys, os, numpy as np, cv2
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True); N = 1024; rng = np.random.default_rng(181)
CREAM, TEAL, OX, OCH = [np.array(c, float) for c in ((222, 208, 180), (52, 103, 108), (150, 66, 47), (205, 148, 66))]
S = 2
def tile():
    n = N*S; yy, xx = np.mgrid[0:n, 0:n].astype(np.float32)/n*2-1
    lab = np.zeros((n, n), np.uint8)                       # 0 cream 1 teal 2 oxide 3 ochre
    def put(m, i): lab[m] = i
    # quarter rounds in the corners: four tiles make a medallion
    for sx in (-1, 1):
        for sy in (-1, 1):
            r = np.hypot(xx-sx, yy-sy); a = np.arctan2(yy-sy, xx-sx)
            put(r < .80, 1); put(r < .70, 0)
            put(r < .60+.055*np.cos(a*16), 2); put(r < .47, 0); put(r < .43, 3)
            put(r < .30+.10*np.cos(a*8), 0); put(r < .20+.06*np.cos(a*8), 1); put(r < .075, 0)
    # eight petals in the middle
    r = np.hypot(xx, yy); a = np.arctan2(yy, xx)
    for k in range(4):
        t = k*np.pi/2; u = xx*np.cos(t)+yy*np.sin(t); w = -xx*np.sin(t)+yy*np.cos(t)
        put((np.hypot(u-.02, w-.62) < .80) & (np.hypot(u-.02, w+.62) < .80) & (u > .13) & (u < .60), 2)
        put((np.hypot(u-.02, w-.68) < .80) & (np.hypot(u-.02, w+.68) < .80) & (u > .20) & (u < .50), 3)
    for k in range(4):
        t = np.pi/4+k*np.pi/2; u = xx*np.cos(t)+yy*np.sin(t); w = -xx*np.sin(t)+yy*np.cos(t)
        put((np.abs(w) < .055*(1-(u-.27)**2/.03).clip(0)) & (u > .1) & (u < .44), 1)
    put(r < .12, 1); put(r < .065, 0)
    # hand poured: the borders wander a little
    g = lambda s: cv2.GaussianBlur(rng.normal(size=(n//8, n//8)).astype(np.float32), (0, 0), s)
    dx, dy = [cv2.resize(g(6), (n, n), interpolation=cv2.INTER_CUBIC)*n*.010*6/1.0 for _ in 'ab']
    m = np.mgrid[0:n, 0:n].astype(np.float32); lab = cv2.remap(lab, m[1]+dx, m[0]+dy, cv2.INTER_NEAREST, borderMode=cv2.BORDER_REFLECT)
    c = np.stack([CREAM, TEAL, OX, OCH])[lab]*(1+rng.normal(0, .035))
    c = cv2.resize(c.astype(np.float32), (N, N), interpolation=cv2.INTER_AREA)
    return c, cv2.resize((lab > 0).astype(np.float32), (N, N), interpolation=cv2.INTER_AREA)
def noise(sig, n=N*4):
    k = max(1, int(sig/2)); m = n//k+8; a = cv2.GaussianBlur(rng.normal(size=(m, m)).astype(np.float32), (0, 0), max(.6, sig/k))
    a = cv2.resize(a, (n+8*k, n+8*k), interpolation=cv2.INTER_CUBIC)[4*k:4*k+n, 4*k:4*k+n]; return a/a.std()
rows, H = [], []
for j in range(4):
    r = [tile() for _ in range(4)]; rows.append(np.hstack([a[0] for a in r]))
col = np.vstack(rows); n = N*4
cloud, mid, fine = noise(260), noise(40), noise(2.2)
worn = 1/(1+np.exp(-(cloud*.9+mid*.75+fine*.25-1.35)*3.2))             # walked-over pigment, paler
col = col*(1-.42*worn[..., None])+np.array([200, 186, 162])*.42*worn[..., None]
col *= (1+.035*mid+.028*fine)[..., None]
sp = (noise(1.2) > 3.0).astype(np.float32); sp = cv2.GaussianBlur(sp, (0, 0), 1.1); col *= (1-.45*sp.clip(0, 1))[..., None]
yy, xx = np.mgrid[0:n, 0:n]; d = np.minimum.reduce([xx % N, N-1-xx % N, yy % N, N-1-yy % N]).astype(np.float32)
d += mid*1.0+fine*.7
j = 1-np.clip((d-4.5)/3.0, 0, 1); dirt = np.exp(-np.clip(d, 0, None)/26)*(.20+.10*np.clip(cloud, -1, 2))
col *= (1-dirt.clip(0, .5))[..., None]; col = col*(1-j[..., None])+np.array([112, 98, 82])*j[..., None]
hgt = .5-.32*j+.02*mid+.012*fine-.10*sp.clip(0, 1); 
for a in range(4):
    for b in range(4): hgt[a*N:(a+1)*N, b*N:(b+1)*N] += rng.normal(0, .035)
rough = .30+.22*worn+.045*mid+.05*fine+.40*j
cv2.imwrite(f'{OUT}/tile_col.jpg', col.clip(0, 255).astype(np.uint8)[..., ::-1], [1, 93])
cv2.imwrite(f'{OUT}/tile_hgt.png', (hgt.clip(0, 1)*65535).astype(np.uint16))
cv2.imwrite(f'{OUT}/tile_rgh.jpg', (rough.clip(0, 1)*255).astype(np.uint8), [1, 93])
