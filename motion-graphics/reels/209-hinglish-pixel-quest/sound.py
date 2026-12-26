"""Sound cues in frames, bound to the events of film.py. Writes sound.json for tools/pixel_sound.py."""
import json, pathlib
E = [(0, 'eye_alarm', -9, 0), (13, 'title', -14, 0), (22, 'crack', -16, .3),
     (41, 'whoosh_big', -9, 0), (45, 'pop', -14, 0), (57, 'pop', -14, .2), (84, 'chime', -17, 0),
     (103, 'charge', -13, .4), (106, 'hop', -12, -.2), (107, 'perfect', -15, .3),
     (154, 'swarm', -8, -.4), (166, 'land', -12, 0), (182, 'land', -12, 0), (192, 'whoosh', -8, 0), (193, 'swarm', -9, .2), (203, 'land', -11, 0),
     (240, 'step', -10, -.2), (246, 'step', -10, .2), (252, 'step', -10, -.2),
     (262, 'crack', -7, 0), (270, 'crack', -8, .3), (274, 'stone', -12, -.2), (278, 'charge', -10, 0),
     (290, 'eye_alarm', -2, 0), (291, 'slam', -5, 0), (308, 'whoosh_big', -4, 0), (318, 'block', -5, 0),
     (322, 'fall', -7, 0), (346, 'splash', -2, 0), (356, 'bubble', -10, -.3), (364, 'bubble', -11, .3),
     (376, 'whoosh', -9, .3), (386, 'slam', -5, 0), (388, 'hop', -13, -.3),
     (423, 'whoosh', -14, -.4), (430, 'land', -5, -.5), (442, 'land', -6, 0), (452, 'land', -6, .5), (450, 'title', -15, 0),
     (478, 'step_soft', -8, .3), (482, 'unfurl', -13, -.3), (484, 'chime', -13, -.3),
     (505, 'step', -9, 0), (509, 'pop', -15, -.4), (520, 'step', -9, 0), (522, 'pop', -14, .3), (532, 'step', -9, 0), (534, 'pop', -13, -.3), (544, 'step', -9, 0), (546, 'perfect', -13, 0),
     (572, 'hop', -7, 0), (580, 'whoosh', -8, .3), (585, 'land', -4, 0), (586, 'crack', -5, .3), (594, 'sink', -12, .4),
     (607, 'sign', -8, -.3), (609, 'paper', -7, 0), (612, 'confetti', -11, 0), (621, 'chime', -9, .2), (633, 'step_soft', -9, .2), (643, 'step_soft', -10, .2),
     (700, 'slam', -5, 0), (705, 'title', -11, 0), (706, 'confetti', -13, 0),
     (733, 'hop', -8, -.3), (747, 'button', -2, 0), (748, 'slam', -8, 0), (750, 'perfect', -10, 0), (751, 'unfurl', -14, 0),
     (772, 'sign', -13, 0), (792, 'whoosh', -13, -.5), (806, 'paper', -8, -.4), (808, 'sign', -8, -.4), (810, 'stone', -14, .3), (829, 'coin', -3, .3), (831, 'chime', -10, .2), (832, 'confetti', -12, 0),
     (842, 'step_soft', -11, 0), (855, 'step_soft', -11, 0)]
E += [(at, 'land', -5 + i % 2 * -1, x / 7) for i, (x, k, at) in enumerate([(-4.2, 0, 648), (-1.2, 1, 657), (2.2, 2, 665), (4.8, 3, 673), (1.0, 4, 682), (-3.0, 5, 690), (.3, 6, 697)])]
B = [('wind', 0, 98, -27), ('warm', 98, 154, -33), ('dawn', 154, 262, -31), ('drone', 256, 322, -23), ('wind', 318, 346, -19), ('storm', 344, 402, -25), ('dawn', 402, 474, -28),
     ('warm', 474, 560, -28), ('dawn', 556, 728, -26), ('warm', 726, 866, -28), ('wind', 726, 866, -34)]
json.dump(dict(seconds=866 / 30, events=[dict(t=round(a / 30, 3), name=n, db=d, pan=p) for a, n, d, p in sorted(E)],
               beds=[{'name': n, 'from': a / 30, 'to': b / 30, 'db': d, 'fade': .25} for n, a, b, d in B]), open(pathlib.Path(__file__).parent / 'sound.json', 'w'), indent=1)
