import React, { useMemo, useState } from 'react';
import {
  Copy,
  Download,
  FolderOpen,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Upload,
  ArrowUpRight,
  Layers,
} from 'lucide-react';
import SlideCanvas from './SlideCanvas.jsx';
import { getTheme } from '../lib/themes.js';
import { formatDate } from '../lib/utils.js';
import { ConfirmDialog } from './Modals.jsx';

function sourceBadge(lesson) {
  if (lesson.source === 'sample') return { label: 'Sample', className: 'gold' };
  if (lesson.source === 'ai') return { label: 'AI', className: '' };
  return { label: 'Draft', className: 'neutral' };
}

export default function LessonsView({
  lessons,
  onOpen,
  onNew,
  onImport,
  onDelete,
  onDuplicate,
  onExportLesson,
}) {
  const [query, setQuery] = useState('');
  const [pendingDelete, setPendingDelete] = useState(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return lessons;
    return lessons.filter((lesson) =>
      [lesson.title, lesson.subjectLabel, lesson.subtitle, `grade ${lesson.gradeLevel}`]
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }, [lessons, query]);

  return (
    <div className="view">
      <div className="view-header">
        <div>
          <span className="eyebrow">
            <Layers size={12} /> Lesson library
          </span>
          <h1>My lessons</h1>
          <p className="page-sub">
            Everything is saved automatically as a local lesson file. Open a deck to edit, present, or
            export it.
          </p>
        </div>
        <div className="lessons-toolbar">
          <div className="search-box">
            <Search />
            <input
              className="input"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search lessons…"
              aria-label="Search lessons"
            />
          </div>
          <button type="button" className="btn btn-ghost" onClick={onImport}>
            <Upload /> Import
          </button>
          <button type="button" className="btn btn-primary" onClick={onNew}>
            <Plus /> New presentation
          </button>
        </div>
      </div>

      {lessons.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <Sparkles size={24} />
          </div>
          <h2>Your first lesson deck starts here</h2>
          <p>
            Choose a topic, grade level, and teaching approach. TeachSlides will draft the flow, teacher
            notes, and a quick check in under a minute.
          </p>
          <button type="button" className="btn btn-primary" onClick={onNew}>
            <Plus /> Create a presentation
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <Search size={22} />
          </div>
          <h2>No lessons match “{query}”</h2>
          <p>Try a subject, grade level, or part of the lesson title.</p>
          <button type="button" className="btn btn-ghost" onClick={() => setQuery('')}>
            Clear search
          </button>
        </div>
      ) : (
        <div className="lesson-grid">
          {filtered.map((lesson) => {
            const badge = sourceBadge(lesson);
            const theme = getTheme(lesson.themeId);
            const miniDeck = {
              ...lesson,
              meta: lesson.meta || {},
              slides: lesson.firstSlide ? [lesson.firstSlide] : [{}],
            };
            return (
              <article
                className="lesson-card"
                key={lesson.id}
                onClick={() => onOpen(lesson.id)}
                tabIndex={0}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') onOpen(lesson.id);
                }}
              >
                <div className="lesson-preview">
                  <div className="lesson-thumb">
                    <SlideCanvas deck={miniDeck} slide={lesson.firstSlide || {}} index={0} theme={theme} />
                  </div>
                </div>
                <div className="lesson-body">
                  <h2 className="lesson-title">{lesson.title}</h2>
                  <div className="lesson-meta">
                    <span className={`badge ${badge.className}`}>{badge.label}</span>
                    <span>
                      Grade {lesson.gradeLevel} · {lesson.subjectLabel}
                    </span>
                    <span>·</span>
                    <span>{lesson.slideCount} slides</span>
                  </div>
                  <div className="lesson-meta" style={{ marginTop: 4 }}>
                    <span>Term {lesson.termLabel || '—'}</span>
                    <span>Updated {formatDate(lesson.updatedAt)}</span>
                  </div>
                </div>
                <div className="lesson-actions" onClick={(event) => event.stopPropagation()}>
                  <button type="button" className="btn btn-soft" onClick={() => onOpen(lesson.id)}>
                    <FolderOpen /> Open
                  </button>
                  <span className="grow" />
                  <button
                    type="button"
                    className="btn btn-icon"
                    title="Duplicate lesson"
                    onClick={() => onDuplicate(lesson.id)}
                  >
                    <Copy />
                  </button>
                  <button
                    type="button"
                    className="btn btn-icon"
                    title="Export to PowerPoint"
                    onClick={() => onExportLesson(lesson.id)}
                  >
                    <Download />
                  </button>
                  <button
                    type="button"
                    className="btn btn-icon"
                    title="Delete lesson"
                    onClick={() => setPendingDelete(lesson)}
                  >
                    <Trash2 />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {pendingDelete ? (
        <ConfirmDialog
          title="Delete this lesson?"
          message={`“${pendingDelete.title}” will be removed from this computer. Exported .pptx and .pdf files are not affected.`}
          confirmLabel="Delete lesson"
          danger
          onCancel={() => setPendingDelete(null)}
          onConfirm={() => {
            onDelete(pendingDelete.id);
            setPendingDelete(null);
          }}
        />
      ) : null}
    </div>
  );
}
