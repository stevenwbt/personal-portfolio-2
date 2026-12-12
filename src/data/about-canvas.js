/*
  A Study of Sté: the words and facts behind the About wall (AboutCanvas.jsx).

  Everything factual here is taken from what the site already says, with its
  source noted beside it, so nothing on the wall is invented. Where the site
  doesn't say (a start date, a month), the entry says so too, and the
  timeline draws it as uncertain rather than guessing.
*/

export const EMAIL = 'tostevenheng@gmail.com' // Luckruns page, "Contact me"

/* ── 01 Introduction ── */
export const HELLO = {
  kicker: 'A study of Sté',
  lines: ['I’m drawn to the little things', 'people don’t always notice,', 'but always feel.'],
  copy: [
    'I find myself somewhere between design, tech, and human behavior.',
    'I like understanding how things work, questioning why they work that way, and making them feel a little more right. I enjoy getting my hands dirty with code just as much as I enjoy designing.',
  ],
}

/* ── 02 Perspectives ──
   One set of facts, three ways in. The essentials (below) stay put
   whichever is chosen. */
export const PERSPECTIVES = [
  {
    id: 'curious',
    label: 'Just curious',
    heading: 'Off the clock',
    text: [
      'Outside of design, I make perfumes, record song covers, and play racket sports. I love horror and thriller movies, and I’m always trying my best to get a full eight hours of sleep.',
      'Lately, I’ve been exploring motion design, becoming more fluent with AI, and writing and producing my own songs. I’m also in the process of building my own fragrance label.',
    ],
    figure: 'night',
  },
  {
    id: 'hiring',
    label: 'Hiring me',
    heading: 'A little about my journey.',
    text: [
      'I’m a product designer from Indonesia, currently based in Seattle. I studied Informatics and Psychology at the University of Washington, where I grew interested in the relationship between technology and human behavior.',
      'I’ve designed enrollment experiences at Delta Dental, explored AI-powered security workflows through a capstone with Google, and taught as a TA at the UW Information School.',
      'I’m particularly drawn to ambiguous problems, complex systems, and human-AI interaction. Lately, I’ve been exploring how AI can help us build faster without losing the craft that makes things worth using.',
    ],
    figure: 'google',
  },
  {
    id: 'working',
    label: 'Working with me',
    heading: 'I like figuring things out together.',
    text: [
      'I enjoy bringing people into the process early, sharing unfinished ideas, and asking questions that sometimes challenge my own assumptions.',
      'I like getting into the technical details with engineers just as much as I enjoy discussing the bigger picture with PMs. I’m a big believer in making things tangible early, whether that’s through a quick sketch, a prototype, or a few lines of code.',
      'I appreciate honest feedback, people who are curious, and teams that care about the little things. I don’t mind being wrong if it gets us somewhere better.',
    ],
    figure: 'huddle',
  },
]

export const ESSENTIALS = [
  { k: 'Name', v: 'Steven Heng (Sté)' },
  { k: 'Based', v: 'Seattle, WA' },
  { k: 'From', v: 'Indonesia' },
  { k: 'Studied', v: 'Informatics @ UW, Graduated 2026' },
  { k: 'Focus', v: 'Product design, human–AI interaction, complex systems' },
]

/* ── 03 How I think ── */
export const PRINCIPLES = {
  clarity: {
    tag: 'Principle 01',
    name: 'Engineering clarity',
    line: 'Complexity rarely goes away. It gets organized until it can be read.',
  },
  speed: {
    tag: 'Principle 02',
    name: 'Moving fast, with intention',
    line: 'Rough while change is cheap, so the expensive decisions are made late and on purpose.',
  },
  details: {
    tag: 'Principle 03',
    name: 'Minding the little things',
    line: 'Most details go unnoticed when they’re right. That’s the point.',
  },
}

/* ── Jakarta and Seattle, for the Meridian (not on the wall for now) ── */
export const PLACES = {
  jakarta: { name: 'Jakarta', lat: -6.2088, lon: 106.8456, tz: 'Asia/Jakarta' },
  seattle: { name: 'Seattle', lat: 47.6062, lon: -122.3321, tz: 'America/Los_Angeles' },
}
/* ── 05 Experience ──
   `from` / `to` are [year, month] (month 1–12), only as precise as the
   site or résumé states them: a year alone spans that year, and a start
   that isn't stated anywhere is left null (the bar fades in rather than
   guessing). `when` is the date as written in the preview. `type` says
   what kind of engagement it was, when its name alone would mislead. */
export const TRACKS = [
  { id: 'education', name: 'Education' },
  { id: 'design', name: 'Product design' },
  { id: 'teaching', name: 'Teaching' },
]

export const AXIS = { from: 2024, to: 2027 }

export const EXPERIENCE = [
  {
    key: 'uw',
    track: 'education',
    org: 'University of Washington',
    role: 'Informatics + Psychology',
    when: 'Graduated June 2026',
    from: null, // the start isn't stated on the site
    to: [2026, 6],
    line: 'Studied human-computer interaction, cognition, and human behavior, exploring how technology can better serve the people who use it.',
  },
  {
    key: 'januity',
    track: 'design',
    org: 'Januity',
    role: 'Product Development Intern',
    when: '2024',
    from: [2024, 1],
    to: [2024, 12],
    line: 'Designed digital healthcare experiences across mobile, web, and self-service kiosks, making clinical workflows easier for patients and healthcare providers.',
  },
  {
    key: 'google',
    track: 'design',
    org: 'Google',
    role: 'Product Designer & Product Engineer',
    type: 'Capstone project in collaboration with Google',
    when: 'January–June 2025',
    from: [2025, 1],
    to: [2025, 6],
    line: 'Designed and developed AI-powered workflows to automate Android security patching while keeping engineers informed and in control throughout the process.',
    href: '/work/google-android-security',
  },
  {
    key: 'delta',
    track: 'design',
    org: 'Delta Dental',
    role: 'UX Design Intern',
    when: 'Summer 2025',
    from: [2025, 6],
    to: [2025, 8],
    line: 'Redesigned enrollment experiences for brokers and employers, simplifying complex workflows and contributing to a more consistent design system.',
    href: '/work/delta-dental',
  },
  {
    key: 'ta',
    track: 'teaching',
    org: 'UW Information School',
    role: 'Teaching Assistant',
    when: '2025–2026',
    from: [2025, 1],
    to: [2026, 12],
    line: 'Supported students in developing their design and technical skills through hands-on labs, design critiques, and project feedback.',
  },
]

/* ── 06 Outside the pixels ── */
export const FEEL = 'I like making experiences people can feel, even when they can’t explain why.'

/* The words under the thesis in 04, keyed by the wall object that shows
   them (AboutCanvas.jsx, kind 'interest'). */
export const INTERESTS = {
  'interests-intro': {
    text: [
      'When I get into something, I really get into it. I started playing badminton at nine and almost pursued professional training. I started taking singing lessons at twelve, and these days, you’ll find me singing in front of my microphone or in the shower. Three years ago, I took my first perfumery class and have been making fragrances ever since. Now, I’m writing and producing my own songs and building my own fragrance label.',
    ],
  },
}

/* The music specimen. Point `src` at an audio file (imported, or under
   /public) and the wall draws its real waveform and plays it; until then
   the line stays flat, honestly. */
export const SPECIMEN = {
  title: 'Untitled demo',
  credit: 'Written and produced by Sté',
  src: null,
}
