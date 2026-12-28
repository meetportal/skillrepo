# 231, word objects, film B: "Words only matter if they arrive"

One thought: everybody polishes the words, nobody looks at where they are sent from. So the first half plays with words and the second half with the place they come from. 28 s, voice, 14 cards.

Palette: butter `#F6E39A`, aubergine `#2C0B1E` (also the ink), raspberry `#DE225D`. Type: Inter Tight at any weight, Newsreader italic for the quiet half of a line, one line of drawn handwriting.

| Frames | Voice | On screen | What happens to the word |
|---|---|---|---|
| 0 to 80 | Most cold email advice is about words. | cold email advice: words. | a wall of "words, words, words" parts and leaves one |
| 80 to 119 | Shorter. | shorter, short | the word is printed on a pencil; the sharpener eats the last two letters |
| 119 to 156 | Friendlier. | friendlier | the line bends into a smile, its two dots are the eyes, one winks |
| 156 to 188 | Add a joke. | add a joke | the dot of the j is a jack in the box |
| 188 to 213 | Fine. | Fine. | one tiny word, then its full stop |
| 213 to 296 | But the words only matter if they arrive. | words only matter if they arriv e | the e rolls in and stops short, on its back |
| 296 to 380 | So start with the part nobody makes posters about. | the wall of posters | the cards so far were posters around one gap; an empty sheet is pasted there, and we go into it |
| 380 to 421 | Where it's sent from. | where it's sent from | the o is a postmark |
| 421 to 469 | Not your main domain. | not your main domain | a glass dome comes down over it |
| 469 to 507 | A quiet one. | a quiet one. | the bowl of the q is a dial; turned down, the word goes from black to hairline |
| 507 to 570 | Warmed up before it says anything. | warm, before it says anything | the m is a radiator: the valve opens and its columns heat one after the other |
| 570 to 632 | Then write whatever you like. | then write whatever | the pencil from the start, now short, writes |
| 632 to 683 | Mailinfra sets it up. | With Mailinfra, they arrive | the e rolls home |
| 683 to 840 | Start free at mailinfra.co. Only pay when it works. | Mailinfra, Start free. mailinfra.co, Pay only when it works. | the name stands up, the last of the pencil underlines the address, the dots of the name wink |

Signature moments: "friendlier" smiling, and the e that does not arrive.
Differs from film A in ground, faces, objects and pace; none of its taken ideas are used.

Build, from `motion-graphics/` (python needs numpy, scipy, soundfile):

```bash
python reels/231-english-word-objects/cut_voice.py
python reels/231-english-word-objects/sound.py mix.wav
REMOTION_BROWSER=<chrome> reels/231-english-word-objects/render.sh <folder>   # about four minutes, writes picture.mkv
```
