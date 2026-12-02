import argparse
import base64
import json
import os
import pathlib
import urllib.error
import urllib.request

API = "https://api.elevenlabs.io/v1/text-to-speech/{voice}/with-timestamps?output_format=mp3_44100_128"


def load_key(root: pathlib.Path) -> str:
    if os.environ.get("ELEVENLABS_API_KEY"):
        return os.environ["ELEVENLABS_API_KEY"]
    for line in (root / ".env").read_text().splitlines():
        if line.startswith("ELEVENLABS_API_KEY="):
            return line.split("=", 1)[1].strip()
    raise SystemExit("ELEVENLABS_API_KEY missing from environment and .env")


def tokens_of(script: dict) -> list[dict]:
    out = []
    for raw in script["script"].split():
        shown, _, said = raw.partition("=")
        out.append({"text": shown, "say": (said or shown).replace("_", " ")})
    return out


def synthesize(key: str, script: dict, text: str) -> dict:
    body = {
        "text": text,
        "model_id": script["model_id"],
        "voice_settings": script.get("voice_settings", {}),
    }
    if script.get("language_code"):
        body["language_code"] = script["language_code"]
    request = urllib.request.Request(
        API.format(voice=script["voice_id"]),
        data=json.dumps(body).encode(),
        headers={"xi-api-key": key, "Content-Type": "application/json"},
    )
    try:
        with urllib.request.urlopen(request, timeout=180) as response:
            return json.load(response)
    except urllib.error.HTTPError as error:
        raise SystemExit(f"{error.code} {error.read().decode()[:400]}") from error


def word_times(tokens: list[dict], alignment: dict) -> list[dict]:
    starts = alignment["character_start_times_seconds"]
    ends = alignment["character_end_times_seconds"]
    words, cursor = [], 0
    for token in tokens:
        a = cursor
        b = a + len(token["say"])
        words.append({"text": token["text"], "start": round(starts[a], 3), "end": round(ends[b - 1], 3)})
        cursor = b + 1
    return words


def main() -> None:
    parser = argparse.ArgumentParser(description="Voice a reel script with ElevenLabs and write word timings")
    parser.add_argument("script", type=pathlib.Path, help="reels/<id>/script.json")
    parser.add_argument("--out", type=pathlib.Path, required=True, help="folder for vo.mp3 and words.json")
    args = parser.parse_args()
    root = pathlib.Path(__file__).resolve().parent.parent
    script = json.loads(args.script.read_text())
    tokens = tokens_of(script)
    text = " ".join(t["say"] for t in tokens)
    result = synthesize(load_key(root), script, text)
    if result["alignment"]["characters"] != list(text):
        raise SystemExit("alignment characters differ from the sent text")
    args.out.mkdir(parents=True, exist_ok=True)
    (args.out / "vo.mp3").write_bytes(base64.b64decode(result["audio_base64"]))
    words = word_times(tokens, result["alignment"])
    (args.out / "words.json").write_text(json.dumps(words, ensure_ascii=False, indent=1))
    print(f"{len(words)} words, {words[-1]['end']:.2f} s -> {args.out}")


if __name__ == "__main__":
    main()
