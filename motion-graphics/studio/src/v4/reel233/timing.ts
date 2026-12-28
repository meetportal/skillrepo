/** Every event in frames. 100 BPM: a beat is 18 frames, a knock-knock is 9 apart. tools/flow_b_sound.py reads this file. */
export const T = {
  knockA: 18, knockB: 27,
  cardIn: 66, wrote: 74, good: 92, wroteOut: 136,
  noAnswer: 150, tapA: 171, tapB: 180, noAnswerOut: 194,
  wasnt: 200, words: 209, zoom: 236, inside: 252,
  lens: 252, from: 262, stranger: 288, lensKnockA: 306, lensKnockB: 315, lean: 326, cover: 354, coverShut: 360, insideOut: 366,
  cardUp: 370, so: 380, you: 396, youClick: 414, morph: 436,
  bolts: 442, boltA: 486, boltB: 513, boltC: 540, boltsOut: 553,
  doorKnockA: 576, doorKnockB: 585, door: 603, doorOpen: 645,
  oh: 623, itsYou: 635, ohOut: 684,
  name: 690, dotA: 711, dotB: 720, free: 732, pay: 741, url: 750, freeClick: 774,
  end: 840,
};
export const DURATION = T.end;
