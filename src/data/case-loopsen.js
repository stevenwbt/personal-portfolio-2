/*
  Loopsen case study content (doc of Dec 2, 2026).

  Visuals that aren't in the repo yet are described by `alt` (and `screens`
  for phone frames): the page draws a neutral placeholder and uses the text
  as its accessible label. The asset checklist in the doc says what goes where.

  TODO(Steven) marks a fact only you know. Fill it in or cut it; don't guess.
*/

/* Loopsen's own colour. Only for product art, the callout dots and the logo. */
export const CITRON = '#D8FF4A'

export const LIVE_URL = 'https://loopsen-prototype.expo.app'

export const SECTIONS = [
  { id: 'overview', label: 'Overview' },
  { id: 'problem', label: 'Problem' },
  { id: 'research', label: 'Research' },
  { id: 'principles', label: 'Principles' },
  { id: 'solution', label: 'The Solution' },
  { id: 'ai', label: 'Designing the AI' },
  { id: 'build', label: 'Building It' },
  { id: 'testing', label: 'Testing' },
  { id: 'outcomes', label: 'Outcomes' },
]

export const META = [
  {
    label: 'Role',
    values: ['Product Design', 'Research', 'AI Behavior', 'Coded Prototype'],
  },
  { label: 'Timeline', values: ['Oct - Dec 2026'] },
  { label: 'Team', values: ['Solo'] },
  {
    label: 'Tools',
    values: ['Figma', 'Mobbin MCP', 'Claude API', 'Expo', 'Cursor', 'Claude Code'],
  },
]

export const HERO_ALT =
  'Three Loopsen phones, Listening, Here’s what we heard, and Friday’s Home, beside the Loopsen wordmark'

/* The problem, from each side of the table. */
export const PROBLEM_SIDES = [
  {
    label: 'For the user',
    title: 'Tasks are saved but the context is lost.',
    body: [
      'To-do apps remember tasks, not thoughts.',
      'People waste time reconstructing context instead of picking up where they left off.',
    ],
  },
  {
    label: 'For the business',
    title: 'Easy to adopt, harder to retain.',
    body: [
      'Productivity shouldn’t feel like another task.',
      'Retention depends on making capture effortless and returning worthwhile.',
    ],
  },
]

export const HMW = 'How might we let people close the day without losing their place?'

export const HEARD = [
  {
    n: '01',
    title: 'People are too lazy to organize at night.',
    body: 'They’ll talk, but they won’t tag, sort, or fill in fields when they’re tired.',
  },
  {
    n: '02',
    title: 'Work and life naturally overlap.',
    body: 'People jump between work updates and personal reminders. They don’t always separate their thoughts into neat categories.',
  },
  {
    n: '03',
    title: 'Not everything needs attention tomorrow.',
    body: 'Some tasks need to be revisited the next day, while others can wait. People need the flexibility to decide when.',
  },
  {
    n: '04',
    title: 'Reflection feels valuable, but writing takes effort.',
    body: '“I’ve been thinking about reflecting on my work, but I’m too lazy to write it, and docs get so cluttered.”',
  },
]

export const PRINCIPLES = [
  {
    n: '01',
    title: 'Keep the why',
    body: 'Loopsen preserves the context, not only the what.',
  },
  {
    n: '02',
    title: 'Just talk it out',
    body: 'Set up doesn’t take a lot of efforts. Talk and Loopsen will sort them out.',
  },
  {
    n: '03',
    title: 'It’s okay to skip a day',
    body: 'Doesn’t make routine a homework. This would create a better user retention.',
  },
  {
    n: '04',
    title: 'AI suggests and you decide',
    body: 'Same principle across the design and my workflow.',
  },
]

/* Alex's week. Each flow is one moment, with the decisions that shaped it. */
export const FLOWS = [
  {
    n: '01',
    area: 'Thursday, 11 PM',
    title: 'Capturing without organizing.',
    body: 'Alex opens Loopsen for the first time, taps the mic, and talks. The transcript grows upward from the bottom, with the current words in olive. On “Here’s what we heard,” each loop is a card with its next step and a pick-up date.',
    screens: ['Listening', 'Here’s what we heard'],
    alt: 'Recording of the first capture: talking, then the “Here’s what we heard” review',
    decisions: [
      {
        title: 'The AI sorts and the user reviews.',
        body: 'Nothing is saved until Alex taps “Save 3 loops.”',
      },
      {
        title: 'Groceries go to “Also on your mind.”',
        body: 'A quiet read-only list, so they don’t become loops or to-dos.',
      },
    ],
  },
  {
    n: '02',
    area: 'Friday, 9 AM',
    title: 'Picking up.',
    body: 'Home shows today’s loops as cards. One card fills the width, and two or more peek so you know there’s more. Each card opens on “Pick up from here.”',
    screens: ['Home', 'Pick up from here'],
    alt: 'Recording of Friday morning: Home with loop cards, then a card opened on “Pick up from here”',
  },
  {
    n: '03',
    area: 'Friday, 4:12 PM',
    title: 'Updating a loop.',
    body: 'Alex opens a loop, says what changed, reviews, and saves. The update becomes a new version in Update History. To finish a thread, a “Close this loop” toggle sits right under the loop name.',
    screens: ['Loop', 'Update history'],
    alt: 'Recording of an update: a loop with its Close toggle, then Update History',
  },
  {
    n: '04',
    area: 'Friday night',
    title: 'Finding the right loop.',
    body: 'Alex mentions the onboarding work again. The AI recognizes it and marks the card Best match: adds to an existing loop.',
    screens: ['Save this as', 'Pick-up date'],
    alt: 'Close-ups of the “Save this as” sheet with Best match, and the date sheet with its calendar',
    decisions: [
      {
        title: 'Pills are choices, text and icons are actions.',
        body: 'Pills open sheets (type, date). Edit and × do things.',
      },
      {
        title: '“Best match” only appears when the AI is confident.',
        body: 'Otherwise the card defaults to a new loop, because a wrong merge hides your work inside the wrong thread.',
      },
      {
        title: 'Quick picks first.',
        body: 'The date sheet offers Today, Tomorrow, and Next week, with “Pick a date” opening a calendar in the same sheet.',
      },
    ],
  },
  {
    n: '05',
    area: 'Monday',
    title: 'The week’s shape.',
    body: 'My Loops shows a month calendar. Filled olive dots are open loops and hollow grey dots are closed ones. The loops Alex pushed to Monday are waiting there.',
    screens: ['My Loops'],
    alt: 'Recording of My Loops: a month calendar with open and closed loop dots',
  },
]

export const AI_RULES = [
  {
    wanted: 'Keep the why',
    told: 'Write down the reasoning, not only the task. Skip checkboxes and guilt-trippy words.',
  },
  {
    wanted: 'Don’t guess the loop',
    told: 'Only add to a loop when it’s very sure. If it isn’t, start a new one.',
  },
  {
    wanted: 'Let them pick the day',
    told: 'Use the day they mention. If there isn’t one, pick the next workday so weekends stay free.',
  },
  {
    wanted: 'Related to-dos stay together',
    told: 'A small to-do that belongs to a loop goes inside it. Errands stay as side notes.',
  },
  {
    wanted: 'Stick to what they said',
    told: 'Only quote what the person actually said, word for word.',
  },
]

export const EVAL_ROUNDS = {
  cols: ['Round', 'What changed', 'Result'],
  rows: [
    ['First pass', 'Original instructions', '10/12 scenarios passed.'],
    [
      'Fix 1',
      'The AI only saw a loop’s first version. I sent the latest pick-up step too and told it how to use it.',
      '12/12 scenarios passed.\n→ 3 runs',
    ],
    [
      'Fix 2',
      'Speech-to-text misheard some words. I added a rule for obvious mishearings and 3 new scenarios to test it.',
      '15/15 scenarios passed.\n→ 3 runs',
    ],
  ],
}

export const STACK = [
  {
    label: 'Stack',
    body: 'Expo (React Native), built in Cursor with Claude Code. Claude Sonnet 5.5 runs through a server route in the app, so the API key never reaches the phone.',
  },
  {
    label: 'Two modes',
    body: 'The public link is the real app: you talk, and Claude sorts it live. My local build has a scripted demo of Alex’s week, with a hidden dev menu for jumping between days.',
  },
]

export const BUILD_CHANGES = [
  'The live transcript now stays near the bottom and grows upward, so your newest words are close to your thumb.',
  'The Saved screen card now matches the Home card, so a loop looks the same everywhere.',
  'Closing a loop became a toggle under its name. You don’t have to write anything to close it.',
]

// TODO(Steven): the App Store row needs "[What you did or plan to do]", and
// the doc asks for real counts (testers who finished a capture, saved loops).
export const TESTING = {
  cols: ['What happened', 'What it told me', 'What I changed'],
  rows: [
    [
      'One tester only talked about how they felt, so the AI correctly returned no cards',
      'The AI was right, but the empty screen looked broken',
      'Rewrote the empty state so it reads as “nothing to pick up” instead of an error',
    ],
    [
      'One tester asked for a personal agent that could act on their loops',
      'People want Loopsen to go past remembering',
      'Logged as a future direction (see What’s next)',
    ],
    [
      'A tester tied it to brag docs and performance reviews',
      'Loops are a record of your work over time',
      'Shaped the “Monthly look back” concept',
    ],
  ],
}

export const TRADE_OFFS = {
  cols: ['Decision', 'What I chose', 'What I gave up', 'Why'],
  rows: [
    [
      'Dates',
      'Pick-up dates that default to tomorrow',
      'Deadlines and overdue alerts',
      'People skip nights. A missed day shouldn’t feel like failure.',
    ],
    [
      'Merging',
      'Suggest “adds to existing” only when confident',
      'Some real matches get offered as new loops',
      'A missed match costs a tap. A wrong merge hides work.',
    ],
    [
      'Side notes',
      'Read-only, clear the next day',
      'Checkboxes, promoting to a loop',
      'Keeps loops focused. If something matters, you add it as a loop yourself.',
    ],
    [
      'Review',
      'Every card reviewed before saving',
      'A fully automatic save',
      'People need to trust what the AI did, especially early on.',
    ],
    [
      'Editing',
      'Inline on the card with Cancel / Done',
      'A separate edit screen',
      'Fewer screens at night, and you keep your place in the list.',
    ],
    [
      'Pills vs actions',
      'Pills open choices, text and icons do actions',
      'A single visual style for everything',
      'People can tell what a tap will do before they tap.',
    ],
  ],
}

export const OUTCOMES = [
  {
    stat: 'Live',
    body: 'A working app anyone can try',
    source: 'loopsen-prototype.expo.app',
  },
  {
    stat: '45 of 45',
    body: 'test situations sorted correctly across three runs, with 0 wrong merges',
    source: 'AI test set',
  },
  {
    stat: '10',
    body: 'testers in round two, which led to a rewritten empty state and two new directions',
    source: 'Testing round 2',
  },
]

export const LEARNINGS = [
  {
    n: '01',
    title: 'With AI, the design includes the instructions.',
    body: 'The prompt decided what users would see, so I designed it like a screen and tested it like one.',
  },
  {
    n: '02',
    title: 'Test the AI with situations, not vibes.',
    body: 'Writing down the right answer first made it obvious when something broke and why.',
  },
  {
    n: '03',
    title: 'Build early when the AI is the product.',
    body: 'Static frames hid the messy cases. The live app showed them in a day.',
  },
  {
    n: '04',
    title: 'Define your words.',
    body: 'People got lost when I said “loop” without explaining it. Now the glossary comes first.',
  },
]

export const NEXT = [
  {
    title: 'Monthly look back',
    body: 'A summary of what you worked on and closed, ready for a brag doc or performance review.',
  },
  {
    title: 'Ask your loops',
    body: 'Ask questions like “what was blocking the onboarding work?” and get answers from your own history.',
  },
  {
    title: 'Ship to TestFlight',
    body: 'Let testers use it on their own phones for a week, and see whether they come back on their pick-up days.',
  },
]
