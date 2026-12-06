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

**Intro:** the title screen plays once per browser session. Add `?intro` to the URL to see it again.

**Sound:** chiptune effects, synthesized live with the Web Audio API (no audio files). Off by default; the Sound switch in the header (in the controls bar on phones under 420px) turns it on and the choice is saved as `bw26:sound`. Audio unlocks on the first tap or key press, and a phone's silent switch still mutes it. Cues live in `src/lib/sound/cues.ts`; call `sfx('cue')` from `src/lib/sound/sfx.ts` to play one.

**Easter eggs (Santa Cruz nods):** tap the caveman on the Sky Glider or type `OOGA`; tap the GIANT DIPPER sign or type `1924`; type `SURF` (or tap SURF! on the surfer past the Wave Jammer) for a 20-second surfing round (arrows or drag; reduced motion shows a passing wave instead); tap the sun or moon or type `SANTACRUZ` for a hometown badge (red by day, black at dusk, crescent at night). Found eggs are saved with progress. Reaching the client at the end of the boardwalk earns a 360.

## Edit content

| What | Where |
|---|---|
| Projects, slides, links, booth type | `../shared/projects.json` (mapped in `src/data/days.ts`) |
| Trivia questions | `src/data/trivia.ts` |
| Dates, time zone, reward URL, player colors | `src/config.ts` |
| Skater frames and deck (32 × 44 cells) | `scripts/skater-art.mjs` → `dist/art/skater.png` |
| Booth prize icons | `src/lib/booth-art.ts` |
| Boardwalk encounters | `src/lib/obstacle-art.ts` |
| Scenery | `src/lib/sprites.ts` |
| Santa Cruz sprites (caveman, client, sea lion, lighthouse, surfer) | `src/lib/sprites-santa-cruz.ts` |
| Intro story lines | `src/components/bw-intro.ts` (`STORY`) |
| Easter egg codes and toasts | `src/lib/eggs.ts` |
| Sound effects (notes, timing, loudness) | `src/lib/sound/cues.ts` |
| Ride positions (log ride, coaster, Wave Jammer, Sky Glider towers, pirate ship), client line | `src/config.ts` (`santaCruz`) |

To add screenshots, give a `story` part in `shared/projects.json` an `image: { "src": "./media/x.webp", "alt": "…" }`. Files in `public/` are copied over and precached.

## Architecture

```
bw-app        orchestrator: intro, arrival, Denver-midnight unlocks, booth flow, prize
├─ bw-intro   <dialog>: title screen, typed story, iris into the game (once per session)
├─ bw-hud     status bar, countdown, install prompt, toast + live region
├─ bw-world   horizontal scroller, parallax scenery, keyboard nav, glide
│  ├─ bw-booth ×24   door states, shutter animation, accessible labels
│  ├─ Sky Glider     chairlift from Dec 16 (config.santaCruz.gliderTowers), caveman rider
│  ├─ Santa Cruz     log ride (Dec 1), Wave Jammer (Dec 6), wooden coaster (Dec 9), big wave, colonnade and client past booth 24, egg codes (lib/santa-cruz.ts)
│  ├─ Pirate Ship    swinging ship straddling Dec 23 and Dec 24 (config.santaCruz.pirateAt, lib/pirate-ship.ts)
│  ├─ NPCs           random trash, gulls, workers, strollers, one sea lion (lib/npcs.ts)
│  └─ bw-player      sprite frames + trick rig (tap 1×/2×/3×: ollie, shove-it, kickflip)
├─ bw-trivia  <dialog>: gate mode (locked) or bonus mode (open)
├─ bw-showcase <dialog>: fullscreen carousel, view-transition morph from the booth screen
└─ bw-reward  <dialog>: prize + claim link
```

- Components use light DOM with tag-scoped CSS in `styles/components/*`, so View Transitions can pair the booth screen with the showcase stage.
- `lib/carousel.ts` follows the scroll-snap carousel pattern: native scrolling, settles on `scrollend`, polite status, finite navigation, focus redirected when an end button disables.
- Reduced motion disables the morph, glide, tilt, pirate ship swing, Wave Jammer spin, log ride and waves, shows the intro story at once with no iris, parks the coaster train on its lift hill, and holds the big wave still. End states are always applied.

## Before launch

1. **The reward isn't secure yet.** Progress lives in `localStorage`, and anyone can edit it. Before a paid year is given away, replace `config.reward.claimUrl` with a server endpoint, for example a Netlify Function that issues single-use codes and rate-limits by email.
2. **Review `shared/projects.json`.** It's draft copy, and days 1–6 are client work for Integrity Infrastructure: confirm they can be shown.
3. Deploy `dist/` to any static host. The service worker needs HTTPS.
