// Paints the Christmas-tree backdrop and the bough the slot-machine ornament hangs from.
// Everything is drawn here as SVG (no source photos) and rasterized with sharp, so the
// blur and the thousands of needles cost nothing at runtime. Run: npm run pick-art
import sharp from 'sharp';

/** A small seeded generator, so every run paints the same tree. */
function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Each palette runs from the shaded underside of a bough to the needles that catch the light.
const GREENS = {
  far: ['#0a2216', '#0d2a1b', '#123524'],
  mid: ['#0f3321', '#16432b', '#1c5235', '#236040'],
  near: ['#0e3a23', '#15472b', '#1d5a36', '#28703f', '#3a8c58', '#58a873'],
};

/**
 * One bough: a stem with side shoots, needles down both sides of each.
 * Needles are gathered into one path per color to keep the SVG small.
 */
function bough(random, { x, y, angle, length, palette, width, frost = 0, depth = 0, twigs = 1, shoot = 0.5 }, strokes = new Map(), extras = []) {
  const add = (color, d) => strokes.set(color, (strokes.get(color) ?? '') + d);
  const bend = (random() - 0.5) * 0.5;
  const steps = Math.max(6, Math.round(length / 9));
  let px = x;
  let py = y;
  let stem = `M${px.toFixed(1)} ${py.toFixed(1)}`;
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const a = angle + bend * t;
    const nx = px + Math.cos(a) * (length / steps);
    const ny = py + Math.sin(a) * (length / steps) + t * 0.6; // boughs sag toward the tip
    stem += `L${nx.toFixed(1)} ${ny.toFixed(1)}`;
    const reach = (30 - 14 * t) * (width / 2) * (0.7 + random() * 0.6);
    for (let n = 0; n < 2; n++) {
      for (const side of [-1, 1]) {
        const na = a + side * (0.85 - 0.35 * t + (random() - 0.5) * 0.45);
        const dx = Math.cos(na) * reach;
        const dy = Math.sin(na) * reach;
        // Light falls from above: needles that point up are pale, those underneath are deep.
        const lit = Math.min(palette.length - 1, Math.max(0, Math.round((0.5 - dy / reach / 2) * (palette.length - 1) + (random() - 0.5) * 1.6)));
        add(palette[lit], `M${nx.toFixed(1)} ${ny.toFixed(1)}l${dx.toFixed(1)} ${dy.toFixed(1)}`);
        // Frost settles on the tips of the needles that face up.
        if (frost && dy < -reach * 0.25 && random() < frost) {
          add('frost', `M${(nx + dx * 0.6).toFixed(1)} ${(ny + dy * 0.6).toFixed(1)}l${(dx * 0.4).toFixed(1)} ${(dy * 0.4).toFixed(1)}`);
        }
      }
    }
    if (frost && random() < frost * 0.05) extras.push(`<circle cx="${nx.toFixed(1)}" cy="${(ny - 3).toFixed(1)}" r="${(1.5 + random() * 2.5).toFixed(1)}" fill="#f4f8f6" opacity="${(0.5 + random() * 0.35).toFixed(2)}"/>`);
    if (depth < twigs && i > 1 && i < steps - 1 && i % 3 === 0) {
      const side = (i / 3) % 2 ? 1 : -1;
      bough(random, { x: nx, y: ny, angle: a + side * (0.42 + random() * 0.3), length: length * (shoot + 0.12 - shoot * t), palette, width, frost, depth: depth + 1, twigs, shoot }, strokes, extras);
    }
    px = nx;
    py = ny;
  }
  add('stem', stem);
  return { strokes, extras };
}

function paint({ strokes, extras }, width) {
  let out = '';
  for (const [color, d] of strokes) {
    if (color === 'stem') out = `<path d="${d}" fill="none" stroke="#3b2a1a" stroke-width="${(width * 1.6).toFixed(1)}" stroke-linecap="round" opacity=".8"/>` + out;
    else if (color === 'frost') out += `<path d="${d}" fill="none" stroke="#e9f3ee" stroke-width="${(width * 0.75).toFixed(1)}" stroke-linecap="round" opacity=".7"/>`;
    else out += `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`;
  }
  return out + extras.join('');
}

/** Boughs growing in from the edges of the frame, leaving the `quiet` boxes clear. */
function layer(random, W, H, { count, palette, width, frost = 0, lengths, quiet = [], twigs = 1 }) {
  const group = { strokes: new Map(), extras: [] };
  let made = 0;
  let tries = 0;
  while (made < count && tries++ < count * 30) {
    const edge = Math.floor(random() * 4);
    const along = random();
    const [x, y, base] = [
      [along * W, -20, Math.PI / 2],
      [W + 20, along * H, Math.PI],
      [along * W, H + 20, -Math.PI / 2],
      [-20, along * H, 0],
    ][edge];
    const angle = base + (random() - 0.5) * 1.5;
    const length = lengths[0] + random() * (lengths[1] - lengths[0]);
    const tipX = x + Math.cos(angle) * length;
    const tipY = y + Math.sin(angle) * length;
    if (quiet.some(([qx, qy, qw, qh]) => tipX > qx * W && tipX < (qx + qw) * W && tipY > qy * H && tipY < (qy + qh) * H)) continue;
    bough(random, { x, y, angle, length, palette, width, frost, twigs }, group.strokes, group.extras);
    made++;
  }
  return paint(group, width);
}

/** A glass ball: a deep body, a soft window highlight, and the tree lights caught in its lower half. */
const ball = (id, cx, cy, r, [light, mid, dark]) => `
  <radialGradient id="${id}" cx=".34" cy=".28" r=".85"><stop offset="0" stop-color="${light}"/><stop offset=".35" stop-color="${mid}"/><stop offset=".8" stop-color="${dark}"/><stop offset="1" stop-color="#120304"/></radialGradient>
  <radialGradient id="${id}r" cx=".7" cy=".8" r=".45"><stop offset="0" stop-color="#ffd27a" stop-opacity=".55"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient>
  <ellipse cx="${cx + r * 0.1}" cy="${cy + r * 0.2}" rx="${r * 1.1}" ry="${r * 1.08}" fill="#020806" opacity=".55" filter="url(#mid)"/>
  <rect x="${cx - r * 0.17}" y="${cy - r * 1.2}" width="${r * 0.34}" height="${r * 0.3}" rx="${r * 0.05}" fill="#b98a2e"/>
  <rect x="${cx - r * 0.17}" y="${cy - r * 1.2}" width="${r * 0.1}" height="${r * 0.3}" rx="${r * 0.05}" fill="#f1d27a"/>
  <circle cx="${cx}" cy="${cy - r * 1.29}" r="${r * 0.12}" fill="none" stroke="#e6c15e" stroke-width="${r * 0.045}"/>
  <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${id})"/>
  <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${id}r)"/>
  <ellipse cx="${cx - r * 0.38}" cy="${cy - r * 0.44}" rx="${r * 0.26}" ry="${r * 0.13}" fill="#fff" opacity=".7" transform="rotate(-34 ${cx - r * 0.38} ${cy - r * 0.44})" filter="url(#near)"/>
  <circle cx="${cx + r * 0.42}" cy="${cy + r * 0.5}" r="${r * 0.05}" fill="#fff3c4" opacity=".9"/>
  <circle cx="${cx + r * 0.2}" cy="${cy + r * 0.66}" r="${r * 0.035}" fill="#fff3c4" opacity=".7"/>`;

function backdrop(W, H, seed, { quiet, ornaments }) {
  const random = seeded(seed);
  const unit = Math.min(W, H) / 1000;
  const bokeh = Array.from({ length: 46 }, () => {
    const r = (10 + random() * 46) * unit;
    const color = ['#ffd27a', '#ffb347', '#fff1c1', '#ff9d5c'][Math.floor(random() * 4)];
    return `<circle cx="${(random() * W).toFixed(0)}" cy="${(random() * H).toFixed(0)}" r="${r.toFixed(0)}" fill="${color}" opacity="${(0.1 + random() * 0.32).toFixed(2)}"/>`;
  }).join('');
  const lights = Array.from({ length: 12 }, () => {
    const x = random() * W;
    const y = random() * H;
    if (quiet.some(([qx, qy, qw, qh]) => x > qx * W && x < (qx + qw) * W && y > qy * H && y < (qy + qh) * H)) return '';
    return `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(30 * unit).toFixed(0)}" fill="#ffb84d" opacity=".5" filter="url(#glow)"/>
      <ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${(5 * unit).toFixed(1)}" ry="${(9 * unit).toFixed(1)}" fill="#fff6d6"/>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <radialGradient id="night" cx=".5" cy=".45" r=".8"><stop offset="0" stop-color="#143424"/><stop offset=".6" stop-color="#0b2217"/><stop offset="1" stop-color="#050f0a"/></radialGradient>
    <radialGradient id="pocket"><stop offset="0" stop-color="#06140d" stop-opacity=".75"/><stop offset="1" stop-color="#06140d" stop-opacity="0"/></radialGradient>
    <filter id="far" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="${(11 * unit).toFixed(1)}"/></filter>
    <filter id="mid" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="${(3.2 * unit).toFixed(1)}"/></filter>
    <filter id="soft" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="${(9 * unit).toFixed(1)}"/></filter>
    <filter id="glow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="${(14 * unit).toFixed(1)}"/></filter>
    <filter id="near" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="${(0.5 * unit).toFixed(2)}"/></filter>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#night)"/>
  <g filter="url(#far)">${layer(random, W, H, { count: 26, palette: GREENS.far, width: 5 * unit, lengths: [300 * unit, 620 * unit] })}</g>
  <g filter="url(#soft)">${bokeh}</g>
  <g filter="url(#mid)">${layer(random, W, H, { count: 20, palette: GREENS.mid, width: 3.2 * unit, lengths: [240 * unit, 520 * unit], quiet })}</g>
  ${quiet.map(([qx, qy, qw, qh]) => `<ellipse cx="${(qx + qw / 2) * W}" cy="${(qy + qh / 2) * H}" rx="${qw * W * 0.75}" ry="${qh * H * 0.72}" fill="url(#pocket)"/>`).join('')}
  ${lights}
  <g filter="url(#near)">${layer(random, W, H, { count: 15, palette: GREENS.near, width: 2 * unit, frost: 0.4, lengths: [220 * unit, 460 * unit], quiet, twigs: 2 })}</g>
  ${ornaments.map(([x, y, r, colors], index) => ball(`ball${index}`, x * W, y * H, r * unit, colors)).join('')}
</svg>`;
}

/** The bough the ornament's twine is tied to: one frosted limb reaching in from the right, with a shorter one above it. */
function hangingBough(W, H) {
  const random = seeded(12);
  const group = { strokes: new Map(), extras: [] };
  const limbs = [
    [W + 30, H * 0.26, Math.PI - 0.13, W * 0.86, 1],
    [W + 30, H * 0.2, Math.PI + 0.03, W * 0.4, 1],
  ];
  for (const [x, y, angle, length, twigs] of limbs) {
    bough(random, { x, y, angle, length, palette: GREENS.near, width: 2.6, frost: 0.45, twigs, shoot: 0.22 }, group.strokes, group.extras);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${paint(group, 2.6)}</svg>`;
}

const RED = ['#ff8f86', '#c4161c', '#5d0709'];
const GOLD = ['#fff0b3', '#d9a441', '#7a5210'];
const out = new URL('../src/pick/img/', import.meta.url).pathname;

const jobs = [
  // Wide screens: the ornament hangs right of center-left text, so the middle and the left third stay quiet.
  ['backdrop.webp', backdrop(2000, 1300, 7, { quiet: [[0.02, 0.2, 0.34, 0.62], [0.33, 0.12, 0.36, 0.84]], ornaments: [[0.045, 0.2, 78, GOLD], [0.93, 0.58, 86, RED], [0.985, 0.86, 62, RED], [0.86, 0.93, 44, GOLD], [0.05, 0.95, 70, RED]] }), 68],
  // Phones: text on top, the ornament in the middle.
  ['backdrop-tall.webp', backdrop(1000, 2000, 19, { quiet: [[0.08, 0.02, 0.84, 0.2], [0.06, 0.2, 0.88, 0.5], [0.04, 0.7, 0.92, 0.26]], ornaments: [[0.0, 0.3, 80, GOLD], [1.0, 0.62, 86, RED]] }), 64],
  ['bough.webp', hangingBough(1300, 640), 54, 1040],
];

for (const [name, svg, quality, width] of jobs) {
  const info = await sharp(Buffer.from(svg)).resize(width).webp({ quality, alphaQuality: 70, effort: 6 }).toFile(out + name);
  console.log(`${name}: ${info.width}x${info.height}, ${(info.size / 1024).toFixed(0)} kB (from ${(svg.length / 1024).toFixed(0)} kB of SVG)`);
}
