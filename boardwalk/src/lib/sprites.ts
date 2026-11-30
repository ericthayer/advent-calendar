/**
 * Original pixel sprites. One character per pixel; keys resolve through
 * PALETTE in pixel.ts ('.' is transparent). Edit freely — the renderer
 * merges runs, so bigger sprites stay cheap.
 */
import type { BoothKind } from '../data/days.js';

const HEAD = [
  '......kkkkkk....',
  '.....kccccccck..',
  '.....kcccccccckk',
  '.....khhsssskkk.',
  '.....khsskssk...',
  '.....kssssssk...',
  '......ksssssk...',
  '.......kkskk....',
  '.....kkbbbbkk...',
  '....kbbbwwbbbk..',
  '...ksbbbwwbbbsk.',
  '...ks.kbbbbk.sk.',
  '...kk.kbbbbk.kk.',
  '......kkkkkk....',
] as const;

export const PLAYER_CRUISE: readonly string[] = [
  ...HEAD,
  '......knnnnk....',
  '.....knnkknnk...',
  '.....knk..knk...',
  '....knk....knk..',
  '...kook....kook.',
  '..kddddddddddddk',
  '...kgk......kgk.',
  '................',
];

export const PLAYER_PUSH: readonly string[] = [
  ...HEAD,
  '......knnnnk....',
  '.....knnkknnk...',
  '....knnk..knk...',
  '...knnk....knk..',
  '..knnk.....kook.',
  '..knk.kddddddddk',
  '..knk..kgk..kgk.',
  '..kook..........',
];

/** Trick rig: rider and board as separate sprites so the board can spin. */
export const PLAYER_RIDER: readonly string[] = [
  ...HEAD,
  '......knnnnk....',
  '.....knnkknnk...',
  '.....knk..knk...',
  '....knk....knk..',
  '...kook....kook.',
];

export const BOARD: readonly string[] = [
  '..kddddddddddddk',
  '...kgk......kgk.',
];

export const ICONS: Readonly<Record<BoothKind, readonly string[]>> = {
  shop: [
    '.....kk.....',
    '....kwwk....',
    '....kwrk....',
    '...kwwrwk...',
    '...kwwrwk...',
    '...kwwrwk...',
    '...kwwrwk...',
    '...kwwrwk...',
    '....kwrk....',
    '....kwwk....',
    '.....kk.....',
    '.....kk.....',
  ],
  snack: [
    '....kkkk....',
    '...kppppk...',
    '..kppwpppk..',
    '..kppppppk..',
    '..kkkkkkkk..',
    '...kyyyyk...',
    '...kyxyyk...',
    '....kyyk....',
    '....kyxk....',
    '.....kk.....',
  ],
  game: [
    '...kkkkkk...',
    '..krrrrrrk..',
    '.krwwwwwwrk.',
    '.krwrrrrwrk.',
    '.krwrkkrwrk.',
    '.krwrkkrwrk.',
    '.krwrrrrwrk.',
    '.krwwwwwwrk.',
    '..krrrrrrk..',
    '...kkkkkk...',
  ],
  arcade: [
    '....kkk.....',
    '...krrrk....',
    '...krwrk....',
    '...krrrk....',
    '....kgk.....',
    '....kgk.....',
    '.kkkkkkkkkk.',
    '.kbbbbbbbbk.',
    '.kbybbbbrbk.',
    '.kbbbbbbbbk.',
    '.kkkkkkkkkk.',
  ],
  ride: [
    'k...........',
    'kkkk........',
    'kyyykk......',
    'kyyyyykk....',
    'kyyyyyyykk..',
    'kyyyyykk....',
    'kyyykk......',
    'kkkk........',
    'k...........',
    'k...........',
    'k...........',
    'k...........',
  ],
  tent: [
    '...kkkkk....',
    '..kvvvvvk...',
    '.kvwvvvvvk..',
    '.kvvwvvvvk..',
    '.kvvvvvvvk..',
    '..kvvvvvk...',
    '...kkkkk....',
    '..kyyyyyk...',
    '.kyyyyyyyk..',
    '.kkkkkkkkk..',
  ],
};

export const LOCK: readonly string[] = [
  '...kkkk...',
  '..kllllk..',
  '..kk..kk..',
  '..kk..kk..',
  '.kkkkkkkk.',
  '.kyyyyyyk.',
  '.kyykkyyk.',
  '.kyykkyyk.',
  '.kyyyyyyk.',
  '.kkkkkkkk.',
];

export const STAR: readonly string[] = [
  '.....k.....',
  '....kyk....',
  '....kyk....',
  'kkkkyyykkkk',
  '.kyyyyyyyk.',
  '..kyyyyyk..',
  '..kyykyyk..',
  '.kyk...kyk.',
  '.kk.....kk.',
];

/** Sky Glider bench chair, side view. 'c' is recoloured per chair. */
export const GLIDER_CHAIR: readonly string[] = [
  '.....kk.....',
  '.....kk.....',
  '.....kk.....',
  '.....kk.....',
  'kkkkkkkkkk..',
  'kcck....k...',
  'kcck....k...',
  'kcck....k...',
  'kcckkkkkkkk.',
  'kccccccccck.',
  'kkkkkkkkkkk.',
  '.........k..',
  '........kkk.',
];

/* --- Boardwalk NPCs + obstacles ----------------------------------- */
export const TRASH: readonly string[] = [
  '...kkkk...',
  '.kkllllkk.',
  'kllllllllk',
  'kkkkkkkkkk',
  '.kefefefk.',
  '.kefefefk.',
  '.kefefefk.',
  '.kefefefk.',
  '.kefefefk.',
  '.kkkkkkkk.',
];

export const GULL: readonly string[] = [
  '............',
  '..kk........',
  '.kwwk.......',
  'yywwwk......',
  '..kwwwkkkk..',
  '...kwwlllllk',
  '....kwwwwwk.',
  '.....kkkkk..',
  '......y..y..',
];

export const GULL_FLY: readonly string[] = [
  '.......k....',
  '......klk...',
  '..kk..kllk..',
  '.kwwk.kllk..',
  'yywwwkklk...',
  '..kwwwwwwkk.',
  '...kwwwwwk..',
  '....kkkkk...',
  '............',
];

export const WORKER: readonly string[] = [
  '...kkkkkk.....',
  '..kyyyyyyk....',
  '.kkkkkkkkkk...',
  '..kssssssk....',
  '..kskssksk....',
  '..kssssssk....',
  '...ksrrsk.....',
  '....kssk......',
  '..kkrrrrkk.kxk',
  '.krrryyrrrkkxk',
  '.ksrrrrrrsk.kxk',
  '.ksrryyrrssskxk',
  '.kkrrrrrrkk.kxk',
  '..knnnnnnk..kxk',
  '..knnnnnnk..kxk',
  '..knnkknnk..kxk',
  '..knk..knk..kxk',
  '..knk..knk..kxk',
  '..knk..knk..kxk',
  '..knk..knkyyyyy',
  '.kkkk.kkkkyyyyy',
];

export const STROLLER: readonly string[] = [
  '..kkkk........',
  '.kppppk.......',
  'kppppppk....k.',
  'kppppppk...k..',
  'kppppppkkkk...',
  'kbbbbbbbbbk...',
  'kbbbbbbbbbk...',
  '.kbbbbbbbk....',
  '..kkkkkkk.....',
  '..k.....k.....',
  '.kgk...kgk....',
  '..k.....k.....',
];

export const CLOUD: readonly string[] = [
  '.....wwww.......',
  '...wwwwwwww.ww..',
  '.wwwwwwwwwwwwww.',
  'wwwwwwwwwwwwwwww',
  '.llwwwwwwwwwwll.',
];

export const PALM: readonly string[] = [
  '...ee...ee...',
  '.eeffe.efffe.',
  'effeeeeeeeffe',
  'fe..eexxee..e',
  '....e.xxe....',
  '......xx.....',
  '......xx.....',
  '.....xx......',
  '.....xx......',
  '.....xx......',
  '.....hx......',
  '....xx.......',
  '....xh.......',
  '....xx.......',
  '....hx.......',
  '....xx.......',
  '...xxxx......',
];

export const SUN: readonly string[] = [
  '...yyyy...',
  '.yyyyyyyy.',
  '.yyyyyyyy.',
  'yyyyyyyyyy',
  'yyyyyyyyyy',
  'yyyyyyyyyy',
  'yyyyyyyyyy',
  '.yyyyyyyy.',
  '.yyyyyyyy.',
  '...yyyy...',
];

export const MOON: readonly string[] = [
  '...wwww...',
  '.wwww.....',
  '.www......',
  'www.......',
  'www.......',
  'www.......',
  'www.......',
  '.www......',
  '.wwww.....',
  '...wwww...',
];
