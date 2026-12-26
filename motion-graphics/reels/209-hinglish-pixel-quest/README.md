# 209 Saanp Seedhi (film B)

Snakes and ladders as a stepwell. The easy golden ladder wakes up as a cobra; back at the bottom, real ladders are put up one by one until the hero reaches the roof.

    python tools/quest3d/cut_voice.py 209-hinglish-pixel-quest            # cuts.json -> vo.wav, words.json, takes.json
    python tools/quest3d/make.py 209-hinglish-pixel-quest stills 0,298 out/look.png
    python tools/quest3d/make.py 209-hinglish-pixel-quest film out/209    # all missing frames, about 0.45 s each on four cores
    python tools/quest3d/make.py 209-hinglish-pixel-quest shots strike,pay out/209
    python tools/quest3d/sheet.py out/209 8 out/sheet.jpg
    python reels/209-hinglish-pixel-quest/sound.py && python reels/209-hinglish-pixel-quest/shots.py
    ffmpeg -framerate 30 -i out/209/%04d.png -crf 4 -pix_fmt yuv444p out/raw.mp4
    python tools/pixel_finish.py out/raw.mp4 studio/public/vo/209-hinglish-pixel-quest/vo.wav 0 reels/209-hinglish-pixel-quest/sound.json out pixel-quest-v4-hinglish --fx -4 --margin 12 --shots reels/209-hinglish-pixel-quest/shots.json

Python with numpy numba scipy opencv-python-headless pillow soundfile.
