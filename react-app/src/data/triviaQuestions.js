// Laws of UX trivia, one question per calendar day. Source: https://lawsofux.com/
// `answer` is the index of the correct option. A wrong answer still opens the floor.

export const LAWS_OF_UX_URL = 'https://lawsofux.com/'

const triviaQuestions = [
  {
    day: 1,
    law: "Hick's Law",
    question: "What does Hick's Law state about decision-making?",
    options: [
      'More choices speed up decisions',
      'The time to make a decision increases with the number of choices',
      'Decisions are always made in under 2 seconds',
      'Fewer choices lead to worse outcomes',
    ],
    answer: 1,
    explanation:
      'The time it takes to decide grows with the number and complexity of the choices. Trim or stage options when response time matters.',
  },
  {
    day: 2,
    law: "Fitts's Law",
    question: "According to Fitts's Law, what makes a UI target easier to click?",
    options: ['Bright color', 'Larger size and closer proximity', 'Animation', 'High contrast'],
    answer: 1,
    explanation:
      'The time to reach a target depends on its distance and its size. Big, nearby targets are fast; small, distant ones are slow and error-prone.',
  },
  {
    day: 3,
    law: "Jakob's Law",
    question: "Jakob's Law suggests users prefer interfaces that work like...",
    options: [
      'Games they enjoy',
      'Other sites they already know',
      'The most minimal design possible',
      'Their operating system',
    ],
    answer: 1,
    explanation:
      'People spend most of their time on other sites, so they expect yours to work the same way as the ones they already know.',
  },
  {
    day: 4,
    law: "Miller's Law",
    question: "Miller's Law suggests the average person can hold how many items in working memory?",
    options: ['3', '5', '7', '12'],
    answer: 2,
    explanation:
      'About seven, plus or minus two. The practical lesson is to group content into chunks, not to cap every menu at seven items.',
  },
  {
    day: 5,
    law: "Tesler's Law",
    question: "Tesler's Law (the Law of Conservation of Complexity) states that...",
    options: [
      'Complexity can always be eliminated',
      'Every system has inherent complexity that cannot be removed',
      'Users prefer complex interfaces',
      'Simplicity increases load time',
    ],
    answer: 1,
    explanation:
      'Some complexity cannot be designed away. It can only be moved, so the question is who carries it: the system or the person using it.',
  },
  {
    day: 6,
    law: 'Doherty Threshold',
    question:
      'The Doherty Threshold states that productivity soars when a computer responds within how many milliseconds?',
    options: ['100ms', '200ms', '400ms', '1000ms'],
    answer: 2,
    explanation:
      'Under 400ms, neither the person nor the computer is left waiting on the other, and attention holds.',
  },
  {
    day: 7,
    law: 'Aesthetic-Usability Effect',
    question:
      'The Aesthetic-Usability Effect means users often perceive aesthetically pleasing designs as...',
    options: ['Slower', 'More expensive', 'More usable', 'Less accessible'],
    answer: 2,
    explanation:
      'A pleasing design earns goodwill and people forgive small problems. That same goodwill can hide real issues in usability tests.',
  },
  {
    day: 8,
    law: 'Von Restorff Effect',
    question: 'The Von Restorff Effect predicts that...',
    options: [
      'The first item in a list is best remembered',
      'The item that differs from the rest is most likely to be remembered',
      'Colorful items are always remembered',
      'The last item is best remembered',
    ],
    answer: 1,
    explanation:
      'Also called the isolation effect: among similar objects, the one that differs is remembered. Make the key action visually distinct, and only that.',
  },
  {
    day: 9,
    law: "Parkinson's Law",
    question: "Parkinson's Law states that any task will...",
    options: [
      'Take half the time you estimate',
      'Fail if it has more than three steps',
      'Inflate until all of the available time is spent',
      'Get easier each time it is repeated',
    ],
    answer: 2,
    explanation:
      'Work expands to fill the time allowed. Features such as autofill that shorten a task below the expected duration feel noticeably better.',
  },
  {
    day: 10,
    law: "Postel's Law",
    question: "Postel's Law, the robustness principle, advises designers to be...",
    options: [
      'Strict in what you accept and strict in what you send',
      'Liberal in what you accept and conservative in what you send',
      'Conservative in what you accept and liberal in what you send',
      'Indifferent to input formats',
    ],
    answer: 1,
    explanation:
      'Accept varied input from people (formats, spacing, casing) and translate it yourself, while keeping your own output reliable and predictable.',
  },
  {
    day: 11,
    law: 'Peak-End Rule',
    question: 'According to the Peak-End Rule, people judge an experience mostly by...',
    options: [
      'The average of every moment',
      'How long it lasted',
      'How it felt at its most intense point and at its end',
      'The first impression only',
    ],
    answer: 2,
    explanation:
      'Memory keeps the peak and the ending, not the average. Design the most intense moments and the final ones with care.',
  },
  {
    day: 12,
    law: 'Serial Position Effect',
    question: 'The Serial Position Effect says people best remember which items in a series?',
    options: ['The middle items', 'The first and last items', 'Only the longest items', 'Every third item'],
    answer: 1,
    explanation:
      'First and last items stick (primacy and recency). Put the least important items in the middle and key actions at the ends.',
  },
  {
    day: 13,
    law: 'Zeigarnik Effect',
    question:
      'True or false: the Zeigarnik Effect says people remember completed tasks better than uncompleted ones.',
    options: ['True', 'False'],
    answer: 1,
    explanation:
      'False. Unfinished or interrupted tasks are remembered better than finished ones, which is why progress indicators pull people back.',
  },
  {
    day: 14,
    law: 'Law of Proximity',
    question: 'The Law of Proximity says that objects placed near each other tend to be...',
    options: ['Ignored', 'Perceived as a group', 'Seen as more important', 'Read from right to left'],
    answer: 1,
    explanation:
      'Nearness creates grouping. Spacing alone can tell people which things belong together, before any border or label.',
  },
  {
    day: 15,
    law: 'Law of Similarity',
    question: 'Under the Law of Similarity, elements that look alike are perceived as...',
    options: [
      'Decoration',
      'Competing for attention',
      'Related, or part of the same group',
      'Less clickable',
    ],
    answer: 2,
    explanation:
      'Shared color, shape, size, or orientation signals shared meaning or function, even when the elements sit apart.',
  },
  {
    day: 16,
    law: 'Law of Common Region',
    question: 'The Law of Common Region says elements are perceived as a group when they...',
    options: [
      'Share an area with a clearly defined boundary',
      'Use the same typeface',
      'Animate at the same speed',
      'Appear above the fold',
    ],
    answer: 0,
    explanation:
      'A border or a shared background creates a common region, and everything inside it reads as one group.',
  },
  {
    day: 17,
    law: 'Law of Prägnanz',
    question: 'The Law of Prägnanz says people interpret ambiguous or complex images as...',
    options: [
      'The most detailed form available',
      'The simplest form possible',
      'Whatever they saw most recently',
      'A set of unrelated parts',
    ],
    answer: 1,
    explanation:
      'The eye resolves complexity into the simplest shape it can, because that takes the least cognitive effort.',
  },
  {
    day: 18,
    law: 'Goal-Gradient Effect',
    question: 'The Goal-Gradient Effect describes how the tendency to approach a goal...',
    options: [
      'Fades as the goal gets closer',
      'Stays constant from start to finish',
      'Increases with proximity to the goal',
      'Depends only on the size of the reward',
    ],
    answer: 2,
    explanation:
      'The closer people are to finishing, the faster they work toward it. Showing progress, even artificial progress, raises motivation.',
  },
  {
    day: 19,
    law: 'Law of Uniform Connectedness',
    question:
      'True or false: elements that are visually connected are perceived as more related than elements with no connection.',
    options: ['True', 'False'],
    answer: 0,
    explanation:
      'True. Lines, frames, and shared colors that connect elements make them read as related more strongly than unconnected ones.',
  },
  {
    day: 20,
    law: "Occam's Razor",
    question: "Occam's Razor says that among competing hypotheses that predict equally well, you should pick...",
    options: [
      'The newest one',
      'The one with the fewest assumptions',
      'The one that covers the most edge cases',
      'The one with the most supporting data points',
    ],
    answer: 1,
    explanation:
      'Prefer the explanation, or the design, that needs the fewest assumptions. Remove elements until nothing more can go without harming function.',
  },
  {
    day: 21,
    law: 'Pareto Principle',
    question: 'The Pareto Principle states that, for many events, roughly...',
    options: [
      '50% of the effects come from 50% of the causes',
      '80% of the effects come from 20% of the causes',
      '20% of the effects come from 80% of the causes',
      'All effects have a single cause',
    ],
    answer: 1,
    explanation:
      'Inputs and outputs are rarely evenly spread. Focus effort on the small share of work that benefits the most people.',
  },
  {
    day: 22,
    law: 'Paradox of the Active User',
    question: 'The Paradox of the Active User observes that users...',
    options: [
      'Read the manual before anything else',
      'Never read manuals and start using the software immediately',
      'Prefer video tutorials to text',
      'Only learn features from other people',
    ],
    answer: 1,
    explanation:
      'People want to get things done, so they skip the manual even when reading it would save time. Put guidance inside the task itself.',
  },
  {
    day: 23,
    law: 'Chunking',
    question: 'In UX, chunking is the process of...',
    options: [
      'Compressing images so they load faster',
      'Splitting one page across several URLs',
      'Breaking information into pieces and grouping them into a meaningful whole',
      'Removing content that few people read',
    ],
    answer: 2,
    explanation:
      'Grouped, well-separated pieces are easier to scan, understand, and remember than one undivided block.',
  },
  {
    day: 24,
    law: 'Flow',
    question: 'Flow, as Mihály Csíkszentmihályi described it, happens when...',
    options: [
      'A task is far easier than your skill level',
      'A task is far harder than your skill level',
      'The challenge of a task is in balance with your skill',
      'You switch between several tasks at once',
    ],
    answer: 2,
    explanation:
      'Too hard brings frustration and too easy brings boredom. Flow sits between them, with full, energized focus on the activity.',
  },
]

export default triviaQuestions

export const getTrivia = (day) => triviaQuestions.find((q) => q.day === day)
