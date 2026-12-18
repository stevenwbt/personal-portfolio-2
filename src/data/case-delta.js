import hero from '../assets/delta/hero.jpg'
import team from '../assets/delta/team.jpg'
import problems from '../assets/delta/problems.png'

export const IMAGES = { hero, team, problems }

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

export const PHASES = [
  {
    n: '01',
    title: 'Research',
    body: 'Conducted user interviews with my fellow PM intern and synthesized key pain points.',
  },
  {
    n: '02',
    title: 'Ideation',
    body: 'Stepper component, then wireframed the broker and employer flows in mid-fidelity.',
  },
  {
    n: '03',
    title: 'High fidelity',
    body: 'Turned the wireframes to higher fidelity for the whole enrollment flow.',
  },
  {
    n: '04',
    title: 'Usability testing',
    body: 'Tested the prototype and iterated on the biggest friction points.',
  },
  {
    n: '05',
    title: 'Dev handoff',
    body: 'Kept design change logs so the dev team (based in Ireland!) could follow what changed. Also contributed in documenting the new design system.',
  },
]
