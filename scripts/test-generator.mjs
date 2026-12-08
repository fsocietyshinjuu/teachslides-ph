import { generateOfflineDeck } from '../src/lib/offline.js';

const cases = [
  { approach: '5e', language: 'en' },
  { approach: '4as', language: 'fil' },
  { approach: 'direct', language: 'bilingual' },
  { approach: 'inquiry', language: 'en' },
  { approach: 'differentiated', language: 'fil' },
];

let failures = 0;
for (const item of cases) {
  for (const count of [8, 12, 20]) {
    const deck = generateOfflineDeck({
      topic: 'Photosynthesis and food security',
      subject: 'science',
      gradeLevel: 9,
      quarter: 2,
      slideCount: count,
      language: item.language,
      approach: item.approach,
      includeQuiz: true,
      themeId: 'sampaguita',
      teacherName: 'Juan Dela Cruz',
      schoolName: 'Mabini NHS',
    });
    const problems = [];
    if (deck.slides.length !== count) problems.push(`expected ${count} slides, got ${deck.slides.length}`);
    if (deck.slides[0]?.layout !== 'title') problems.push('first slide is not a title');
    if (deck.slides.at(-1)?.layout !== 'closing') problems.push('last slide is not closing');
    if (!deck.slides.some((slide) => slide.layout === 'summary')) problems.push('no summary slide');
    if (!deck.slides.every((slide) => slide.title && slide.notes)) problems.push('slide missing title or notes');
    if (!deck.slides.some((slide) => slide.layout === 'quiz')) problems.push('quiz toggle did not add a quiz');
    if (new Set(deck.slides.map((slide) => slide.id)).size !== count) problems.push('duplicate ids');
    if (!deck.objectives.length) problems.push('no objectives');
    if (problems.length) {
      failures += 1;
      console.error(`FAIL ${item.approach}/${item.language}/${count}: ${problems.join(', ')}`);
    } else {
      console.log(`ok   ${item.approach.padEnd(14)} ${item.language.padEnd(10)} ${count} slides`);
    }
  }
}

if (failures) {
  console.error(`${failures} generator case(s) failed`);
  process.exit(1);
}
console.log('Offline generator: all cases passed.');
