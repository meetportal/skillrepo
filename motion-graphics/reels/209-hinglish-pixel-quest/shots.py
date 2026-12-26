"""shots.json for tools/qa.py from the shot list of film.py."""
import json, pathlib, re
d = pathlib.Path(__file__).parent; s = (d / 'film.py').read_text(); s = s[s.index('SHOTS = ['):]
L = re.findall(r"\((\d+), '(\w+)', \w+\)", s); N = 866
json.dump([dict(id=n, **{'from': int(a)}, to=int(L[i + 1][0]) if i + 1 < len(L) else N, what=n) for i, (a, n) in enumerate(L)], open(d / 'shots.json', 'w'), indent=1); print(len(L))
