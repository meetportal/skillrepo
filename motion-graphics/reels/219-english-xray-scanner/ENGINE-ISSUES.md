# Notes from film B for the lead

Film B uses the lead's sound, finish and checks. Pictures come from its own small renderer in this folder, because a whole yard with a moving train needs moving film shots, and traced frames cost too much for that. Worth taking into the engine:

- **Moving film shots from a few traced frames** (`xray.py: zbuf, rebuild`, `develop.py: real`). Trace every 6th to 10th frame. For each frame in between draw depth and object number from the exact geometry (under a second), carry every surface point back to the two nearest traced frames with the matrix of its object, look the colour up there and blend. Things may move, the camera is free, no denoiser crawl. Several looks per frame give edges and motion blur.
- **Adaptive shutter** (`make.py: samples`). Four looks per frame show as double edges in a fast x-ray move. Take one look per three pixels of travel, up to 14.
- **Text bevel**: Blender scales the bevel with the letters. Divide it by the letter scale and pull the outline in by the same amount, or A, P and M swell shut.
- **Under the floor**: pipes, stones and cables below the ground fill the lower half of an upright x-ray picture with real matter.
- `xray_sound.py`: more kinds are easy to add from outside (`KINDS.update`), see `sound.py` here: train, crash, reversed crash, engine, horn, wind, freeze.
