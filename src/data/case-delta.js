import hero from '../assets/delta/hero.jpg'
import team from '../assets/delta/team.jpg'

export const IMAGES = { hero, team }

export const SECTIONS = [
  { id: 'overview', label: 'Overview' },
  { id: 'problem', label: 'Problem' },
  { id: 'design-process', label: 'Design Process' },
  { id: 'reflection', label: 'Reflection' },
]

/*
  Colleagues are listed by role, not name — the earlier write-up of this
  project anonymised them, and that's theirs to change, not ours.
*/
export const META = [
  { label: 'Role', values: ['UX Design Intern', 'Research', 'Dev Handoff'] },
  { label: 'Timeline', values: ['Summer 2025'] },
  { label: 'Team', values: ['UX Designer', 'UX Engineer', 'PM Intern', 'UX Researcher'] },
  {
    label: 'Skills',
    values: ['User Research', 'Wireframing', 'Hi-fi Design', 'Usability Testing', 'Figma'],
  },
]

/* The four frictions brokers and employers kept hitting. */
export const FRICTIONS = [
  {
    n: '01',
    title: 'Redundant steps across the flow',
    body: 'Users were asked for the same information in more than one place. With no clear sense of progress, it was hard to tell what was done and what was left.',
  },
  {
    n: '02',
    title: 'No sense of where you are',
    body: "Enrollment is a long chain of decisions. With no visible progress, users couldn't tell where they were or how much was left.",
  },
  {
    n: '03',
    title: 'New products, old structure',
    body: "Ancillary expansion added new product lines to a flow that wasn't built for them. Navigation got confusing, and it was unclear where the paths split between product types.",
  },
  {
    n: '04',
    title: 'Two user types, one unclear path',
    body: 'Brokers and employers come to enrollment with different needs, but they got the same experience. That caused friction for both, for different reasons.',
  },
]

export const PHASES = [
  {
    n: '01',
    title: 'Research',
    body: 'Ran user interviews with the PM intern and found the key pain points, even with our researcher out.',
  },
  {
    n: '02',
    title: 'Ideation',
    body: 'Proposed a stepper component with two designers, then wireframed the broker and employer flows in mid-fi.',
  },
  {
    n: '03',
    title: 'Hi-fi design',
    body: 'Turned the wireframes into high-fidelity designs for the whole enrollment flow.',
  },
  {
    n: '04',
    title: 'Usability testing',
    body: 'Tested the hi-fi prototype and iterated on the biggest friction points.',
  },
  {
    n: '05',
    title: 'Dev handoff',
    body: 'Kept design change logs so the dev team could follow what changed.',
  },
]
