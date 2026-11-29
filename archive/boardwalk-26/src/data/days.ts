export type BoothKind = 'shop' | 'snack' | 'game' | 'arcade' | 'ride' | 'tent';

export interface Slide {
  heading: string;
  body: string;
  /** Optional screenshot. Without one, the slide renders a pixel title card. */
  image?: { src: string; alt: string };
}

/** Big set pieces behind ride booths. */
export type Landmark = 'ferris-wheel' | 'sky-glider';

export interface DayEntry {
  day: number;
  kind: BoothKind;
  /** 'sky-glider' booths become chairlift towers; 'ferris-wheel' is the finale. */
  landmark?: Landmark;
  /** Boardwalk sign text. */
  venue: string;
  title: string;
  tagline: string;
  role: string;
  tags: readonly string[];
  /** Project accent for the booth screen and showcase glow. */
  color: string;
  /** 2–3 characters shown on the booth screen. */
  glyph: string;
  link?: { href: string; label: string };
  slides: readonly Slide[];
}

/*
 * DRAFT CONTENT — review before publishing. Days 4–8 describe employer
 * work; confirm names and details are cleared for a public site.
 */
export const DAYS: readonly DayEntry[] = [
  {
    day: 1, kind: 'shop', venue: 'Portfolio Surf Co.', title: 'ethayer.design v2', glyph: 'ET', color: '#0058F8',
    tagline: 'Rebuilt my portfolio around process, not screenshots.',
    role: 'Design + build', tags: ['Eleventy', 'Web Components', 'GSAP', 'Netlify'],
    link: { href: 'https://ethayer.design', label: 'Visit ethayer.design' },
    slides: [
      { heading: 'The swell', body: 'The old site was a gallery of finished pixels. Process and case studies needed to be the hero.' },
      { heading: 'The board', body: 'Eleventy for static output, vanilla Web Components for interaction, GSAP as the only animation dependency. No framework runtime to ship.' },
      { heading: 'The ride', body: 'A tighter sitemap — About, Work, Tools, Contact — with case studies built around decisions and trade-offs.' },
    ],
  },
  {
    day: 2, kind: 'tent', venue: 'Madame Prompt', title: 'Ask-Eric chat agent', glyph: 'AI', color: '#6844FC',
    tagline: 'A Claude-powered version of me that answers questions about my work.',
    role: 'Concept, UX, build', tags: ['Claude API', 'Netlify Functions', 'Web Components'],
    slides: [
      { heading: 'Ask the crystal ball', body: 'Visitors ask about background, projects and skills and get answers grounded in my actual portfolio content.' },
      { heading: 'Behind the curtain', body: 'A Netlify Function proxies the Claude API so keys never reach the browser. The chat UI is one Web Component.' },
      { heading: 'House rules', body: 'Scoped to portfolio facts, upfront about being an AI, and built to hand off to a real conversation.' },
    ],
  },
  {
    day: 3, kind: 'game', venue: 'Contrast Ring Toss', title: 'Univia', glyph: 'UV', color: '#00A800',
    tagline: 'WCAG auditing for teams who would rather fix issues than field demand letters.',
    role: 'Founder, product design, build', tags: ['Accessibility', 'WCAG 2.2', 'Product'],
    link: { href: 'https://univia.help', label: 'Visit univia.help' },
    slides: [
      { heading: 'The target', body: 'Small businesses get accessibility demand letters with no idea what is actually broken or how serious it is.' },
      { heading: 'The toss', body: 'Univia audits sites against WCAG and analyzes demand letters, turning legal pressure into a ranked fix list.' },
      { heading: 'The prize', body: 'Ongoing monitoring keeps a site compliant after the first fix, so accessibility becomes a habit, not a fire drill.' },
    ],
  },
  {
    day: 4, kind: 'arcade', venue: 'Sketch-2-Code Arcade', title: 'Agentic UI workflow', glyph: 'S2C', color: '#F83800',
    tagline: 'Sketch or screenshot in, production-shaped Angular out.',
    role: 'Lead frontend, workflow architect', tags: ['Angular', 'PrimeNG', 'Spec-driven', 'Agents'],
    slides: [
      { heading: 'Insert coin', body: 'Agent-built UI came out inconsistent because the harness never leaned on a stable component library with exposed tokens.' },
      { heading: 'Level design', body: 'A spec-driven pipeline that grounds generation in real components and tokens, piloted on Angular with PrimeNG.' },
      { heading: 'High score', body: 'Target: at least 80% production-ready code from a product owner’s sketch, shared across design and engineering tools.' },
    ],
  },
  {
    day: 5, kind: 'shop', venue: 'Kit General Store', title: 'Agrikit component library', glyph: 'KIT', color: '#AC7C00',
    tagline: 'The npm-published component library our product teams build on.',
    role: 'Design systems engineering', tags: ['React', 'MUI', 'npm', 'Storybook'],
    slides: [
      { heading: 'Stocking the shelves', body: 'Shared React and MUI components on npm, so product teams stop rebuilding the same controls.' },
      { heading: 'Price tags', body: 'Documented in Storybook with tokens and usage rules that humans and agents can both read.' },
      { heading: 'Open for business', body: 'The foundation under every agent workflow this year: stable components beat clever prompts.' },
    ],
  },
  {
    day: 6, kind: 'snack', venue: 'MCP Snack Shack', title: 'agrikit-mcp', glyph: 'MCP', color: '#F8B800',
    tagline: 'Serving the component library to agents over MCP.',
    role: 'Build', tags: ['MCP', 'TypeScript', 'Design systems'],
    slides: [
      { heading: 'The menu', body: 'Components, props and tokens exposed over MCP, so agents look things up instead of guessing.' },
      { heading: 'The kitchen', body: 'One server any MCP-capable tool can call, with the library as the single source of truth.' },
      { heading: 'Order up', body: 'Less invented markup, more real components in generated code.' },
    ],
  },
  {
    day: 7, kind: 'arcade', venue: 'Copilot Claw', title: 'Agrikit Copilot plugin', glyph: 'CLI', color: '#F878F8',
    tagline: 'Agents, skills, hooks and MCP config in one install.',
    role: 'Plugin architecture', tags: ['GitHub Copilot', 'Plugins', 'Agent Skills'],
    slides: [
      { heading: 'The claw', body: 'Designers and engineers were hand-installing agents and skills per repo. A plugin turns that into one install.' },
      { heading: 'The grab', body: 'React and MUI first: agents, skills, hooks, MCP and LSP configs, with spec-driven development built in.' },
      { heading: 'The prize chute', body: 'Skills move out of the component library and into the plugin, so the library stays lean.' },
    ],
  },
  {
    day: 8, kind: 'tent', venue: 'Spec Reader', title: 'Spec-driven development', glyph: 'SDD', color: '#3CBCFC',
    tagline: 'Specs before code, for designers and engineers alike.',
    role: 'Process design', tags: ['Agent Skills', 'Claude Code', 'Process'],
    slides: [
      { heading: 'Reading the cards', body: 'Chose the Agent Skills spec-driven process over SpecKit, for product and engineering together.' },
      { heading: 'The spread', body: 'Every feature moves through a written spec, an isolated plan review, then step-by-step build with verification.' },
      { heading: 'The fortune', body: 'Fewer surprise rewrites, and agent output that traces back to an agreed spec.' },
    ],
  },
  {
    day: 9, kind: 'ride', landmark: 'sky-glider', venue: 'Harness Coaster', title: 'tharness', glyph: 'TH', color: '#F83800',
    tagline: 'Install skills, rules, MCP servers and AGENTS.md across every agent tool.',
    role: 'Author', tags: ['CLI', 'Agents', 'Open source'],
    link: { href: 'https://github.com/ericthayer/tharness', label: 'View on GitHub' },
    slides: [
      { heading: 'The climb', body: 'Setting up custom agent config in every workspace and every tool was tedious, and it drifted fast.' },
      { heading: 'The drop', body: 'tharness installs and shares skills, rules, plugins, MCP servers and AGENTS.md across Copilot, Claude, Antigravity and more.' },
      { heading: 'The loop', body: 'One repo, many tools, tightly scoped: config only, no theming.' },
    ],
  },
  {
    day: 10, kind: 'snack', venue: 'Config Cones', title: 'agents-config', glyph: 'CFG', color: '#008888',
    tagline: 'The first take on portable agent configuration.',
    role: 'Author', tags: ['Agents', 'Open source'],
    link: { href: 'https://github.com/ericthayer/agents-config', label: 'View on GitHub' },
    slides: [
      { heading: 'First scoop', body: 'The original attempt to keep agent setup consistent from project to project.' },
      { heading: 'Flavor notes', body: 'It proved the idea and exposed the limits that shaped tharness.' },
      { heading: 'Brain freeze', body: 'Lesson learned: config tooling has to work across tools, not just one.' },
    ],
  },
  {
    day: 11, kind: 'ride', landmark: 'sky-glider', venue: 'Transit Line', title: 'Token Map: Schematic Paper', glyph: 'TM', color: '#F8B800',
    tagline: 'A design-token playground built on a 1970s transit map.',
    role: 'Design + build', tags: ['Design tokens', 'Keyboard-first', 'CSS'],
    slides: [
      { heading: 'The map', body: 'A keyboard-first, three-color token playground themed on a 1970s transit map.' },
      { heading: 'Schematic Paper', body: 'The light direction: printed paper, ink lines and station dots, every value driven by tokens.' },
      { heading: 'Next stop', body: 'Change one token and the whole network re-themes in place.' },
    ],
  },
  {
    day: 12, kind: 'arcade', venue: 'Signal Room', title: 'Token Map: Signal Room', glyph: 'SR', color: '#0058F8',
    tagline: 'The control-room direction of Token Map.',
    role: 'Design + build', tags: ['Design tokens', 'Theming', 'A11y'],
    slides: [
      { heading: 'Lights down', body: 'Glowing lines on a dark board, like a transit control room.' },
      { heading: 'Same tokens', body: 'Both directions share one token set, which proves a theme is data, not a rewrite.' },
      { heading: 'All aboard', body: 'Every station reachable from the keyboard, no mouse required.' },
    ],
  },
  {
    day: 13, kind: 'ride', landmark: 'sky-glider', venue: 'Sky Glider', title: 'Rundown Studio', glyph: 'RS', color: '#6844FC',
    tagline: 'A Monday and Friday rundown across every project I run.',
    role: 'Design + build', tags: ['Claude', 'Artifacts', 'Automation'],
    link: { href: 'https://github.com/ericthayer/rundown-studio', label: 'View on GitHub' },
    slides: [
      { heading: 'Round and round', body: 'Lots of Claude Projects, no single view of where each one left off.' },
      { heading: 'View from the top', body: 'One board collects every project’s status, refreshed on Monday and Friday mornings.' },
      { heading: 'Next rotation', body: 'Source on GitHub, published as a Claude artifact.' },
    ],
  },
  {
    day: 14, kind: 'game', venue: 'Status Bingo', title: 'Project check-in', glyph: 'PSB', color: '#F83800',
    tagline: 'A check-in skill that writes confirmed status to a board.',
    role: 'Workflow design', tags: ['Skills', 'Claude Projects'],
    slides: [
      { heading: 'Call the numbers', body: 'Run /project-checkin inside any Project to see where it left off and what is next.' },
      { heading: 'Mark the card', body: 'Confirmed status lands on a Project Status Board, tested across two board designs.' },
      { heading: 'Bingo', body: 'Status takes minutes instead of a scavenger hunt through old threads.' },
    ],
  },
  {
    day: 15, kind: 'shop', venue: 'Brochure Bodega', title: 'Client brochure site', glyph: 'WEB', color: '#00A800',
    tagline: 'Six pages of static HTML, CSS and JS, ready for WordPress.',
    role: 'Freelance design + build', tags: ['HTML', 'CSS', 'WordPress handoff'],
    slides: [
      { heading: 'The order', body: 'A six-page brochure site for a freelance client, designed and built by me, themed in WordPress by another developer.' },
      { heading: 'Behind the counter', body: 'Static markup structured for theming, built mostly through agent tooling.' },
      { heading: 'To go', body: 'A handoff the WordPress developer can theme without reverse-engineering anything.' },
    ],
  },
  {
    day: 16, kind: 'shop', venue: 'Top Heavy Tees', title: 'Top Heavy Tees', glyph: 'THT', color: '#F878F8',
    tagline: 'A t-shirt brand with its own design track this year.',
    role: 'Brand + merch design', tags: ['Branding', 'Merch'],
    slides: [
      { heading: 'Fresh off the press', body: 'A tee brand project running alongside the client and product work.' },
      { heading: 'Print run', body: 'Brand marks, tee graphics and product presentation.' },
      { heading: 'Restock', body: 'More drops coming in 2027.' },
    ],
  },
  {
    day: 17, kind: 'tent', venue: 'Brand Kit Tent', title: 'White-label brand kit', glyph: 'BK', color: '#F8B800',
    tagline: 'Client interview to tokens, boards and developer handoff.',
    role: 'System design', tags: ['Design systems', 'Tokens', 'Skills'],
    slides: [
      { heading: 'The reading', body: 'A white-label presentation template that opens with a one-topic-at-a-time client interview.' },
      { heading: 'The build', body: 'The approved spec drives tokens, a design system, brand boards and Home concepts, gated by a passing verify.' },
      { heading: 'The handoff', body: 'Pick React, Vue, Angular or vanilla TS and get specs, component maps and sample components.' },
    ],
  },
  {
    day: 18, kind: 'game', venue: 'Token Darts', title: 'Design-token audit', glyph: 'DTA', color: '#0058F8',
    tagline: 'Find hard-coded values, dead tokens and contrast failures.',
    role: 'Author', tags: ['Design tokens', 'A11y', 'Skills'],
    slides: [
      { heading: 'Aim', body: 'Tokens drift: hard-coded hex values, duplicates, unused tokens and theme gaps creep in.' },
      { heading: 'Throw', body: 'An audit skill scans a codebase or a diff and reports drift with fixes.' },
      { heading: 'Bullseye', body: 'Contrast failures caught in review, not after launch.' },
    ],
  },
  {
    day: 19, kind: 'arcade', venue: 'Component Quest', title: 'Spec-to-component', glyph: 'CMP', color: '#00A800',
    tagline: 'A ticket in, a tested component out.',
    role: 'Author', tags: ['Design systems', 'Testing', 'Skills'],
    slides: [
      { heading: 'Player one', body: 'Component requests arrive as vague tickets.' },
      { heading: 'Level up', body: 'The ticket becomes a testable spec, then a plan, then an implementation.' },
      { heading: 'Boss fight', body: 'Accessibility and token gates have to pass before anything ships.' },
    ],
  },
  {
    day: 20, kind: 'snack', venue: 'Inbox Ice Cream', title: 'Email template builder', glyph: '@', color: '#F878F8',
    tagline: 'Branded, email-safe auth templates with live previews.',
    role: 'Author', tags: ['Email', 'Supabase', 'Skills'],
    slides: [
      { heading: 'Two scoops', body: 'Auth emails are the first thing new users see, and usually the most neglected.' },
      { heading: 'Toppings', body: 'Email-safe HTML with light, dark and phone previews and copy buttons. Supabase Auth by default.' },
      { heading: 'The cone', body: 'Paste-ready templates and steps for any provider.' },
    ],
  },
  {
    day: 21, kind: 'game', venue: 'README Hoops', title: 'README hero', glyph: 'RH', color: '#F83800',
    tagline: 'Theme-aware README banners rendered from live HTML.',
    role: 'Author', tags: ['GitHub', 'Branding', 'Skills'],
    slides: [
      { heading: 'Warm-up', body: 'A repo deserves a first impression too.' },
      { heading: 'The shot', body: 'Branded, light- and dark-aware banners rendered from live HTML type over the repo’s own art.' },
      { heading: 'Swish', body: 'Social preview cards and repo marketing art from the same source.' },
    ],
  },
  {
    day: 22, kind: 'ride', landmark: 'sky-glider', venue: 'Release Coaster', title: 'Conventional releases', glyph: 'SEM', color: '#3CBCFC',
    tagline: 'Semantic versions written by commit messages.',
    role: 'Author', tags: ['CI', 'release-please', 'commitlint'],
    slides: [
      { heading: 'Lap bar down', body: 'Releases were manual and changelogs were an afterthought.' },
      { heading: 'The track', body: 'release-please, a PR-title check, commitlint and husky, all driven by Conventional Commits.' },
      { heading: 'Ride photo', body: 'Version numbers and changelogs that write themselves.' },
    ],
  },
  {
    day: 23, kind: 'tent', venue: 'Kaizen Tea', title: 'Weekly kaizen retro', glyph: 'KZN', color: '#00A800',
    tagline: 'A weekly retro on my own agent workflows.',
    role: 'Author', tags: ['Process', 'Metrics', 'Skills'],
    slides: [
      { heading: 'Steep', body: 'Repeated prompts, blind approvals and slow steps hide inside daily agent work.' },
      { heading: 'Pour', body: 'A weekly retro logs metrics and surfaces the patterns.' },
      { heading: 'Sip', body: 'Each week ends with one hypothesis to test the next.' },
    ],
  },
  {
    day: 24, kind: 'ride', landmark: 'ferris-wheel', venue: 'The Big Wheel', title: "Boardwalk '26", glyph: '26', color: '#F83800',
    tagline: 'The calendar you are riding right now.',
    role: 'Concept, design, build', tags: ['Web Components', 'TypeScript', 'GSAP', 'PWA'],
    slides: [
      { heading: 'Ticket', body: 'A year of work as a boardwalk side-scroller, one booth for each day of December.' },
      { heading: 'The ride', body: 'Web Components, vanilla TypeScript, GSAP and View Transitions, installable and offline as a PWA.' },
      { heading: 'Peak and end', body: 'Answer every Laws of UX question to win a year of Univia. See you in ’27.' },
    ],
  },
];
