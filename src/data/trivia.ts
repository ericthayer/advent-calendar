export type Question = {
  /** Stable id. Saved answers are keyed by it, so never rename one after launch. */
  id: string;
  law: string;
  url: string;
  prompt: string;
  options: [string, string, string, string];
  correct: 0 | 1 | 2 | 3;
  explanation: string;
};

const law = (slug: string) => `https://lawsofux.com/${slug}/`;

/** One question per storey, in storey order, each on a different Law of UX. */
export const questions: Question[] = [
  {
    id: 'jakob',
    law: 'Jakob’s Law',
    url: law('jakobs-law'),
    prompt: 'Why does Jakob’s Law say a new site should work the way other sites do?',
    options: [
      'People spend most of their time on other sites, so they arrive expecting yours to behave the same',
      'Search engines rank sites lower when their layout is unusual',
      'Familiar layouts load faster than original ones',
      'Original layouts are harder to make accessible',
    ],
    correct: 0,
    explanation:
      'Visitors bring habits learned everywhere else. Meeting those expectations lets them spend their attention on the task, not on learning your interface.',
  },
  {
    id: 'fitts',
    law: 'Fitts’s Law',
    url: law('fittss-law'),
    prompt: 'According to Fitts’s Law, which two things decide how long it takes to hit a target?',
    options: [
      'Its colour and its contrast',
      'Its distance and its size',
      'Its label and its icon',
      'Its position in the tab order and its shape',
    ],
    correct: 1,
    explanation:
      'Far, small targets are slow and error-prone. Big targets placed near where the pointer or thumb already is are quick to hit.',
  },
  {
    id: 'hick',
    law: 'Hick’s Law',
    url: law('hicks-law'),
    prompt: 'What does Hick’s Law predict as you add options to a menu?',
    options: [
      'People pick the first option more often',
      'People trust the product more',
      'Deciding takes longer',
      'People remember the menu better',
    ],
    correct: 2,
    explanation:
      'Decision time grows with the number and complexity of choices. Fewer, clearer options, or one highlighted recommendation, speed people up.',
  },
  {
    id: 'miller',
    law: 'Miller’s Law',
    url: law('millers-law'),
    prompt: 'Miller’s Law says the average person can hold about how many items in working memory?',
    options: ['Three, give or take one', 'Seven, give or take two', 'Twelve, give or take three', 'Twenty, give or take five'],
    correct: 1,
    explanation:
      'Seven plus or minus two. It is a reason to group content into digestible pieces, not a rule that every menu must have seven items.',
  },
  {
    id: 'aesthetic-usability',
    law: 'Aesthetic-Usability Effect',
    url: law('aesthetic-usability-effect'),
    prompt: 'What is the Aesthetic-Usability Effect?',
    options: [
      'Attractive designs take longer to build',
      'People judge a design they find attractive as easier to use',
      'Usable designs always end up looking alike',
      'People prefer plain designs for serious tasks',
    ],
    correct: 1,
    explanation:
      'A pleasing design makes people more forgiving of small problems. That is also a trap: good looks can hide usability issues in testing.',
  },
  {
    id: 'doherty',
    law: 'Doherty Threshold',
    url: law('doherty-threshold'),
    prompt: 'The Doherty Threshold says an interface keeps people’s attention when it responds within about how long?',
    options: ['40 milliseconds', '400 milliseconds', '4 seconds', '10 seconds'],
    correct: 1,
    explanation:
      'Under roughly 400 ms, neither person nor computer is left waiting on the other. When work takes longer, showing progress keeps the wait tolerable.',
  },
  {
    id: 'goal-gradient',
    law: 'Goal-Gradient Effect',
    url: law('goal-gradient-effect'),
    prompt: 'What does the Goal-Gradient Effect describe?',
    options: [
      'People lose interest as a goal gets closer',
      'People set bigger goals after each success',
      'People work faster toward a goal the closer they get to it',
      'People prefer goals with gradual difficulty',
    ],
    correct: 2,
    explanation:
      'Motivation rises near the finish. Showing how far someone has come, even with a head start, pulls them toward completing the task.',
  },
  {
    id: 'common-region',
    law: 'Law of Common Region',
    url: law('law-of-common-region'),
    prompt: 'Under the Law of Common Region, what makes people see elements as a group?',
    options: [
      'They move in the same direction',
      'They sit inside the same clearly bounded area',
      'They are the same colour',
      'They are aligned to the same edge',
    ],
    correct: 1,
    explanation:
      'A shared border or background reads as a container. That is why a card or a panel groups its contents without any further explanation.',
  },
  {
    id: 'proximity',
    law: 'Law of Proximity',
    url: law('law-of-proximity'),
    prompt: 'What does the Law of Proximity say about objects that are close together?',
    options: [
      'They are read last',
      'They compete for attention',
      'They are perceived as related',
      'They look smaller than they are',
    ],
    correct: 2,
    explanation:
      'Nearness implies relationship. Spacing alone can tell people which label belongs to which field and where one section ends.',
  },
  {
    id: 'pragnanz',
    law: 'Law of Prägnanz',
    url: law('law-of-pr%C3%A4gnanz'),
    prompt: 'How do people interpret an ambiguous or complex image, according to the Law of Prägnanz?',
    options: [
      'As the most detailed form they can find',
      'As the simplest form possible',
      'As whatever they saw most recently',
      'As a collection of unrelated parts',
    ],
    correct: 1,
    explanation:
      'The eye settles on the simplest reading because it takes the least effort. Simple, orderly shapes are understood and remembered more easily.',
  },
  {
    id: 'similarity',
    law: 'Law of Similarity',
    url: law('law-of-similarity'),
    prompt: 'The Law of Similarity says people group elements that…',
    options: ['share the same container', 'look alike', 'appear at the same moment', 'are connected by a line'],
    correct: 1,
    explanation:
      'Shared colour, shape or size suggests shared meaning or function, even when the elements are apart. So links and controls should look consistently like themselves.',
  },
  {
    id: 'uniform-connectedness',
    law: 'Law of Uniform Connectedness',
    url: law('law-of-uniform-connectedness'),
    prompt: 'According to the Law of Uniform Connectedness, which elements read as most strongly related?',
    options: [
      'Elements that are visually connected, for example by a line or a frame',
      'Elements with the same typeface',
      'Elements at the top of the page',
      'Elements that are equally spaced',
    ],
    correct: 0,
    explanation:
      'A visible connection is a stronger cue of relationship than nearness or likeness alone. Lines, arrows and shared frames tie steps and items together.',
  },
  {
    id: 'occam',
    law: 'Occam’s Razor',
    url: law('occams-razor'),
    prompt: 'Applied to design, what does Occam’s Razor recommend?',
    options: [
      'Choose the option that tests best with experts',
      'Choose the option with the fewest assumptions, and cut elements until nothing more can go without harm',
      'Choose the option that is cheapest to build',
      'Choose the option with the most features, to cover every case',
    ],
    correct: 1,
    explanation:
      'Among solutions that work equally well, prefer the one with the least in it. Complexity should be removed until removing more would hurt the function.',
  },
  {
    id: 'pareto',
    law: 'Pareto Principle',
    url: law('pareto-principle'),
    prompt: 'What does the Pareto Principle state?',
    options: [
      'Half of users never scroll',
      'Roughly 80% of effects come from 20% of causes',
      'Every feature doubles maintenance cost',
      'Ten percent of users create ninety percent of content',
    ],
    correct: 1,
    explanation:
      'Effort is not spread evenly. Finding the small share of work that benefits the most people tells you where to put your time first.',
  },
  {
    id: 'parkinson',
    law: 'Parkinson’s Law',
    url: law('parkinsons-law'),
    prompt: 'What is Parkinson’s Law?',
    options: [
      'Work expands to fill the time available for it',
      'Teams slow down as they grow',
      'Meetings run longer the more people attend',
      'Deadlines are missed by a constant factor',
    ],
    correct: 0,
    explanation:
      'A task takes as long as you allow it. Interfaces that shorten a task below what people expect, such as autofill at checkout, feel better for it.',
  },
  {
    id: 'postel',
    law: 'Postel’s Law',
    url: law('postels-law'),
    prompt: 'Postel’s Law asks designers to be…',
    options: [
      'strict in what they accept and strict in what they send',
      'liberal in what they accept and conservative in what they send',
      'fast in what they accept and slow in what they send',
      'visible in what they accept and silent in what they send',
    ],
    correct: 1,
    explanation:
      'Accept the many ways people might enter something, such as a phone number with or without spaces, and respond with output that is reliable and clear.',
  },
  {
    id: 'serial-position',
    law: 'Serial Position Effect',
    url: law('serial-position-effect'),
    prompt: 'Which items in a list do people remember best, according to the Serial Position Effect?',
    options: ['The ones in the middle', 'The longest ones', 'The first and the last', 'The ones with numbers'],
    correct: 2,
    explanation:
      'Memory favours the two ends of a series. That is why the most important actions tend to sit at the far left and far right of a navigation bar.',
  },
  {
    id: 'tesler',
    law: 'Tesler’s Law',
    url: law('teslers-law'),
    prompt: 'Tesler’s Law, the law of conservation of complexity, says that…',
    options: [
      'any system can be made simple with enough iteration',
      'every system has some complexity that cannot be removed, only moved',
      'complexity grows with the square of the feature count',
      'users prefer complex tools once they have learned them',
    ],
    correct: 1,
    explanation:
      'Some complexity is inherent to the task. The question is who carries it: the product, in design and engineering, or each person who uses it.',
  },
  {
    id: 'von-restorff',
    law: 'Von Restorff Effect',
    url: law('von-restorff-effect'),
    prompt: 'When several similar objects appear together, which one does the Von Restorff Effect say is remembered?',
    options: ['The first one', 'The largest group', 'The one that differs from the rest', 'The one nearest the centre'],
    correct: 2,
    explanation:
      'Also called the isolation effect. Making one thing distinct draws attention to it, but use it sparingly, and never rely on colour alone to do it.',
  },
  {
    id: 'zeigarnik',
    law: 'Zeigarnik Effect',
    url: law('zeigarnik-effect'),
    prompt: 'What does the Zeigarnik Effect say about unfinished tasks?',
    options: [
      'People forget them faster than finished ones',
      'People remember them better than finished ones',
      'People rate them as more difficult',
      'People avoid starting similar tasks',
    ],
    correct: 1,
    explanation:
      'An interrupted task stays on the mind. A visible sign of what is left, like a progress bar, uses that pull to bring people back.',
  },
  {
    id: 'chunking',
    law: 'Chunking',
    url: law('chunking'),
    prompt: 'What is chunking?',
    options: [
      'Splitting a page across several screens',
      'Breaking information into meaningful groups so it is easier to take in',
      'Loading content in pieces to save bandwidth',
      'Hiding secondary content behind a toggle',
    ],
    correct: 1,
    explanation:
      'Grouped information is easier to scan, understand and recall. A phone number written in blocks is the everyday example.',
  },
  {
    id: 'choice-overload',
    law: 'Choice Overload',
    url: law('choice-overload'),
    prompt: 'What happens under Choice Overload?',
    options: [
      'People feel overwhelmed when given too many options, and may not choose at all',
      'People pick more expensive options when given many',
      'People choose faster as options increase',
      'People stop noticing options they have seen before',
    ],
    correct: 0,
    explanation:
      'Too much to compare makes deciding harder and less satisfying. Filters, comparisons and a sensible default help people get to a choice.',
  },
  {
    id: 'flow',
    law: 'Flow',
    url: law('flow'),
    prompt: 'Flow is a state of full, energised focus. What balance brings it about?',
    options: [
      'Novelty against familiarity',
      'The difficulty of the task against the skill of the person',
      'Speed against accuracy',
      'Reward against effort',
    ],
    correct: 1,
    explanation:
      'Too hard and people are frustrated; too easy and they are bored. Good feedback and few interruptions help keep someone in between.',
  },
  {
    id: 'peak-end',
    law: 'Peak-End Rule',
    url: law('peak-end-rule'),
    prompt: 'According to the Peak-End Rule, how do people judge an experience afterwards?',
    options: [
      'By averaging every moment of it',
      'By how long it lasted',
      'By how they felt at its most intense point and at its end',
      'By how it began',
    ],
    correct: 2,
    explanation:
      'Memory keeps the peak and the ending, not the average. So the last step of a journey deserves as much care as the first. You have just reached the top of this one.',
  },
];

const byId = new Map(questions.map((question) => [question.id, question]));

export function questionById(id: string): Question {
  const question = byId.get(id);
  if (!question) throw new Error(`No trivia question with id "${id}"`);
  return question;
}
