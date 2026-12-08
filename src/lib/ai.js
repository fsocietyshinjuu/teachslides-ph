import { approachById, languageById, subjectById } from './curriculum.js';
import { uid } from './utils.js';

const LAYOUTS = new Set([
  'title',
  'objectives',
  'section',
  'content',
  'activity',
  'assessment',
  'summary',
  'quiz',
  'quote',
  'closing',
]);

const LAYOUT_ALIASES = {
  intro: 'title',
  introduction: 'title',
  cover: 'title',
  goals: 'objectives',
  objective: 'objectives',
  outcomes: 'objectives',
  divider: 'section',
  concept: 'content',
  lecture: 'content',
  discussion: 'content',
  exercise: 'activity',
  practice: 'activity',
  evaluation: 'assessment',
  check: 'assessment',
  takeaways: 'summary',
  recap: 'summary',
  question: 'quiz',
  thankyou: 'closing',
  end: 'closing',
  conclusion: 'closing',
};

function cleanText(value, max = 400) {
  let text = String(value ?? '')
    .replace(/\r/g, '')
    .replace(/\*\*|__/g, '')
    .replace(/^\s*#{1,6}\s*/, '')
    .replace(/^\s*[•▪◦]\s*/, '')
    .replace(/^\s*[-*]\s+/, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (text.length > max) text = `${text.slice(0, max - 1).trim()}…`;
  return text;
}

function cleanBullet(value, layout) {
  let text = cleanText(value, 260);
  if (layout === 'quiz') text = text.replace(/^\s*[A-Da-d][.)]\s*/, '');
  return text;
}

function toArray(value) {
  if (Array.isArray(value)) return value;
  if (typeof value === 'string') {
    return value
      .split(/\n+/)
      .map((line) => line.trim())
      .filter(Boolean);
  }
  return [];
}

function normalizeLayout(value) {
  const key = String(value || '').toLowerCase().trim();
  if (LAYOUTS.has(key)) return key;
  return LAYOUT_ALIASES[key] || 'content';
}

export function normalizeSlide(raw, index, ctx = {}) {
  const source = raw && typeof raw === 'object' ? raw : { title: raw };
  const layout = normalizeLayout(source.layout || source.type);
  const bullets = toArray(source.bullets ?? source.points ?? source.content)
    .map((item) => cleanBullet(item?.text ?? item, layout))
    .filter(Boolean)
    .slice(0, 8);

  let title = cleanText(source.title ?? source.heading ?? source.question, 160);
  let subtitle = cleanText(source.subtitle ?? source.lead ?? source.kicker, 220);

  if (!title && bullets.length) {
    title = bullets.shift();
  }
  if (!title) title = layout === 'closing' ? 'Salamat!' : `Slide ${index + 1}`;

  let notes = cleanText(source.notes ?? source.teacherNotes ?? source.speakerNotes, 1600);
  if (layout === 'quiz') {
    const answer = cleanText(source.answer ?? source.correctAnswer, 300);
    const explanation = cleanText(source.explanation, 500);
    const answerLine = [answer && `Answer: ${answer}`, explanation].filter(Boolean).join(' — ');
    if (answerLine && !notes.includes(answerLine)) {
      notes = notes ? `${notes}\n\n${answerLine}` : answerLine;
    }
  }

  return {
    id: source.id && /^[a-zA-Z0-9-]{6,}$/.test(String(source.id)) ? String(source.id) : uid(),
    layout,
    title,
    subtitle,
    bullets,
    notes,
    ...(ctx.approachLabel ? { approach: ctx.approachLabel } : {}),
  };
}

function normalizeQuizSlide(quiz, index) {
  const options = toArray(quiz?.options ?? quiz?.choices).map((item) => cleanText(item, 180));
  const answerIndex = Number(quiz?.answer);
  const answerLetter = Number.isInteger(answerIndex) && answerIndex >= 0 && answerIndex < 26
    ? String.fromCharCode(65 + answerIndex)
    : '';
  const answerText = answerLetter || cleanText(quiz?.answer ?? quiz?.correctAnswer, 240);
  const explanation = cleanText(quiz?.explanation, 500);
  const notes = [
    answerText && `Answer: ${answerText}`,
    explanation,
  ].filter(Boolean).join(' — ');
  return {
    id: uid(),
    layout: 'quiz',
    title: cleanText(quiz?.question ?? quiz?.prompt ?? `Quick check ${index + 1}`, 200),
    subtitle: 'Quick check • Choose one',
    bullets: options.slice(0, 6),
    notes: notes || 'Ask learners to justify their answer before revealing the correct one.',
  };
}

export function normalizeDeck(rawInput, ctx = {}) {
  const raw = rawInput?.deck && !rawInput.slides ? rawInput.deck : rawInput;
  if (!raw || typeof raw !== 'object') {
    throw new Error('The AI response was not a presentation object.');
  }

  let slideSource = toArray(raw.slides);
  if (!slideSource.length && Array.isArray(raw.presentation)) slideSource = raw.presentation;
  if (!slideSource.length) {
    throw new Error('The AI response did not include any slides.');
  }

  const slides = slideSource
    .slice(0, 30)
    .map((item, index) => normalizeSlide(item, index, {
      approachLabel: approachById(ctx.approach).short,
    }));

  const hasQuiz = slides.some((slide) => slide.layout === 'quiz');
  if (!hasQuiz && Array.isArray(raw.quiz) && raw.quiz.length) {
    const quizSlides = raw.quiz.slice(0, 2).map(normalizeQuizSlide);
    const summaryIndex = slides.findIndex((slide) => slide.layout === 'summary');
    const insertAt = summaryIndex === -1 ? Math.max(1, slides.length - 1) : summaryIndex;
    slides.splice(insertAt, 0, ...quizSlides);
  }

  const objectivesSlide = slides.find((slide) => slide.layout === 'objectives');
  const objectives = toArray(raw.objectives)
    .map((item) => cleanText(item, 220))
    .filter(Boolean)
    .slice(0, 6);

  const now = new Date().toISOString();
  const subject = subjectById(ctx.subject);
  const approach = approachById(ctx.approach);
  const language = languageById(ctx.language);

  return {
    id: uid(),
    title: cleanText(raw.title ?? ctx.topic, 140) || ctx.topic || 'Untitled lesson',
    subtitle: cleanText(raw.subtitle ?? '', 220),
    subject: subject.id,
    subjectLabel: subject.label,
    gradeLevel: Number(ctx.gradeLevel) || 10,
    quarter: Number(ctx.quarter) || 1,
    language: language.id,
    approach: approach.id,
    approachLabel: approach.name,
    themeId: ctx.themeId || 'sampaguita',
    objectives: objectives.length ? objectives : (objectivesSlide?.bullets || []),
    competencies: String(ctx.competencies || '').trim(),
    slides,
    source: ctx.source || 'ai',
    model: ctx.model || '',
    meta: {
      teacherName: ctx.teacherName || '',
      schoolName: ctx.schoolName || '',
      region: ctx.region || '',
      topic: ctx.topic || '',
    },
    createdAt: now,
    updatedAt: now,
  };
}

export async function generateWithAI(input) {
  if (!window.teach?.ai?.generate) {
    throw new Error('The AI bridge is unavailable. Restart TeachSlides and try again.');
  }
  const response = await window.teach.ai.generate(input);
  if (!response?.ok) {
    throw new Error(response?.error || 'The AI provider did not return a deck.');
  }
  return normalizeDeck(response.deck, {
    ...input,
    source: 'ai',
    model: response.model || '',
    teacherName: input.teacherName,
    schoolName: input.schoolName,
    region: input.region,
  });
}

export async function rewriteSlideWithAI({ deck, slide, mode }) {
  const response = await window.teach.ai.rewrite({
    mode,
    slide,
    context: {
      topic: deck.title,
      subject: deck.subjectLabel,
      gradeLevel: deck.gradeLevel,
      language: deck.language,
      approach: deck.approachLabel,
    },
  });
  if (!response?.ok) throw new Error(response?.error || 'The AI rewrite failed.');
  const rewritten = normalizeSlide(response.slide, 0, { approachLabel: deck.approachLabel });
  return { ...rewritten, id: slide.id };
}

export const REWRITE_MODES = [
  { id: 'simplify', label: 'Make it simpler' },
  { id: 'example', label: 'Add a PH example' },
  { id: 'shorter', label: 'Shorten the text' },
  { id: 'filipino', label: 'Translate to Filipino' },
  { id: 'deepen', label: 'Add depth' },
];
