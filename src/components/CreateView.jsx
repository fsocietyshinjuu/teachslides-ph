import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  FileDown,
  ListChecks,
  Route,
  Sparkles,
  StickyNote,
  Target,
  Wand2,
  WifiOff,
  Settings2,
  BookOpenCheck,
} from 'lucide-react';
import SlideCanvas from './SlideCanvas.jsx';
import { APPROACHES, GRADE_LEVELS, LANGUAGES, SUBJECTS, TERMS, subjectById } from '../lib/curriculum.js';
import { THEMES, getTheme } from '../lib/themes.js';
import { providerById } from '../lib/providers.js';

export default function CreateView({ settings, onGenerate, onOpenSettings }) {
  const [form, setForm] = useState({
    topic: '',
    subject: 'science',
    gradeLevel: 10,
    quarter: 1,
    term: 'term1',
    slideCount: settings?.defaultSlideCount || 12,
    language: settings?.defaultLanguage || 'bilingual',
    approach: '5e',
    includeQuiz: true,
    competencies: '',
    themeId: settings?.defaultTheme || 'sampaguita',
  });
  const [error, setError] = useState('');

  const set = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
    if (error) setError('');
  };

  const hasAi = Boolean(settings?.hasApiKey);
  const provider = providerById(settings?.provider);
  const subject = subjectById(form.subject);
  const activeTheme = getTheme(form.themeId);

  const previewDeck = useMemo(
    () => ({
      title: form.topic.trim() || 'Photosynthesis and Food Security',
      subtitle: `A Grade ${form.gradeLevel} ${subject.label} lesson • Quarter ${form.quarter}`,
      term: form.term,
      subtitle2: `Term ${TERMS.find((t) => t.id === form.term)?.short}`,
      subject: form.subject,
      subjectLabel: subject.label,
      gradeLevel: form.gradeLevel,
      quarter: form.quarter,
      language: form.language,
      approachLabel: APPROACHES.find((item) => item.id === form.approach)?.name || '5E Inquiry',
      themeId: form.themeId,
      meta: {
        teacherName: settings?.teacherName || 'Ms. Santos',
        schoolName: settings?.schoolName || 'Sample National High School',
      },
      slides: [{}],
    }),
    [form, settings, subject.label]
  );

  const previewSlide = {
    layout: 'title',
    title: previewDeck.title,
    subtitle: previewDeck.subtitle,
    bullets: [],
  };

  const submit = (mode) => {
    if (!form.topic.trim()) {
      setError('Add a lesson topic first — for example, “Photosynthesis and food security”.');
      return;
    }
    onGenerate(
      {
        ...form,
        topic: form.topic.trim(),
        subjectLabel: subject.label,
      },
      mode
    );
  };

  return (
    <div className="view create-view">
      <div className="create-hero">
        <span className="eyebrow">
          <Sparkles size={12} /> New presentation
        </span>
        <h1>
          Turn a lesson idea into a <em>classroom-ready deck.</em>
        </h1>
        <p>
          Built for DepEd junior and senior high school. Choose your topic and approach — TeachSlides
          drafts the slides, teacher notes, activities, and a quick check you can edit before class.
        </p>
      </div>

      <div className={`ai-band ${hasAi ? '' : 'offline'}`}>
        <div className="ai-band-icon">{hasAi ? <Sparkles size={17} /> : <WifiOff size={17} />}</div>
        <div className="ai-band-copy">
          <div className="ai-band-title">
            {hasAi ? `AI ready · ${provider.name} · ${settings.model}` : 'Offline mode — no API key needed'}
          </div>
          <div className="ai-band-sub">
            {hasAi
              ? 'Your key stays on this PC. AI decks include topic-specific examples, notes, and quiz items.'
              : 'Create an editable structured draft now, or add your own API key for richer, lesson-specific content.'}
          </div>
        </div>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onOpenSettings}>
          <Settings2 /> {hasAi ? 'AI settings' : 'Connect AI'}
        </button>
      </div>

      <div className="create-grid">
        <section className="form-card" aria-label="Presentation details">
          <div className="form-section">
            <div className="section-label">
              <BookOpenCheck size={13} /> Lesson details
            </div>
            <div className="form-grid">
              <div className="field span-2">
                <label htmlFor="topic">Lesson topic or title</label>
                <input
                  id="topic"
                  className="input input-lg"
                  value={form.topic}
                  onChange={(event) => set('topic', event.target.value)}
                  placeholder="e.g. Photosynthesis and food security"
                  autoFocus
                />
                {error ? (
                  <div className="field-hint" style={{ color: 'var(--danger)' }}>
                    {error}
                  </div>
                ) : (
                  <div className="field-hint">
                    A clear noun phrase works best. You can refine every slide afterwards.
                  </div>
                )}
              </div>

              <div className="field">
                <label htmlFor="subject">Subject</label>
                <select
                  id="subject"
                  className="select"
                  value={form.subject}
                  onChange={(event) => set('subject', event.target.value)}
                >
                  {SUBJECTS.map((item) => (
                    <option value={item.id} key={item.id}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="grade">Grade level</label>
                <select
                  id="grade"
                  className="select"
                  value={form.gradeLevel}
                  onChange={(event) => set('gradeLevel', Number(event.target.value))}
                >
                  {GRADE_LEVELS.map((grade) => (
                    <option value={grade} key={grade}>
                      Grade {grade}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="quarter">Quarter</label>
                <select
                  id="quarter"
                  className="select"
                  value={form.quarter}
                  onChange={(event) => set('quarter', Number(event.target.value))}
                >
                  {[1, 2, 3, 4].map((quarter) => (
                    <option value={quarter} key={quarter}>
                      Quarter {quarter}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="term">Term</label>
                <select
                  id="term"
                  className="select"
                  value={form.term}
                  onChange={(event) => set('term', event.target.value)}
                >
                  {TERMS.map((t) => (
                    <option value={t.id} key={t.id}>
                      {t.label}
                    </option>
                  ))}
                </select>
                <div className="field-hint">
                  {TERMS.find((term) => term.id === form.term)?.hint}
                </div>
              </div>

              <div className="field">
                <label htmlFor="slides">Number of slides</label>
                <div className="range-row">
                  <input
                    id="slides"
                    type="range"
                    min="8"
                    max="20"
                    step="1"
                    value={form.slideCount}
                    onChange={(event) => set('slideCount', Number(event.target.value))}
                  />
                  <span className="range-value">{form.slideCount}</span>
                </div>
                <div className="field-hint">8–20 slides, including title and closing.</div>
              </div>

              <div className="field">
                <label htmlFor="language">Language</label>
                <select
                  id="language"
                  className="select"
                  value={form.language}
                  onChange={(event) => set('language', event.target.value)}
                >
                  {LANGUAGES.map((language) => (
                    <option value={language.id} key={language.id}>
                      {language.label}
                    </option>
                  ))}
                </select>
                <div className="field-hint">
                  {LANGUAGES.find((language) => language.id === form.language)?.hint}
                </div>
              </div>

              <div className="field">
                <label htmlFor="approach">Teaching approach</label>
                <select
                  id="approach"
                  className="select"
                  value={form.approach}
                  onChange={(event) => set('approach', event.target.value)}
                >
                  {APPROACHES.map((approach) => (
                    <option value={approach.id} key={approach.id}>
                      {approach.name}
                    </option>
                  ))}
                </select>
                <div className="field-hint">
                  {APPROACHES.find((approach) => approach.id === form.approach)?.description}
                </div>
              </div>

              <div className="field span-2">
                <label htmlFor="competencies">Learning competency (optional)</label>
                <textarea
                  id="competencies"
                  className="textarea"
                  style={{ minHeight: 62 }}
                  value={form.competencies}
                  onChange={(event) => set('competencies', event.target.value)}
                  placeholder="Paste a MELC or MATATAG competency, or describe the skill learners need to demonstrate."
                />
              </div>
            </div>
          </div>

          <div className="form-section">
            <div className="section-label">
              <Wand2 size={13} /> Look & feel
            </div>
            <div className="theme-picker" role="radiogroup" aria-label="Presentation theme">
              {THEMES.map((theme) => (
                <button
                  type="button"
                  key={theme.id}
                  role="radio"
                  aria-checked={form.themeId === theme.id}
                  className={`theme-option ${form.themeId === theme.id ? 'active' : ''}`}
                  onClick={() => set('themeId', theme.id)}
                  title={theme.tagline}
                >
                  <span className="theme-dots">
                    {theme.swatches.map((color) => (
                      <span key={color} style={{ background: color }} />
                    ))}
                  </span>
                  <span>
                    <span className="theme-name">{theme.name}</span>
                    <span className="theme-mood">{theme.mood}</span>
                  </span>
                </button>
              ))}
            </div>

            <div className="toggle-row" style={{ marginTop: 14 }}>
              <div className="toggle-copy">
                <strong>Add a quick check</strong>
                <span>Include a multiple-choice or exit-ticket slide near the end.</span>
              </div>
              <button
                type="button"
                className={`switch ${form.includeQuiz ? 'on' : ''}`}
                onClick={() => set('includeQuiz', !form.includeQuiz)}
                aria-pressed={form.includeQuiz}
                aria-label="Include a quick check"
              />
            </div>
          </div>

          <div className="generate-actions">
            {hasAi ? (
              <>
                <button type="button" className="btn btn-primary" onClick={() => submit('ai')}>
                  <Sparkles /> Generate with AI
                </button>
                <button type="button" className="btn btn-ghost" onClick={() => submit('offline')}>
                  <FileDown /> Editable draft
                </button>
              </>
            ) : (
              <>
                <button type="button" className="btn btn-primary" onClick={() => submit('offline')}>
                  <FileDown /> Create editable draft
                </button>
                <button type="button" className="btn btn-ghost" onClick={onOpenSettings}>
                  <Sparkles /> Connect AI
                </button>
              </>
            )}
            <span className="generate-note">
              <ArrowRight size={12} /> You can edit every slide after generating.
            </span>
          </div>
        </section>

        <aside className="preview-column">
          <div className="preview-card">
            <div className="preview-label">
              <span>Live preview</span>
              <span>{activeTheme.name}</span>
            </div>
            <div className="preview-frame">
              <SlideCanvas deck={previewDeck} slide={previewSlide} index={0} theme={activeTheme} />
            </div>
            <p>
              Theme, subject, and topic update as you type. Your finished deck uses the same layout on
              screen, in PowerPoint, and in PDF.
            </p>
          </div>

          <div className="inside-card">
            <h3>What’s inside every deck</h3>
            <div className="inside-list">
              <div className="inside-item">
                <span className="inside-icon">
                  <Target size={14} />
                </span>
                <div>
                  <strong>Objectives that guide the lesson</strong>
                  <span>Observable, grade-appropriate learning targets you can read aloud.</span>
                </div>
              </div>
              <div className="inside-item">
                <span className="inside-icon">
                  <Route size={14} />
                </span>
                <div>
                  <strong>A sensible lesson flow</strong>
                  <span>5E, 4A’s, direct instruction, inquiry, or differentiated tasks.</span>
                </div>
              </div>
              <div className="inside-item">
                <span className="inside-icon">
                  <StickyNote size={14} />
                </span>
                <div>
                  <strong>Teacher notes, not just slides</strong>
                  <span>Timing, expected answers, misconceptions, and facilitation tips.</span>
                </div>
              </div>
              <div className="inside-item">
                <span className="inside-icon">
                  <ListChecks size={14} />
                </span>
                <div>
                  <strong>Formative checks</strong>
                  <span>Quick checks and an exit task that show who is ready to move on.</span>
                </div>
              </div>
              <div className="inside-item">
                <span className="inside-icon">
                  <FileDown size={14} />
                </span>
                <div>
                  <strong>Real PowerPoint and PDF files</strong>
                  <span>Standard .pptx with speaker notes, plus a print-ready PDF.</span>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
