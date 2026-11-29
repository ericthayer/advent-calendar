# Advent Tower — design

Date: 2026-11-28
Status: awaiting approval

## Intent

An advent calendar for December 2026 that doubles as Eric's year-in-review
portfolio. The calendar is a Tower of Babel drawn in the manner of an
M.C. Escher lithograph. Visitors start at the base (day 1) and climb to the
summit (day 24). The climb is the point: it stands for our effort to become
"god-like" as we take AI into our workflows, with the ambivalence the Babel
story carries.

Each storey holds one piece of design or development work. Each storey also
carries one trivia question about the Laws of UX (https://lawsofux.com/).
Answering all 24 earns a free year of a paid account on Eric's accessibility
monitoring tool, Univia (https://univia.help).

## Goals

- A visitor can see the whole tower, understand that it is climbed bottom to
  top, and open storeys.
- A storey opens by itself at 12:00am Mountain Standard Time on its day.
- A visitor can open a storey early by answering its trivia question. The
  answer must be given; it does not have to be right.
- Already-open storeys still offer their question as an optional bonus, so a
  visitor who comes every day can also complete the set.
- Opening a storey takes the work fullscreen, in the manner of the Apple TV
  carousel: one large hero, neighbours peeking at the edges, move sideways
  between opened storeys.
- Answering all 24 questions reveals the prize claim.
- Installable, and fully usable offline after the first visit.
- Keyboard and screen-reader usable throughout. The prize is an
  accessibility tool; the calendar has to hold up to that.

## Non-goals

- No backend, accounts, CMS or analytics.
- No verification of prize claims (see Prize claim).
- No real portfolio content yet: placeholder entries only.
- No deployment setup.

## Anti-goals

- Gating the reward, or early opening, on a *correct* answer.
- Motion that ignores `prefers-reduced-motion`.
- Copying text or imagery from lawsofux.com. Questions and explanations are
  written fresh; each links to the law's page.
- Imitating a specific Escher artwork. The style is the reference:
  lithograph hatching, impossible staircases, tessellation.

## Constraints (decided by Eric)

- Web Components, vanilla TypeScript, vanilla CSS. No UI framework.
- GSAP for interaction animation.
- View Transitions API for the door-to-fullscreen move.
- PWA, installable, offline.
- Tower reads bottom to top.
- Every day carries a question (decided 2026-11-28).
- Tower is drawn as stacked SVG storeys (decided 2026-11-28).

## Approaches considered

1. **Stacked storeys in SVG — chosen.** Each day is one storey: a real
   button with procedurally drawn SVG art. The tower tapers as it rises; the
   page loads scrolled to the base. Sharp at any size, light for offline,
   natural focus order, each door can morph into the showcase by a view
   transition. Trade-off: depth is drawn, not real 3D.
2. **CSS 3D cylinder.** DOM panels on a rotating cylinder, the ramp spirals
   past on scroll. More spectacle; heavier on phones, awkward focus order
   and reduced-motion story, and true perspective fights impossible
   geometry.
3. **WebGL.** Dropped: fights the vanilla CSS brief.
4. **One illustration with hotspots.** Dropped: needs artwork that does not
   exist.

Eric picked 1.

## How it behaves

### The calendar

- 24 storeys, 1 December to 24 December 2026. Year and day count live in the
  data file. *(my call: 24 days, the traditional advent run)*
- Storey N unlocks at 00:00 MST on December N. MST is a fixed UTC−7, so the
  instant is December N, 07:00 UTC. Use the fixed offset, not the visitor's
  time zone and not a zone database.
- A storey is in one of three states:
  - **sealed** — its time has not come and it has not been opened early.
  - **open** — its time has come, or the visitor opened it early.
  - **open and answered** — as open, and its question has been answered.
- If the page is open when a storey's time arrives, the door opens in front
  of the visitor, with an animation and a polite live-region announcement.
  Re-check on `visibilitychange` as well as by timer, since background tabs
  throttle timers.
- Early opening is free-order: any sealed storey can be opened at any time
  by answering its question, with no need to open the ones below first. A
  visitor can therefore answer all 24 in one sitting and claim the prize.
  That is accepted; the aim is participation. *(my call, from "skips ahead")*
- Before 1 December every storey is sealed and all can be opened early.
  After 24 December everything is open; questions remain answerable.
- On load the page is positioned at the highest open storey, or the base if
  none. *(my call)*

### Clicking a storey

- **Sealed:** the trivia question for that storey appears in a modal
  `<dialog>`. Choosing any answer opens the storey. Closing the dialog
  without answering leaves it sealed.
- **Open:** goes straight to the fullscreen showcase.

### Trivia

- 24 multiple-choice questions, four options each, one per storey, each
  about a different Law of UX.
- After answering: whether it was right, a one or two sentence explanation
  in our own words, and a link to that law on lawsofux.com.
- One answer per question; it cannot be changed afterwards. *(my call: keeps
  "answered" meaningful)*
- In the showcase of an open, unanswered storey, a visible "Answer today's
  question" control opens the same dialog.
- A progress indicator shows questions answered out of 24, and how many were
  right. Correct count is for fun only.

### Showcase

- Fullscreen view of one storey's work: hero media, title, role, year or
  month, short description, tags, and a link out.
- The door morphs into the hero using `document.startViewTransition` with a
  shared `view-transition-name`. Where the API is missing, fall back to a
  GSAP scale-and-fade from the door's rectangle.
- Previous and next move between **open** storeys only, by buttons, arrow
  keys and swipe; neighbours peek at the edges. Escape or a close button
  returns, and the hero morphs back into its door. Focus returns to the door.
- The open showcase is reflected in the URL hash (`#day-7`) so a storey can
  be linked and the back button closes it. A hash for a sealed storey opens
  its question instead. *(my call)*

### Prize claim

- When all 24 questions are answered, the summit lights and a claim panel
  appears; it stays reachable from the progress indicator afterwards.
- With no backend, the claim is a button that opens a pre-filled email to an
  address set in the data file. This is forgeable by anyone determined, and
  is accepted as such for now. A real check needs a server later.
- If no claim address is configured, the button links to univia.help
  instead.

### State

- Stored in `localStorage` under one versioned key: per storey, whether it
  was opened early, and the chosen answer if any.
- No personal data is collected or sent anywhere.
- A "start over" control in a small about/footer panel clears it, behind a
  confirmation. *(my call)*

### Motion

- GSAP drives: door opening, the reveal when a storey unlocks, drifting
  clouds and parallax on the climb (ScrollTrigger), trivia feedback, summit
  lighting on completion.
- Under `prefers-reduced-motion: reduce`: no parallax, no drifting, doors
  and showcase cross-fade, view transitions reduced to a fade.

### Offline and install

- Web app manifest with name, colours and icons (SVG plus PNG sizes).
- A service worker precaches the built app shell, fonts and placeholder
  media, and serves cache-first so the calendar works with no network.
- Fonts are bundled, not fetched from a font CDN.
- Unlocking is clock-based, so it keeps working offline.

## Look

- A lithograph: warm paper ground, ink line and hatching, one metallic
  accent reserved for opened doors and the summit light.
- Each storey: an arcade of arches around a numbered door. Staircases
  between storeys that connect in ways that cannot quite exist. The tower
  narrows toward the top. All 24 storeys are always visible, focusable and
  clickable. Cloud hides only the summit ornament above storey 24, and
  lifts when all 24 questions are answered. *(my call)*
- Sealed doors are closed and hatched dark; open doors show a glimpse of the
  work inside; answered storeys gain a small mark.
- Day numbers and states never rely on colour alone.

## Content

One data file holds, per storey: day, title, role, date, description, tags,
link, media, and the trivia question (law name, law URL, prompt, four
options, index of the correct one, explanation). It also holds the year,
the unlock offset and the claim address.

Placeholder work entries and generated placeholder media ship first. Eric
replaces them.

Hero media is a still image, or a short muted looping video with a poster
image; the poster is what morphs from the door. No live embeds: they cannot
work offline, so live work is reached by the link out. Images are precached
for offline; videos are cached only once watched. *(my call)*

The 24 trivia questions are real content, written now, not placeholders.
Each is keyed by a stable id, not by day, so reordering days later does not
scramble visitors' saved answers. Eric should read them before launch.

## Order of work

Assume a 1 December 2026 launch. *(my call)* Build the working calendar
first: unlock clock, state, plain storeys, trivia, showcase, offline. Then
the Escher artwork and motion on top. If time runs out, artwork detail is
what gets cut, not behaviour or accessibility.

## Left to the builder

- Build tool: Vite, used only to compile TypeScript and bundle. *(my call)*
- Light DOM or shadow DOM for the custom elements, and the exact component
  split. Expected pieces: the tower, a storey, the trivia dialog, the
  showcase, the progress indicator, the claim panel.
- How the SVG storeys are generated.
- Service worker: hand-written with a build-injected precache list, or a
  plugin.
- Typeface choice, exact palette.
- Tests: unit tests for the unlock clock and stored state at minimum; the
  rest verified in a browser. A development-only way to fake "now" is needed
  to exercise unlocking.
