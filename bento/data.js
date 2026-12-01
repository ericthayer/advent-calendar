// Advent calendar content. Edit freely: everything the page shows comes from here.
//
// Projects live in ../shared/projects.json, shared with the Tower and Boardwalk calendars.
// Project copy is a DRAFT written from what Claude Code saw of your fall 2026 work.
// Review it before publishing. Notes:
// - "atlas.client: true" marks client work (Integrity Infrastructure). Confirm you may show it.
// - "link" is set only where the page is public. "repo" is set only where the GitHub repo is public.
// - "media.hero" is a real screenshot. Bento keeps the generated art on the door thumbnail and
//   shows the screenshot in the fullscreen view. Bento-only images go in apps.bento.media
//   (files in bento/img/), so the Tower and Boardwalk keep their own art.
// - Trivia definitions follow https://lawsofux.com/ (checked 2026-11-28).
window.ADVENT = {
  config: {
    year: 2026,
    month: 12, // December
    days: 24,
    // Doors open at 12:00am MST. December has no daylight time, so MST midnight is 07:00 UTC.
    utcOffsetHours: -7,
    tzLabel: "MST",
    reward: {
      name: "Univia",
      what: "a free year of a paid Univia account",
      blurb: "Accessibility monitoring that keeps watching after launch.",
      claimUrl: "https://univia.help",
    },
  },

  owner: { name: "Eric Thayer", role: "UX engineer · design and development", site: "https://yofolio.design/" },

  // Door 4 bonus: Eric's birthday is December 4. Shown by birthday.js (see the README for triggers).
  // Tidbits come from the projects in this calendar and from Eric (hometown, hobby: Nov 30 2026).
  // An entry with "placeholder: true" renders dashed and italic, for copy that still needs Eric.
  birthday: {
    day: 4,
    name: "Eric",
    headline: "Happy birthday, Eric.",
    lede: "December 4 is Eric's birthday, so door 4 comes with a party. Twenty-four doors, one cake.",
    tidbits: [
      { label: "Behind the doors", text: "Twenty-four projects from 2026, designed and built by Eric. You're standing in one of them." },
      { label: "Mountain Time", text: "Every door here opens at his midnight, 12:00am MST." },
      { label: "Open source", text: "He keeps Yofolio, an open-source portfolio starter kit, now on Bootstrap 6." },
      { label: "Accessibility first", text: "He builds to WCAG 2.2 AA and made Univia, an accessibility app for small businesses." },
      { label: "Hometown", text: "He's from Watsonville, California, in Santa Cruz County, down the coast from the Boardwalk." },
      { label: "Off the screen", text: "He flies hot air balloons for fun." },
    ],
    // Checked 2026-11-30 against Britannica (Bridges) and Wikipedia (Jay-Z, Tomei, Banks).
    onThisDay: {
      title: "Eric shares a birthday with The Dude.",
      body: "Jeff Bridges, The Dude in The Big Lebowski (1998), was born December 4, 1949. The Dude abides. So does Eric.",
      bowling: "Fitting, too: this fall Eric built Frame Keeper, a scorekeeper for league night, lanes and all. Door 17.",
      // Kandinsky's December 4 is Old Style (Julian); Britannica gives "December 4 [December 16, New Style], 1866".
      // Crazy Horse's birth date was never recorded; historians put the year at about 1840 (NPS, Wikipedia).
      also: [
        { name: "Crazy Horse", year: "c. 1840" },
        { name: "Wassily Kandinsky", year: "1866" },
        { name: "Jay-Z", year: "1969" },
      ],
      alsoNote: "Kandinsky's December 4 is by the Julian calendar Russia used then. Crazy Horse's exact birth date was never recorded.",
      // Line art from Eric (Dec 1 2026), recolored white on transparent.
      art: { src: "img/born-dec-04.png", width: 1349, height: 593, alt: "Line drawings of Jeff Bridges, Wassily Kandinsky, Jay-Z and Crazy Horse, each signed with a name." },
    },
  },

  // The 24 projects come from shared/projects.json, loaded before this file as
  // projects.generated.global.js (`npm run sync`). Edit that file, not this list.
  projects: window.SHARED_PROJECTS.days.map((shared) => {
    const p = { ...shared, ...(shared.apps && shared.apps.bento) };
    return {
      day: p.day, title: p.title, kind: p.atlas.kind, when: p.atlas.when, motif: p.atlas.motif,
      palette: p.atlas.palette, summary: p.summary, tags: p.tags,
      ...(p.atlas.client ? { client: true } : {}),
      ...(p.link ? { href: p.link.href } : {}),
      // Several live pieces: show each by its label, since they can share a hostname.
      ...(p.link && p.extraLinks && p.extraLinks.length ? { links: [p.link, ...p.extraLinks] } : {}),
      ...(p.repo ? { repo: p.repo } : {}),
      ...(p.audio ? { audio: p.audio.src } : {}),
      ...(p.media && p.media.hero ? { image: p.media.hero.src, imageAlt: p.media.hero.alt } : {}),
    };
  }),

  // One Laws of UX question per day. "answer" is the index of the correct option.
  trivia: [
    { day: 1, law: "Jakob's Law", url: "https://lawsofux.com/jakobs-law/",
      q: "Jakob's Law says users spend most of their time on other sites. What follows from that?",
      options: ["They expect your site to work the same way as the sites they already know", "They read every navigation label carefully", "They prefer sites with novel interaction patterns", "They decide in the first 50 ms whether to stay"], answer: 0 },
    { day: 2, law: "Fitts's Law", url: "https://lawsofux.com/fittss-law/",
      q: "According to Fitts's Law, the time to reach a target depends on what?",
      options: ["Its color and contrast", "Its distance and its size", "How many other targets are on screen", "How often the user has clicked it before"], answer: 1 },
    { day: 3, law: "Hick's Law", url: "https://lawsofux.com/hicks-law/",
      q: "Hick's Law says this grows with the number and complexity of choices.",
      options: ["The chance of a misclick", "Scroll depth", "The time it takes to make a decision", "Page weight"], answer: 2 },
    { day: 4, law: "Miller's Law", url: "https://lawsofux.com/millers-law/",
      q: "Miller's Law: about how many items can the average person keep in working memory?",
      options: ["3 ± 1", "5 ± 1", "12 ± 3", "7 ± 2"], answer: 3 },
    { day: 5, law: "Doherty Threshold", url: "https://lawsofux.com/doherty-threshold/",
      q: "Productivity soars when a computer and its users interact at a pace that ensures neither waits. Under how long?",
      options: ["400 ms", "100 ms", "1 second", "2.5 seconds"], answer: 0 },
    { day: 6, law: "Tesler's Law", url: "https://lawsofux.com/teslers-law/",
      q: "Tesler's Law, also called the law of conservation of complexity, says what?",
      options: ["Complexity doubles with every feature you add", "Every system has complexity that can't be removed, only moved", "Users prefer complex interfaces once trained", "Complex systems are always slower"], answer: 1 },
    { day: 7, law: "Postel's Law", url: "https://lawsofux.com/postels-law/",
      q: "Postel's Law: be ___ in what you accept and ___ in what you send.",
      options: ["strict / liberal", "fast / careful", "liberal / conservative", "brief / detailed"], answer: 2 },
    { day: 8, law: "Peak-End Rule", url: "https://lawsofux.com/peak-end-rule/",
      q: "The Peak-End Rule says people judge an experience mostly by what?",
      options: ["The average of every moment", "Their first impression", "How long it lasted", "How it felt at its most intense point and at its end"], answer: 3 },
    { day: 9, law: "Aesthetic-Usability Effect", url: "https://lawsofux.com/aesthetic-usability-effect/",
      q: "What does the Aesthetic-Usability Effect describe?",
      options: ["Users often perceive attractive design as more usable", "Attractive designs always test better", "Users ignore aesthetics in work tools", "Minimal design is always easier to use"], answer: 0 },
    { day: 10, law: "Von Restorff Effect", url: "https://lawsofux.com/von-restorff-effect/",
      q: "When several similar objects are present, which one is most likely to be remembered?",
      options: ["The first one", "The one that differs from the rest", "The one in the center", "The largest group"], answer: 1 },
    { day: 11, law: "Serial Position Effect", url: "https://lawsofux.com/serial-position-effect/",
      q: "Which items in a series do people tend to remember best?",
      options: ["The ones in the middle", "The longest ones", "The first and the last", "The ones they read twice"], answer: 2 },
    { day: 12, law: "Zeigarnik Effect", url: "https://lawsofux.com/zeigarnik-effect/",
      q: "What does the Zeigarnik Effect say about tasks?",
      options: ["People finish whatever they start", "People forget tasks after a day", "People prefer short tasks to long ones", "People remember uncompleted or interrupted tasks better than completed ones"], answer: 3 },
    { day: 13, law: "Goal-Gradient Effect", url: "https://lawsofux.com/goal-gradient-effect/",
      q: "The Goal-Gradient Effect says the tendency to approach a goal does what as you get closer?",
      options: ["Increases", "Decreases", "Stays the same", "Resets at the halfway point"], answer: 0 },
    { day: 14, law: "Parkinson's Law", url: "https://lawsofux.com/parkinsons-law/",
      q: "Parkinson's Law: any task will…",
      options: ["take twice as long as planned", "inflate until all of the available time is spent", "be finished just before the deadline", "shrink when the team grows"], answer: 1 },
    { day: 15, law: "Pareto Principle", url: "https://lawsofux.com/pareto-principle/",
      q: "The Pareto Principle says that for many events, roughly…",
      options: ["half the effects come from half the causes", "90% of effects come from 10% of causes", "80% of the effects come from 20% of the causes", "every cause has exactly one effect"], answer: 2 },
    { day: 16, law: "Occam's Razor", url: "https://lawsofux.com/occams-razor/",
      q: "Among competing explanations that predict equally well, Occam's Razor says to pick which?",
      options: ["The newest one", "The one most users prefer", "The most detailed one", "The one with the fewest assumptions"], answer: 3 },
    { day: 17, law: "Law of Proximity", url: "https://lawsofux.com/law-of-proximity/",
      q: "The Law of Proximity says objects near each other tend to be…",
      options: ["grouped together", "ignored", "read right to left", "seen as more important"], answer: 0 },
    { day: 18, law: "Law of Similarity", url: "https://lawsofux.com/law-of-similarity/",
      q: "According to the Law of Similarity, the eye sees similar elements as…",
      options: ["competing for attention", "a complete group, even when they're separated", "less important than unique ones", "decorative"], answer: 1 },
    { day: 19, law: "Law of Common Region", url: "https://lawsofux.com/law-of-common-region/",
      q: "The Law of Common Region: elements are perceived as a group when they…",
      options: ["share a color", "are the same size", "share an area with a clearly defined boundary", "animate at the same time"], answer: 2 },
    { day: 20, law: "Law of Prägnanz", url: "https://lawsofux.com/law-of-pr%C3%A4gnanz/",
      q: "The Law of Prägnanz says people perceive ambiguous or complex images how?",
      options: ["As noise", "In the most detailed form possible", "As several separate images", "In the simplest form possible"], answer: 3 },
    { day: 21, law: "Law of Uniform Connectedness", url: "https://lawsofux.com/law-of-uniform-connectedness/",
      q: "The Law of Uniform Connectedness says visually connected elements are seen as…",
      options: ["more related than elements with no connection", "less important", "a single clickable target", "a sequence to read in order"], answer: 0 },
    { day: 22, law: "Choice Overload", url: "https://lawsofux.com/choice-overload/",
      q: "Choice Overload, also known as the paradox of choice, describes what?",
      options: ["People always choose the first option", "People get overwhelmed when presented with a large number of options", "More options always raise satisfaction", "People prefer exactly three options"], answer: 1 },
    { day: 23, law: "Chunking", url: "https://lawsofux.com/chunking/",
      q: "What is Chunking?",
      options: ["Loading a page in pieces", "Removing content to save space", "Breaking information into units grouped into a meaningful whole", "Repeating key information three times"], answer: 2 },
    { day: 24, law: "Cognitive Load", url: "https://lawsofux.com/cognitive-load/",
      q: "Cognitive Load is the amount of what needed to understand and interact with an interface?",
      options: ["Screen space", "Time", "Bandwidth", "Mental resources"], answer: 3 },
  ],
};
