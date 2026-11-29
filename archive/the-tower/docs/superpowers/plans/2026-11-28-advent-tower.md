# Advent Tower Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A 24-storey Escher-style Tower of Babel advent calendar that shows one piece of work per day, gates early opening behind a Laws of UX question, and installs offline.

**Architecture:** A static single page. Pure logic (unlock clock, stored state) lives in `src/lib` and is unit tested. Light-DOM custom elements in `src/components` render from that logic and from typed data in `src/data`. A small Vite plugin emits a service worker with the build's file list.

**Tech Stack:** Vite, TypeScript, vanilla CSS, GSAP (core + ScrollTrigger), View Transitions API, Vitest, bundled fonts via Fontsource.

**Spec:** `docs/superpowers/specs/2026-11-28-advent-tower-design.md`

## Global Constraints

- No UI framework. Custom elements, light DOM, vanilla TS and CSS.
- 24 storeys, 1–24 December 2026. Storey N unlocks at December N 07:00 UTC (00:00 at fixed UTC−7).
- An answer is required to open early; a correct answer never is.
- One answer per question, keyed by stable question id, never changed.
- All motion has a `prefers-reduced-motion: reduce` path.
- State never relies on colour alone. Everything is keyboard reachable.
- No network requests at runtime other than same-origin assets. Fonts bundled.
- Trivia text is original; each question links to its law on lawsofux.com.

## Review Focus

- `localStorage` unavailable or holding corrupt/old-shape JSON → app starts with empty state, never throws. (Task 2 test)
- Tab left open across midnight MST, or woken from sleep after it → the door opens on return. (Task 1 test for `nextUnlock`; Task 4 re-check on `visibilitychange`)
- `#day-99`, `#day-0`, `#day-abc` in the URL → ignored, tower shown. (Task 1 test for `parseDayHash`)
- Hash for a sealed storey → question, not the work. (Task 5, browser check)
- Browser without `document.startViewTransition` → showcase still opens and closes. (Task 5, browser check with the API stubbed out)

---

### Task 1: Scaffold and unlock clock

**Files:** `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `src/data/config.ts`, `src/lib/clock.ts`, `src/lib/clock.test.ts`

**Produces:**
- `config: { year: 2026; days: 24; utcOffsetHours: -7; author: string; claimEmail: string; prizeUrl: string }`
- `unlockInstant(day: number): number` — epoch ms
- `isUnlocked(day: number, t: number): boolean`
- `nextUnlock(t: number): { day: number; at: number } | null`
- `now(): number` — honours `?now=<ISO>` in dev builds only, and keeps ticking
- `parseDayHash(hash: string): number | null`

- [ ] Tests: `unlockInstant(1) === Date.UTC(2026, 11, 1, 7)`; `isUnlocked(1, that - 1) === false`, `isUnlocked(1, that) === true`; `nextUnlock(Date.UTC(2026, 10, 28))` is day 1; `nextUnlock` just after day 5 unlock is day 6; after day 24 is `null`; `parseDayHash('#day-7') === 7`; `'#day-0'`, `'#day-25'`, `'#day-abc'`, `''` are `null`.
- [ ] Run `npx vitest run` — fails. Implement. Run — passes.

### Task 2: Stored state

**Files:** `src/lib/store.ts`, `src/lib/store.test.ts`

**Produces:**
- `type Status = 'sealed' | 'open' | 'answered'`
- `createStore(storage?: Storage): Store`
- `Store`: `answer(questionId: string, choice: number): boolean` (false if already answered), `answerFor(questionId): number | undefined`, `openEarly(day)`, `isOpen(day, t)`, `answeredCount()`, `reset()`, `subscribe(fn): () => void`
- Storage key `advent-tower:v1`, shape `{ v: 1, answers: Record<string, number>, early: number[] }`

- [ ] Tests: answering persists across a new `createStore` on the same storage; second answer to the same id returns false and keeps the first; `isOpen` true when unlocked by time or opened early; corrupt JSON, wrong `v`, and a storage whose methods throw all yield an empty working store; `reset` clears and notifies.
- [ ] Run — fails. Implement. Run — passes.

### Task 3: Content

**Files:** `src/data/trivia.ts`, `src/data/works.ts`, `src/lib/placeholder.ts`

**Produces:**
- `type Question = { id: string; law: string; url: string; prompt: string; options: [string, string, string, string]; correct: 0|1|2|3; explanation: string }`
- `type Work = { day: number; title: string; role: string; date: string; description: string; tags: string[]; link?: string; media?: { type: 'image' | 'video'; src: string; poster?: string; alt: string }; questionId: string }`
- `questions: Question[]` (24), `works: Work[]` (24), `questionFor(day): Question`
- `placeholderArt(day: number): string` — SVG data URL, a tessellation seeded by day

- [ ] Test: 24 works, days 1–24 once each; every `questionId` resolves; question ids unique; every `url` starts `https://lawsofux.com/`.
- [ ] Law slugs checked against the live site.

### Task 4: Tower and storeys

**Files:** `src/components/babel-tower.ts`, `src/lib/art.ts`, `src/styles/base.css`, `src/styles/tower.css`, `src/main.ts`

**Produces:** `<babel-tower>`; dispatches `storey-select` with `detail: { day: number; status: Status; door: HTMLElement }`; method `refresh(animate?: boolean)`; method `doorFor(day): HTMLElement | null`.

- [ ] Storeys in DOM order 1→24, laid out bottom to top, width tapering; each door a `<button>` whose accessible name carries day and state.
- [ ] Page starts at the highest open storey.
- [ ] Timer to the next unlock plus `visibilitychange` re-check; a door that unlocks while the page is open animates and is announced in a polite live region.
- [ ] Browser check with `?now=` just before an unlock.

### Task 5: Trivia dialog, showcase, ledger

**Files:** `src/components/trivia-gate.ts`, `src/components/work-showcase.ts`, `src/components/climb-ledger.ts`, `src/lib/morph.ts`, `src/styles/dialogs.css`, `src/styles/showcase.css`

**Produces:**
- `<trivia-gate>`: `ask(day: number): Promise<boolean>` — resolves true once answered, false if dismissed
- `<work-showcase>`: `show(day: number, from?: HTMLElement)`, `hide()`, `readonly current: number | null`
- `<climb-ledger>`: progress button and panel with count, correct count, countdown to the next door, claim, start over
- `morph(update: () => void, from?: HTMLElement, to?: HTMLElement): Promise<void>` — view transition, GSAP fallback, fade under reduced motion

- [ ] Sealed click → question → any answer → door opens → showcase.
- [ ] Showcase moves only between open storeys by buttons, arrow keys, swipe; hash tracks the storey; back closes; focus returns to the door.
- [ ] All 24 answered → summit lights, claim shown.

### Task 6: Motion and artwork

**Files:** `src/lib/motion.ts`, `src/styles/tower.css`

- [ ] GSAP: door leaves, cloud drift, scroll parallax, answer feedback, summit. All inside `gsap.matchMedia` with a reduced-motion branch.

### Task 7: Offline and install

**Files:** `vite.config.ts` (service worker plugin), `public/manifest.webmanifest`, `public/icons/*`, `scripts/icons.mjs`, `src/lib/register-sw.ts`

- [ ] Service worker precaches every emitted file and everything in `public/`; cache-first; old caches removed on activate.
- [ ] Check: build, serve `dist`, load once, go offline, reload — the tower appears.

### Task 8: Verify

- [ ] `npx vitest run`, `npx tsc --noEmit`, `npm run build` all clean.
- [ ] Browser pass over each Review Focus line, keyboard only, and with reduced motion.
