# Making Advent 2026 (Bento · Atlas)

The Atlas-style bento advent calendar: a hero card, a countdown dial, an orbit of Laws of UX answers, and a wall of 24 doors that open at 12:00am MST, December 1–24. Vanilla HTML, CSS and JavaScript, with GSAP from a CDN. No dependencies.

## Run

```bash
npm run dev      # syncs the shared projects, serves http://localhost:5185
npm run build    # syncs, then copies the page into dist/
```

Preview a date with `?date=2026-12-10` or `?at=2026-12-10T08:00:00-07:00`, on any host.

## Edit content

| What | Where |
|---|---|
| The 24 projects | `../shared/projects.json` (mapped in `data.js`; Atlas reads `summary`, `tags`, `link`, `media.hero` and the `atlas` block) |
| Trivia, reward copy, owner | `data.js` |
| Look | `atlas.css`, `advent.css` |

`projects.generated.global.js` is written by `npm run sync` and is git-ignored. The original, untouched page is in `archive/atlas-advent`.

## Easter eggs

Type a code anywhere on the page (outside dialogs), or use the tap on touch screens. Found eggs are saved in this browser.

| Code | Tap | What happens |
|---|---|---|
| `CHUNK` | the Laws of UX orbit, 7 times | Miller's Law: the 24 satellites regroup into four chunks of six |
| `WIRE` | the big 24 in the hero, 3 times | Aesthetic-Usability Effect: the page drops its looks for 7 seconds (Esc ends it) |
| `DUDE` | | Replays the door 4 birthday page |

**Door 4 birthday page** (`birthday.js`, copy in `data.js` → `birthday`). December 4 is Eric's birthday. The full-page celebration shows the first time door 4 opens, by any route (midnight, a tap, or early with a question), and once more on December 4 itself if the door was opened early. Replay it with `DUDE`, the **Birthday bonus** button on door 4's full-screen slide, or `?birthday` in the URL. Styles are in `eggs.css`.

