# The Tower of Days

An advent calendar of design and development work, drawn as an Escher-style Tower of Babel. Day 1 is at the base, Day 24 at the top. Built with React, GSAP (ScrollTrigger), the View Transitions API, Prism.js, and installable as a PWA.

## Run it

```bash
npm install
npm run dev        # development server
npm run build      # production build, generates the service worker
npm run preview    # serve the production build (use this to test install and offline)
```

## How it works

- **Unlocking.** Each day opens at 12:00 AM Mountain Standard Time (fixed UTC-7) on its December date. The year, month and offset are set in `CALENDAR_CONFIG` in `src/data/calendarData.js`.
- **Climbing early.** A locked day opens a Laws of UX riddle. Any answer, right or wrong, opens the floor.
- **Reward.** When all 24 riddles are answered the reward screen appears, and stays reachable from the top bar. Days that are already open by date offer their riddle inside the content viewer, so the reward can still be earned after December begins.
- **State.** Opened days, riddle answers and the reward flag are kept in `localStorage` under `tower-of-days:v1`.

## Make it yours

| What | Where |
| --- | --- |
| The 24 days of content | `src/data/calendarData.js` |
| Riddles | `src/data/triviaQuestions.js` |
| Reward code and redeem link | `REWARD` in `src/data/calendarData.js` (the code is a placeholder) |
| Images | `public/assets/dayN/`, then update the paths in `calendarData.js` |
| Colors, fonts, textures | custom properties at the top of `src/styles/global.css` |

All content, figures and images are placeholders. `npm run generate-assets` rebuilds the placeholder plates and the app icons.

## Testing a date

Append `?now=` with any ISO date to pretend it is that moment, for example:

```
http://localhost:5173/?now=2026-12-10T08:00:00-07:00
```

To start over, clear the `tower-of-days:v1` key in the browser's local storage.
