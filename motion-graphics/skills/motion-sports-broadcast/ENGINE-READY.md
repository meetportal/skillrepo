# Engine ready

Everything in `SKILL.md` works: set, crowd, plates, live balls and cues, layers, dolly, graphics, check, voice cut, sound, finish. A full film was developed as a draft with it.

```bash
tools/cast.sh setup
tools/cast.sh new <id>            # complete starter film
tools/cast.sh check <id>
tools/cast.sh draft <id> && tools/cast.sh sheet <id> --draft
tools/cast.sh all <id> && tools/cast.sh film <id> && tools/cast.sh finish <id> <name>
```

Measured on four cores: draft of a whole film 12 to 15 minutes; a look at one frame about 25 s, most of it building the hall. Final film: about 90 minutes of tracing, 11 to 15 minutes of developing.

Fixed since the plan: body shapes of `cast_people` (torn vertex above the head is gone), `elbow` may be missing in a pose. Hips are near z 0, so shift a figure up by its lowest z.

For kites: a layer group moved in `animate`, or your own renderer; graphics, check, voice, sound and finish do not depend on Blender.
