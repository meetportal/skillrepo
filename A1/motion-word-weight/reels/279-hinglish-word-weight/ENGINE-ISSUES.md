# Film 279: what I added to the kit, and what I met
**New in the kit, in general form**
- `cord.slack`: px longer than the way between its ends on frame 0; hangs loose, takes hold later. `{ kind: "cord", id: "c", from: { body: "a" }, body: "b", slack: 90 }` makes a train of words that is picked up one by one.
- A cord from a body starts at the foot of its ink (`footAt`), and is not drawn while the two lie on each other.
- `body.through: ["beam"]`: passes in front of these supports.
- `grounds: [[colour, frame, 1]]`: third number is the length, 1 is a cut. Hide it while a slab of the old colour fills the frame.
- `wishes: [{ body, at, rot: 35 }]`: at most so many degrees off level on that frame.
- Contacts far outside the picture are not heard. Bowls are drawn with 160 steps. Texts with `how: "cut"` also leave with a cut.
- Fixed: letters of a word that breaks stood at their first place for one frame.

**Met on the way, worth a line in SKILL.md**
- `on` fixes the start only. A body whose support has `in` needs the same `in`, or it falls away before frame 0 is over.
- Lengths of cords are measured on frame 0. If one end moves before `in`, give `length`, not `slack`.
- `pay: d` over `len`: keep 5.8 * d / len^2 under the gravity, or the cord goes slack (down) or the word is thrown (up).
- `fly` replaces the speed at once. Move `at` until weigh.ts reports nearly the same speed before and after, or the word seems to stop in the air.
- A light word tied to a heavy one is pulled itself: give the anchor `{ at, weight: 9 }` first.
- A hanging word needs `solid: "box"`, or it hangs crooked from its true centre of mass.
- Things that wait outside the picture can cross the frame during a camera move: check every fifth frame of the move.
- weigh.ts reports SPAM of a pan that comes and goes, and texts with `with`, outside the safe area: false alarms.

**Taken by 279:** words picked up like a train on one cord; a second cord that pulls the bystander off its shelf; the row taken one by one until the forbidden one; MAIL goes down, REPLY comes up; the name that holds the cords; the pan that waits in vain.
