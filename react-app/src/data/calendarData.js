// All 24 days of the calendar. Everything here is placeholder content: swap in real work.
//
// Schema
//   day          1–24
//   type         "case-study" | "code" | "design-process"
//   title        string
//   description  string, the short summary shown under the title
//   body         string[], paragraphs of narrative (optional)
//   images       string[], images[0] is the hero and the glimpse in the tower window
//   gallery      string[], optional fullscreen carousel
//   liveLink     string, URL to live work, repo or demo ("" for none)
//   tags         string[]
//   code         string, only for type "code"
//   language     Prism language id, only for type "code" (javascript, jsx, typescript, tsx, css, bash, json)
//
// Placeholder plates live in public/assets/dayN/ and are produced by `npm run generate-assets`.

export const CALENDAR_CONFIG = {
  // December of this year. Set a number (e.g. 2026) to pin it, or null for the current year.
  year: null,
  monthIndex: 11,
  // Mountain Standard Time is a fixed UTC-7 with no daylight saving shift.
  utcOffsetHours: -7,
  totalDays: 24,
}

export const REWARD = {
  // Placeholder promo code: replace with a real one before launch.
  code: 'BABEL-ASCENT-24',
  redeemUrl: 'https://univia.help',
  offer: 'A free one-year paid account for Univia accessibility monitoring',
}

const hero = (day) => [`/assets/day${day}/hero.svg`, `/assets/day${day}/detail.svg`]
const plates = (day) => [1, 2, 3].map((n) => `/assets/day${day}/gallery${n}.svg`)

const calendarData = [
  {
    day: 1,
    type: 'case-study',
    title: "Redesigning Univia's Onboarding Flow",
    description:
      'A deep dive into how we reduced onboarding drop-off by 40% through progressive disclosure and accessibility-first design.',
    body: [
      'The old flow asked for a domain, a team size, a scan schedule and a notification channel before showing a single result. Most people left at the third screen. We moved the first scan to the front and let everything else wait until it had something to attach to.',
      'Every step was built keyboard-first and tested with a screen reader before any visual polish. The same structure that made it accessible also made it shorter.',
    ],
    images: hero(1),
    gallery: plates(1),
    liveLink: 'https://univia.help',
    tags: ['UX', 'Accessibility', 'Case Study'],
  },
  {
    day: 2,
    type: 'code',
    title: 'A Focus Trap in Thirty Lines',
    description:
      'Before the dialog element did this for free, every modal needed one of these. It is still worth knowing what the browser now does on your behalf.',
    body: [
      'The trick is the wrap-around: Tab on the last focusable element goes to the first, Shift+Tab on the first goes to the last. Everything else is bookkeeping.',
    ],
    language: 'javascript',
    code: `const FOCUSABLE =
  'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'

export function trapFocus(container) {
  const previous = document.activeElement

  function onKeydown(event) {
    if (event.key !== 'Tab') return
    const items = [...container.querySelectorAll(FOCUSABLE)]
    if (items.length === 0) return event.preventDefault()

    const first = items[0]
    const last = items.at(-1)

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  container.addEventListener('keydown', onKeydown)
  container.querySelector(FOCUSABLE)?.focus()

  // Call the returned function to release the trap and restore focus.
  return () => {
    container.removeEventListener('keydown', onKeydown)
    previous?.focus()
  }
}`,
    images: hero(2),
    gallery: [],
    liveLink: '',
    tags: ['JavaScript', 'Accessibility', 'Snippet'],
  },
  {
    day: 3,
    type: 'design-process',
    title: 'Sketching the Dashboard Before Opening Figma',
    description:
      'Forty thumbnail sketches in one afternoon, and why the one that won was the ugliest on the page.',
    body: [
      'Paper is fast enough to be wrong on. I set a timer for ninety seconds per sketch and drew the same dashboard forty ways: tables first, charts first, a single number, a feed.',
      'The winner put the list of failing pages above every chart. It looked plain. It also answered the question people open the dashboard to ask, which is what broke since yesterday.',
    ],
    images: hero(3),
    gallery: plates(3),
    liveLink: '',
    tags: ['Process', 'Sketching', 'Dashboard'],
  },
  {
    day: 4,
    type: 'code',
    title: 'A Fluid Type Scale With clamp()',
    description:
      'One custom property per step, no breakpoints, and text that still respects the reader’s zoom setting.',
    body: [
      'Mixing rem with vw in the preferred value matters: a pure vw size ignores browser zoom, which fails WCAG 1.4.4.',
    ],
    language: 'css',
    code: `:root {
  /* min, preferred (rem + vw so zoom still works), max */
  --step-0: clamp(1.125rem, 1.05rem + 0.35vw, 1.3125rem);
  --step-1: clamp(1.35rem, 1.2rem + 0.75vw, 1.75rem);
  --step-2: clamp(1.62rem, 1.35rem + 1.35vw, 2.33rem);
  --step-3: clamp(1.94rem, 1.5rem + 2.2vw, 3.11rem);
  --step-4: clamp(2.33rem, 1.6rem + 3.6vw, 4.15rem);
}

body {
  font-size: var(--step-0);
  line-height: 1.55;
}

h1 { font-size: var(--step-4); line-height: 1.05; }
h2 { font-size: var(--step-3); line-height: 1.1; }
h3 { font-size: var(--step-2); line-height: 1.2; }`,
    images: hero(4),
    gallery: [],
    liveLink: '',
    tags: ['CSS', 'Typography', 'Snippet'],
  },
  {
    day: 5,
    type: 'case-study',
    title: 'An Accessible Color System for Data-Dense Screens',
    description:
      'Eleven chart colors that hold a 3:1 contrast against the surface and stay distinguishable for the most common forms of color blindness.',
    body: [
      'The first palette passed contrast checks and failed in practice: two of the series merged into one for anyone with deuteranopia. We rebuilt it in a perceptual color space and paired every hue with a shape or a pattern.',
      'The result ships as tokens with usage notes, so the rule that color never carries meaning alone is encoded where people pick the colors.',
    ],
    images: hero(5),
    gallery: plates(5),
    liveLink: '',
    tags: ['Color', 'Accessibility', 'Design Systems'],
  },
  {
    day: 6,
    type: 'design-process',
    title: 'What Five Usability Sessions Changed',
    description:
      'Five people, forty minutes each, and three assumptions that did not survive the week.',
    body: [
      'I was sure the filter panel was the problem. Nobody mentioned it. Four out of five people could not find the export button, which sat in a menu I had labelled with an icon and nothing else.',
      'The fix took an hour. Finding it took five conversations I almost skipped because the schedule was tight.',
    ],
    images: hero(6),
    gallery: plates(6),
    liveLink: '',
    tags: ['Research', 'Usability Testing', 'Process'],
  },
  {
    day: 7,
    type: 'code',
    title: 'useLocalStorage, With Cross-Tab Sync',
    description:
      'A small hook that keeps React state in localStorage and stays correct when the same app is open in two tabs.',
    body: [
      'The storage event only fires in other tabs, which is exactly what makes it useful here: each tab writes for itself and listens for everyone else.',
    ],
    language: 'jsx',
    code: `import { useCallback, useEffect, useState } from 'react'

function read(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key)
    return raw === null ? fallback : JSON.parse(raw)
  } catch {
    return fallback
  }
}

export function useLocalStorage(key, fallback) {
  const [value, setValue] = useState(() => read(key, fallback))

  const update = useCallback(
    (next) => {
      setValue((current) => {
        const resolved = typeof next === 'function' ? next(current) : next
        try {
          window.localStorage.setItem(key, JSON.stringify(resolved))
        } catch {
          // Storage is full or blocked: keep working in memory.
        }
        return resolved
      })
    },
    [key],
  )

  useEffect(() => {
    const onStorage = (event) => {
      if (event.key === key) setValue(read(key, fallback))
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [key, fallback])

  return [value, update]
}`,
    images: hero(7),
    gallery: [],
    liveLink: '',
    tags: ['React', 'Hooks', 'Snippet'],
  },
  {
    day: 8,
    type: 'case-study',
    title: 'Rebuilding a Checkout Form for Keyboard Users',
    description:
      'Fourteen fields became nine, errors moved next to their inputs, and completion by keyboard alone went from painful to routine.',
    body: [
      'The audit found a custom select that swallowed arrow keys and an error summary that never received focus. People using a keyboard were completing the form at half the rate of everyone else.',
      'We replaced custom controls with native ones, announced errors as they appeared, and let the browser autofill what it already knew.',
    ],
    images: hero(8),
    gallery: plates(8),
    liveLink: '',
    tags: ['Forms', 'Accessibility', 'Case Study'],
  },
  {
    day: 9,
    type: 'code',
    title: 'A List-to-Detail Morph With View Transitions',
    description:
      'The same technique this tower uses to open its windows: name one element on each side of the change and let the browser draw the in-between.',
    body: [
      'A view-transition-name must be unique on the page at the moment each snapshot is taken, so the name moves from the thumbnail to the detail view inside the callback.',
    ],
    language: 'javascript',
    code: `export function openDetail(thumbnail, render) {
  // Browsers without the API still get the new view, just without the morph.
  if (!document.startViewTransition) return render()

  thumbnail.style.viewTransitionName = 'detail'

  const transition = document.startViewTransition(() => {
    // The old snapshot is taken. Hand the name over to the detail view.
    thumbnail.style.viewTransitionName = ''
    render() // the detail element sets view-transition-name: detail in CSS
  })

  return transition.finished
}

/* CSS
::view-transition-group(detail) {
  animation-duration: 600ms;
  animation-timing-function: cubic-bezier(0.7, 0, 0.2, 1);
}
*/`,
    images: hero(9),
    gallery: [],
    liveLink: '',
    tags: ['View Transitions', 'JavaScript', 'Snippet'],
  },
  {
    day: 10,
    type: 'design-process',
    title: 'Naming Tokens So Engineers Guess Them Right',
    description:
      'A naming test with six engineers, a blank editor, and no documentation.',
    body: [
      'I asked each engineer to type the token they expected for a given surface without looking anything up. Where their guesses agreed with each other and disagreed with our names, our names were wrong.',
      'We renamed nineteen tokens. Lookups in the docs dropped, and so did hard-coded hex values in review.',
    ],
    images: hero(10),
    gallery: plates(10),
    liveLink: '',
    tags: ['Design Tokens', 'Naming', 'Process'],
  },
  {
    day: 11,
    type: 'case-study',
    title: 'Scan Reports People Finish Reading',
    description:
      'Turning a 60-row accessibility report into a short list ordered by who is blocked and how badly.',
    body: [
      'A report that lists every issue with equal weight teaches people to ignore it. We grouped findings by the task they block and led with the handful that stop someone from finishing.',
      'Each finding now carries one sentence on who it affects and one on how to fix it. Teams started closing issues in the order the report gave them.',
    ],
    images: hero(11),
    gallery: plates(11),
    liveLink: 'https://univia.help',
    tags: ['Reporting', 'Accessibility', 'Content Design'],
  },
  {
    day: 12,
    type: 'code',
    title: 'GSAP Timelines That Respect Reduced Motion',
    description:
      'gsap.matchMedia() builds the animation only for people who have not asked for less motion, and cleans up when the setting changes.',
    body: [
      'The content must be fully visible without the animation, so the starting state lives in the tween and never in the stylesheet.',
    ],
    language: 'javascript',
    code: `import gsap from 'gsap'

export function animateEntrance(root) {
  const mm = gsap.matchMedia()

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    const timeline = gsap.timeline({ defaults: { ease: 'power3.out' } })

    timeline
      .from(root.querySelectorAll('[data-rise]'), {
        y: 48,
        autoAlpha: 0,
        duration: 0.8,
        stagger: 0.08,
      })
      .from(root.querySelector('[data-rule]'), { scaleX: 0, duration: 0.6 }, '<0.2')

    // Anything created here is reverted automatically when the query stops matching.
    return () => timeline.kill()
  })

  return () => mm.revert()
}`,
    images: hero(12),
    gallery: [],
    liveLink: '',
    tags: ['GSAP', 'Motion', 'Accessibility'],
  },
  {
    day: 13,
    type: 'design-process',
    title: 'Critique Notes on the Pricing Page',
    description:
      'What the team said, what I pushed back on, and the one comment that reorganized the whole page.',
    body: [
      'Most of the notes were about the comparison table. The useful one was a question: who is this page for when they already know the price? Nobody had an answer.',
      'We split it. One short page for people deciding, one detailed table for people checking a specific limit. Both got simpler.',
    ],
    images: hero(13),
    gallery: plates(13),
    liveLink: '',
    tags: ['Critique', 'Pricing', 'Process'],
  },
  {
    day: 14,
    type: 'case-study',
    title: 'A Design System for a Three-Person Team',
    description:
      'Twelve components, one page of rules, and a firm policy on what the system refuses to contain.',
    body: [
      'Small teams do not need a component for everything. We built the twelve that appeared on more than three screens and wrote down the reasoning for each.',
      'The part that lasted was the exclusion list: things the system will not own, so that nobody waits on it.',
    ],
    images: hero(14),
    gallery: plates(14),
    liveLink: '',
    tags: ['Design Systems', 'Components', 'Case Study'],
  },
  {
    day: 15,
    type: 'code',
    title: 'A Card That Adapts to Its Container',
    description:
      'Container queries let the card decide its own layout from the space it is given, wherever it is placed.',
    body: [
      'The card no longer needs to know whether it sits in a sidebar or a full-width grid. Its parent declares a container and the card responds to that.',
    ],
    language: 'css',
    code: `.card-slot {
  container-type: inline-size;
  container-name: card;
}

.card {
  display: grid;
  gap: 1rem;
}

.card__media {
  aspect-ratio: 16 / 9;
  object-fit: cover;
  width: 100%;
}

/* Side-by-side once the slot itself is wide enough. */
@container card (min-width: 34rem) {
  .card {
    grid-template-columns: minmax(12rem, 2fr) 3fr;
    align-items: center;
  }

  .card__media {
    aspect-ratio: 4 / 3;
    height: 100%;
  }
}`,
    images: hero(15),
    gallery: [],
    liveLink: '',
    tags: ['CSS', 'Container Queries', 'Snippet'],
  },
  {
    day: 16,
    type: 'design-process',
    title: 'Prototyping With an AI Pair: What I Kept',
    description:
      'A week of building prototypes alongside a coding model, with an honest tally of what shipped and what I threw away.',
    body: [
      'The model was fastest where I was most specific. A vague prompt returned a vague interface; a prompt with real content, states and constraints returned something I could put in front of people the same day.',
      'I kept the scaffolding and the edge cases it remembered that I had not. I rewrote most of the copy and all of the hierarchy. Taste did not transfer; speed did.',
    ],
    images: hero(16),
    gallery: plates(16),
    liveLink: '',
    tags: ['AI', 'Prototyping', 'Process'],
  },
  {
    day: 17,
    type: 'case-study',
    title: 'Cutting Dashboard Load Time From 4.2s to 1.1s',
    description:
      'No rewrite. A waterfall chart, three deferred scripts, one image format change and a skeleton that matches the final layout.',
    body: [
      'The largest contentful paint was a chart that waited on a library nobody needed above the fold. We rendered the summary numbers as HTML first and loaded the chart after.',
      'The skeleton mattered as much as the speed: because it matched the final layout, nothing shifted when the data arrived.',
    ],
    images: hero(17),
    gallery: plates(17),
    liveLink: '',
    tags: ['Performance', 'Core Web Vitals', 'Case Study'],
  },
  {
    day: 18,
    type: 'code',
    title: 'Announcing Route Changes to Screen Readers',
    description:
      'Single-page apps change the view without telling assistive technology. This component says the new page title out loud and moves focus to it.',
    body: [
      'Focus goes to the heading so the next Tab starts from the top of the new content, and tabIndex -1 keeps the heading out of the normal tab order.',
    ],
    language: 'jsx',
    code: `import { useEffect, useRef } from 'react'

export function PageHeading({ children }) {
  const ref = useRef(null)

  useEffect(() => {
    document.title = \`\${children} | Univia\`
    ref.current?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [children])

  return (
    <h1 ref={ref} tabIndex={-1} className="page-heading">
      {children}
    </h1>
  )
}

/* Usage: render one per route.
   <PageHeading>Scan results</PageHeading> */`,
    images: hero(18),
    gallery: [],
    liveLink: '',
    tags: ['React', 'Accessibility', 'Snippet'],
  },
  {
    day: 19,
    type: 'design-process',
    title: 'Mapping the Service Blueprint for Support Handoffs',
    description:
      'Following one support ticket from first message to resolution, and counting how many times the customer repeated themselves.',
    body: [
      'The answer was four. Each handoff dropped the context the previous person had gathered, so the customer supplied it again.',
      'The blueprint made the gaps visible in one picture. The fix was not a new screen but a shared note that travels with the ticket.',
    ],
    images: hero(19),
    gallery: plates(19),
    liveLink: '',
    tags: ['Service Design', 'Blueprint', 'Process'],
  },
  {
    day: 20,
    type: 'case-study',
    title: 'Mobile Navigation That Survives 200% Zoom',
    description:
      'A navigation bar that reflows instead of clipping, tested at every zoom level up to 400% on a 320px-wide screen.',
    body: [
      'The old bar held five icons with labels and broke as soon as text grew. We tested with the text size people use, not the default, and let the bar wrap into a list past a threshold.',
      'It is less clever than what it replaced and it works for everyone who uses it.',
    ],
    images: hero(20),
    gallery: plates(20),
    liveLink: '',
    tags: ['Mobile', 'Reflow', 'Accessibility'],
  },
  {
    day: 21,
    type: 'code',
    title: 'A Tiny Contrast Checker',
    description:
      'The WCAG contrast formula in a few lines of TypeScript, handy for tests that guard a palette against regressions.',
    body: [
      'Run it in a unit test over every text and surface token pair, and a failing color never reaches review.',
    ],
    language: 'typescript',
    code: `type RGB = [number, number, number]

const hexToRgb = (hex: string): RGB => {
  const value = hex.replace('#', '')
  return [0, 2, 4].map((i) => parseInt(value.slice(i, i + 2), 16)) as RGB
}

const luminance = ([r, g, b]: RGB): number => {
  const [R, G, B] = [r, g, b].map((channel) => {
    const c = channel / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * R + 0.7152 * G + 0.0722 * B
}

export function contrastRatio(foreground: string, background: string): number {
  const a = luminance(hexToRgb(foreground))
  const b = luminance(hexToRgb(background))
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
}

export const passesAA = (fg: string, bg: string, largeText = false) =>
  contrastRatio(fg, bg) >= (largeText ? 3 : 4.5)`,
    images: hero(21),
    gallery: [],
    liveLink: '',
    tags: ['TypeScript', 'Color', 'Testing'],
  },
  {
    day: 22,
    type: 'design-process',
    title: 'From Audit Spreadsheet to Roadmap',
    description:
      'Three hundred rows of findings, sorted into four quarters of work that a team could say yes to.',
    body: [
      'A spreadsheet of issues is not a plan. I grouped the rows by the component that caused them and found that eleven components produced most of the findings.',
      'Fixing those eleven became the first quarter. The roadmap got approved because it was short.',
    ],
    images: hero(22),
    gallery: plates(22),
    liveLink: '',
    tags: ['Audit', 'Roadmap', 'Process'],
  },
  {
    day: 23,
    type: 'case-study',
    title: 'An Installable App for Crews With No Signal',
    description:
      'A progressive web app that keeps working in a basement, queues what people enter, and syncs when the connection returns.',
    body: [
      'Field crews were writing readings on paper and typing them in later. The app now caches itself on first visit and stores entries locally until it can send them.',
      'The hardest design problem was honesty: showing clearly what has been saved on the device and what has reached the server.',
    ],
    images: hero(23),
    gallery: plates(23),
    liveLink: '',
    tags: ['PWA', 'Offline', 'Case Study'],
  },
  {
    day: 24,
    type: 'design-process',
    title: 'The View From the Top: A Year of Craft With AI in the Loop',
    description:
      'Twenty-three floors of work behind, and a few notes on what changed in how the work gets made.',
    body: [
      'A year ago the slow part was production. Now the slow part is deciding what is worth making and noticing when a result is merely plausible. The tools climbed; judgment had to climb with them.',
      'The tower in the old story fell because its builders stopped understanding each other. The practical lesson for building with models is the same: say exactly what you mean, check what came back, and keep the people the work is for in the room.',
    ],
    images: hero(24),
    gallery: plates(24),
    liveLink: 'https://univia.help',
    tags: ['Reflection', 'AI', 'Craft'],
  },
]

export default calendarData

export const TYPE_LABELS = {
  'case-study': 'Case study',
  code: 'Code snippet',
  'design-process': 'Design process note',
}

export const getDay = (day) => calendarData.find((entry) => entry.day === day)
