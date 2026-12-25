"""One block per place. A film names a theme and may override any key of it in reels/<id>/film.json ("theme": {"base": ..., ...}).

hall: hdri (Poly Haven, CC0, a real photographed place), rot (degrees, what stands behind the board), light (how much the place
      lights the board), show (how bright it looks behind the board), extras (list of builders in flap_plates.py)
      `ceiling`: height of the roof over the board centre in board metres, where the hanger rods end
lights: area lamps in board space, metres; `at`, `to`, `size` [x, y], `power` W, `color` linear RGB, optional `name`
frame / rail / box: paint of the sheet, of the bars between the rows and of the outer case; `scan` is a Poly Haven texture
flap: colour of the plastic, ink, font file in the cache, cap height as a share of the full letter, stretch
grade: exposure (stops), temp (minus is cooler), contrast, sat, black (lift), grain, vignette
"""

THEMES = {
    "night-airport": {
        "hall": {"set": "airport", "hdri": "rooftop_night", "res": "8k", "rot": 0, "light": 0.03, "show": 0.03, "tint": [0.55, 0.75, 1.15]},
        "lights": [
            {"name": "key", "at": [-1.15, -1.25, 0.98], "to": [0.0, 0, 0.1], "size": [0.7, 0.25], "power": 48, "color": [0.72, 0.88, 1.0]},
            {"name": "lamp", "at": [1.5, -0.7, -0.5], "to": [0.2, 0, -0.1], "size": [0.12, 0.12], "power": 13, "color": [1.0, 0.56, 0.22]},
        ],
        "frame": {"color": [0.012, 0.013, 0.015], "rough": 0.42, "metal": 0.0, "dust": 0.5},
        "rail": {"color": [0.30, 0.31, 0.33], "rough": 0.32, "metal": 1.0, "dust": 0.3},
        "box": {"color": [0.020, 0.021, 0.024], "rough": 0.35, "metal": 0.0, "dust": 0.5},
        "title": {"color": [0.80, 0.80, 0.78], "plate": [0.018, 0.019, 0.022]},
        "flap": {"color": [0.0150, 0.0150, 0.0158], "ink": [0.78, 0.77, 0.72], "rough": 0.5, "font": "barlow-semi-condensed-600", "cap": 0.74, "wear": 0.6},
        "grade": {"exposure": 0.25, "temp": -0.03, "contrast": 1.14, "sat": 0.95, "black": 0.0, "grain": 0.009, "vignette": 0.22},
        "room": {"hum": 0.5, "air": 0.8, "echo": 1.5, "echo_db": -17},
    },
    "railway-morning": {
        "hall": {"set": "railway", "ceiling": 0.95, "hdri": "bloem_train_track_clear", "res": "8k", "rot": 0, "light": 2.2, "show": 3.0, "tint": [1.1, 0.95, 0.78], "haze": {"far": 24, "color": [0.62, 0.45, 0.28], "most": 0.75}},
        "lights": [
            {"name": "sun", "at": [-1.9, -2.3, 0.55], "to": [0, 0, 0], "size": [0.09, 0.09], "power": 150, "color": [1.0, 0.72, 0.42], "gobo": True},
        ],
        "frame": {"color": [0.05, 0.115, 0.13], "rough": 0.38, "metal": 0.0, "dust": 1.0},
        "rail": {"color": [0.52, 0.42, 0.20], "rough": 0.5, "metal": 0.0, "dust": 1.0},
        "box": {"color": [0.05, 0.115, 0.13], "rough": 0.42, "metal": 0.0, "dust": 1.0},
        "title": {"color": [0.03, 0.025, 0.02], "plate": [0.72, 0.50, 0.06]},
        "flap": {"color": [0.021, 0.020, 0.019], "ink": [0.80, 0.76, 0.64], "rough": 0.55, "font": "overpass-700", "cap": 0.70, "wear": 1.0},
        "grade": {"exposure": -0.25, "temp": 0.04, "contrast": 1.10, "sat": 1.0, "black": 0.004, "grain": 0.009, "vignette": 0.18},
        "fan": {"at": [0.1, 0.05], "blades": 3, "turns": 0.30, "dark": 0.62, "width": 0.15, "reach": 0.8, "soft": 0.07},
        "room": {"hum": 0.25, "air": 1.0, "echo": 1.0, "echo_db": -19},
    },
    "terminal-evening": {
        "hall": {"set": "terminal", "hdri": "rooftop_night", "res": "8k", "rot": 0, "light": 0.03, "show": 0.03, "tint": [0.6, 0.65, 1.1]},
        "lights": [
            {"name": "key", "at": [-1.1, -1.35, 0.95], "to": [0, 0, 0.1], "size": [0.5, 0.5], "power": 60, "color": [1.0, 0.76, 0.48]},
            {"name": "city", "at": [1.9, -0.9, 0.2], "to": [0, 0, 0], "size": [0.4, 1.2], "power": 20, "color": [0.40, 0.55, 1.0]},
        ],
        "frame": {"color": [0.105, 0.010, 0.016], "rough": 0.30, "metal": 0.0, "dust": 0.35},
        "rail": {"color": [0.62, 0.40, 0.14], "rough": 0.26, "metal": 1.0, "dust": 0.3},
        "box": {"color": [0.62, 0.55, 0.42], "rough": 0.33, "metal": 0.0, "dust": 0.4},
        "title": {"color": [0.62, 0.40, 0.14], "plate": [0.105, 0.010, 0.016]},
        "flap": {"color": [0.0165, 0.0145, 0.0140], "ink": [0.82, 0.74, 0.58], "rough": 0.48, "font": "jost-600", "cap": 0.72, "wear": 0.6},
        "grade": {"exposure": 0.05, "temp": 0.05, "contrast": 1.12, "sat": 1.0, "black": 0.002, "grain": 0.009, "vignette": 0.22},
        "room": {"hum": 0.35, "air": 0.7, "echo": 1.2, "echo_db": -18},
    },
    "gallery-night": {
        "hall": {"set": "gallery", "ceiling": 1.85, "hdri": "rooftop_night", "res": "8k", "rot": 0, "light": 0.02, "show": 0.02, "tint": [0.6, 0.75, 1.1]},
        "lights": [
            {"name": "key", "at": [-1.5, -1.9, 1.35], "to": [0.05, 0, 0.0], "size": [0.55, 0.30], "power": 105, "color": [1.0, 0.93, 0.84]},
            {"name": "rim", "at": [1.7, -0.45, 0.5], "to": [0.2, 0, 0.0], "size": [0.10, 0.9], "power": 11, "color": [0.36, 0.55, 1.0]},
        ],
        "frame": {"color": [0.014, 0.014, 0.015], "rough": 0.42, "metal": 0.0, "dust": 0.4},
        "rail": {"color": [0.26, 0.26, 0.27], "rough": 0.34, "metal": 1.0, "dust": 0.2},
        "box": {"color": [0.022, 0.022, 0.024], "rough": 0.36, "metal": 0.0, "dust": 0.4},
        "title": {"color": [0.80, 0.80, 0.78], "plate": [0.018, 0.018, 0.020]},
        "flap": {"color": [0.0150, 0.0148, 0.0150], "ink": [0.78, 0.76, 0.70], "rough": 0.52, "font": "barlow-semi-condensed-600", "big_font": "league-gothic-400", "cap": 0.74, "wear": 0.5},
        "grade": {"exposure": 0.1, "temp": 0.0, "contrast": 1.12, "sat": 1.0, "black": 0.0, "grain": 0.009, "vignette": 0.22},
        "room": {"hum": 0.35, "air": 0.8, "echo": 1.8, "echo_db": -16},
    },
}
