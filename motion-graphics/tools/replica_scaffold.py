import argparse
import json
import re

from replica_lib import ROOT, STUDIES
from new_reel import VOICES


def main() -> None:
    parser = argparse.ArgumentParser(description="Start a replica reel from a study: the reference's length, one Span per scene on its background, the Mail Infra end card in place of the reference's ending")
    parser.add_argument("--study", required=True, help="study id in refs/studies")
    parser.add_argument("--id", required=True, help="new reel id, for example 27-english-launch-replica")
    parser.add_argument("--comp", required=True, help="Remotion composition id, for example LaunchReplica")
    parser.add_argument("--keep-ending", action="store_true", help="keep the reference's last scene and add the end card after it")
    args = parser.parse_args()
    match = re.fullmatch(r"(\d{2,3})-(english|hinglish)-[a-z0-9-]+", args.id)
    if not match:
        raise SystemExit("id must look like 27-english-some-slug or 27-hinglish-some-slug")
    number, language = match.groups()
    study = json.loads((STUDIES / args.study / "study.json").read_text())
    code = ROOT / "studio" / "src" / "v4" / f"reel{number}"
    reel = ROOT / "reels" / args.id
    if code.exists() or reel.exists():
        raise SystemExit(f"{code.relative_to(ROOT)} or {reel.relative_to(ROOT)} exists already; pick another number")
    scenes = study["scenes"] if args.keep_ending or len(study["scenes"]) < 2 else study["scenes"][:-1]
    end_at = study["frames"] if args.keep_ending or len(study["scenes"]) < 2 else study["scenes"][-1]["from"]
    end_len = max(132, study["frames"] - end_at)
    code.mkdir(parents=True)
    reel.mkdir(parents=True)
    (code / "entry.ts").write_text(
        'import { registerRoot } from "remotion";\nimport { single } from "../single";\n'
        f'import {{ {args.comp} }} from ".";\nimport {{ DURATION }} from "./timing";\n\n'
        f'registerRoot(single("{args.comp}", {args.comp} as never, DURATION));\n'
    )
    scene_lines = ",\n".join(f'  {{ from: {s["from"]}, to: {s["to"]}, background: "{s["background"]}" }}' for s in scenes)
    (code / "timing.ts").write_text(
        f'export const STUDY = "{args.study}";\n\nexport const SCENES = [\n{scene_lines},\n] as const;\n\n'
        f"export const END_AT = {end_at};\nexport const END_LEN = {end_len};\nexport const DURATION = END_AT + END_LEN;\n"
    )
    spans = "\n".join(
        f'      <Span from={{SCENES[{i}].from}} to={{SCENES[{i}].to}}>\n        <Todo scene={{{i + 1}}} from={{SCENES[{i}].from}} to={{SCENES[{i}].to}} background={{SCENES[{i}].background}} />\n      </Span>'
        for i in range(len(scenes))
    )
    (code / "index.tsx").write_text(
        'import { AbsoluteFill, Sequence } from "remotion";\n'
        'import { Span, Todo } from "../kits/replica";\n'
        'import { EndCard } from "../reel09/endcard";\nimport { END_AT, SCENES } from "./timing";\n\n'
        f"export const {args.comp}: React.FC = () => (\n"
        f'    <AbsoluteFill style={{{{ background: SCENES[0].background }}}}>\n{spans}\n'
        '      <Sequence from={END_AT}>\n'
        '        <EndCard reveal="dissolve" top={420} pulseAt={46} origin={[50, 42]} headline={["Cold email,", "set up *right.*"]} proof={["Separate domains", "Warm-up", "Safe limits"]} />\n'
        "      </Sequence>\n    </AbsoluteFill>\n);\n"
    )
    voice = VOICES[language]
    script = {"title": f"{args.comp} ({language})", "language": language, **{k: voice[k] for k in ["voice_id", "voice_name"]},
              "model_id": "eleven_v4", "language_code": voice["language_code"], "voice_settings": voice["voice_settings"],
              "script": "", "replica_of": args.study}
    (reel / "script.json").write_text(json.dumps(script, indent=1, ensure_ascii=False) + "\n")
    (reel / "shots.json").write_text(json.dumps(
        [{"id": f"{i + 1}_scene", "from": s["from"], "to": s["to"] + 1, "what": "replica scene"} for i, s in enumerate(scenes)]
        + [{"id": "end", "from": end_at, "to": end_at + end_len, "what": "end card"}], indent=1) + "\n")
    print(f"created studio/src/v4/reel{number} (composition {args.comp}, {end_at + end_len} frames) and reels/{args.id}")
    print(f"{len(scenes)} scenes as grey placeholders on their backgrounds; the end card starts at F{end_at}")
    print(f"compare: .venv/bin/python tools/compare.py {args.study} studio/src/v4/reel{number}/entry.ts")


if __name__ == "__main__":
    main()
