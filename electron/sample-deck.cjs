const now = new Date().toISOString();

module.exports = {
  id: 'sample-climate-change-01',
  title: 'Climate Change and Our Community',
  subtitle: 'Grade 10 • Quarter 3 • Science',
  subject: 'science',
  subjectLabel: 'Science',
  gradeLevel: 10,
  quarter: 3,
  language: 'en',
  approach: '5e',
  approachLabel: '5E Inquiry',
  themeId: 'sampaguita',
  competencies:
    'Explain how human activities and natural processes contribute to climate change, and describe its effects on Philippine communities.',
  objectives: [
    'Explain the greenhouse effect and how human activities strengthen it.',
    'Describe three observable effects of climate change in the Philippines.',
    'Propose one evidence-based action that a school or barangay can take.',
  ],
  slides: [
    {
      id: 'sample-slide-01',
      layout: 'title',
      title: 'Climate Change and Our Community',
      subtitle: 'A Grade 10 Science lesson • Quarter 3',
      bullets: [],
      notes:
        'Welcome the class. Ask: “What weather event do you remember from the past year?” Take two quick answers, then explain that today we will connect global climate science to local experience. (3 min)',
    },
    {
      id: 'sample-slide-02',
      layout: 'objectives',
      title: 'Learning Objectives',
      subtitle: 'At the end of this lesson, learners can:',
      bullets: [
        'Explain the greenhouse effect and how human activities strengthen it.',
        'Describe three observable effects of climate change in the Philippines.',
        'Propose one evidence-based action that a school or barangay can take.',
      ],
      notes:
        'Read the objectives aloud. Ask learners to rate their confidence from 1 to 3. Tell them the exit task will ask for one action with a reason, not just a slogan. (3 min)',
    },
    {
      id: 'sample-slide-03',
      layout: 'section',
      title: 'Engage',
      subtitle: 'Start with what learners have lived through.',
      bullets: [],
      notes:
        'Transition slide. Say: “Before we look at diagrams, let us start with our own experience.” Give a 10-second stretch break before the activity. (1 min)',
    },
    {
      id: 'sample-slide-04',
      layout: 'activity',
      title: 'Typhoon stories: what changed?',
      subtitle: 'Pairs • 4 minutes • One observation and one question',
      bullets: [
        'Think of a strong rain or typhoon your family experienced.',
        'What changed in your barangay before, during, or after it?',
        'Write one observation and one question you still have.',
        'Be ready to share without using anyone’s private story.',
      ],
      notes:
        'Protect learners’ privacy: invite volunteers rather than requiring personal stories. Record observations on the board under three headings: water, land, and people. Look for early ideas about flooding, landslides, heat, and disrupted school days. (7 min)',
    },
    {
      id: 'sample-slide-05',
      layout: 'content',
      title: 'The big idea: a warmer planet, local impacts',
      subtitle: 'Global processes show up in local lives.',
      bullets: [
        'Greenhouse gases in the atmosphere trap heat and keep Earth warm enough for life.',
        'Burning fossil fuels, deforestation, and some farming practices add more greenhouse gases.',
        'More trapped heat changes rainfall, sea level, ocean temperature, and extreme weather.',
        'The Philippines is highly exposed because of its location, coasts, and dependence on agriculture.',
      ],
      notes:
        'Clarify the difference between weather (today) and climate (long-term patterns). Use a blanket analogy for the greenhouse effect, then remove the blanket idea: the problem is thickening the blanket, not the blanket itself. Ask: “Which human activities in our community add to the blanket?” (7 min)',
    },
    {
      id: 'sample-slide-06',
      layout: 'content',
      title: 'How the system responds',
      subtitle: 'Three connected mechanisms.',
      bullets: [
        'Warmer air holds more moisture, so heavy rainfall can become more intense.',
        'Warmer oceans can fuel stronger tropical cyclones and coral bleaching.',
        'Melting ice and expanding warm water raise sea levels, threatening coastal barangays.',
        'These changes interact: a typhoon can combine storm surge, flooding, and landslides.',
      ],
      notes:
        'Draw a simple systems diagram with three boxes: atmosphere, ocean, land. Add arrows for heat and water. Ask learners to predict one consequence of warming the ocean. Correct the misconception that climate change only means “hotter days.” (7 min)',
    },
    {
      id: 'sample-slide-07',
      layout: 'activity',
      title: 'Map the impact',
      subtitle: 'Groups of four • 8 minutes • One community map',
      bullets: [
        'Choose one local area: coastal, lowland, upland, or urban.',
        'Mark three places that could be affected by flooding, heat, or landslides.',
        'Identify one group that would need extra support, such as farmers, fisherfolk, or learners.',
        'Prepare a 1-minute report: impact, evidence, and one response.',
      ],
      notes:
        'Provide a blank barangay sketch or let groups draw their own. Circulate and ask: “What evidence would show this impact is getting worse?” After reports, compare which groups face overlapping risks. (12 min)',
    },
    {
      id: 'sample-slide-08',
      layout: 'content',
      title: 'Evidence we can observe in the Philippines',
      subtitle: 'Look for patterns, not single events.',
      bullets: [
        'Coastal communities report more frequent flooding during high tides and storms.',
        'Coral reefs show bleaching when ocean temperatures stay unusually high.',
        'Farmers face changing planting seasons and more unpredictable rainfall.',
        'Cities experience stronger heat, especially where there are few trees.',
      ],
      notes:
        'Emphasize that one typhoon is not proof of climate change; scientists look at long-term patterns and multiple lines of evidence. Ask learners which evidence they could safely collect in their own barangay, such as flood marks, tree cover, or school heat observations. (8 min)',
    },
    {
      id: 'sample-slide-09',
      layout: 'quiz',
      title: 'Which statement best explains the greenhouse effect?',
      subtitle: 'Quick check • Choose one',
      bullets: [
        'Earth’s atmosphere blocks all heat from escaping.',
        'Certain gases trap some heat, keeping Earth warm enough for life.',
        'Greenhouse gases are only produced by volcanoes.',
        'The ozone layer is the same thing as the greenhouse effect.',
      ],
      notes:
        'Answer: B. Ask two learners to explain why A is too absolute and why C is inaccurate. Common misconception: the greenhouse effect is entirely harmful; without it, Earth would be much colder. What matters is the human-caused strengthening. (4 min)',
    },
    {
      id: 'sample-slide-10',
      layout: 'assessment',
      title: 'Check for understanding',
      subtitle: 'Answer on a half-sheet of paper. (6 minutes)',
      bullets: [
        'Explain the greenhouse effect in your own words using a diagram or analogy.',
        'Describe one impact on a Philippine community and the evidence behind it.',
        'Propose one school or barangay action. State the reason and the evidence.',
        'Name one question you still have about climate change.',
      ],
      notes:
        'Rubric: 3 points = accurate explanation + local impact + justified action; 2 points = two of three; 1 point = partial understanding. Look for learners who confuse weather with climate. Use the final question to plan the next lesson. (8 min)',
    },
    {
      id: 'sample-slide-11',
      layout: 'summary',
      title: 'Key Takeaways',
      subtitle: 'Connect the science to the next action.',
      bullets: [
        'The greenhouse effect is natural; human activities strengthen it.',
        'Climate change appears as connected changes in water, land, oceans, and weather.',
        'Local evidence and clear reasoning matter more than scary stories.',
        'Small, sustained actions can reduce risk and help communities adapt.',
      ],
      notes:
        'Use the 3–2–1 routine: three things learned, two pieces of evidence, one action the class could try. Collect exit slips and display one strong action on the bulletin board next meeting. (5 min)',
    },
    {
      id: 'sample-slide-12',
      layout: 'closing',
      title: 'Salamat!',
      subtitle: 'Science helps us protect the places and people we love.',
      bullets: [],
      notes:
        'Close with a hopeful tone. Assignment: interview one family member about a weather change they noticed and write three sentences connecting it to today’s lesson. Remind learners to verify claims before sharing them online. (3 min)',
    },
  ],
  source: 'sample',
  model: '',
  meta: {
    teacherName: 'Teacher Juan',
    schoolName: 'Sample National High School',
    region: 'Region IV-A CALABARZON',
    topic: 'Climate Change and Our Community',
  },
  createdAt: now,
  updatedAt: now,
};
