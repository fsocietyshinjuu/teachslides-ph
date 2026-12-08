import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  FileJson,
  FileText,
  LayoutPanelTop,
  Loader2,
  MonitorPlay,
  Plus,
  Presentation,
  Save,
  Sparkles,
  StickyNote,
  Trash2,
  Wand2,
} from 'lucide-react';
import SlideCanvas from './SlideCanvas.jsx';
import { ConfirmDialog } from './Modals.jsx';
import { THEMES, getTheme } from '../lib/themes.js';
import { REWRITE_MODES } from '../lib/ai.js';
import { clamp, uid } from '../lib/utils.js';

const ADD_LAYOUTS = [
  { layout: 'content', label: 'Content slide' },
  { layout: 'activity', label: 'Learner activity' },
  { layout: 'assessment', label: 'Check for understanding' },
  { layout: 'quiz', label: 'Quick check (multiple choice)' },
  { layout: 'objectives', label: 'Objectives' },
  { layout: 'section', label: 'Section divider' },
  { layout: 'summary', label: 'Summary' },
  { layout: 'quote', label: 'Reflection question' },
  { layout: 'closing', label: 'Closing slide' },
];

const LAYOUT_LABELS = {
  title: 'Title slide',
  objectives: 'Learning objectives',
  section: 'Section divider',
  content: 'Content',
  activity: 'Learner activity',
  assessment: 'Check for understanding',
  quiz: 'Quick check',
  summary: 'Summary',
  closing: 'Closing',
  quote: 'Reflection question',
};

function newSlide(layout) {
  const titles = {
    content: 'New content slide',
    activity: 'New activity',
    assessment: 'Check for understanding',
    quiz: 'Which answer is correct?',
    objectives: 'Learning Objectives',
    section: 'Section',
    summary: 'Key Takeaways',
    quote: 'What do you think?',
    closing: 'Salamat!',
  };
  return {
    id: uid(),
    layout,
    title: titles[layout] || 'New slide',
    subtitle: '',
    bullets: layout === 'activity' || layout === 'assessment' || layout === 'quiz' ? [''] : [],
    notes: '',
  };
}

export default function EditorView({
  deck,
  settings,
  saveState,
  onUpdateDeck,
  onSave,
  onBack,
  onPresent,
  onExport,
  onExportJson,
  onRewrite,
  rewritingId,
  exporting,
}) {
  const [selectedId, setSelectedId] = useState(deck?.slides?.[0]?.id || '');
  const [bulletsDraft, setBulletsDraft] = useState('');
  const [addOpen, setAddOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const addRef = useRef(null);
  const exportRef = useRef(null);

  const selectedIndex = Math.max(
    0,
    deck?.slides?.findIndex((slide) => slide.id === selectedId) ?? 0
  );
  const selectedSlide = deck?.slides?.[selectedIndex] || deck?.slides?.[0];
  const theme = getTheme(deck?.themeId);
  const hasAi = Boolean(settings?.hasApiKey);

  useEffect(() => {
    setSelectedId(deck?.slides?.[0]?.id || '');
  }, [deck?.id]);

  useEffect(() => {
    if (document.activeElement?.id !== 'bullets') {
      setBulletsDraft((selectedSlide?.bullets || []).join('\n'));
    }
  }, [selectedSlide]);

  useEffect(() => {
    if (!addOpen && !exportOpen) return undefined;
    const handler = (event) => {
      if (addRef.current && !addRef.current.contains(event.target)) setAddOpen(false);
      if (exportRef.current && !exportRef.current.contains(event.target)) setExportOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [addOpen, exportOpen]);

  const updateSlide = (patch) => {
    if (!selectedSlide) return;
    onUpdateDeck({
      ...deck,
      slides: deck.slides.map((slide) =>
        slide.id === selectedSlide.id ? { ...slide, ...patch } : slide
      ),
    });
  };

  const commitBullets = () => {
    const bullets = bulletsDraft
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    setBulletsDraft(bullets.join('\n'));
    updateSlide({ bullets });
  };

  const moveSlide = (direction) => {
    if (!deck) return;
    const target = selectedIndex + direction;
    if (target < 0 || target >= deck.slides.length) return;
    const slides = [...deck.slides];
    const [item] = slides.splice(selectedIndex, 1);
    slides.splice(target, 0, item);
    onUpdateDeck({ ...deck, slides });
  };

  const addSlide = (layout) => {
    if (!deck) return;
    const slide = newSlide(layout);
    const slides = [...deck.slides];
    slides.splice(selectedIndex + 1, 0, slide);
    onUpdateDeck({ ...deck, slides });
    setSelectedId(slide.id);
    setAddOpen(false);
  };

  const duplicateSlide = () => {
    if (!deck || !selectedSlide) return;
    const copy = {
      ...selectedSlide,
      id: uid(),
      title: `${selectedSlide.title} (copy)`,
      bullets: [...(selectedSlide.bullets || [])],
    };
    const slides = [...deck.slides];
    slides.splice(selectedIndex + 1, 0, copy);
    onUpdateDeck({ ...deck, slides });
    setSelectedId(copy.id);
  };

  const deleteSlide = () => {
    if (!deck || deck.slides.length <= 1 || !selectedSlide) return;
    const slides = deck.slides.filter((slide) => slide.id !== selectedSlide.id);
    onUpdateDeck({ ...deck, slides });
    setSelectedId(slides[clamp(selectedIndex, 0, slides.length - 1)]?.id || '');
    setDeleteTarget(null);
  };

  const selectRelative = (delta) => {
    if (!deck) return;
    const next = deck.slides[clamp(selectedIndex + delta, 0, deck.slides.length - 1)];
    if (next) setSelectedId(next.id);
  };

  useEffect(() => {
    const handler = (event) => {
      const tag = event.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (event.key === 'ArrowRight' || event.key === 'PageDown') selectRelative(1);
      if (event.key === 'ArrowLeft' || event.key === 'PageUp') selectRelative(-1);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  });

  const saveLabel = useMemo(() => {
    if (saveState === 'saving') return 'Saving…';
    if (saveState === 'error') return 'Not saved';
    if (saveState === 'saved') return 'Saved';
    return 'All changes saved';
  }, [saveState]);

  if (!deck || !selectedSlide) return null;

  return (
    <div className="editor">
      <header className="editor-header">
        <button type="button" className="btn btn-icon" onClick={onBack} title="Back to My Lessons">
          <ArrowLeft />
        </button>
        <div className="editor-title-wrap">
          <input
            className="editor-title-input"
            value={deck.title || ''}
            onChange={(event) => onUpdateDeck({ ...deck, title: event.target.value })}
            aria-label="Lesson title"
          />
          <div className="editor-meta">
            <span>
              Grade {deck.gradeLevel} · {deck.subjectLabel}
            </span>
            <span>·</span>
            <span>{deck.slides.length} slides</span>
            <span>·</span>
            <span>Term {deck.termLabel || '—'}</span>
            <span>·</span>
            <span className={`save-state ${saveState}`}>
              <span className="dot" />
              {saveLabel}
            </span>
          </div>
        </div>

        <div className="editor-actions">
          <button type="button" className="btn btn-icon" onClick={onSave} title="Save now (Ctrl+S)">
            <Save />
          </button>
          <div className="dropdown" ref={exportRef}>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setExportOpen((value) => !value)}
              disabled={Boolean(exporting)}
            >
              {exporting ? <Loader2 size={15} className="spin" /> : <Download />}
              Export
            </button>
            {exportOpen ? (
              <div className="dropdown-menu">
                <button
                  type="button"
                  className="dropdown-item"
                  onClick={() => {
                    setExportOpen(false);
                    onExport('pptx');
                  }}
                >
                  <Presentation /> PowerPoint (.pptx)
                </button>
                <button
                  type="button"
                  className="dropdown-item"
                  onClick={() => {
                    setExportOpen(false);
                    onExport('pdf');
                  }}
                >
                  <FileText /> PDF handout (.pdf)
                </button>
                <div className="dropdown-sep" />
                <button
                  type="button"
                  className="dropdown-item"
                  onClick={() => {
                    setExportOpen(false);
                    onExportJson();
                  }}
                >
                  <FileJson /> Lesson file (.json)
                </button>
              </div>
            ) : null}
          </div>
          <button type="button" className="btn btn-accent btn-sm" onClick={onPresent} title="Present (F5)">
            <MonitorPlay /> Present
          </button>
        </div>
      </header>

      <div className="editor-body">
        <aside className="slide-rail-panel">
          <div className="rail-head">
            <span>Slides · {deck.slides.length}</span>
            <div className="dropdown" ref={addRef}>
              <button
                type="button"
                className="btn btn-icon"
                style={{ width: 26, height: 26 }}
                onClick={() => setAddOpen((value) => !value)}
                title="Add slide"
              >
                <Plus size={14} />
              </button>
              {addOpen ? (
                <div className="dropdown-menu" style={{ left: 0, right: 'auto', top: 30 }}>
                  {ADD_LAYOUTS.map((item) => (
                    <button
                      type="button"
                      key={item.layout}
                      className="dropdown-item"
                      onClick={() => addSlide(item.layout)}
                    >
                      <LayoutPanelTop /> {item.label}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
          <div className="rail-scroll">
            {deck.slides.map((slide, index) => (
              <div
                key={slide.id}
                className={`thumb-wrap ${slide.id === selectedSlide.id ? 'active' : ''}`}
                onClick={() => setSelectedId(slide.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(event) => event.key === 'Enter' && setSelectedId(slide.id)}
                title={slide.title}
              >
                <SlideCanvas deck={deck} slide={slide} index={index} theme={theme} />
                <span className="thumb-num">{index + 1}</span>
              </div>
            ))}
          </div>
          <div className="rail-add">
            <button type="button" className="btn btn-ghost btn-sm" style={{ width: '100%' }} onClick={() => addSlide('content')}>
              <Plus /> Add slide
            </button>
          </div>
        </aside>

        <main className="stage-area">
          <div className="canvas-wrap">
            <SlideCanvas deck={deck} slide={selectedSlide} index={selectedIndex} theme={theme} />
          </div>
          <div className="stage-toolbar">
            <button
              type="button"
              className="btn btn-icon"
              onClick={() => selectRelative(-1)}
              disabled={selectedIndex === 0}
              title="Previous slide"
            >
              <ChevronLeft size={15} />
            </button>
            <span style={{ padding: '0 6px', fontVariantNumeric: 'tabular-nums' }}>
              Slide {selectedIndex + 1} of {deck.slides.length}
            </span>
            <button
              type="button"
              className="btn btn-icon"
              onClick={() => selectRelative(1)}
              disabled={selectedIndex === deck.slides.length - 1}
              title="Next slide"
            >
              <ChevronRight size={15} />
            </button>
            <span style={{ color: 'var(--line-strong)' }}>|</span>
            <span style={{ padding: '0 5px' }}>{LAYOUT_LABELS[selectedSlide.layout] || 'Content'}</span>
            {selectedSlide.notes ? (
              <>
                <span style={{ color: 'var(--line-strong)' }}>|</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '0 5px' }}>
                  <StickyNote size={12} /> Notes
                </span>
              </>
            ) : null}
          </div>
        </main>

        <aside className="inspector">
          <div className="inspector-head">
            <span className="inspector-title">Slide {selectedIndex + 1}</span>
            <div className="row" style={{ gap: 3 }}>
              <button
                type="button"
                className="btn btn-icon"
                style={{ width: 28, height: 28 }}
                onClick={() => moveSlide(-1)}
                disabled={selectedIndex === 0}
                title="Move slide up"
              >
                <ArrowUp size={14} />
              </button>
              <button
                type="button"
                className="btn btn-icon"
                style={{ width: 28, height: 28 }}
                onClick={() => moveSlide(1)}
                disabled={selectedIndex === deck.slides.length - 1}
                title="Move slide down"
              >
                <ArrowDown size={14} />
              </button>
              <button
                type="button"
                className="btn btn-icon"
                style={{ width: 28, height: 28 }}
                onClick={duplicateSlide}
                title="Duplicate slide"
              >
                <Copy size={14} />
              </button>
              <button
                type="button"
                className="btn btn-icon"
                style={{ width: 28, height: 28 }}
                onClick={() => setDeleteTarget(selectedSlide)}
                disabled={deck.slides.length <= 1}
                title="Delete slide"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>

          <div className="inspector-section">
            <div className="field">
              <label htmlFor="layout">Slide layout</label>
              <select
                id="layout"
                className="select"
                value={selectedSlide.layout || 'content'}
                onChange={(event) => updateSlide({ layout: event.target.value })}
              >
                {Object.entries(LAYOUT_LABELS).map(([value, label]) => (
                  <option value={value} key={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div className="field" style={{ marginTop: 11 }}>
              <label htmlFor="slideTitle">Title</label>
              <textarea
                id="slideTitle"
                className="textarea"
                style={{ minHeight: 54 }}
                value={selectedSlide.title || ''}
                onChange={(event) => updateSlide({ title: event.target.value })}
              />
            </div>

            <div className="field" style={{ marginTop: 11 }}>
              <label htmlFor="slideSubtitle">Subtitle or lead</label>
              <textarea
                id="slideSubtitle"
                className="textarea"
                style={{ minHeight: 46 }}
                value={selectedSlide.subtitle || ''}
                onChange={(event) => updateSlide({ subtitle: event.target.value })}
                placeholder="Optional one-line context for the slide"
              />
            </div>
          </div>

          {selectedSlide.layout !== 'title' && selectedSlide.layout !== 'closing' ? (
            <div className="inspector-section">
              <div className="field">
                <label htmlFor="bullets">
                  {selectedSlide.layout === 'quiz' ? 'Answer options' : 'Bullets'}
                </label>
                <textarea
                  id="bullets"
                  className="textarea bullets-textarea"
                  value={bulletsDraft}
                  onChange={(event) => {
                    setBulletsDraft(event.target.value);
                    updateSlide({ bullets: event.target.value.split('\n') });
                  }}
                  onBlur={commitBullets}
                  placeholder="One point per line"
                />
                <div className="field-hint">
                  One point per line. Keep bullets short enough to read from the back of the room.
                </div>
              </div>
            </div>
          ) : null}

          <div className="inspector-section">
            <div className="field">
              <label htmlFor="notes" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <StickyNote size={12} /> Teacher notes
              </label>
              <textarea
                id="notes"
                className="textarea notes-textarea"
                value={selectedSlide.notes || ''}
                onChange={(event) => updateSlide({ notes: event.target.value })}
                placeholder={
                  selectedSlide.layout === 'quiz'
                    ? 'Answer and explanation — only the teacher sees this.'
                    : 'Timing, expected answers, misconceptions, and facilitation tips.'
                }
              />
              <div className="field-hint">
                Notes are included as speaker notes in the exported .pptx.
              </div>
            </div>
            <div className="ai-actions">
              {REWRITE_MODES.map((mode) => (
                <button
                  type="button"
                  key={mode.id}
                  className="ai-action"
                  disabled={!hasAi || Boolean(rewritingId)}
                  onClick={() => onRewrite(selectedSlide.id, mode.id)}
                  title={
                    hasAi
                      ? `Rewrite this slide: ${mode.label}`
                      : 'Add an API key in Settings to use AI slide actions'
                  }
                >
                  {rewritingId === selectedSlide.id ? (
                    <Loader2 size={12} className="spin" />
                  ) : (
                    <Wand2 size={12} />
                  )}
                  {mode.label}
                </button>
              ))}
            </div>
            {!hasAi ? (
              <div className="field-hint" style={{ marginTop: 7 }}>
                <Sparkles size={11} style={{ verticalAlign: '-1px' }} /> AI slide actions need an API
                key in Settings.
              </div>
            ) : null}
          </div>

          <div className="inspector-section">
            <div className="section-label">Deck theme</div>
            <div className="theme-picker" style={{ gridTemplateColumns: '1fr 1fr' }}>
              {THEMES.map((item) => (
                <button
                  type="button"
                  key={item.id}
                  className={`theme-option ${deck.themeId === item.id ? 'active' : ''}`}
                  onClick={() => onUpdateDeck({ ...deck, themeId: item.id })}
                  title={item.tagline}
                >
                  <span className="theme-dots">
                    {item.swatches.map((color) => (
                      <span key={color} style={{ background: color }} />
                    ))}
                  </span>
                  <span className="theme-name">{item.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="inspector-section">
            <div className="field-hint">
              {deck.source === 'ai' ? 'AI-assisted draft' : deck.source === 'sample' ? 'Sample lesson' : 'Editable draft'}
              {deck.model ? ` · ${deck.model}` : ''}
              {deck.competencies ? (
                <>
                  <br />
                  <strong>Competency:</strong> {deck.competencies}
                </>
              ) : null}
            </div>
          </div>
        </aside>
      </div>

      {deleteTarget ? (
        <ConfirmDialog
          title="Delete this slide?"
          message={`“${deleteTarget.title}” will be removed from the deck. You can add it again from the slide menu.`}
          confirmLabel="Delete slide"
          danger
          onCancel={() => setDeleteTarget(null)}
          onConfirm={deleteSlide}
        />
      ) : null}
    </div>
  );
}
