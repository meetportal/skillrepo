"""Frames -> film. Neighbouring frames of the same shot are moved onto each other along the motion in the picture and averaged where they agree (few
samples leave faint patches that would crawl), then a little bloom, vignette and living grain. python finish181.py <frames> <out.mkv> [--stills dir --only 1,2]"""
import sys, os, json, bisect, argparse, subprocess, threading, numpy as np, cv2
from concurrent.futures import ThreadPoolExecutor
ap = argparse.ArgumentParser(); ap.add_argument('src'); ap.add_argument('out'); ap.add_argument('--contacts', default='/root/w/contacts.json'); ap.add_argument('--stills'); ap.add_argument('--only'); ap.add_argument('--reach', type=int, default=2); ap.add_argument('--n', type=int, default=859); A = ap.parse_args()
cv2.setNumThreads(1); CUT = [round(c*30-.02) for c in json.load(open(A.contacts))['cuts'][:-1]]; shot = lambda n: bisect.bisect_right(CUT, n)
path = lambda n: f'{A.src}/{n:05d}.png'; keep, lock = {}, threading.Lock()
def get(n):
    with lock:
        if n in keep: return keep[n]
    x = cv2.imread(path(n), cv2.IMREAD_UNCHANGED)[..., :3]; x = x.astype(np.float32)/(65535 if x.dtype == np.uint16 else 255); g = cv2.createCLAHE(3., (8, 8)).apply((x.mean(-1)*255).astype(np.uint8))
    with lock:
        keep[n] = (x, g)
        for k in [k for k in keep if k < n-22]: del keep[k]
    return x, g
def steady(n):
    x, g = get(n); h, w = g.shape; yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); acc, tot = x.copy(), np.ones((h, w), np.float32); dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_FAST)
    for k in range(-A.reach, A.reach+1):
        m = n+k
        if k == 0 or not 0 <= m < A.n or shot(m) != shot(n) or not os.path.exists(path(m)): continue
        x2, g2 = get(m); fl = dis.calc(g, g2, None); mx, my = xx+fl[..., 0], yy+fl[..., 1]; z = cv2.remap(x2, mx, my, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
        d = np.abs(cv2.blur(z-x, (5, 5))).max(-1)+.35*np.abs(z-x).max(-1); q = np.exp(-(d/.032)**2)*((mx > 1) & (mx < w-2) & (my > 1) & (my < h-2)); acc += z*q[..., None]; tot += q
    return acc/tot[..., None]
def grade(x, n):
    h, w = x.shape[:2]; lin = np.clip(x, 0, 1)**2.2; s = cv2.resize(lin, (w//4, h//4), interpolation=cv2.INTER_AREA); hi = np.clip(s-.45, 0, None)
    glow = cv2.resize(.6*cv2.GaussianBlur(hi, (0, 0), w*.004)+.4*cv2.GaussianBlur(hi, (0, 0), w*.014), (w, h)); lin = lin+glow*.16
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); d = ((xx/w-.5)/.75)**2+((yy/h-.46)/.72)**2; lin *= (1-.16*np.clip(d, 0, 1.3)**1.3)[..., None]; y = np.clip(lin, 0, 1.2)**(1/2.2)
    r = np.random.default_rng(1000+n); nz = cv2.GaussianBlur(r.standard_normal((h, w), np.float32), (0, 0), .7)*1.9; l = np.clip(y.mean(-1), 0, 1); return np.clip(y+(nz*.0075*(.4+.6*np.sqrt(np.clip(4*l*(1-l), 0, 1))))[..., None], 0, 1)
def one(n): return n, (grade(steady(n), n)*255+np.random.default_rng(n).random((1,), np.float32)*0+.5).astype(np.uint8)
if A.stills:
    os.makedirs(A.stills, exist_ok=True)
    for n in map(int, A.only.split(',')): cv2.imwrite(f'{A.stills}/{n:05d}.png', one(n)[1])
    sys.exit()
h, w = get(0)[0].shape[:2]
ff = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{w}x{h}', '-r', '30', '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p', '-c:v', 'ffv1', '-level', '3', '-g', '1', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', A.out], stdin=subprocess.PIPE)
with ThreadPoolExecutor(4) as ex:
    for i in range(0, A.n, 12):
        for n, y in ex.map(one, range(i, min(A.n, i+12))): ff.stdin.write(y.tobytes())
ff.stdin.close(); sys.exit(ff.wait())
