/**
 * Original pixel sprites for the Santa Cruz nods: the caveman who rides the
 * Sky Glider, the client waiting at the end of the boardwalk, a wharf sea
 * lion, the point lighthouse and a surfer. Same key scheme as sprites.ts.
 */

/** Sky Glider chair with its famous passenger. 'c' is the chair colour. */
export const CAVEMAN_CHAIR: readonly string[] = [
  '.....kk.............',
  '.....kk..kkkkk......',
  '.....kk.khhhhhk.....',
  '.....kkkhhhhhhhk....',
  '.....kkhhhssssshk...',
  '.....kkhhsskssssk...',
  '.....kkhhssssssssk..',
  '.....kkhhsskkksk....',
  '.....kkhhhsssssk....',
  'kkkkkkkkkhhkssk.....',
  'kcckkyyhyyyyyk......',
  'kcckyyyyyhyyyysk..xx',
  'kcckyhyyyyyyhkssskxx',
  'kcckyyyyhyyyyk.kkxk.',
  'kcckkyyyyyyhyyyyykk.',
  'kccccccccccccsssssk.',
  'kkkkkkkkkkkkksssssk.',
  '............kssssk..',
  '............kssssk..',
  '............kssssk..',
  '...........krrrrrk..',
  '...........kkkkkkk..',
];

/** The client, dressed for the beach: backwards cap, shades, aloha shirt,
 * board shorts, flip-flops and a big pink cotton candy. Waves at the skater. */
export const CLIENT: readonly string[] = [
  '.kkkkk...kkkkk......',
  'kpppppk.kbbbbbk..kk.',
  'kpwwppkkbbbbbbbk.ksk',
  'kpwpppkkhhhhhhhk.ksk',
  'kpppvpkkskkkkkk..ksk',
  'kppppvkkssssssk..ksk',
  '.kvpvk..kskkssk.ksk.',
  '..kkk....kssssk.ksk.',
  '....l..kkkeeekkkfk..',
  '....l..keefeeyeefk..',
  '.....l.keyeefeeek...',
  '.....l.keeeeyefek...',
  '.....kkkefeeeeyek...',
  '.....kwksyeefeeek...',
  '.....kskseeeeyek....',
  '......kkkrrrrrrk....',
  '........krrrkrrk....',
  '........kssk.ksk....',
  '........kssk.ksk....',
  '........kssk.ksk....',
  '.......kbbk.kbbk....',
  '.......kkkk.kkkk....',
];

/** Lounging sea lion, a wharf regular. Doubles as a deck obstacle. */
export const SEA_LION: readonly string[] = [
  '...........kkkk.',
  '..........khhhhk',
  '.........khwhhhk',
  '.........khhhhlk',
  '..kkkkkkkhhhkk..',
  '.khhhhhhhhhhk...',
  'khhhhhhhhhhhhk..',
  'khhgggggggghhk..',
  'kkhkkkkkkkhhkk..',
  '.kk.......kk....',
];

export const SEA_LION_BARK: readonly string[] = [
  '..........kkkk..',
  '.........khhhhk.',
  '........khwhhhhk',
  '........khhhhkkk',
  '..kkkkkkkhhhk...',
  '.khhhhhhhhhhkk..',
  'khhhhhhhhhhhhk..',
  'khhgggggggghhk..',
  'kkhkkkkkkkhhkk..',
  '.kk.......kk....',
];

/** Brick lighthouse on the point, with a lit lantern. */
export const LIGHTHOUSE: readonly string[] = [
  '....kk....',
  '...kyyk...',
  '..kkkkkk..',
  '..kwyywk..',
  '..kwyywk..',
  '.kkkkkkkk.',
  '..krrrrk..',
  '..krwwrk..',
  '..krrrrk..',
  '..krrrrk..',
  '.krrrrrrk.',
  '.krrwwrrk.',
  '.krrrrrrk.',
  'kkkkkkkkkk',
  'kggggggggk',
];

/** Surfer up and riding, facing right. */
export const SURFER: readonly string[] = [
  '.....kkk....',
  '....khhhk...',
  '....ksskk...',
  '.....kssk...',
  '...kknnnkk..',
  '..ks.knnk.sk',
  '.....knnk...',
  '....knkknk..',
  '...knk..knk.',
  '.kkkkkkkkkkk',
  'kyyyyyyyyyyk',
  '.kkkkkkkkkk.',
];

/** Surfer standing on the boardwalk with a longboard upright beside them. */
export const SURFER_STAND: readonly string[] = [
  '............kk..',
  '...kkkkk...kyyk.',
  '..khhhhhk..kyyk.',
  '.khhhhhhhk.kyyk.',
  '.khhsssssk.kyyk.',
  '.khsksksk..kyyk.',
  '..kssssk...kyyk.',
  '..ksrrsk...kryk.',
  '...kssk....kyyk.',
  '..kkbbkk...kyyk.',
  '.kbbbbbbk..kyyk.',
  '.ksbbbbbssskyyk.',
  '.ksbbbbbk..kyyk.',
  '.ksbbbbbk..kyyk.',
  '.kskkkkkk..kyyk.',
  '..knnnnnk..kyyk.',
  '..knnknnk..kyyk.',
  '..ksk.ksk..kyyk.',
  '..ksk.ksk..kyyk.',
  '..ksk.ksk..kyyk.',
  '.kkkk.kkkk..kk..',
];

/** Surfer sitting on a board, waiting for a set. */
export const SURFER_WAIT: readonly string[] = [
  '...kkk.....',
  '..khhhk....',
  '..ksskk....',
  '...knnk....',
  '..knnnnk...',
  'kkkkkkkkkk.',
  'kyyyyyyyyyk',
  '.kkkkkkkkk.',
];

/** One car of the wooden coaster train, riders' arms up. */
export const COASTER_CAR: readonly string[] = [
  '..s....s....',
  '..s.k..sk...',
  '.kkk..kkk...',
  '.khk..khk...',
  'kkkkkkkkkkk.',
  'krrrrrrrrrk.',
  'krwwwwwwwrk.',
  'kkkkkkkkkkk.',
  '.kgk...kgk..',
];

/** Hollowed-log boat with two riders, for the log flume. */
export const LOG_BOAT: readonly string[] = [
  '...kkk....kkk....',
  '..khhhk..kyyyk...',
  '..ksssk..ksssk...',
  '...kbk....krk....',
  'kkkkkkkkkkkkkkkk.',
  'kxhxxxxhxxxxhxxxk',
  'kxxxxhxxxxhxxxxxk',
  '.kkkkkkkkkkkkkkk.',
];

/** Pirate ship hull, side view: mast, black flag and a full boat of riders. */
export const PIRATE_SHIP: readonly string[] = [
  '....................kk..................',
  '....................kkkkkk..............',
  '....................kkwwkk..............',
  '....................kkkkkk..............',
  '....................kh..................',
  '................kkkkkhkkkkk.............',
  '................kwwwwhwwwwk.............',
  '................kwwwwhwwwwk.............',
  '................kwwwwhwwwwk.............',
  '.................kwwwhwwwk..............',
  '..................kkkhkkk...............',
  '..s...s.....s...s....h.......s...s......',
  '...kkk..kkk..kkk.....h...kkk..kkk..kkk..',
  '..khhhkkyyykkwwwk....h..knnnkkhhhkkxxxk.',
  '..kssskkssskksssk....h..kssskkssskksssk.',
  '.kskrkskkbkkskeks....h..kkykkskvkskkrkk.',
  '.kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk.',
  '.kxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxk.',
  '.krrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrk.',
  '..kxxyxxxxyxxxxyxxxxyxxxxyxxxxyxxxxyxk..',
  '..khhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhk..',
  '...khhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhk...',
  '....khhhhhhhhhhhhhhhhhhhhhhhhhhhhhhk....',
  '.....kkkkkkkkkkkkkkkkkkkkkkkkkkkkkk.....',
];
