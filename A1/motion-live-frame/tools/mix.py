import argparse
import json
import pathlib
import subprocess

VOICE_CHAIN = (
    "highpass=f=75:poles=2,"
    "equalizer=f=240:t=q:w=1.1:g=-2,"
    "equalizer=f=3300:t=q:w=1.3:g=1.5,"
    "equalizer=f=11000:t=h:w=0.7:g=1,"
    "deesser=i=0.25:m=0.5:f=0.55,"
    "acompressor=threshold=-21dB:ratio=2.5:attack=12:release=160:makeup=1.6:knee=6,"
    "aecho=0.9:0.9:19|31:0.045|0.03,"
    "alimiter=limit=0.89:attack=3:release=40:level=false"
)


def build(args) -> list[str]:
    cues = json.loads(args.cues.read_text())
    if args.words:
        words = json.loads(args.words.read_text())
        for cue in cues:
            if "word" in cue:
                cue["t"] = words[cue["word"]]["start"] + args.vo_at + cue.get("frames", 0) / 30
    duration = args.duration
    cmd = ["ffmpeg", "-y", "-hide_banner", "-i", str(args.vo), "-ss", str(args.music_start), "-i", str(args.music)]
    room = args.sfx_dir / "r6-room-1.wav"
    if room.exists():
        cues = cues + [{"t": 0, "name": "r6-room-1", "db": args.room_db, "len": duration, "loop": True}]
    for cue in cues:
        if cue.get("loop"):
            cmd += ["-stream_loop", "-1"]
        cmd += ["-i", str(args.sfx_dir / f"{cue['name']}.wav")]
    vo_delay = int(round(args.vo_at * 1000))
    parts = [
        f"[0:a]aresample=48000,aformat=channel_layouts=stereo,{VOICE_CHAIN},adelay={vo_delay}|{vo_delay},apad,atrim=0:{duration},asplit=2[vo][key]",
        f"[1:a]aresample=48000,aformat=channel_layouts=stereo,highpass=f=60,equalizer=f=2500:t=q:w=1.2:g=-3,volume={args.music_db}dB,atrim=0:{duration},asetpts=N/SR/TB,"
        + "".join(f"volume='1-{1 - 10 ** (-args.drop_db / 20):.3f}*min(1,max(0,(t-{a})/0.15))*min(1,max(0,({b}-t)/0.15))':eval=frame," for a, b in args.drops) +
        f"volume='1+{10 ** (args.music_lift / 20) - 1:.3f}*min(1,max(0,(t-{args.lift_at})/0.6))':eval=frame,"
        f"afade=t=in:d=0.25,afade=t=out:st={duration - args.music_fade}:d={args.music_fade},asetpts=N/SR/TB[bed]",
        "[bed][key]sidechaincompress=threshold=0.02:ratio=4:attack=15:release=450:knee=3:makeup=1[ducked]",
    ]
    labels = []
    for k, cue in enumerate(cues, start=2):
        ms = int(round(cue["t"] * 1000))
        trim = f",atrim=0:{cue['len']}" if cue.get("len") else ""
        if cue.get("pitch"):
            trim = f",asetrate={48000 * 2 ** (cue['pitch'] / 12):.0f},aresample=48000" + trim
        parts.append(
            f"[{k}:a]aresample=48000,aformat=channel_layouts=stereo{trim},afade=t=out:st={max(0.0, cue.get('len', 9) - 0.03)}:d=0.03,"
            f"volume={cue.get('db', -10)}dB,adelay={ms}|{ms}[s{k}]"
        )
        labels.append(f"[s{k}]")
    inputs = "[vo][ducked]" + "".join(labels)
    parts.append(f"{inputs}amix=inputs={2 + len(labels)}:normalize=0:dropout_transition=0,atrim=0:{duration},asetpts=N/SR/TB,afade=t=out:st={duration - 0.5}:d=0.5[out]")
    cmd += ["-filter_complex", ";".join(parts), "-map", "[out]", "-c:a", "pcm_s24le", "-ar", "48000", str(args.out)]
    return cmd


def main() -> None:
    parser = argparse.ArgumentParser(description="Mix a reel: processed voice, ducked music bed and SFX cues")
    parser.add_argument("--vo", type=pathlib.Path, required=True)
    parser.add_argument("--vo-at", type=float, default=0.2, help="seconds into the reel where the voice starts")
    parser.add_argument("--music", type=pathlib.Path, required=True)
    parser.add_argument("--music-start", type=float, default=0.0)
    parser.add_argument("--music-db", type=float, default=-14.0)
    parser.add_argument("--music-fade", type=float, default=0.8)
    parser.add_argument("--music-lift", type=float, default=7.0, help="dB added to the bed after --lift-at")
    parser.add_argument("--lift-at", type=float, default=9999.0, help="seconds where the voice has ended")
    parser.add_argument("--cues", type=pathlib.Path, required=True, help="JSON list of {t, name, db, len}")
    parser.add_argument("--sfx-dir", type=pathlib.Path, required=True)
    parser.add_argument("--words", type=pathlib.Path, help="words.json, so cues can be keyed to a word index plus frames")
    parser.add_argument("--duration", type=float, required=True)
    parser.add_argument("--room-db", type=float, default=-22.0, help="level of the looped room tone under everything")
    parser.add_argument("--drops", type=lambda v: [tuple(map(float, d.split("-"))) for d in v.split(",") if d], default=[], help="music drop windows in seconds, a-b,c-d")
    parser.add_argument("--drop-db", type=float, default=14.0)
    parser.add_argument("--out", type=pathlib.Path, required=True)
    args = parser.parse_args()
    args.out.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(build(args), check=True, capture_output=True)
    print(f"mixed {args.out}")


if __name__ == "__main__":
    main()
