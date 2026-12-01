/**
 * Ornaments printed on the reels between the calendars, on the same cream
 * drum. Decorative only: a reel never stops on one.
 */
const svg = (body: string): string =>
  `<svg viewBox="0 0 100 125" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid meet"><g transform="translate(50 62) scale(1.32) translate(-50 -62)">${body}</g></svg>`;

export const symbols: readonly string[] = [
  // Bell
  svg(`<path d="M50 28c-16 0-23 13-23 31 0 13-5 19-11 24h68c-6-5-11-11-11-24 0-18-7-31-23-31z" fill="#e3ab37"/>
    <path d="M50 28c-5 0-9 1-12 4 14 0 23 10 24 27 1 13 5 19 11 24h11c-6-5-11-11-11-24 0-18-7-31-23-31z" fill="#a8741a"/>
    <path d="M24 78h52v8H24z" fill="#c48f24"/><circle cx="50" cy="94" r="7" fill="#b3181d"/><circle cx="50" cy="25" r="5" fill="#a8741a"/>
    <path d="M35 46c2-6 6-9 11-10" fill="none" stroke="#fff1bd" stroke-width="4" stroke-linecap="round"/>`),
  // Holly
  svg(`<path d="M48 66c-10-22-26-24-36-18 6 3 4 8 9 10-5 3-3 8 2 9-3 5 2 8 7 7 0 5 7 6 18-8z" fill="#17512f"/>
    <path d="M52 66c10-22 26-24 36-18-6 3-4 8-9 10 5 3 3 8-2 9 3 5-2 8-7 7 0 5-7 6-18-8z" fill="#24693f"/>
    <circle cx="44" cy="72" r="8" fill="#a5131a"/><circle cx="57" cy="72" r="8" fill="#d0222a"/><circle cx="50" cy="61" r="8" fill="#bd1a21"/>
    <circle cx="47" cy="58" r="2" fill="#ffd9c9"/><circle cx="54" cy="69" r="2" fill="#ffd9c9"/>`),
  // Candy cane
  svg(`<path d="M40 100V52c0-20 28-20 28 0v6" fill="none" stroke="#c4161c" stroke-width="14" stroke-linecap="round"/>
    <path d="M40 100V52c0-20 28-20 28 0v6" fill="none" stroke="#fffaf0" stroke-width="14" stroke-dasharray="7 11" stroke-linecap="butt"/>`),
  // Star
  svg(`<path d="M50 26l10 23 25 2-19 17 6 24-22-13-22 13 6-24-19-17 25-2z" fill="#e3ab37"/>
    <path d="M50 26l10 23 25 2-19 17 6 24-22-13z" fill="#a8741a" opacity=".55"/>
    <path d="M50 26l10 23 25 2-19 17 6 24-22-13-22 13 6-24-19-17 25-2z" fill="none" stroke="#7a5210" stroke-width="2" stroke-linejoin="round"/>`),
  // Gift
  svg(`<rect x="24" y="56" width="52" height="42" fill="#b3181d"/><rect x="20" y="46" width="60" height="14" fill="#d0222a"/>
    <rect x="45" y="46" width="10" height="52" fill="#e3ab37"/>
    <path d="M50 46c-14-16-26-8-18 0zM50 46c14-16 26-8 18 0z" fill="#e3ab37"/><path d="M50 60v38" stroke="#a8741a" stroke-width="2"/>`),
];
