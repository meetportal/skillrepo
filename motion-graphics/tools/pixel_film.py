"""Runs a film: pixel_film.py <id> stills 0,1.5,3 | shot <name> | draft | film [shot ...] | sheet [per second] | boxes"""
import concurrent.futures as cf
import hashlib, importlib.util, json, math, multiprocessing as mp, os, pathlib, sys, time

ROOT = pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))


def load(rid):
    d = ROOT / "reels" / rid
    sys.path.insert(0, str(d))
    import pixel_core
    f = ROOT / "studio/public/vo" / rid / "words.json"
    words = json.loads(f.read_text()) if f.exists() else []
    pixel_core.W_AT = [(w["start"], w["end"]) for w in words]
    spec = importlib.util.spec_from_file_location("film", d / "film.py")
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    m.WORDS, m.RID = words, rid
    return m


def shot_at(F, t):
    return max((s for s in F.SHOTS if round(s["at"] * 30) <= round(t * 30)), key=lambda s: s["at"])


def stage(F, t):
    import pixel_core as K
    h = shot_at(F, t)
    look = h["look"]
    look = getattr(F, "LOOKS", {}).get(look) or __import__("pixel_places").LOOKS[look]
    S = K.Stage(F.PAINT, look, t)
    h["fn"](S, t, max(0.0, t - h["at"]))
    return S


F = None


def start(rid, threads):
    global F
    import numba
    numba.set_num_threads(threads)
    F = load(rid)


def job(a):
    i, out = a
    import cv2, numpy as np
    t0 = time.time()
    img = stage(F, i / 30).render(lut_for(F, i / 30))
    tmp = f"{out}.{os.getpid()}.png"
    cv2.imwrite(tmp, img[..., ::-1]); os.replace(tmp, out)
    return i, time.time() - t0


def lut_for(F, t):
    import numpy as np
    n = getattr(F, "COLOURS", 0)
    if not n:
        return None
    import pixel_core as K
    h = shot_at(F, t)
    d = ROOT / "out/pixel" / F.RID / "lut"
    f = d / f"{h['name']}.npy"
    if not f.exists():
        d.mkdir(parents=True, exist_ok=True)
        ends = [s["at"] for s in F.SHOTS if s["at"] > h["at"]] + [F.SECONDS]
        a, b = h["at"], min(ends)
        v = K.palette_lut([stage(F, a + (b - a) * q).render() for q in (0.05, 0.35, 0.65, 0.95)], n)
        tmp = f"{f}.{os.getpid()}.npy"; np.save(tmp, v); os.replace(tmp, f)
    return np.load(f)


def run(rid, frames, out, jobs=4):
    out.mkdir(parents=True, exist_ok=True)
    todo = [(i, str(out / f"{i:04d}.png")) for i in frames]
    t0, n = time.time(), 0
    with cf.ProcessPoolExecutor(jobs, mp.get_context("spawn"), start, (rid, max(1, 4 // jobs))) as ex:
        for i, s in ex.map(job, todo):
            n += 1
            if n % 30 == 0:
                print(f"{n}/{len(todo)}  {(time.time() - t0) / n:.2f} s a frame", flush=True)
    print(f"{len(todo)} frames in {time.time() - t0:.0f} s", flush=True)


def spans(F):
    s = sorted(F.SHOTS, key=lambda s: s["at"])
    return [(h, round(h["at"] * 30), round((s[k + 1]["at"] if k + 1 < len(s) else F.SECONDS) * 30)) for k, h in enumerate(s)]


def main():
    rid, what, args = sys.argv[1], sys.argv[2], sys.argv[3:]
    import cv2, numpy as np
    base = ROOT / "out/pixel" / rid
    m = load(rid)
    if what in ("stills", "shot"):
        d = base / "stills"
        if what == "shot":
            n = int(args[1]) if len(args) > 1 else 6
            a, b = next((a, b) for h, a, b in spans(m) if h["name"] == args[0])
            fr = [round(a + (b - 1 - a) * k / (n - 1)) for k in range(n)]
        else:
            fr = sorted({round(float(x) * 30) for q in args for x in q.split(",")})
        run(rid, fr, d, min(4, len(fr)))
        ims = [cv2.imread(str(d / f"{i:04d}.png")) for i in fr]
        k = 2 if len(ims) <= 6 else 1.5
        for i, im in zip(fr, ims):
            cv2.putText(im, f"{i / 30:.2f}", (3, 474), cv2.FONT_HERSHEY_SIMPLEX, 0.35, (255, 255, 255), 1)
        ims = [cv2.resize(im, None, fx=k, fy=k, interpolation=cv2.INTER_NEAREST) for im in ims]
        cols = 5 if k == 1.5 else 6
        while len(ims) % cols and len(ims) > cols:
            ims.append(np.zeros_like(ims[0]))
        rows = [np.hstack(ims[r:r + cols]) for r in range(0, len(ims), cols)]
        cv2.imwrite(str(base / "look.png"), np.vstack(rows))
        print(base / "look.png")
    elif what in ("film", "draft"):
        d = base / ("frames" if what == "film" else "draft")
        step = 1 if what == "film" else 3
        fr = []
        for h, a, b in spans(m):
            if args and h["name"] not in args:
                continue
            f = base / "lut" / f"{h['name']}.npy"
            if args or not (d / f"{a:04d}.png").exists():
                f.unlink(missing_ok=True)
            fr += [i for i in range(a, b) if i % step == 0 and (args or not (d / f"{i:04d}.png").exists())]
        fr.sort(key=lambda i: i)
        run(rid, fr, d)
    elif what == "raw":
        d = base / "frames"
        n = round(m.SECONDS * 30)
        miss = [i for i in range(n) if not (d / f"{i:04d}.png").exists()]
        assert not miss, f"missing frames {miss[:10]}"
        os.system(f"ffmpeg -v error -y -framerate 30 -i {d}/%04d.png -frames:v {n} -vf scale=1080:1920:flags=neighbor -c:v libx264 -qp 0 -preset ultrafast -pix_fmt yuv444p {base}/raw.mkv")
        print(base / "raw.mkv")
    elif what == "sound":
        ev = [dict(zip(("t", "name", "db", "pan", "pitch", "secs"), e)) for e in m.SOUND]
        bd = [dict(zip(("name", "from", "to", "db", "fade"), e)) for e in m.BEDS]
        (base).mkdir(parents=True, exist_ok=True)
        (base / "sound.json").write_text(json.dumps({"seconds": m.SECONDS, "events": sorted(ev, key=lambda e: e["t"]), "beds": bd}, indent=1))
        print(base / "sound.json")
    elif what == "sheet":
        d = base / (args[1] if len(args) > 1 else "frames")
        st = round(30 / float(args[0] if args else 3))
        ims = [cv2.imread(str(d / f"{i:04d}.png")) for i in range(0, round(m.SECONDS * 30), st) if (d / f"{i:04d}.png").exists()]
        cols, per = 11, 33
        for p in range(0, len(ims), per):
            q = ims[p:p + per]
            q += [np.zeros_like(ims[0])] * (-len(q) % cols)
            cv2.imwrite(str(base / f"sheet{p // per + 1}.png"), np.vstack([np.hstack(q[r:r + cols]) for r in range(0, len(q), cols)]))
            print(base / f"sheet{p // per + 1}.png")


if __name__ == "__main__":
    main()
