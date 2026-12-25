"""Reel 157 in Hinglish: the same shots at the same frames, so the same plates; other words, other messages, another sticky note.
The voice is fitted to the shots with tools/voice_fit.py, not the other way round."""
import copy
import json
import pathlib
import runpy

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[1]
ID, BASE = HERE.name, "157-english-lock-screen"
F = runpy.run_path(str(ROOT / "reels" / BASE / "film.py"))
VO_AT, END, LIGHTS, LOOKS, CAPTION_Y, BUZZ, cues = (F[k] for k in ("VO_AT", "END", "LIGHTS", "LOOKS", "CAPTION_Y", "BUZZ", "cues"))
STICKY = ["free mein|196|66|238", "start karo|196|84|432", "_mailinfra.co|172|58|648", "paise tab, jab|112|70|808", "kaam kare|112|120|922"]  # the sticky note, for tools/hand_note.py
OWN_PLATES = ("set", "note")  # everything else is linked from the English reel

WORDS = json.loads((ROOT / f"studio/public/vo/{ID}/words.json").read_text())
w = lambda i: round((WORDS[i]["start"] + VO_AT) * 30)
SHOTS = [copy.copy(s) for s in F["SHOTS"]]
for s in SHOTS:
    if s.name in OWN_PLATES:
        s.stage = {**s.stage, "art": f"{ID}/note.png"}

SAID = {
    ("Mum", None): ("Mummy", "free ho toh call karna"),
    ("Nora Lind (client)", "hey, never got the invoice?"): ("Neha Kapoor (client)", "hi, invoice nahi mila abhi tak?"),
    ("Nora Lind (client)", "oh wait. it's in my spam"): ("Neha Kapoor (client)", "arre, spam mein pada hai"),
    ("Nora Lind (client)", "got the invoice, all good!"): ("Neha Kapoor (client)", "invoice mil gaya, thanks!"),
    ("Payment received", None): ("Payment received", "Neha Kapoor paid your invoice"),
    ("Maya Chen", "Can we talk Thursday?"): ("Maya Shah", "Thursday ko baat karein?"),
    ("Marked as spam", "Maya Chen reported you"): ("Marked as spam", "Rohit Verma reported you"),
}


def hinglish(n):
    title, body = SAID.get((n["title"], n["body"])) or SAID.get((n["title"], None)) or (n["title"], n["body"])
    return {**n, "title": title, "body": body}


SCREEN = [{**s, "notes": [hinglish(n) for n in s["notes"]]} for s in F["SCREEN"]]

# captions, phrase by phrase
SAY = """Subah ke nau baje. / Aapne badi campaign / bhej di. / Ek reply. / Badhiya. / Phir... / delivery failed. / Upar se, spam. / Aur phir woh, / jo koi nahi batata.
Aapka invoice. / Woh bhi spam mein. / Kyunki sab kuch / main domain se gaya tha. / Chalo. / Wahi din, phir se. / Cold email ke liye / alag domains. / Pehle warm-up, / phir aaram se sending.
Reply. / Reply. / Thursday ko baat karein? / Aur invoice? / Paid. / Yeh sab Mailinfra / set karta hai. / Free mein start karo, / mailinfra.co par. / Paise tab, / jab kaam kare."""
PHRASES, start = [], 0
for phrase in SAY.replace("\n", " / ").split(" / "):
    n = len(phrase.split())
    assert [q["text"] for q in WORDS[start : start + n]] == phrase.split(), phrase
    PHRASES.append((start, start + n - 1))
    start += n
assert start == len(WORDS)
CAPTIONS = [(a, b, min(round((WORDS[b]["end"] + VO_AT) * 30) + 12, w(PHRASES[k + 1][0]) - 2 if k + 1 < len(PHRASES) else END)) for k, (a, b) in enumerate(PHRASES) if w(a) < SHOTS[-1].first]  # the note says the rest itself

if __name__ == "__main__":
    (HERE / "events.json").write_text(json.dumps({"end": END, "screen": SCREEN}, indent=1, ensure_ascii=False))
    (HERE / "shots.json").write_text((ROOT / "reels" / BASE / "shots.json").read_text())
    (HERE / "cues.json").write_text(json.dumps(cues(), indent=1))
    print(f"{END} frames, {END / 30:.1f} s;", " / ".join(" ".join(q["text"] for q in WORDS[a : b + 1]) for a, b, _ in CAPTIONS))
