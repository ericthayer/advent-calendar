# Boardwalk ’26

An 8-bit boardwalk advent calendar of a year in design and development. One booth per day, Dec 1–24. Doors open at **00:00 America/Denver** (MST). Skating ahead to a locked booth costs one Laws of UX question, and any answer counts. Answer all 24 to unlock the Univia prize.

**Stack:** Web Components, vanilla TypeScript (strict), plain CSS, GSAP, View Transitions, an offline PWA. No framework or bundler.

## Run

```sh
npm install
npm run build        # tsc → dist/, CSS concat, vendored GSAP + fonts, stamped service worker
npm run serve        # http://localhost:4173
npm run typecheck
npm run icons        # regenerate PWA icons from the sprite (needs Python + Pillow)
```

**Time travel (localhost only):** `http://localhost:4173/?now=2026-12-10T09:00:00-07:00`
Clear progress with `localStorage.removeItem('bw26:v1')`.

## Edit content

| What | Where |
|---|---|
| Projects, slides, links, booth type | `../shared/projects.json` (mapped in `src/data/days.ts`) |
| Trivia questions | `src/data/trivia.ts` |
| Dates, time zone, reward URL, player colors | `src/config.ts` |
| Sprites (player, icons, scenery) | `src/lib/sprites.ts` |

To add screenshots, give a `story` part in `shared/projects.json` an `image: { "src": "./media/x.webp", "alt": "…" }`. Files in `public/` are copied over and precached.

## Architecture

```
bw-app        orchestrator: arrival, Denver-midnight unlocks, booth flow, prize
├─ bw-hud     status bar, countdown, install prompt, toast + live region
├─ bw-world   horizontal scroller, parallax scenery, keyboard nav, glide
│  ├─ bw-booth ×24   door states, shutter animation, accessible labels
│  ├─ Sky Glider     chairlift over ride booths (landmark: 'sky-glider' in days.ts)
│  ├─ NPCs           random trash, gulls, workers, strollers (lib/npcs.ts)
│  └─ bw-player      sprite frames + trick rig (tap 1×/2×/3×: ollie, shove-it, kickflip)
├─ bw-trivia  <dialog>: gate mode (locked) or bonus mode (open)
├─ bw-showcase <dialog>: fullscreen carousel, view-transition morph from the booth screen
└─ bw-reward  <dialog>: prize + claim link
```

- Components use light DOM with tag-scoped CSS in `styles/components/*`, so View Transitions can pair the booth screen with the showcase stage.
- `lib/carousel.ts` follows the scroll-snap carousel pattern: native scrolling, settles on `scrollend`, polite status, finite navigation, focus redirected when an end button disables.
- Reduced motion disables the morph, glide, tilt, wheel spin and waves. End states are always applied.

## Before launch

1. **The reward isn't secure yet.** Progress lives in `localStorage`, and anyone can edit it. Before a paid year is given away, replace `config.reward.claimUrl` with a server endpoint, for example a Netlify Function that issues single-use codes and rate-limits by email.
2. **Review `shared/projects.json`.** It's draft copy, and days 1–6 are client work for Integrity Infrastructure: confirm they can be shown.
3. Deploy `dist/` to any static host. The service worker needs HTTPS.
