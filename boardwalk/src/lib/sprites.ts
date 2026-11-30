/**
 * Original pixel sprites. One character per pixel; keys resolve through
 * PALETTE in pixel.ts ('.' is transparent). Edit freely — the renderer
 * merges runs, so bigger sprites stay cheap.
 */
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
