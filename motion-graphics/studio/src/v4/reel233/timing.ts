/** Every event in frames. 100 BPM: a beat is 18 frames, a knock-knock is 9 apart. tools/flow_b_sound.py reads this file. */
export const T = {
  knockA: 18, knockB: 27,
  cardIn: 66, wrote: 74, good: 92, wroteOut: 136,
  noAnswer: 150, tapA: 171, tapB: 180, noAnswerOut: 194,
  wasnt: 200, words: 209, zoom: 236, inside: 252,
  lens: 252, from: 262, stranger: 288, lensKnockA: 306, lensKnockB: 315, lean: 319, cover: 336, coverShut: 342, insideOut: 348,
  cardUp: 352, so: 362, you: 378, youClick: 396, morph: 418,
  bolts: 424, boltA: 468, boltB: 495, boltC: 522, boltsOut: 538,
  doorKnockA: 558, doorKnockB: 567, door: 585, doorOpen: 627,
  oh: 606, itsYou: 624, ohOut: 684,
  name: 690, dotA: 711, dotB: 720, free: 732, pay: 741, url: 750, freeClick: 774,
  end: 840,
};
export const DURATION = T.end;
