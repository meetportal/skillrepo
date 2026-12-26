"""Loudness, two copies and measurements, with the tools of the skill (tools/word_finish.py). python finish.py NAME"""
import os, sys, json, subprocess, pathlib
HERE = pathlib.Path(__file__).resolve().parent; ROOT = HERE.parent.parent; sys.path[:0] = [str(ROOT/'tools'), str(HERE)]
import word_finish as wf, export
name = sys.argv[1]; b = ROOT/'out/b'; lost = [f for f in range(870) if not (b/f'frames/{f:04d}.png').exists()]
if lost: raise SystemExit(f'{len(lost)} frames missing: {lost[:9]}')
print(subprocess.run([sys.executable, str(HERE/'sound.py')], capture_output=True, text=True).stdout)
print('loud', wf.loud(b/'mix.wav', b/'loud.wav'), wf.loud(b/'mix.wav', b/'loud_small.wav', .66))
for d, kb, a, au in (('final', 6000, '192k', 'loud.wav'), ('drive', int(6.35*8000/29-104), '96k', 'loud_small.wav')):
    (b/d).mkdir(exist_ok=True); p = b/d/f'{name}.mp4'; wf.two_pass(b/'frames/%04d.png', b/au, p, kb, a)
    print(p, p.stat().st_size/1e6, 'MB', export.loudness(p), subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_name,width,height,r_frame_rate,pix_fmt,nb_frames:format=duration', '-of', 'csv', str(p)], capture_output=True, text=True).stdout.replace('\n', ' '))
