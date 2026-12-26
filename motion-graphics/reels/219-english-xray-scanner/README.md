# 219-english-xray-scanner

An email as a train in a snowy freight yard. It is about to hit a wall of letters, the world stops, a beam opens it and shows what hangs behind it.

```bash
export XRAY_WORK=~/work        # venv, ph/ (Poly Haven models, textures, sky), fonts/ (Anton, Oswald as ttf)
python cut_voice.py            # from motion-graphics/: voice and word times
python make.py pre [shot]      # drawn or x-ray previews, 1 s each
python make.py keys [shot]     # traced key frames, 50 to 110 s each, SPP=20
python make.py frames [shot]   # all finished frames, 3 to 10 s each on 4 cores
./encode.sh                    # from motion-graphics/: sound, loudness, both copies, checks
```

`place.py` yard and train, `film.py` timing and cameras, `xray.py` ray counter and frame rebuilder, `develop.py` snow, light, scan, grade, `sound.py` events. Models, textures and sky: Poly Haven, CC0. Fonts: Anton, Oswald, SIL OFL.
