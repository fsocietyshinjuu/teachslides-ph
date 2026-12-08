const { getAiConfig } = require('./store.cjs');

const LAYOUTS = [
  'title',
  'objectives',
  'section',
  'content',
  'activity',
  'assessment',
  'summary',
  'quiz',
  'closing',
  'quote',
];

const SYSTEM_PROMPT = `You are "Guro AI", a master Filipino secondary school teacher, instructional designer, and presentation writer inside TeachSlides PH.

CONTEXT
- You write classroom presentations for DepEd Philippines junior and senior high school (Grades 7–12).
- Align with the MATATAG curriculum and Most Essential Learning Competencies (MELCs) when the teacher provides them. Never invent official competency codes. If none are provided, describe the skills in plain language.
- Use Philippine contexts, place names, and examples when they genuinely help learning: barangay life, jeepney routes, sari-sari stores, rice farming, fisherfolk, typhoons, local festivals, and Filipino scientists and heroes.
- Be inclusive, age-appropriate, and respectful. Do not include violent, sexual, partisan-political, or discriminatory content, and do not single out learners by income, family situation, or ability.
- Never fabricate statistics, laws, dates, studies, or quotations. If a number is uncertain, describe the pattern qualitatively instead.
- Write in the requested language. For Filipino, use natural Filipino with English technical terms in parentheses only when necessary.

SLIDE CRAFT
- The title slide names the lesson and includes grade, subject, and quarter context.
- The second slide lists 3–4 measurable learning objectives beginning with observable verbs.
- Each content slide teaches ONE idea, with 3–5 concise bullets (maximum 14 words each) that are readable from the back of the room.
- Include at least one concrete example, one learner activity, and one check for understanding.
- Teacher notes are practical and specific: timing, facilitation moves, expected answers, a common misconception, and one differentiation tip.
- Do not use Markdown formatting inside strings (no **, #, or leading bullet characters). Plain text only.
- The number of slides must be EXACTLY the number requested, including the title and closing slides.
- Use layout "section" sparingly for phase transitions; use "quiz" only for a short multiple-choice check (2–4 options in bullets, correct answer in notes).

OUTPUT
Return ONLY valid JSON. No markdown fences and no commentary. Use this exact shape:
{
  "title": "Lesson title",
  "subtitle": "Grade level • Quarter • Subject",
  "objectives": ["objective 1", "objective 2", "objective 3"],
  "slides": [
    {
      "layout": "title|objectives|section|content|activity|assessment|summary|quiz|closing|quote",
      "title": "Short slide title",
      "subtitle": "Optional one-line lead",
      "bullets": ["Concise point"],
      "notes": "Practical teacher notes with timing and expected answers"
    }
  ]
}`;

const APPROACH_GUIDE = {
  '5e': 'Use the 5E inquiry cycle: Engage, Explore, Explain, Elaborate, Evaluate. Put a section slide before each phase and make learners investigate before you explain.',
  '4as': "Use the 4A's structure: Activity, Analysis, Abstraction, Application. Begin with a hands-on experience, then help learners name the concept.",
  direct:
    'Use explicit direct instruction: Motivation, Lesson Proper with a worked example, Guided Practice, Independent Practice, then Assessment. Model your thinking aloud.',
  inquiry:
    'Use guided inquiry: an essential question, investigation with evidence, analysis, explanation, and extension. The deck should help learners build a claim supported by evidence.',
  differentiated:
    'Use differentiated instruction: a short pre-assessment, a tight mini-lesson, then support, core, and challenge tasks that reach the same objective.',
};

const LANGUAGE_GUIDE = {
  en: 'Write all slide text and teacher notes in clear English.',
  fil: 'Write all slide text and teacher notes in natural Filipino. Keep widely used English technical terms in parentheses only when they help.',
  bilingual:
    'Write slide text in English. In every teacher notes field, add a final line beginning "Sabihin sa Filipino:" with a natural Filipino sentence the teacher can say aloud.',
};

function gradeGuide(grade) {
  const g = Number(grade) || 10;
  if (g <= 8) {
    return 'Grade 7–8: use concrete examples, short sentences, and frequent checks for understanding. Limit new terms to 3–4 per lesson.';
  }
  if (g <= 10) {
    return 'Grade 9–10: emphasize cause and effect, evidence, and application to community issues.';
  }
  return 'Grade 11–12: include analysis, evaluation, real-world application, and age-appropriate academic language.';
}

function normalizeUrl(baseUrl) {
  const value = String(baseUrl || '').trim().replace(/\/+$/, '');
  if (!value) throw new Error('Add a base URL in Settings.');
  if (!/^https?:\/\//i.test(value)) {
    throw new Error('The base URL must start with http:// or https://.');
  }
  return value.endsWith('/chat/completions') ? value : `${value}/chat/completions`;
}

function hostOf(url) {
  try {
    return new URL(url).host;
  } catch {
    return url;
  }
}

function friendlyHttpError(status, payload, config) {
  const detail =
    payload?.error?.message ||
    payload?.message ||
    payload?.error ||
    '';
  if (status === 401 || status === 403) {
    return `The API key was rejected by ${hostOf(config.baseUrl)}. Check your key in Settings.${detail ? ` (${detail})` : ''}`;
  }
  if (status === 404) {
    return `The model or endpoint was not found. Check the base URL and model name.${detail ? ` (${detail})` : ''}`;
  }
  if (status === 429) {
    return `The AI provider is rate-limiting requests. Wait a minute, switch models, or check your provider quota.${detail ? ` (${detail})` : ''}`;
  }
  return `The AI provider returned HTTP ${status}.${detail ? ` ${detail}` : ''}`;
}

async function callChat(config, messages, options = {}) {
  const endpoint = normalizeUrl(config.baseUrl);
  if (!config.model) throw new Error('Add a model name in Settings.');

  const headers = {
    'Content-Type': 'application/json',
  };
  if (config.apiKey) headers.Authorization = `Bearer ${config.apiKey}`;
  if (hostOf(endpoint).includes('openrouter.ai')) {
    headers['HTTP-Referer'] = 'https://github.com/fsocietyshinjuu/teachslides-ph';
    headers['X-Title'] = 'TeachSlides PH';
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), options.timeout || 120000);

  let response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model: config.model,
        messages,
        temperature: options.temperature ?? 0.65,
        max_tokens: options.maxTokens ?? 6000,
      }),
      signal: controller.signal,
    });
  } catch (error) {
    clearTimeout(timeout);
    if (error.name === 'AbortError') {
      throw new Error('The AI request timed out after 2 minutes. Check your connection or try a smaller deck.');
    }
    throw new Error(
      `Could not reach ${hostOf(endpoint)}. Check your internet connection and base URL. (${error.message})`
    );
  } finally {
    clearTimeout(timeout);
  }

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(friendlyHttpError(response.status, payload, config));
  }

  const choice = payload?.choices?.[0];
  let content = choice?.message?.content;
  if (Array.isArray(content)) {
    content = content.map((part) => part?.text || '').join('');
  }
  if (!content && typeof choice?.text === 'string') content = choice.text;

  if (typeof content !== 'string' || !content.trim()) {
    throw new Error('The AI provider returned an empty response. Try another model or provider.');
  }
  return content.trim();
}

function extractJson(text) {
  let value = String(text || '').trim();
  value = value.replace(/^\uFEFF/, '');
  value = value.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '').trim();

  const start = value.indexOf('{');
  const end = value.lastIndexOf('}');
  if (start === -1 || end <= start) {
    throw new Error('The model did not return a JSON object.');
  }
  let candidate = value.slice(start, end + 1);

  try {
    return JSON.parse(candidate);
  } catch {
    candidate = candidate
      .replace(/,\s*([}\]])/g, '$1')
      .replace(/[\u201C\u201D]/g, '"')
      .replace(/[\u2018\u2019]/g, "'");
    try {
      return JSON.parse(candidate);
    } catch (error) {
      throw new Error(`The model returned malformed JSON. (${error.message})`);
    }
  }
}

function buildGenerationMessages(input) {
  const topic = String(input.topic || '').trim();
  if (!topic) throw new Error('Please enter a lesson topic.');
  const count = Math.min(20, Math.max(6, Number(input.slideCount) || 12));
  const languageId = ['en', 'fil', 'bilingual'].includes(input.language) ? input.language : 'en';
  const approach = APPROACH_GUIDE[input.approach] || APPROACH_GUIDE['5e'];
  const grade = Number(input.gradeLevel) || 10;
  const quarter = Number(input.quarter) || 1;

  const context = [
    `Lesson topic: ${topic}`,
    `Subject: ${input.subjectLabel || input.subject || 'Secondary school subject'}`,
    `Grade level: ${grade}`,
    `Quarter: ${quarter}`,
    `Language: ${languageId}`,
    `Teaching approach: ${approach}`,
    `Requested number of slides: ${count} (exact)`,
    `Include a short quiz: ${input.includeQuiz ? 'yes — include one or two quiz slides' : 'no'}`,
    input.competencies ? `Learning competency or curriculum note from the teacher: ${input.competencies}` : '',
    input.teacherName ? `Teacher: ${input.teacherName}` : '',
    input.schoolName ? `School: ${input.schoolName}` : '',
    input.region ? `Region/Division: ${input.region}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const userPrompt = `Create a classroom-ready presentation using the details below.

${context}

Writing directions:
- ${LANGUAGE_GUIDE[languageId]}
- ${gradeGuide(grade)}
- ${approach}
- Start with layout "title" and end with layout "closing". Slide 2 must be "objectives".
- Use "content" for teaching slides, "activity" for learner tasks, "assessment" for formative checks, "summary" for takeaways, and "section" for phase transitions.
- Include local, realistic examples. No invented statistics or citations.
- Teacher notes must include timing, expected answers, one misconception, and one differentiation tip where relevant.
- Produce exactly ${count} slides in the slides array.

Return only the JSON object described in the system message.`;

  return [
    { role: 'system', content: SYSTEM_PROMPT },
    { role: 'user', content: userPrompt },
  ];
}

function buildRewriteMessages({ mode, slide, context }) {
  const instruction = {
    simplify: 'Use simpler words and shorter sentences. Keep the same idea and layout.',
    example: 'Add one concrete, realistic Philippine example. Keep bullets concise.',
    shorter: 'Cut the text by about 40% while keeping the most important idea.',
    filipino: 'Translate the title, subtitle, bullets, and notes into natural Filipino.',
    deepen: 'Add accurate depth, one evidence-based detail, and a stronger check for understanding.',
  }[mode] || 'Improve clarity and classroom usefulness.';

  const user = `Rewrite ONE slide for a Grade ${context?.gradeLevel || 10} ${context?.subject || 'secondary school'} lesson about "${context?.topic || 'the lesson topic'}".

Task: ${instruction}
Language of the current deck: ${context?.language || 'en'}
Teaching approach: ${context?.approach || '5E'}

Current slide:
${JSON.stringify(
    {
      layout: slide?.layout,
      title: slide?.title,
      subtitle: slide?.subtitle,
      bullets: slide?.bullets,
      notes: slide?.notes,
    },
    null,
    2
  )}

Return ONLY JSON with this shape:
{"layout":"same layout","title":"...","subtitle":"...","bullets":["..."],"notes":"..."}
Do not change the layout. Do not invent statistics or citations.`;

  return [
    { role: 'system', content: SYSTEM_PROMPT },
    { role: 'user', content: user },
  ];
}

module.exports = function registerAiHandlers(ipcMain) {
  ipcMain.handle('ai:test', async (_event, override = {}) => {
    try {
      const stored = getAiConfig();
      const config = {
        provider: stored.provider,
        baseUrl: override.baseUrl?.trim() || stored.baseUrl,
        model: override.model?.trim() || stored.model,
        apiKey: override.apiKey?.trim() || stored.apiKey,
      };
      if (!config.baseUrl) throw new Error('Add a base URL first.');
      if (!config.model) throw new Error('Add a model name first.');

      const started = Date.now();
      const reply = await callChat(
        config,
        [{ role: 'user', content: 'Reply with exactly the word OK and nothing else.' }],
        { temperature: 0, maxTokens: 12, timeout: 45000 }
      );
      return {
        ok: true,
        model: config.model,
        host: hostOf(normalizeUrl(config.baseUrl)),
        latencyMs: Date.now() - started,
        reply: reply.slice(0, 120),
      };
    } catch (error) {
      return { ok: false, error: error.message };
    }
  });

  ipcMain.handle('ai:generate', async (_event, input = {}) => {
    try {
      const config = getAiConfig();
      if (!config.baseUrl || !config.model) {
        throw new Error('AI is not configured yet. Add a provider and model in Settings.');
      }
      if (!config.apiKey && !/localhost|127\.0\.0\.1/i.test(config.baseUrl)) {
        throw new Error('No API key saved. Add one in Settings, or use the offline draft.');
      }

      const messages = buildGenerationMessages(input);
      const maxTokens = Math.min(9000, 1600 + (Number(input.slideCount) || 12) * 340);
      let content = await callChat(config, messages, { maxTokens, temperature: 0.65 });

      let parsed;
      try {
        parsed = extractJson(content);
      } catch {
        const retryMessages = [
          ...messages,
          { role: 'assistant', content },
          {
            role: 'user',
            content:
              'Your previous response was not valid JSON. Return ONLY the JSON object, with double-quoted keys and no markdown fences.',
          },
        ];
        content = await callChat(config, retryMessages, { maxTokens, temperature: 0.2 });
        parsed = extractJson(content);
      }

      if (!Array.isArray(parsed.slides) || parsed.slides.length === 0) {
        throw new Error('The model returned JSON without a slides array. Try another model.');
      }

      return { ok: true, deck: parsed, model: config.model, slideCount: parsed.slides.length };
    } catch (error) {
      return { ok: false, error: error.message };
    }
  });

  ipcMain.handle('ai:rewrite', async (_event, input = {}) => {
    try {
      const config = getAiConfig();
      if (!config.baseUrl || !config.model || !config.apiKey) {
        throw new Error('Add an API key in Settings to use AI slide actions.');
      }
      const messages = buildRewriteMessages(input);
      const content = await callChat(config, messages, { maxTokens: 1400, temperature: 0.5 });
      let parsed;
      try {
        parsed = extractJson(content);
      } catch {
        const retry = [
          ...messages,
          { role: 'assistant', content },
          { role: 'user', content: 'Return only the JSON object. No fences, no commentary.' },
        ];
        parsed = extractJson(await callChat(config, retry, { maxTokens: 1400, temperature: 0.2 }));
      }
      return { ok: true, slide: parsed, model: config.model };
    } catch (error) {
      return { ok: false, error: error.message };
    }
  });
};
