import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  StickyNote,
  X,
} from 'lucide-react';
import SlideCanvas from './SlideCanvas.jsx';
import { getTheme } from '../lib/themes.js';

export default function Presenter({ deck, theme: themeProp, onClose }) {
  const [index, setIndex] = useState(0);
  const [notesOpen, setNotesOpen] = useState(false);
  const total = deck?.slides?.length || 0;
  const slide = deck?.slides?.[index];
  const theme = themeProp || getTheme(deck?.themeId);
  const nextSlide = deck?.slides?.[index + 1];

  useEffect(() => {
    const el = document.documentElement;
    if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
    return () => {
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    };
  }, []);

  useEffect(() => {
    const handler = (event) => {
      if (event.key === 'ArrowRight' || event.key === ' ' || event.key === 'PageDown') {
        event.preventDefault();
        setIndex((value) => Math.min(total - 1, value + 1));
      } else if (event.key === 'ArrowLeft' || event.key === 'PageUp') {
        event.preventDefault();
        setIndex((value) => Math.max(0, value - 1));
      } else if (event.key === 'Home') {
        setIndex(0);
      } else if (event.key === 'End') {
        setIndex(total - 1);
      } else if (event.key === 'Escape') {
        onClose();
      } else if (event.key === 'n' || event.key === 'N') {
        setNotesOpen((value) => !value);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [total, onClose]);

  if (!slide) return null;

  return (
    <div className={`presenter ${notesOpen ? 'notes-open' : ''}`} role="dialog" aria-modal="true">
      <div className="presenter-top">
        <span className="title">{deck.title}</span>
        <span>
          Grade {deck.gradeLevel} · {deck.subjectLabel}
        </span>
        <span style={{ marginLeft: 'auto' }}>
          <button
            type="button"
            className="presenter-btn"
            style={{ width: 'auto', padding: '0 10px', display: 'inline-flex', gap: 6 }}
            onClick={() => setNotesOpen((value) => !value)}
            title="Toggle teacher notes (N)"
          >
            <StickyNote size={14} /> Notes
          </button>
        </span>
        <button type="button" className="presenter-btn" onClick={onClose} title="Exit presentation (Esc)">
          <X />
        </button>
      </div>

      <div className="presenter-main">
        <div className="presenter-stage">
          <div className="presenter-frame">
            <SlideCanvas deck={deck} slide={slide} index={index} theme={theme} />
          </div>
          <div className="presenter-nav">
            <button
              type="button"
              className="presenter-btn"
              onClick={() => setIndex((value) => Math.max(0, value - 1))}
              disabled={index === 0}
              title="Previous slide"
            >
              <ChevronLeft />
            </button>
            <span className="presenter-counter">
              {index + 1} / {total}
            </span>
            <button
              type="button"
              className="presenter-btn"
              onClick={() => setIndex((value) => Math.min(total - 1, value + 1))}
              disabled={index === total - 1}
              title="Next slide"
            >
              <ChevronRight />
            </button>
            <button
              type="button"
              className="presenter-btn"
              onClick={() => {
                const el = document.documentElement;
                if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
                else el.requestFullscreen?.().catch(() => {});
              }}
              title="Toggle full screen"
            >
              <Maximize2 />
            </button>
          </div>
        </div>

        {notesOpen ? (
          <aside className="presenter-notes">
            <h3>Teacher notes · slide {index + 1}</h3>
            <p>{slide.notes || 'No notes for this slide.'}</p>
            {nextSlide ? (
              <div style={{ marginTop: 22, paddingTop: 16, borderTop: '1px solid rgba(255,255,255,.09)' }}>
                <h3>Next</h3>
                <p style={{ color: '#8fa79b' }}>{nextSlide.title}</p>
              </div>
            ) : null}
          </aside>
        ) : null}
      </div>

      <div className="presenter-progress">
        <div style={{ width: `${((index + 1) / total) * 100}%` }} />
      </div>
    </div>
  );
}
