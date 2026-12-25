# Reel 164 and the engine

Nothing is needed from the engine to go on. This film moves a lever, drawers, tokens and some two hundred coloured lamps, so its frames are
rendered whole in Cycles instead of from plates (`render.py`). From the shared tools it uses the fall curve (`flap_core.flap_angle`), the clicks,
echo, room and voice chain (`flap_sound`), the shape and scan helpers (`flap_places.Set`) and `flap_finish` / `flashes` / `qa`.

Worth knowing for the skill:

- A full 1080 x 1920 frame with six samples and OIDN (albedo and normal guides) takes about 16 s on four cores, true motion blur, parallax,
  reflections and depth of field included. A 29 s film is about four hours, with any camera and any light.
- What made it fast: no light tree, three bounces, lamps you can see as plain emitters that are not sampled (`emission_sampling = NONE`) with a
  few hidden area lamps for their light, `use_persistent_data`.
- Lamp strips above the rows must be hidden from reflections, or low cameras wash the letters out.
