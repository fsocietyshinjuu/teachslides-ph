export const SUBJECTS = [
  { id: 'science', label: 'Science', short: 'Science' },
  { id: 'math', label: 'Mathematics', short: 'Math' },
  { id: 'english', label: 'English', short: 'English' },
  { id: 'filipino', label: 'Filipino', short: 'Filipino' },
  { id: 'araling-panlipunan', label: 'Araling Panlipunan', short: 'AP' },
  { id: 'tle', label: 'TLE / TVL', short: 'TLE' },
  { id: 'mapeh', label: 'MAPEH', short: 'MAPEH' },
  { id: 'esp', label: 'Edukasyon sa Pagpapakatao', short: 'ESP' },
  { id: 'ict', label: 'ICT / Computer Studies', short: 'ICT' },
  { id: 'research', label: 'Research / Practical Research', short: 'Research' },
  { id: 'other', label: 'Other subject', short: 'Lesson' },
];

export const APPROACHES = [
  {
    id: '5e',
    name: '5E Inquiry',
    short: '5E',
    description: 'Engage, Explore, Explain, Elaborate, Evaluate',
  },
  {
    id: '4as',
    name: "4A's",
    short: "4A's",
    description: 'Activity, Analysis, Abstraction, Application',
  },
  {
    id: 'direct',
    name: 'Direct instruction',
    short: 'Direct',
    description: 'Model it, practice it together, then practice independently',
  },
  {
    id: 'inquiry',
    name: 'Guided inquiry',
    short: 'Inquiry',
    description: 'Start with a question, investigate, then explain',
  },
  {
    id: 'differentiated',
    name: 'Differentiated',
    short: 'Diff.',
    description: 'Mini-lesson plus support, core, and challenge tasks',
  },
];

export const LANGUAGES = [
  { id: 'en', label: 'English', hint: 'All slide text in English.' },
  { id: 'fil', label: 'Filipino', hint: 'All slide text in natural Filipino.' },
  {
    id: 'bilingual',
    label: 'Bilingual',
    hint: 'English slides with Filipino prompts in the teacher notes.',
  },
];

export const GRADE_LEVELS = [7, 8, 9, 10, 11, 12];

export const TERMS = [
  { id: 'term1', label: 'Term 1 (Q1–Q2)', short: 'Term 1' },
  { id: 'term2', label: 'Term 2 (Q3)', short: 'Term 2' },
  { id: 'term3', label: 'Term 3 (Q4)', short: 'Term 3' },
];

export function subjectById(id) {
  return SUBJECTS.find((subject) => subject.id === id) || SUBJECTS[SUBJECTS.length - 1];
}

export function approachById(id) {
  return APPROACHES.find((approach) => approach.id === id) || APPROACHES[0];
}

export function languageById(id) {
  return LANGUAGES.find((language) => language.id === id) || LANGUAGES[2];
}
