import { generateOfflineDeck } from './offline.js';

// A small browser-only mock so the renderer can be previewed with `vite` during
// development. The packaged app always uses the Electron preload bridge.
export function createMockBridge() {
  const SETTINGS_KEY = 'teachslides.mock.settings';
  const LESSONS_KEY = 'teachslides.mock.lessons';

  const defaults = {
    provider: 'openai',
    baseUrl: 'https://api.openai.com/v1',
    model: 'gpt-4o-mini',
    teacherName: '',
    schoolName: '',
    region: '',
    defaultTheme: 'sampaguita',
    defaultLanguage: 'bilingual',
    defaultSlideCount: 12,
    hasApiKey: false,
    maskedKey: '',
    dataDir: 'C:\\Users\\You\\AppData\\Roaming\\TeachSlides PH',
  };

  const read = (key, fallback) => {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : fallback;
    } catch {
      return fallback;
    }
  };

  const write = (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Preview mode only.
    }
  };

  let store = read(LESSONS_KEY, null);
  if (!store) {
    const sample = generateOfflineDeck({
      topic: 'Climate change and our community',
      subject: 'science',
      gradeLevel: 10,
      quarter: 3,
      slideCount: 12,
      language: 'en',
      approach: '5e',
      includeQuiz: true,
      themeId: 'bangka',
      teacherName: 'Teacher Juan',
      schoolName: 'Sample National High School',
    });
    sample.source = 'sample';
    store = { [sample.id]: sample };
    write(LESSONS_KEY, store);
  }

  const settings = () => ({ ...defaults, ...read(SETTINGS_KEY, {}) });

  const saveLesson = (deck) => {
    const now = new Date().toISOString();
    const existing = store[deck.id];
    const next = {
      ...deck,
      createdAt: existing?.createdAt || deck.createdAt || now,
      updatedAt: now,
    };
    store = { ...store, [next.id]: next };
    write(LESSONS_KEY, store);
    return { id: next.id, createdAt: next.createdAt, updatedAt: next.updatedAt };
  };

  return {
    settings: {
      get: async () => settings(),
      save: async (patch) => {
        const next = { ...settings(), ...patch };
        if (Object.prototype.hasOwnProperty.call(patch, 'apiKey')) {
          next.hasApiKey = Boolean(patch.apiKey);
          next.maskedKey = patch.apiKey ? 'sk-••••preview' : '';
        }
        delete next.apiKey;
        write(SETTINGS_KEY, next);
        return next;
      },
    },
    ai: {
      generate: async () => ({ ok: false, error: 'AI is available in the desktop app.' }),
      test: async () => ({ ok: false, error: 'AI is available in the desktop app.' }),
      rewrite: async () => ({ ok: false, error: 'AI is available in the desktop app.' }),
    },
    lessons: {
      list: async () =>
        Object.values(store)
          .map((deck) => ({
            id: deck.id,
            title: deck.title,
            subtitle: deck.subtitle,
            subject: deck.subject,
            subjectLabel: deck.subjectLabel,
            gradeLevel: deck.gradeLevel,
            quarter: deck.quarter,
            themeId: deck.themeId,
            slideCount: deck.slides.length,
            source: deck.source || 'offline',
            model: deck.model || '',
            createdAt: deck.createdAt,
            updatedAt: deck.updatedAt,
            firstSlide: deck.slides[0] || null,
            meta: deck.meta || {},
          }))
          .sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt))),
      get: async (id) => {
        if (!store[id]) throw new Error('Lesson not found.');
        return store[id];
      },
      save: async (deck) => saveLesson(deck),
      remove: async (id) => {
        const next = { ...store };
        delete next[id];
        store = next;
        write(LESSONS_KEY, store);
        return { id, deleted: true };
      },
      duplicate: async (id) => {
        const copy = {
          ...store[id],
          id: crypto.randomUUID(),
          title: `${store[id].title} (copy)`,
          createdAt: new Date().toISOString(),
        };
        saveLesson(copy);
        return copy;
      },
      importFile: async () => ({ canceled: true }),
      exportJson: async () => ({ canceled: true }),
    },
    exportDeck: {
      pptx: async () => ({ canceled: true }),
      pdf: async () => ({ canceled: true }),
    },
    app: {
      info: async () => ({
        version: '1.0.0',
        electron: 'preview',
        chrome: navigator.userAgent,
        node: 'preview',
        platform: 'win32',
        arch: 'x64',
        isPackaged: false,
        dataDir: defaults.dataDir,
        repoUrl: 'https://github.com/fsocietyshinjuu/teachslides-ph',
      }),
      openDataFolder: async () => null,
      openExternal: async (url) => window.open(url, '_blank', 'noopener'),
      showItemInFolder: async () => null,
    },
    onMenu: () => () => {},
  };
}
