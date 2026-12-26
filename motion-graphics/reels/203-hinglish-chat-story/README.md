# How this film was made

`cut_voice.py` (voice), `plan_b.py` (all shots, cameras and phone positions), `ui_b.py` (chat), `place.py` (rooms), then:

    python plates_b.py ASSETS STATES 1 24 dawn      # also: gold office flat; goes on where it stopped
    python dev_b.py STATES FONTS FRAMES --part 0/4  # 0/4 to 3/4 side by side
    python sound_b.py mix.wav
    ./finish_b.sh FRAMES mix.wav OUT NAME

ASSETS holds Poly Haven scans (`tex/NAME_diff_2k.jpg`, tables in 4k; `models/NAME/NAME.gltf`), CC0. FONTS holds Barlow and Barlow Condensed (OFL).
Four cores, full size: a still picture 95 s, a moving one 25 to 55 s, developing about 2 s a frame on one core.
