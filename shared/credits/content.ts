// What the credits dialog says, for each calendar. Data only: element.ts draws it.
// Copy rules: US English, first person, no em dashes, no named AI tools
// ("agentic engineering"). Text between `backticks` renders as <code>.

export type AppId = 'tower' | 'boardwalk' | 'bento';

export interface CreditLink {
  label: string;
  href: string;
  /** Short line under the label, e.g. the domain. */
  detail?: string;
}

export interface CreditPair {
  term: string;
  detail: string;
  href?: string;
}

/** One block of the dialog. `kind` picks the markup: a <dl>, a <ul> of notes, or a <ul> of links. */
export type CreditSection =
  | { kind: 'pairs'; id: string; heading: string; items: CreditPair[] }
  | { kind: 'notes'; id: string; heading: string; items: string[] }
  | { kind: 'links'; id: string; heading: string; items: CreditLink[] };

export interface CreditsContent {
  eyebrow: string;
  title: string;
  lede: string;
  /** The hire-me block. It comes first, and `primary` is the main button. */
  contact: { heading: string; body: string; primary: CreditLink; more: CreditLink[] };
  sections: CreditSection[];
  footer: string;
}

const OWNER = 'Eric Thayer';

const SITES: Record<AppId, CreditLink> = {
  tower: { label: 'The Tower', href: 'https://advent-design.netlify.app', detail: 'Twenty-four stories, one tower' },
  boardwalk: { label: 'Boardwalk ’26', href: 'https://advent-design-boardwalk.netlify.app', detail: 'An 8-bit side-scroller' },
  bento: { label: 'Making Advent 2026', href: 'https://advent-design-atlas.netlify.app', detail: 'A calm bento wall of doors' },
};

const CONTACT: CreditsContent['contact'] = {
  heading: 'Work with me',
  body: 'I design and build interfaces, design systems and the front ends behind them. If you have a project or a role in mind, I would love to hear about it.',
  primary: {
    label: 'Email me',
    href: "mailto:ethayer.design@gmail.com?subject=Advent%202026%3A%20let's%20talk",
    detail: 'ethayer.design@gmail.com',
  },
  more: [
    { label: 'Portfolio', href: 'https://ethayer.design', detail: 'ethayer.design' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/ethayerdesign/', detail: 'in/ethayerdesign' },
    { label: 'GitHub', href: 'https://github.com/ericthayer', detail: '@ericthayer' },
  ],
};

const LEDE: Record<AppId, string> = {
  tower: 'The Tower is one of three advent calendars I made for December 2026. Same 24 projects, three different worlds.',
  boardwalk: 'Boardwalk ’26 is one of three advent calendars I made for December 2026. Same 24 projects, three different worlds.',
  bento: 'This is one of three advent calendars I made for December 2026. Same 24 projects, three different worlds.',
};

const TYPE: Record<AppId, CreditPair> = {
  tower: { term: 'Type', detail: 'Bodoni Moda and Jost, both by Owen Earl (indestructible type*)' },
  boardwalk: { term: 'Type', detail: 'Press Start 2P by CodeMan38 and Pixelify Sans by Stefie Justprince' },
  bento: { term: 'Type', detail: 'Inter Tight by Rasmus Andersson and JetBrains Mono by JetBrains' },
};

const STACK: Record<AppId, CreditPair[]> = {
  tower: [
    { term: 'Language', detail: 'TypeScript and Web Components, no framework' },
    { term: 'Build', detail: 'Vite, tested with Vitest' },
    { term: 'Motion', detail: 'GSAP and ScrollTrigger' },
    { term: 'Art', detail: 'SVG generated in code for every story, cloud and sunbeam' },
    { term: 'Platform', detail: 'Installable web app with offline support, hosted on Netlify' },
  ],
  boardwalk: [
    { term: 'Language', detail: 'TypeScript and Web Components, no framework' },
    { term: 'Build', detail: 'No bundler: tsc compiles to native ES modules' },
    { term: 'Motion', detail: 'GSAP with stepped, frame-by-frame easing' },
    { term: 'Sound', detail: 'Chiptune effects synthesized live with the Web Audio API' },
    { term: 'Platform', detail: 'Installable web app with offline support, hosted on Netlify' },
  ],
  bento: [
    { term: 'Language', detail: 'Plain HTML, CSS and JavaScript, no build step' },
    { term: 'Motion', detail: 'View Transitions API and GSAP' },
    { term: 'Layout', detail: 'CSS grid, container queries and native dialogs' },
    { term: 'Platform', detail: 'Hosted on Netlify' },
  ],
};

const FACTS_SHARED = [
  'All three calendars read one shared file of 24 projects. I change a line once and every calendar picks it up on its next build.',
  'Doors open at midnight Mountain Time, December 1 to 24.',
];

const FACTS: Record<AppId, string[]> = {
  tower: [
    'There are no image files for the tower itself. Every story, stairway, cloud and passerby is drawn in code.',
    'When day 24 opens, 76 tiny people climb out to watch the sunrise.',
  ],
  boardwalk: [
    'The rides tip their hat to the Santa Cruz Beach Boardwalk, just up the coast from Watsonville, where I am from.',
    'There are no sound files here. Every blip and jingle is synthesized in your browser as you play.',
  ],
  bento: [
    'There are no build tools here. The files you load are the files I wrote.',
    'Opening a door morphs its tile into the full-screen viewer with the View Transitions API.',
  ],
};

const TIPS: Record<AppId, string[]> = {
  tower: [
    'Turn the Laws of UX quiz off to open sealed doors without a question.',
    'Every stair doorway is a button. Press one to repaint the page in that story’s colors, and again to reset.',
    'Some words still work here. Read “Why a tower?” closely.',
    'Add `?sunrise` to the address to watch the day 24 sunrise any time.',
    'Add `?certificate` to preview the completion certificate.',
  ],
  boardwalk: [
    'Use `◀` `▶` to skate, `▲` to jump and `Enter` to open a booth. On a phone, swipe.',
    'Tap the skater once, twice or three times for tricks.',
    'Four easter eggs hide on the boardwalk. Each one answers to a typed word. Start with the cavemen on the Sky Glider.',
    'Sound is off by default. Turn it on with the speaker button.',
    'Add `?intro` to replay the title screen, or `?certificate` to preview the certificate.',
  ],
  bento: [
    'In the viewer, use the arrow keys or swipe to move between days.',
    'Three easter eggs hide on this page. One of them likes the number seven. Another wakes up on the big 24.',
    'Add `?birthday` to see the page I made for my birthday, December 4.',
    'Add `?certificate` to preview the completion certificate.',
  ],
};

/** The dialog's content for one calendar. */
export function creditsFor(app: AppId): CreditsContent {
  const others = (Object.keys(SITES) as AppId[]).filter((id) => id !== app).map((id) => SITES[id]);
  return {
    eyebrow: 'About this calendar',
    title: 'Credits',
    lede: LEDE[app],
    contact: CONTACT,
    sections: [
      {
        kind: 'pairs',
        id: 'made',
        heading: 'Made by',
        items: [
          { term: 'Design and code', detail: OWNER, href: 'https://ethayer.design' },
          { term: 'Process', detail: 'Agentic engineering, directed by me' },
          { term: 'Quiz', detail: 'Laws of UX by Jon Yablonski', href: 'https://lawsofux.com/' },
          TYPE[app],
        ],
      },
      { kind: 'pairs', id: 'stack', heading: 'Tech stack', items: STACK[app] },
      { kind: 'notes', id: 'facts', heading: 'Fun facts', items: [...FACTS[app], ...FACTS_SHARED] },
      { kind: 'notes', id: 'tips', heading: 'Tips and secrets', items: TIPS[app] },
      {
        kind: 'links',
        id: 'more',
        heading: 'More from this advent',
        items: [...others, { label: 'Source code', href: 'https://github.com/ericthayer/advent-calendar', detail: 'All three calendars on GitHub' }],
      },
    ],
    footer: 'Your progress is saved in this browser only.',
  };
}
