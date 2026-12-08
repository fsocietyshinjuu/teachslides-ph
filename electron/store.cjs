const { app, safeStorage, dialog, shell } = require('electron');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const sampleDeck = require('./sample-deck.cjs');

const DEFAULT_SETTINGS = {
  provider: 'openai',
  baseUrl: 'https://api.openai.com/v1',
  model: 'gpt-4o-mini',
  teacherName: '',
  schoolName: '',
  region: '',
  defaultTheme: 'sampaguita',
  defaultLanguage: 'bilingual',
  defaultSlideCount: 12,
  seeded: false,
};

const SETTINGS_KEYS = new Set([
  'provider',
  'baseUrl',
  'model',
  'teacherName',
  'schoolName',
  'region',
  'defaultTheme',
  'defaultLanguage',
  'defaultSlideCount',
]);

function dataDir() {
  return app.getPath('userData');
}

function lessonsDir() {
  return path.join(dataDir(), 'lessons');
}

function settingsPath() {
  return path.join(dataDir(), 'settings.json');
}

function ensureDirs() {
  fs.mkdirSync(lessonsDir(), { recursive: true });
}

function readJson(file, fallback) {
  try {
    const raw = fs.readFileSync(file, 'utf8');
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJsonAtomic(file, value) {
  ensureDirs();
  const tmp = `${file}.tmp-${process.pid}`;
  fs.writeFileSync(tmp, JSON.stringify(value, null, 2), 'utf8');
  fs.renameSync(tmp, file);
}

function readStoredSettings() {
  return { ...DEFAULT_SETTINGS, ...readJson(settingsPath(), {}) };
}

function decryptApiKey(stored) {
  try {
    if (stored.apiKeyEnc && safeStorage.isEncryptionAvailable()) {
      return safeStorage.decryptString(Buffer.from(stored.apiKeyEnc, 'base64'));
    }
    if (stored.apiKeyPlain) {
      return Buffer.from(stored.apiKeyPlain, 'base64').toString('utf8');
    }
  } catch {
    return '';
  }
  return '';
}

function maskKey(key) {
  if (!key) return '';
  if (key.length <= 8) return '••••••••';
  return `${key.slice(0, 3)}••••••${key.slice(-4)}`;
}

function publicSettings() {
  const stored = readStoredSettings();
  const key = decryptApiKey(stored);
  return {
    provider: stored.provider,
    baseUrl: stored.baseUrl,
    model: stored.model,
    teacherName: stored.teacherName || '',
    schoolName: stored.schoolName || '',
    region: stored.region || '',
    defaultTheme: stored.defaultTheme,
    defaultLanguage: stored.defaultLanguage,
    defaultSlideCount: Number(stored.defaultSlideCount) || 12,
    hasApiKey: Boolean(key),
    maskedKey: maskKey(key),
    dataDir: dataDir(),
  };
}

function saveSettings(patch = {}) {
  const stored = readStoredSettings();
  const next = { ...stored };

  for (const key of Object.keys(patch)) {
    if (!SETTINGS_KEYS.has(key)) continue;
    next[key] = typeof patch[key] === 'string' ? patch[key].trim() : patch[key];
  }

  if (Object.prototype.hasOwnProperty.call(patch, 'apiKey')) {
    const apiKey = String(patch.apiKey || '').trim();
    delete next.apiKeyEnc;
    delete next.apiKeyPlain;
    if (apiKey) {
      if (safeStorage.isEncryptionAvailable()) {
        next.apiKeyEnc = safeStorage.encryptString(apiKey).toString('base64');
      } else {
        // Fallback for systems without a credential vault. The file stays inside
        // the user's profile and is never uploaded by TeachSlides.
        next.apiKeyPlain = Buffer.from(apiKey, 'utf8').toString('base64');
      }
    }
  }

  next.seeded = true;
  writeJsonAtomic(settingsPath(), next);
  return publicSettings();
}

function getApiKey() {
  return decryptApiKey(readStoredSettings());
}

function getAiConfig() {
  const stored = readStoredSettings();
  return {
    provider: stored.provider,
    baseUrl: stored.baseUrl,
    model: stored.model,
    apiKey: decryptApiKey(stored),
  };
}

function safeId(id) {
  return typeof id === 'string' && /^[a-zA-Z0-9-]{6,80}$/.test(id);
}

function lessonFile(id) {
  if (!safeId(id)) throw new Error('Invalid lesson id.');
  return path.join(lessonsDir(), `${id}.json`);
}

function validateDeck(deck) {
  if (!deck || typeof deck !== 'object') throw new Error('Lesson data is missing.');
  if (!Array.isArray(deck.slides) || deck.slides.length === 0) {
    throw new Error('A lesson must contain at least one slide.');
  }
  return deck;
}

function saveLesson(deckInput) {
  const deck = validateDeck({ ...deckInput });
  if (!safeId(deck.id)) deck.id = crypto.randomUUID();
  ensureDirs();
  const existing = readJson(lessonFile(deck.id), null);
  const now = new Date().toISOString();
  deck.createdAt = existing?.createdAt || deck.createdAt || now;
  deck.updatedAt = now;
  deck.title = String(deck.title || 'Untitled lesson').slice(0, 160);
  writeJsonAtomic(lessonFile(deck.id), deck);
  return { id: deck.id, updatedAt: deck.updatedAt, createdAt: deck.createdAt };
}

function listLessons() {
  ensureDirs();
  const files = fs.readdirSync(lessonsDir()).filter((name) => name.endsWith('.json'));
  const lessons = [];
  for (const file of files) {
    const deck = readJson(path.join(lessonsDir(), file), null);
    if (!deck || !Array.isArray(deck.slides) || !deck.slides.length) continue;
    lessons.push({
      id: deck.id,
      title: deck.title || 'Untitled lesson',
      subtitle: deck.subtitle || '',
      subject: deck.subject || '',
      subjectLabel: deck.subjectLabel || deck.subject || '',
      gradeLevel: deck.gradeLevel || '',
      quarter: deck.quarter || '',
      themeId: deck.themeId || 'sampaguita',
      slideCount: deck.slides.length,
      source: deck.source || 'offline',
      model: deck.model || '',
      createdAt: deck.createdAt || '',
      updatedAt: deck.updatedAt || '',
      firstSlide: deck.slides[0] || null,
      meta: deck.meta || {},
    });
  }
  return lessons.sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
}

function getLesson(id) {
  const deck = readJson(lessonFile(id), null);
  if (!deck) throw new Error('Lesson not found.');
  return deck;
}

function deleteLesson(id) {
  const file = lessonFile(id);
  if (fs.existsSync(file)) fs.unlinkSync(file);
  return { id, deleted: true };
}

function duplicateLesson(id) {
  const deck = getLesson(id);
  const copy = {
    ...deck,
    id: crypto.randomUUID(),
    title: `${deck.title || 'Untitled lesson'} (copy)`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  saveLesson(copy);
  return copy;
}

async function importLesson(parentWindow) {
  const result = await dialog.showOpenDialog(parentWindow || undefined, {
    title: 'Import a TeachSlides lesson',
    filters: [{ name: 'TeachSlides lesson', extensions: ['json'] }],
    properties: ['openFile'],
  });
  if (result.canceled || !result.filePaths[0]) return { canceled: true };
  const parsed = readJson(result.filePaths[0], null);
  if (!parsed || !Array.isArray(parsed.slides)) {
    throw new Error('That file is not a TeachSlides lesson.');
  }
  const deck = {
    ...parsed,
    id: crypto.randomUUID(),
    title: parsed.title ? `${parsed.title}` : 'Imported lesson',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  saveLesson(deck);
  return { canceled: false, deck };
}

async function exportLessonJson(parentWindow, deck) {
  const fileName = `${String(deck?.title || 'TeachSlides lesson').replace(/[\\/:*?"<>|]+/g, '').trim() || 'lesson'}.teachslides.json`;
  const result = await dialog.showSaveDialog(parentWindow || undefined, {
    title: 'Export lesson file',
    defaultPath: path.join(app.getPath('documents'), fileName),
    filters: [{ name: 'TeachSlides lesson', extensions: ['json'] }],
  });
  if (result.canceled || !result.filePath) return { canceled: true };
  fs.writeFileSync(result.filePath, JSON.stringify(deck, null, 2), 'utf8');
  return { canceled: false, path: result.filePath };
}

function seedFirstRun() {
  const stored = readStoredSettings();
  if (stored.seeded) return;
  ensureDirs();
  const existing = fs.readdirSync(lessonsDir()).filter((name) => name.endsWith('.json'));
  if (!existing.length) {
    writeJsonAtomic(path.join(lessonsDir(), `${sampleDeck.id}.json`), sampleDeck);
  }
  writeJsonAtomic(settingsPath(), { ...stored, seeded: true });
}

async function openDataFolder() {
  ensureDirs();
  return shell.openPath(dataDir());
}

module.exports = {
  dataDir,
  lessonsDir,
  ensureDirs,
  publicSettings,
  saveSettings,
  getApiKey,
  getAiConfig,
  saveLesson,
  listLessons,
  getLesson,
  deleteLesson,
  duplicateLesson,
  importLesson,
  exportLessonJson,
  seedFirstRun,
  openDataFolder,
};
