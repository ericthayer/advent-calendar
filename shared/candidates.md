# Project candidates

Every project any of the calendars has listed, and where it ended up. Rebuilt on November 29, 2026 from the repo, because the first draft of this file was never committed.

`projects.json` is the Atlas draft (`archive/atlas-advent/data.js`), which Eric confirmed as the source of truth. Its 24 titles, palettes, tags and summaries match that draft entry for entry, apart from the copy edits listed at the end.

## Sources

| Source | What it held | Status |
|---|---|---|
| `archive/atlas-advent/data.js` | 24 real projects from Sep–Oct 2026, with kind, palette and summary | **In use.** This is `projects.json`. |
| `archive/boardwalk-26/src/data/days.ts` | 24 booths from the first Boardwalk draft | 6 carried over or merged, 18 left out (below) |
| `archive/tower-of-days-react/src/data/calendarData.js` | 24 article ideas (case studies and snippets) | Not used. These are blog-post topics, not shipped projects. |
| `archive/the-tower/src/data/works.ts` | Placeholders (`Project 01`–`24`) | Not used |

## The 24 in use

| Day | Title | Kind | Month | Client | Link |
|---:|---|---|---|:-:|---|
| 1 | Univia | Web app | Nov | | univia.help |
| 2 | Work Light | Site concept | Sep | ✓ | |
| 3 | As-Built | Site concept | Sep | ✓ | |
| 4 | Crew | Site concept | Sep | ✓ | |
| 5 | Lit Fiber | Motion concept | Sep | ✓ | integrity-infrastructure.netlify.app |
| 6 | Integrity brand-kit boards | Brand kit | Sep | ✓ | |
| 7 | Yofolio on Bootstrap 6 | Open source | Oct | | yofolio.design |
| 8 | Claude Atlas | Dashboard | Oct | | |
| 9 | Claude Ledger | Dashboard | Oct | | |
| 10 | Claude Studio | Dashboard | Oct | | |
| 11 | Bento skills | Claude skills | Oct | | |
| 12 | Yofolio Ledger | Dashboard | Oct | | |
| 13 | White-label brand kit | Brand kit | Oct | | |
| 14 | Slack Water | Progressive web app | Oct | | |
| 15 | Top Heavy Tees | E-commerce | Oct | | |
| 16 | Career Timeline | Web app | Oct | | |
| 17 | Frame Keeper | Web app | Oct | | frame-keeper.netlify.app |
| 18 | flowdex | Product spec | Oct | | |
| 19 | Rundown Studio | Tool | Oct | | |
| 20 | tharness | Developer tool | Oct | | |
| 21 | Token Map | Exploration | Oct | | |
| 22 | AgentUp | Prototype | Oct | | |
| 23 | semantic-release skill | Claude skill | Oct | | |
| 24 | ethayer.design | Personal site | Next | | |

## First Boardwalk draft: what happened to each booth

| Booth | Outcome |
|---|---|
| ethayer.design v2 | Kept as day 24, ethayer.design |
| Ask-Eric chat agent | Merged into day 24 (the chat agent on the new site) |
| Univia | The prize for answering all 24 questions, and day 1 since November 30, 2026 (replacing the Integrity design system) |
| tharness | Kept as day 20 |
| Token Map: Schematic Paper | Merged into day 21, Token Map |
| Token Map: Signal Room | Merged into day 21, Token Map |
| Rundown Studio | Kept as day 19 |
| Top Heavy Tees | Kept as day 15 (now the storefront, not the merch line) |
| Conventional releases | Closest match is day 23, semantic-release skill |
| Agentic UI workflow | Left out. Employer work, not cleared for a public page. |
| Agrikit component library | Left out, same reason |
| agrikit-mcp | Left out, same reason |
| Agrikit Copilot plugin | Left out, same reason |
| Spec-driven development | Left out. A process, with nothing to show on a door. |
| agents-config | Left out. Superseded by tharness. |
| Project check-in | Left out |
| Client brochure site | Left out. Client not named or cleared. |
| White-label brand kit | Day 13 since #4, replacing Tide Tables brand kit |
| Design-token audit | Left out. Covered by tharness and Token Map. |
| Spec-to-component | Left out |
| Email template builder | Left out |
| README hero | Left out |
| Weekly kaizen retro | Left out |
| Boardwalk ’26 | Left out. The calendar itself, and it would only make sense on Boardwalk. |

The "left out" reasons are inferred from what the Atlas draft dropped. Nothing in the repo records why, so treat them as a best guess. Any of these can replace a day if a door is pulled, for example if a client says no to days 2–6.

## Edits made while finalizing

Copy changes to `summary`, which the Tower and Bento show on its own, with no neighboring day for context:

| Day | Before | After |
|---:|---|---|
| 1 | One brand core and four site concepts, built… | One brand core and four site concepts for Integrity Infrastructure, built… |
| 3 | The light, engineered concept: … | The light, engineered concept for Integrity Infrastructure: … |
| 4 | The people-first concept: … | The people-first concept for Integrity Infrastructure: … |
| 5 | The motion-led concept: … | The motion-led concept for Integrity Infrastructure: … |
| 6 | …for each concept, … | …for each Integrity concept, … |
| 9 | The same data as gapless color blocks… | The Claude Atlas data, redrawn as gapless color blocks… |
| 10 | A product-style take: … | A product-style take on the Claude Atlas data: … |

Day 13 swap (#4): Tide Tables brand kit was effectively the same project as day 14, Slack Water, and both used teal `waves` art side by side on the Bento wall. Day 13 is now the White-label brand kit, with copy from its first Boardwalk booth and `type` door art in cream and coral. Tide Tables is no longer listed.

Day 1 swap (November 30, 2026): Univia replaced the Integrity design system, which is no longer listed. Days 2–6 still cover the Integrity concepts, and the design system is described in their repo.

Apostrophes in copy are now all curly (’). The Atlas summaries used straight ones and the Boardwalk slides curly ones.

## Open questions

- **Client clearance.** Days 2–6 are Integrity Infrastructure work. Confirm the client is happy to be named before December 1.
- **Boardwalk booth colors** (`accent`) are an 8-bit set picked for variety along the walk and don't follow the Atlas palette. Bento is the only app that shows the palette.
- **`projects.schema.json`** nests the per-day fields (`media`, `accent`, `atlas`…) under `reward` and has no `days` entry, so editors don't check day entries at all. Needs its own change.
