// Generates placeholder plates (SVG) for every calendar day and the PWA icons (PNG).
// Run with `npm run generate-assets`. Replace the files in public/assets/dayN/ with real work
// (any image format — update the paths in src/data/calendarData.js to match).
import { mkdirSync, writeFileSync } from 'node:fs'
import { deflateSync } from 'node:zlib'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'public')

/* ---------- Plates ---------- */

const STONES = [
  ['#2a2824', '#57534a', '#8d877a', '#c2bba8'],
  ['#24262a', '#4c5058', '#838892', '#b9bdc4'],
  ['#2b2620', '#5c5142', '#948670', '#cbbfa6'],
]
const ACCENTS = ['#e0b04a', '#4f8fe8']

const patterns = {
  cubes: ([d, m, l, h]) => `
    <pattern id="p" width="60" height="104" patternUnits="userSpaceOnUse">
      <g id="c">
        <polygon points="30,0 60,17.3 30,34.6 0,17.3" fill="${h}"/>
        <polygon points="0,17.3 30,34.6 30,69.3 0,52" fill="${m}"/>
        <polygon points="60,17.3 30,34.6 30,69.3 60,52" fill="${d}"/>
      </g>
      <use href="#c" x="-30" y="52"/><use href="#c" x="30" y="52"/>
      <use href="#c" x="0" y="-52"/><use href="#c" x="-30" y="-52" transform="translate(30 104)"/>
    </pattern>`,
  stairs: ([d, m, l, h]) => `
    <pattern id="p" width="80" height="80" patternUnits="userSpaceOnUse">
      <rect width="80" height="80" fill="${m}"/>
      <path d="M0 80V60H20V40H40V20H60V0H80V20H60V40H40V60H20V80Z" fill="${l}"/>
      <path d="M0 60H20V40H40V20H60V0" fill="none" stroke="${d}" stroke-width="3"/>
      <path d="M0 80H20V60M20 60H40V40M40 40H60V20M60 20H80V0" fill="none" stroke="${h}" stroke-width="1.5"/>
    </pattern>`,
  scales: ([d, m, l, h]) => `
    <pattern id="p" width="80" height="40" patternUnits="userSpaceOnUse">
      <rect width="80" height="40" fill="${m}"/>
      <g fill="none" stroke="${d}" stroke-width="2.5">
        <circle cx="0" cy="40" r="40"/><circle cx="80" cy="40" r="40"/><circle cx="40" cy="0" r="40"/>
      </g>
      <g fill="none" stroke="${h}" stroke-width="1" opacity=".6">
        <circle cx="0" cy="40" r="28"/><circle cx="80" cy="40" r="28"/><circle cx="40" cy="0" r="28"/>
      </g>
    </pattern>`,
  arches: ([d, m, l, h]) => `
    <pattern id="p" width="120" height="170" patternUnits="userSpaceOnUse">
      <rect width="120" height="170" fill="${l}"/>
      <path d="M15 170V70a45 45 0 0 1 90 0V170Z" fill="${d}"/>
      <path d="M30 170V72a30 30 0 0 1 60 0V170Z" fill="${m}"/>
      <path d="M0 0H120" stroke="${h}" stroke-width="10"/>
    </pattern>`,
  diamonds: ([d, m, l, h]) => `
    <pattern id="p" width="70" height="70" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="70" height="70" fill="${m}"/>
      <rect width="35" height="35" fill="${d}"/><rect x="35" y="35" width="35" height="35" fill="${l}"/>
      <rect x="10" y="10" width="15" height="15" fill="${h}" opacity=".5"/>
    </pattern>`,
}
const patternNames = Object.keys(patterns)

function plate(day, n, name) {
  const stone = STONES[(day + n) % STONES.length]
  const accent = ACCENTS[day % ACCENTS.length]
  const pattern = patterns[patternNames[(day * 2 + n) % patternNames.length]](stone)
  const archX = 260 + ((day * 137 + n * 211) % 700)
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" role="img" aria-label="Placeholder plate ${n} for day ${day}">
  <defs>${pattern}
    <radialGradient id="v" cx="50%" cy="45%" r="75%"><stop offset="55%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity=".7"/></radialGradient>
    <linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${accent}" stop-opacity=".95"/><stop offset="1" stop-color="${accent}" stop-opacity=".25"/></linearGradient>
  </defs>
  <rect width="1600" height="1000" fill="${stone[0]}"/>
  <rect width="1600" height="1000" fill="url(#p)"/>
  <path d="M${archX} 1000V470a170 170 0 0 1 340 0V1000Z" fill="${stone[0]}"/>
  <path d="M${archX + 26} 1000V474a144 144 0 0 1 288 0V1000Z" fill="url(#g)"/>
  <rect width="1600" height="1000" fill="url(#v)"/>
  <rect x="560" y="60" width="480" height="56" fill="#121110" opacity=".86"/>
  <text x="800" y="98" text-anchor="middle" font-family="Georgia, serif" font-size="28" fill="#e6dcc3">Day ${day}, ${name} (placeholder)</text>
</svg>
`
}

const files = [
  ['hero', 'hero'],
  ['detail', 'detail'],
  ['gallery1', 'gallery plate 1'],
  ['gallery2', 'gallery plate 2'],
  ['gallery3', 'gallery plate 3'],
]
for (let day = 1; day <= 24; day++) {
  const dir = join(root, 'assets', `day${day}`)
  mkdirSync(dir, { recursive: true })
  files.forEach(([file, name], n) => writeFileSync(join(dir, `${file}.svg`), plate(day, n, name)))
}

/* ---------- Icons ---------- */

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  return c >>> 0
})
const crc32 = (buf) => {
  let c = 0xffffffff
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}
const chunk = (type, data) => {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length)
  const body = Buffer.concat([Buffer.from(type), data])
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(body))
  return Buffer.concat([len, body, crc])
}

// An archway: gold frame, lit opening, three steps. `scale` < 1 leaves a maskable safe zone.
function iconColor(x, y, scale) {
  const u = (x - 0.5) / scale
  const v = (y - 0.5) / scale
  const arch = (hw, top, bottom) =>
    v <= bottom && ((v >= top && Math.abs(u) <= hw) || (v < top && u * u + (v - top) ** 2 <= hw * hw))
  const ink = [18, 17, 16]
  if (arch(0.19, -0.06, 0.34)) {
    const step = Math.floor((v + 0.06) / 0.1)
    if (v > 0.04 && u < -0.19 + (step + 1) * 0.095) return [38, 36, 33]
    const t = Math.min(1, Math.max(0, (v + 0.25) / 0.6))
    return [255 - t * 60, 207 - t * 70, 122 - t * 70]
  }
  if (arch(0.29, -0.06, 0.34)) return [224, 176, 74]
  if (v > 0.34 && v < 0.4 && Math.abs(u) < 0.38) return [141, 135, 122]
  return ink
}

function icon(size, scale = 1) {
  const ss = 3
  const raw = Buffer.alloc((size * 3 + 1) * size)
  for (let py = 0; py < size; py++) {
    raw[py * (size * 3 + 1)] = 0
    for (let px = 0; px < size; px++) {
      const sum = [0, 0, 0]
      for (let sy = 0; sy < ss; sy++)
        for (let sx = 0; sx < ss; sx++) {
          const c = iconColor((px + (sx + 0.5) / ss) / size, (py + (sy + 0.5) / ss) / size, scale)
          sum[0] += c[0]; sum[1] += c[1]; sum[2] += c[2]
        }
      const o = py * (size * 3 + 1) + 1 + px * 3
      raw[o] = sum[0] / (ss * ss); raw[o + 1] = sum[1] / (ss * ss); raw[o + 2] = sum[2] / (ss * ss)
    }
  }
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4)
  ihdr[8] = 8; ihdr[9] = 2
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

mkdirSync(join(root, 'icons'), { recursive: true })
writeFileSync(join(root, 'icons', 'icon-192.png'), icon(192))
writeFileSync(join(root, 'icons', 'icon-512.png'), icon(512))
writeFileSync(join(root, 'icons', 'icon-maskable-512.png'), icon(512, 0.72))
writeFileSync(join(root, 'apple-touch-icon.png'), icon(180, 0.86))
writeFileSync(
  join(root, 'favicon.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="10" fill="#121110"/><path d="M14 54V28a18 18 0 0 1 36 0V54Z" fill="#e0b04a"/><path d="M21 54V29a11 11 0 0 1 22 0V54Z" fill="#ffcf7a"/><path d="M21 54V44h7v-6h7v-6h8V54Z" fill="#262421"/></svg>\n`,
)

console.log('Wrote 120 placeholder plates and the app icons to public/.')
