# advent-calendar

Three advent calendar designs for December 2026, all showing the same 24 projects.

| App | Folder | What it is |
|---|---|---|
| The Tower | [`tower/`](tower/) | A Tower of Babel, one story per day. Web Components, TypeScript, Vite. |
| Boardwalk ’26 | [`boardwalk/`](boardwalk/) | An 8-bit boardwalk side-scroller, one booth per day. Web Components, TypeScript, no bundler. |
| Bento (Atlas) | [`bento/`](bento/) | Making Advent 2026: a calm Atlas-style bento wall of 24 doors. Vanilla HTML, CSS and JS, no build tools. |

Doors open at midnight Mountain Standard Time (UTC−7), December 1–24, 2026.

## One set of projects

Every app reads [`shared/projects.json`](shared/projects.json). The list and its copy come from the Atlas calendar's draft of fall 2026 work. Change a title, link or tag there and all three pick it up on their next build.

Before `dev` or `build`, each app runs `npm run sync`. That copies the JSON into the app as a git-ignored `projects.generated.*` file. Each app's own data file then maps the shared fields onto the shape its UI already uses, so no UI code changed:

| App | Adapter |
|---|---|
| Tower | `tower/src/data/works.ts` |
| Boardwalk | `boardwalk/src/data/days.ts` |
| Bento | `bento/data.js` |

`shared/projects.schema.json` describes every field, and editors that read `$schema` validate the file as you type. The `.ts` sync output is typed, so a malformed entry fails the Tower and Boardwalk type checks.

### Fields each app uses

| Field | Tower | Boardwalk | Bento |
|---|---|---|---|
| `title`, `tags`, `link` | ✓ | ✓ | ✓ |
| `role` | ✓ | ✓ | |
| `summary` | description | | door and viewer text |
| `tagline` | | booth tagline | |
| `story[]` | | slides (heading + body) | |
| `when` | date beside the role | | |
| `accent`, `glyph`, `boardwalk.*` | | booth look | |
| `atlas.*` | | | kind, short date, door art, client label |
| `media.hero` | hero image | | door and viewer image |
| `media.gallery[]` | detail slideshow, 3 slides | | |
| `repo` | button after the live links | button after the live links | button after the live links |

`apps.tower`, `apps.boardwalk` and `apps.bento` can override any field for one app. Image paths are relative to each app's own static folder, so images go in an override.

**Tower slideshow images.** Every Tower detail view has a three-slide slideshow. Put real slides in `apps.tower.media.gallery` (up to 3 `{ "src", "alt" }`, files in `tower/public/work/`, 16:9, about 1600×900). The override replaces the whole `media` object, so repeat `hero` there if the day has one. Slide 1 falls back to `hero`; any slide still missing shows generated art.

```json
"apps": { "tower": { "media": { "gallery": [
  { "src": "work/05-1.jpg", "alt": "Lit Fiber home page" },
  { "src": "work/05-2.jpg", "alt": "Service tile opening into its detail sheet" },
  { "src": "work/05-3.jpg", "alt": "The static fallback page" }
] } } }
```

**Screenshots of the live sites.** `shared/capture.mjs` opens each day's `link` in a headless browser, saves up to three 1600×900 WebPs to `shared/shots/` (the top of the page, then a screen or two further down, or the site's own nav pages and app views when the page doesn't scroll), and points that day's `media.hero` and `media.gallery` at them. Each app's `sync` copies `shared/shots/` into its own static files (git-ignored), so one set of images serves all three. Tower shows them in its three-picture detail slideshow (the first is also the door image), Boardwalk on its three slides, and Atlas shows the first in the viewer (an `apps.bento.media` override still wins there, as on day 5). A day with any image you set by hand, with a path outside `shots/`, is never overwritten.

```bash
cd shared && npm install && npx playwright install chromium   # once
npm run capture                # every day with a link
npm run capture -- 1 14        # just these days
npm run capture -- --check     # list what it would capture
```

Re-run it after a project's site changes, then commit `shared/shots/` and `projects.json`. Days with no live link keep their generated art.

**Recorded summaries.** Drop a short recording at `shared/audio/day-NN.mp3` (`.m4a`, `.ogg` and `.webm` also work) and that day's detail view gets a **Listen to summary** toggle next to its links, on all three calendars. No JSON edit is needed: `sync.mjs` sets the day's `audio.src` and copies `shared/audio/` into each app. Keep it 30–90 seconds, mono, 64–96 kbps (about 0.5–1 MB a minute). Recordings stream on demand and are not precached for offline use.

**Quiz certificate.** Answering all 24 Laws of UX questions earns a certificate of completion stamped with a random UUID, on all three calendars. The visitor downloads it (PNG), emails it to `hello@univia.help`, or shares it, and the ID is their proof: one redemption per ID, honored December 1–31, 2026. The code lives once in `shared/certificate/` (`core.ts` for the ID, text and email, `render.ts` for the canvas drawing, `panel.ts` for the buttons) and `sync.mjs --certificate=<dir>` copies it into each app: TypeScript for Tower and Boardwalk, type-stripped JS for Atlas. The ID is kept in `localStorage` under `advent-2026:certificate`, so it stays the same on every visit and survives **Start over**. Add `?certificate` to any calendar's URL to preview it with a sample ID that is never honored.

**Credits dialog.** Every calendar has a Credits button (Tower: under "Why a tower?"; Boardwalk: the HUD from 960px, the controls bar below that; Atlas: beside the clock, and in the footer). It opens a modal with a work-with-me contact block, credits, tech stack, fun facts, tips and links to the other two calendars. The words live in `shared/credits/content.ts` and the framework-free `<credits-dialog>` element in `shared/credits/element.ts`; `sync.mjs --credits=<dir>` copies both into each app the same way as the certificate. The element draws light DOM with `.credits__*` classes, so each app styles it in its own CSS (`tower/src/styles/credits.css`, `boardwalk/styles/components/credits.css`, `bento/credits.css`). Any element with `data-credits-open` opens it, and `?credits` opens it on load.

### Why a JSON file and not Netlify DB

The data changes a few times before launch and then stays fixed for the month. A file in the repo is versioned, reviewable in a PR, and needs no runtime calls or credentials. If the projects ever need editing without a deploy, move the same JSON to Netlify Blobs or Netlify DB and have each adapter fetch it. The adapters are the only code that would change.

## Run locally

```bash
npm --prefix tower ci && npm --prefix tower run dev        # http://localhost:5183
```

```bash
npm --prefix bento run dev                                  # http://localhost:5185
```

```bash
cd boardwalk && npm ci && BW_PREVIEW=1 npm run build && python3 -m http.server 4173 -d dist
```

Testing a date: Bento takes `?date=2026-12-10` or `?at=2026-12-10T08:00:00-07:00` on any host. The Tower takes it in `npm run dev` only. Boardwalk takes it, or `#dec-10`, on localhost and in Netlify deploy previews.

## Deploy to Netlify

Create three Netlify sites from this one repo. They differ only in **Base directory**:

| Site | Base directory |
|---|---|
| The Tower | `tower` |
| Boardwalk | `boardwalk` |
| Bento | `bento` |

Each folder has a `netlify.toml` that sets the build command, `dist` as the publish folder and Node 24, plus a no-cache header on `sw.js` for the two apps with a service worker. Its `ignore` rule rebuilds a site only when its own folder or `shared/` changes, so editing a project rebuilds all three and editing one app rebuilds only that one.

## Archive

[`archive/`](archive/) holds the work in progress these apps were made from, unchanged:

- `archive/the-tower`: the Tower as it stood uncommitted in the main checkout, newer than the `advent-tower` branch.
- `archive/boardwalk-26`: the `boardwalk-26` branch.
- `archive/atlas-advent`: the Atlas page from `claude-dashboard/advent`, as of November 29. Bento is built from this.
- `archive/tower-of-days-react`: the React Tower of Days with its Ledger page, from its scratch workspace. Not used by any app now; kept for reference.

The Boardwalk projects that this list replaced are still in `archive/boardwalk-26/src/data/days.ts`.
