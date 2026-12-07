import hero from '../assets/flux/hero.jpg'
import landscape from '../assets/flux/landscape.jpg'
import f1 from '../assets/flux/video/f1.mp4'
import f2 from '../assets/flux/video/f2.mp4'
import f3 from '../assets/flux/video/f3.mp4'
import f4 from '../assets/flux/video/f4.mp4'
import f5 from '../assets/flux/video/f5.mp4'
import f6 from '../assets/flux/video/f6.mp4'

export const IMAGES = { hero, landscape }

export const SECTIONS = [
  { id: 'overview', label: 'Overview' },
  { id: 'problem', label: 'Problem' },
  { id: 'research', label: 'Research' },
  { id: 'design-process', label: 'Design Process' },
  { id: 'reflection', label: 'Reflection' },
]

export const META = [
  { label: 'Role', values: ['Research', 'Information Architecture', 'UI Design', 'Prototype'] },
  { label: 'Timeline', values: ['Feb - Apr 2025'] },
  { label: 'Type', values: ['Personal project'] },
  { label: 'Surfaces', values: ['Web platform'] },
]

/* Four frictions, from interviews with eight remote professionals. */
export const FRICTIONS = [
  {
    n: '01',
    title: 'Scattered comms = mental fatigue',
    body: 'Juggling separate platforms for chat, meetings and task updates drains focus and makes it easy to miss something important.',
  },
  {
    n: '02',
    title: 'Timezones = constant friction',
    body: 'Scheduling across time zones causes delays and misunderstandings, and updates get missed or answered late.',
  },
  {
    n: '03',
    title: 'Threads get long = threads get lost',
    body: 'In most tools, threads get unwieldy over time. It gets hard to trace decisions, find context, or bring someone new up to speed.',
  },
  {
    n: '04',
    title: 'AI, if transparent = useful',
    body: 'People wanted summaries and task extraction, but were wary of automation they couldn’t see into or control.',
  },
]

export const VALUES = [
  {
    n: 'Value 01',
    title: 'Clarity',
    body: 'Cut through scattered tools and noise. Surface what matters first.',
  },
  {
    n: 'Value 02',
    title: 'Connection',
    body: 'Make async feel human across time zones, threads, and screens.',
  },
  {
    n: 'Value 03',
    title: 'Control',
    body: 'Keep the human in the loop. AI assists; people decide.',
  },
]

export const PAGES = [
  {
    n: '01',
    title: 'Dashboard',
    body: 'The home base, showing what’s happening across channels, meetings and notes.',
  },
  {
    n: '02',
    title: 'Channels',
    body: 'Async conversations, with threads, tags and filters.',
  },
  {
    n: '03',
    title: 'Meetings',
    body: 'Scheduling, who’s attending, and a summary after the call.',
  },
  {
    n: '04',
    title: 'Notes',
    body: 'Meeting outcomes in one place, linked to their threads and action items.',
  },
]

/* Six interactions, each with its own recording. */
export const FEATURES = [
  {
    n: '01',
    area: 'AI-summarized thread',
    title: 'Show summary, in one tap.',
    body: 'When a discussion gets long, tap “Show Summary” for a short recap of the key points. The full thread stays right where it was.',
    clip: f1,
  },
  {
    n: '02',
    area: 'Update thread status',
    title: 'Move work forward without writing a recap.',
    body: 'Set a thread’s status (Open, In review, Resolved) so everyone can see where a conversation stands without scrolling back.',
    clip: f2,
  },
  {
    n: '03',
    area: 'Contextual note sharing',
    title: 'Quote the doc, not your memory of it.',
    body: 'Highlight something in a doc or note and share it in chat as a clickable reference, so the discussion always links back to the source.',
    clip: f3,
  },
  {
    n: '04',
    area: 'Timezone hover',
    title: 'See their time without doing the math.',
    body: 'Hover over a teammate to see their local time. No converting in your head.',
    clip: f4,
  },
  {
    n: '05',
    area: 'Sync to thread',
    title: 'Pull scattered messages into one thread.',
    body: 'Bring specific chat messages into a thread, so the history lives in one place and context doesn’t get lost across channels.',
    clip: f5,
  },
  {
    n: '06',
    area: 'Meetings to notes',
    title: 'Turn the call into notes you’ll actually use.',
    body: 'The meeting becomes linked, summarized notes with key points and action items, so the record stays close to the conversation.',
    clip: f6,
  },
]
