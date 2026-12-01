/**
 * Painted ornaments that fly past between the calendars while a reel spins.
 * Decorative only: a reel never stops on one.
 */
const svg = (body: string): string =>
  `<svg viewBox="0 0 100 125" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid slice">${body}</svg>`;

export const symbols: readonly string[] = [
  // Bell
  svg(`<rect width="100" height="125" fill="#1f4a36"/>
    <path d="M50 30c-15 0-22 12-22 30 0 12-5 18-10 23h64c-5-5-10-11-10-23 0-18-7-30-22-30z" fill="#e8b23d"/>
    <path d="M50 30c-6 0-10 2-13 6 14-2 24 8 25 24 1 12 5 18 10 23h10c-5-5-10-11-10-23 0-18-7-30-22-30z" fill="#b97f1a"/>
    <circle cx="50" cy="90" r="7" fill="#b3231f"/><circle cx="50" cy="26" r="5" fill="#b97f1a"/>
    <path d="M36 44c2-5 6-8 11-9" fill="none" stroke="#ffe7a0" stroke-width="4" stroke-linecap="round"/>`),
  // Holly
  svg(`<rect width="100" height="125" fill="#fbf1da"/>
    <path d="M48 66c-10-22-26-24-36-18 6 3 4 8 9 10-5 3-3 8 2 9-3 5 2 8 7 7 0 5 7 6 18-8z" fill="#1f4a36"/>
    <path d="M52 66c10-22 26-24 36-18-6 3-4 8-9 10 5 3 3 8-2 9 3 5-2 8-7 7 0 5-7 6-18-8z" fill="#2f6b4a"/>
    <circle cx="44" cy="72" r="8" fill="#b3231f"/><circle cx="57" cy="72" r="8" fill="#d93a2b"/><circle cx="50" cy="61" r="8" fill="#c22a22"/>
    <circle cx="47" cy="58" r="2" fill="#ffd9c9"/><circle cx="54" cy="69" r="2" fill="#ffd9c9"/>`),
  // Candy cane
  svg(`<rect width="100" height="125" fill="#b3231f"/>
    <path d="M40 100V52c0-20 28-20 28 0v6" fill="none" stroke="#fbf1da" stroke-width="13" stroke-linecap="round"/>
    <path d="M40 100V52c0-20 28-20 28 0v6" fill="none" stroke="#1f4a36" stroke-width="13" stroke-dasharray="7 11" stroke-linecap="butt"/>`),
  // Star
  svg(`<rect width="100" height="125" fill="#12301f"/>
    <path d="M50 28l9 22 24 2-18 16 6 23-21-12-21 12 6-23-18-16 24-2z" fill="#e8b23d"/>
    <path d="M50 28l9 22 24 2-18 16 6 23-21-12z" fill="#ffe7a0" opacity=".55"/>`),
  // Gift
  svg(`<rect width="100" height="125" fill="#e8b23d"/>
    <rect x="24" y="56" width="52" height="42" fill="#b3231f"/><rect x="20" y="46" width="60" height="14" fill="#d93a2b"/>
    <rect x="45" y="46" width="10" height="52" fill="#fbf1da"/>
    <path d="M50 46c-14-16-26-8-18 0zM50 46c14-16 26-8 18 0z" fill="#fbf1da"/>`),
];
