/**
 * The day 24 sun: an engraving coloured in. Straight spikes alternate with
 * wavy flames around a calm face. Drawn in code, like the rest of the
 * lithograph, so it needs no image file and stays sharp at any size.
 */

/**
 * The colours the sun brings to the tower: a sunrise sherbet of lemon,
 * apricot, tangerine, coral, raspberry, pink, peach and a last trace of
 * dawn lilac. Also used for the people. The rays repeat them in sunrise.css.
 */
export const SPECTRUM = ['#ffd84a', '#ffb347', '#ff8f5a', '#ff6f61', '#f0527e', '#ff9eb5', '#ffc9a3', '#d9a6e6'] as const;

const INK = '#000';
const RAYS = 16;

const f = (n: number) => n.toFixed(1);

/** A long, straight spike with a lit side and an engraved shaded side. */
function spike(angle: number, colour: string): string {
  const base = 15;
  const [r0, r1] = [96, 292];
  // The inner group is the one script scales, so the rotation here is never overwritten.
  return `<g transform="rotate(${f(angle)})"><g class="sun__spike">
    <path d="M${r0} ${-base}L${r1} 0L${r0} 0z" fill="${colour}"/>
    <path d="M${r0} 0L${r1} 0L${r0} ${base}z" fill="${colour}"/>
    <path d="M${r0} 0L${r1} 0L${r0} ${base}z" fill="url(#sun-hatch)"/>
    <path d="M${r0} ${-base}L${r1} 0L${r0} ${base}" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M${r0 + 6} 0H${r1 - 30}" stroke="${INK}" stroke-width=".9"/>
  </g></g>`;
}

/** A flame that waves out from the face, narrows, and curls at its tip. */
function flame(angle: number, colour: string, flip: boolean): string {
  const [r0, r1] = [92, 246];
  const steps = 28;
  const side = flip ? -1 : 1;
  const centre = (t: number) => side * 15 * Math.sin(t * Math.PI * 2.5) * (0.35 + 0.65 * t);
  const width = (t: number) => 24 * (1 - t) ** 0.9 + 1.4;
  const upper: string[] = [];
  const lower: string[] = [];
  const middle: string[] = [];
  const inner: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = r0 + (r1 - r0) * t;
    const y = centre(t);
    upper.push(`${f(x)} ${f(y - width(t) / 2)}`);
    lower.unshift(`${f(x)} ${f(y + width(t) / 2)}`);
    if (t > 0.06 && t < 0.86) middle.push(`${f(x)} ${f(y + width(t) / 5)}`);
    if (t > 0.1 && t < 0.7) inner.push(`${f(x)} ${f(y - width(t) / 5)}`);
  }
  const tipY = centre(1);
  // The curl: a small hook bending back the way the last wave was going.
  const curl = `M${r1} ${f(tipY)}c8 ${f(-side * 2)} 12 ${f(-side * 10)} 6 ${f(-side * 15)}s-12 ${f(-side * 2)} -9 ${f(side * 4)}`;
  return `<g transform="rotate(${f(angle)})">
    <path d="M${upper.join('L')}L${lower.join('L')}z" fill="${colour}" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M${middle.join('L')}M${inner.join('L')}" fill="none" stroke="${INK}" stroke-width=".8"/>
    <path d="${curl}" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
    <path d="${curl}" fill="none" stroke="${colour}" stroke-width="1.1" stroke-linecap="round"/>
  </g>`;
}

/** The disc, and on it a calm, wide-awake face engraved in a few lines. The face is its own group: it stays hidden until the sunrise. */
function face(): string {
  const eye = (x: number) => `
    <path d="M${x - 17} -14q17-15 34 0q-17 12-34 0z" fill="#fff8de" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
    <circle cx="${x}" cy="-14.5" r="6.4" fill="#a8532e" stroke="${INK}" stroke-width="1.2"/>
    <circle cx="${x}" cy="-14.5" r="2.8" fill="${INK}"/>
    <circle cx="${x + 1.9}" cy="-16.4" r="1.3" fill="#fff"/>
    <path d="M${x - 19} -16q19-19 38 0" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M${x - 15} -6q15 6 30 0" fill="none" stroke="${INK}" stroke-width=".8" stroke-linecap="round"/>
    <path d="M${x - 20} -35q20-11 40-1" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`;
  return `
    <circle r="112" fill="url(#sun-glow)"/>
    <circle r="112" fill="url(#sun-lines)" opacity=".28"/>
    <circle r="112" fill="url(#sun-hatch)" mask="url(#sun-rim)"/>
    <circle r="112" fill="none" stroke="${INK}" stroke-width="2.4"/>
    <circle r="104" fill="none" stroke="${INK}" stroke-width=".7" stroke-dasharray="2 3"/>
    <g class="sun__face">
    ${eye(-38)}${eye(38)}
    <path d="M-4 -24c-3 16-8 26-11 33q8 9 18 3" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M10 8q5 2 4 6" fill="none" stroke="${INK}" stroke-width="1.2" stroke-linecap="round"/>
    <circle cx="-58" cy="20" r="15" fill="#f0527e" opacity=".34"/>
    <circle cx="58" cy="20" r="15" fill="#f0527e" opacity=".34"/>
    <path d="M-24 38q12-6 24-1q12-5 24 1q-12 14-24 13q-12 1-24-13z" fill="#ff6f61" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M-24 38q24 7 48 0" fill="none" stroke="${INK}" stroke-width="1.3"/>
    <path d="M-30 37q-4 0-6 4M30 37q4 0 6 4" fill="none" stroke="${INK}" stroke-width="1.1" stroke-linecap="round"/>
    <path d="M-22 76q22 12 44 0" fill="none" stroke="${INK}" stroke-width="1" stroke-linecap="round"/>
    </g>`;
}

export function sunSvg(): string {
  const spikes: string[] = [];
  const flames: string[] = [];
  for (let i = 0; i < RAYS; i++) {
    const angle = (i / RAYS) * 360 - 90;
    spikes.push(spike(angle, SPECTRUM[i % SPECTRUM.length]!));
    flames.push(flame(angle + 180 / RAYS, i % 2 ? '#ffb347' : '#ffe27a', i % 2 === 0));
  }
  return `<svg class="sun" viewBox="-310 -310 620 620" aria-hidden="true">
    <defs>
      <pattern id="sun-hatch" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">
        <path d="M0 2H4" stroke="${INK}" stroke-width=".8"/>
      </pattern>
      <pattern id="sun-lines" width="3" height="3" patternUnits="userSpaceOnUse">
        <path d="M0 1.5H3" stroke="${INK}" stroke-width=".45"/>
      </pattern>
      <radialGradient id="sun-glow" cx="42%" cy="38%" r="70%">
        <stop offset="0" stop-color="#fff3b0"/>
        <stop offset=".55" stop-color="#ffd84a"/>
        <stop offset="1" stop-color="#ffa45c"/>
      </radialGradient>
      <radialGradient id="sun-rim-fade" cx="42%" cy="38%" r="62%">
        <stop offset=".62" stop-color="#000"/>
        <stop offset="1" stop-color="#fff"/>
      </radialGradient>
      <mask id="sun-rim"><circle r="112" fill="url(#sun-rim-fade)"/></mask>
    </defs>
    <g class="sun__rays">
      <g class="sun__spikes">${spikes.join('')}</g>
      <g class="sun__flames">${flames.join('')}</g>
    </g>
    <g class="sun__disc">${face()}</g>
  </svg>`;
}
