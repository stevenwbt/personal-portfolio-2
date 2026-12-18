import run from '../assets/google/vidar-run.mp4'
import runPoster from '../assets/google/vidar-run-poster.jpg'
import review from '../assets/google/vidar-review.mp4'
import reviewPoster from '../assets/google/vidar-review-poster.jpg'
import pipeline from '../assets/google/pipeline.gif'
import pipelineStill from '../assets/google/pipeline-still.jpg'
import bereal from '../assets/google/bereal.jpg'
import hero from '../assets/google/hero.jpg'
import workflow from '../assets/google/workflow.jpg'

export const IMAGES = { hero, bereal, workflow, pipeline, pipelineStill, run, runPoster, review, reviewPoster }

export const SECTIONS = [
  { id: 'overview', label: 'Overview' },
  { id: 'problem', label: 'Problem' },
  { id: 'design-process', label: 'Design Process' },
  { id: 'design', label: 'Design' },
  { id: 'reflection', label: 'Reflection' },
]

export const META = [
  { label: 'Role', values: ['Product Designer', 'Product Engineer', 'LLM Prompting'] },
  { label: 'Timeline', values: ['Jan - Jun 2026'] },
  {
    label: 'Team',
    values: ['Carolyn Chen', 'Enrico Pratama', 'Eugene Wongso', 'Theophila Setiawan'],
  },
  {
    label: 'Skills',
    values: ['Google AI Studio', 'Python (+ Rich)', 'Figma', 'User Research', 'White Paper Report'],
  },
]

export const PROBLEM_STATS = [
  { figure: '30 min', caption: 'Avg. time per patch, manually' },
  { figure: '128x', caption: 'Android downstream versions tested' },
  { figure: '262', caption: 'Merge conflicts evaluated' },
]

export const PIPELINE_STAGES = [
  {
    title: 'Vanir Parser',
    body: 'Turns Vanir reports into structured data the pipeline can work with.',
  },
  {
    title: 'Patch Adopter',
    body: 'Applies the upstream diff for each vulnerability to the downstream Android codebases.',
  },
  {
    title: 'LLM',
    body: 'When a patch fails, the model reads the surrounding code and keeps refining its fix through an agentic workflow.',
  },
  { title: 'Validation', body: 'Builds and tests the result to check the patch is correct.' },
]

/* Spans of a ten-column grid: the first row stops short, the second fills. */
export const METRICS = [
  { title: 'Length metrics', body: 'Characters, tokens, lines', span: 3 },
  { title: 'Edit distance', body: 'Token-level distance', span: 3 },
  {
    title: 'Similarity',
    body: 'Normalized edit similarity, cosine similarity, CodeBERT similarity.',
    span: 5,
  },
  { title: 'Manual handcheck', body: 'Human verification of patch correctness', span: 5 },
]

export const PIVOT = [
  {
    label: 'Primary',
    title: 'A CLI',
    body: 'The same pipeline and the same transparency, inside the terminal engineers already work in. No context switch to get started.',
  },
  {
    label: 'Secondary prototype',
    title: 'The GUI stepper',
    body: 'Kept alongside the CLI, for anyone who would rather see every stage and the whole run laid out visually.',
  },
]
