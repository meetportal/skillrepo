"""Find words that share letters, in English and Hinglish, and the fewest moves from one to the next.

.venv/bin/python tools/word_pairs.py HERE                 near words: same letters, one tile more, one less, one changed, hidden inside
.venv/bin/python tools/word_pairs.py --set MAILINFRA      every word these tiles can lay
.venv/bin/python tools/word_pairs.py --phrase MAILINFRA   the whole set used up, in two or three words
.venv/bin/python tools/word_pairs.py --chain NOTHING THERE    a way from word to word, a few tiles in or out each time
.venv/bin/python tools/word_pairs.py --moves NOTHING THERE    what stays, what moves, what comes, what goes
--lang hinglish searches tools/hinglish.txt (add your own words there, one a line), --lang english tools/english.txt, default both. --max N lines."""
import argparse
import heapq
import pathlib
import signal
from collections import Counter

signal.signal(signal.SIGPIPE, signal.SIG_DFL)
HERE = pathlib.Path(__file__).resolve().parent
p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
p.add_argument("words", nargs="*")
p.add_argument("--set"), p.add_argument("--phrase"), p.add_argument("--chain", nargs=2), p.add_argument("--moves", nargs=2)
p.add_argument("--lang", choices=["english", "hinglish", "both"], default="both")
p.add_argument("--max", type=int, default=40)
a = p.parse_args()
if not (a.words or a.set or a.phrase or a.chain or a.moves):
    p.error("give a word, or --set, --phrase, --chain or --moves")
RANK, TAG = {}, {}
for lang in (["english", "hinglish"] if a.lang == "both" else [a.lang]):
    for n, w in enumerate((HERE / f"{lang}.txt").read_text().split()):
        w = w.upper()
        if w not in RANK or n < RANK[w]:
            RANK[w] = n
        TAG[w] = TAG.get(w, "") + lang[0]
BAG = {w: Counter(w) for w in RANK}
size = lambda c: sum(c.values())
show = lambda ws: "  ".join(f"{w}{'*' if TAG.get(w) == 'h' else ''}" for w in ws[: a.max]) or "nothing"
by = lambda ws: sorted(ws, key=lambda w: RANK[w])
inside = lambda w, big: not BAG[w] - big


def moves(x, y):
    """Fewest tiles that travel: the longest run of letters that keeps its order may just slide along."""
    L = [[0] * (len(y) + 1) for _ in range(len(x) + 1)]
    for i in range(len(x)):
        for j in range(len(y)):
            L[i + 1][j + 1] = L[i][j] + 1 if x[i] == y[j] else max(L[i][j + 1], L[i + 1][j])
    i, j, keep = len(x), len(y), []
    while i and j:
        if x[i - 1] == y[j - 1]:
            keep.append(x[i - 1]); i -= 1; j -= 1
        elif L[i - 1][j] >= L[i][j - 1]:
            i -= 1
        else:
            j -= 1
    k = Counter(keep); both = Counter(x) & Counter(y)
    s = lambda c: "".join(c.elements()) or "-"
    return f"keeps its order: {''.join(reversed(keep)) or '-'}   jumps: {s(both - k)}   goes: {s(Counter(x) - both)}   comes: {s(Counter(y) - both)}"


for w in map(str.upper, a.words):
    b = Counter(w)
    near = {"same letters": [], "one tile more": [], "one tile less": [], "one tile changed": []}
    for v, c in BAG.items():
        if v == w:
            continue
        more, less = size(c - b), size(b - c)
        k = {(0, 0): "same letters", (1, 0): "one tile more", (0, 1): "one tile less", (1, 1): "one tile changed"}.get((more, less))
        if k:
            near[k].append(v)
    print(w)
    for k, v in near.items():
        print(f"  {k}: {show(by(v))}")
    print("  hidden inside, in order:", show(by([v for v in BAG if 1 < len(v) < len(w) and v in w])))
    print("  hides in:", show(by([v for v in BAG if len(v) > len(w) and w in v])))
if a.set:
    b = Counter(a.set.upper())
    got = [w for w in BAG if inside(w, b)]
    for n in sorted({len(w) for w in got}, reverse=True):
        print(f"{n}: {show(by([w for w in got if len(w) == n]))}")
if a.phrase:
    b = Counter(a.phrase.upper())
    got, out = by([w for w in BAG if inside(w, b) and (len(w) > 1 or w in "AI")]), []
    of = {}
    for w in got:
        of.setdefault("".join(sorted(w)), []).append(w)
    for x in got:
        r = b - BAG[x]
        for y in of.get("".join(sorted(r.elements())), []):
            if RANK[x] <= RANK[y]:
                out.append((max(RANK[x], RANK[y]), f"{x} {y}"))
        for y in got:
            if RANK[y] < RANK[x] or BAG[y] - r:
                continue
            for z in of.get("".join(sorted((r - BAG[y]).elements())), []):
                if RANK[z] >= RANK[y]:
                    out.append((1000 + max(RANK[x], RANK[y], RANK[z]), f"{x} {y} {z}"))
    print("\n".join(t for _, t in sorted(out)[: a.max]) or "nothing")
if a.moves:
    print(moves(*map(str.upper, a.moves)))
if a.chain:
    x, y = map(str.upper, a.chain)
    for w in (x, y):
        BAG.setdefault(w, Counter(w)); RANK.setdefault(w, 0)
    common = [w for w in BAG if RANK[w] < 6000 and abs(len(w) - len(x)) < 6]
    common += [w for w in (x, y) if w not in common]
    heap, seen = [(0, [x])], set()
    while heap:
        d, way = heapq.heappop(heap); w = way[-1]
        if w in seen:
            continue
        seen.add(w)
        if w == y:
            for p0, p1 in zip(way, way[1:]):
                print(f"{p0} > {p1}   {moves(p0, p1)}")
            break
        if len(way) > 7:
            continue
        for v in common:
            if v not in seen:
                c = size(BAG[v] - BAG[w]) + size(BAG[w] - BAG[v])
                if c <= 4:
                    heapq.heappush(heap, (d + 1 + c * c * .5 + RANK[v] / 6000, way + [v]))
    else:
        print("no way of everyday words; try a word between")
