# Notes on the kit from film 301

Nothing was missing; the whole film is one `film.ts` on the kit, no own code. Worth adding to the skill text:

- **A way that begins somewhere else.** An `along` adds shifts, so a thing drawn at its end needs a first entry that puts it at its start: `{ at: -9999, len: 0, path: [end, start] }`. One line in "every item" would save a search.
- **Text in the picture of a camera.** Film 300 and 301 both wrote the same helper (picture pixels to world pixels for a given camera). It belongs into the kit, for example `inPicture(cam, { say, x, y, size })`.
- **Name on a moving ball.** `say` with `with: "<ball>"` works; the check then notes low contrast to the ground, though the word stands on a solid. It could look at what lies under it.
- **Centre mark of `compass`.** It stays after the circle is closed and looks like a stray sign when text comes near. An option to let it go with the swinging radius would help.
- **Balls of unequal size**: `contact` and `after` take one radius for the moving ball and the target's own, good; say so in the text.

Devices found here, free for the table: hole of a letter is the measure of a ball (one marble, three words); disc that gets a hole and is a letter; the circle where the ball will touch, drawn before it does; a knock that goes through a word and its last round letter gives way; a house whose sides are all tangents.
