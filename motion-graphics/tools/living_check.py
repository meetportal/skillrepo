"""Check a motion-living-type film letter by letter, from the report of studio/living_probe.mjs.

(cd studio && node living_probe.mjs src/v4/<reel>/entry.ts <Comp> ../out/v4/<id>_probe.json)
.venv/bin/python tools/living_check.py out/v4/<id>_probe.json [reels/<id>/film.json] [--write]

FAULT letters that run into each other, a letter that trembles, a block whose outer edge moves or whose stems differ, rows spaced out because the width
axis ran out, text outside the safe area, under 44 px, too short to read, digits, an invisible letter. NOTE things to look at.
In film.json "spoken": {"text": frame of its last word} lets a text leave 8 frames after that word. --write puts "texts" into film.json for tools/flow_check.py.
Letters that go faster than 14 px a frame do not count as reading time. Text marked `set` is a picture and need not be read or stay inside; `touch` letters may overlap."""
import collections
import json
import pathlib
import sys

write = "--write" in sys.argv
args = [a for a in sys.argv[1:] if not a.startswith("--")]
rep = json.loads(pathlib.Path(args[0]).read_text())
film_path = pathlib.Path(args[1]) if len(args) > 1 else None
film = json.loads(film_path.read_text()) if film_path else {}
found = collections.defaultdict(list)          # message -> frames
floods = {w["f"] for w in rep["words"] if w.get("flood")}   # one word lies over another on purpose
rep["words"] = [w for w in rep["words"] if not w.get("flood")]
runs = collections.defaultdict(dict)           # (scene, block, text) -> frame -> word
for w in rep["words"]:
    key = (w.get("scene", ""), w.get("block") or "", w["text"])
    if w["f"] in runs[key]:                    # the same text twice in a frame: keep them apart
        key = (*key, "second")
    runs[key][w["f"]] = w


def say(kind, msg, f):
    found[(kind, msg)].append(f)


blocks = collections.defaultdict(list)


def calm(fr, f):
    """Can be read in this frame: no letter goes faster than 14 px a frame."""
    if f - 1 not in fr:
        return True
    was = {g[8]: g for g in fr[f - 1]["g"]}
    return all(g[8] not in was or max(abs(g[1] - was[g[8]][1]), abs(g[4] - was[g[8]][4])) < 14 for g in fr[f]["g"])


texts = []
for key, fr in runs.items():
    name = f"{key[0]}: '{key[2]}'"
    frames = sorted(fr)
    for f in frames:
        w = fr[f]
        if w.get("stuck"):
            say("NOTE", f"{name}: the dot of {'/'.join(w['stuck'])} sticks to its stem, use less weight", f)
        if w.get("block"):
            blocks[(key[0], w["block"], f)].append(w)
            if w.get("edge"):
                e = max(abs(w["g"][0][1] - w["edge"][0]), abs(w["g"][-1][3] - w["edge"][1]))
                if e > 1.5:
                    say("FAULT", f"{name} misses its outer edge by {e:.0f} px", f)
            if w.get("loose") and abs(w["loose"]) > .08:
                say("FAULT", f"{name} is spaced out or squeezed, the width axis is at its end: fewer rows, a wider face or a milder h", f)
        elif w.get("loose") and abs(w["loose"]) > .06:
            say("NOTE", f"{name} is {'spaced out' if w['loose'] > 0 else 'squeezed'} by tracking, the width axis is at its end: change size, stem or word", f)
        now = {g[8]: g for g in w["g"]}
        was = {g[8]: g for g in fr[f - 1]["g"]} if f - 1 in fr else {}
        if not w.get("touch"):
            for (a, b), gap in zip(zip(w["g"], w["g"][1:]), w["gaps"]):
                if gap is not None and gap < max(1.0, .006 * a[5]):
                    say("FAULT" if gap < 0 else "NOTE", f"{name} letters {a[0]}{b[0]} {'run into each other' if gap < 0 else 'nearly touch'}", f)
    # trembling: a letter that goes back and forth by more than a pixel and a half from frame to frame
    path = collections.defaultdict(dict)
    for f in frames:
        for g in fr[f]["g"]:
            path[(g[8], g[0])][f] = (g[1], g[5])
    for (i, ch), xs in path.items():
        for f in sorted(xs):
            q = [xs.get(f + k) for k in range(4)]
            if None in q:
                continue
            if max(v[1] for v in q) > 1.04 * min(v[1] for v in q):      # it grows or the view goes in
                continue
            d = [b[0] - a[0] for a, b in zip(q, q[1:])]
            if min(map(abs, d)) > 1.5 and d[0] * d[1] < 0 and d[1] * d[2] < 0:
                say("FAULT", f"{name} letter {ch} trembles", f)
    if any(w.get("set") for w in fr.values()):
        continue
    # reading
    full = [f for f in frames if all(g[7] > .9 for g in fr[f]["g"])]
    most = max((len(fr[f]["g"]) for f in full), default=0)
    whole = [f for f in full if len(fr[f]["g"]) == most]
    if not whole:
        say("FAULT", f"{name} is never fully there", frames[0])
        continue
    if any(c.isdigit() for c in key[2]):
        say("FAULT", f"{name} has a digit", frames[0])
    mid = fr[whole[len(whole) // 2]]
    size = max(g[5] for g in mid["g"])
    if size < 44:
        say("FAULT", f"{name} is {size} px", whole[0])
    box = [min(g[1] for g in mid["g"]), min(g[2] for g in mid["g"]), max(g[3] for g in mid["g"]), max(g[4] for g in mid["g"])]
    if box[0] < 69 or box[2] > 1011 or box[1] < 269 or box[3] > 1301:
        say("FAULT", f"{name} rests outside the safe area {[round(v) for v in box]}", whole[len(whole) // 2])
    first = min(f for f in frames if len(fr[f]["g"]) >= max(1, most - 1))
    last_word = film.get("spoken", {}).get(key[2])
    need, stay = 10 + 6 * len(key[2].split()), sum(f >= first and calm(fr, f) for f in frames)
    if last_word is not None:
        if frames[-1] + 1 - last_word < 8:
            say("FAULT", f"{name} leaves {frames[-1] + 1 - last_word} frames after its last word, needs 8", frames[-1])
    elif stay < need:
        say("FAULT", f"{name} can be read for {stay} frames, needs {need}", frames[0])
    x = {"say": key[2], "in": frames[0], "out": frames[-1] + 1, "size": size, "box": [round(v) for v in box]}
    if last_word is not None:
        x["last"] = last_word
    texts.append(x)
# two different words that lie on each other
byframe = collections.defaultdict(list)
for key, fr in runs.items():
    for f, w in fr.items():
        if not w.get("set") and not w.get("touch"):
            byframe[f].append((key, [g for g in w["g"] if g[7] > .5]))
for f, ws in byframe.items():
    if f in floods:
        continue
    for n, (ka, a) in enumerate(ws):
        for kb, b in ws[n + 1:]:
            for p in a:
                for q in b:
                    x, y = min(p[3], q[3]) - max(p[1], q[1]), min(p[4], q[4]) - max(p[2], q[2])
                    if x > 0 and y > 0 and x * y > .15 * min((p[3] - p[1]) * (p[4] - p[2]), (q[3] - q[1]) * (q[4] - q[2])):
                        say("NOTE", f"'{ka[2]}' and '{kb[2]}' lie on each other", f)
for (scene, block, f), ws in blocks.items():
    for w in ws:
        st = [g[6] for g in w["g"] if g[6]]
        if st and max(st) / min(st) > 1.15:
            say("FAULT", f"{scene}: '{w['text']}' stems differ inside the row, {min(st):.0f} to {max(st):.0f} px", f)
    st = [sum(g[6] for g in w["g"]) / len(w["g"]) for w in ws]
    if max(st) / max(.1, min(st)) > 1.25:
        say("NOTE", f"{scene}: rows of {block} have stems of {min(st):.0f} and {max(st):.0f} px; give the block one `stem` unless meant", f)
order = sorted(found.items(), key=lambda q: (q[0][0], q[1][0]))
for (kind, msg), f in order:
    print(kind, msg, f"(frame {f[0]}{f' to {f[-1]}, {len(f)} frames' if len(f) > 1 else ''})")
if write and film_path:
    film["texts"] = sorted(texts, key=lambda x: x["in"])
    film_path.write_text(json.dumps(film, indent=1, ensure_ascii=False) + "\n")
    print(f"{len(texts)} texts written to {film_path}")
print(f"{len(runs)} words in {rep['frames']} frames,", sum(k[0] == "FAULT" for k in found), "faults")
sys.exit(any(k[0] == "FAULT" for k in found))
