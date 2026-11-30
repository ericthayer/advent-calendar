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
  /** Univia's claim page; the code is prefilled and checked there (one claim per account, capped). */
  claimUrl: 'https://univia.help/advent?code=BABEL-ASCENT-24',
  /**
   * Where prize claims are emailed. Leave empty to send people to prizeUrl
   * instead.
   */
  claimEmail: '',
} as const;
