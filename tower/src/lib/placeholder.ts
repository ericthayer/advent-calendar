/**
 * Stand-in artwork for a storey with no media yet: a tumbling-blocks
 * tessellation, different for every day. `variant` gives the same day
 * further pictures for its slideshow; variant 0 is the door and first slide.
 * Returns an SVG data URL.
 */
export function placeholderArt(day: number, variant = 0): string {
  const a = 44 + ((day * 13 + variant * 7) % 5) * 16; // cube edge
  const h = (Math.sqrt(3) * a) / 2;
  const w = h * 2;
  const tones = [
    ['#f4f4ee', '#8d8d86', '#1b1b1b'],
    ['#ffd84a', '#f4f4ee', '#1b1b1b'],
    ['#c9c9c1', '#f4f4ee', '#3a3a37'],
    ['#f4f4ee', '#ffd84a', '#55554f'],
  ][(day + variant) % 4]!;
  const cube = (cx: number, cy: number) =>
    `<path fill="${tones[0]}" d="M${cx} ${cy - a}l${h} ${a / 2}l${-h} ${a / 2}l${-h} ${-a / 2}z"/>` +
    `<path fill="${tones[1]}" d="M${cx - h} ${cy - a / 2}l${h} ${a / 2}v${a}l${-h} ${-a / 2}z"/>` +
    `<path fill="${tones[2]}" d="M${cx + h} ${cy - a / 2}l${-h} ${a / 2}v${a}l${h} ${-a / 2}z"/>`;
  const cubes = [cube(0, 0), cube(w, 0), cube(h, 1.5 * a), cube(0, 3 * a), cube(w, 3 * a)].join('');
  const turn = ((day * 37 + variant * 23) % 60) - 30;
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">` +
    `<defs><pattern id="p" width="${w}" height="${3 * a}" patternUnits="userSpaceOnUse" patternTransform="rotate(${turn} 800 450)">` +
    `<g stroke="#1b1b1b" stroke-width="1.5" stroke-linejoin="round">${cubes}</g></pattern></defs>` +
    `<rect width="1600" height="900" fill="url(#p)"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
