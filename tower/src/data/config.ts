/** Everything about the calendar that is likely to change from year to year. */
export const config = {
  year: 2026,
  /** Storeys, one per day, starting 1 December. */
  days: 24,
  /** Doors open at midnight Mountain Standard Time, a fixed UTC−7. */
  utcOffsetHours: -7,
  author: 'Eric Thayer',
  prizeName: 'a free year of Univia',
  prizeUrl: 'https://univia.help',
  /** Printed on the quiz certificate. The address it goes to lives in shared/certificate/core.ts. */
  siteName: 'The Tower',
  siteUrl: 'https://advent-design.netlify.app',
} as const;
