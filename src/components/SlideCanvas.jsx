import React from 'react';
import { languageById } from '../lib/curriculum.js';
import { getTheme, themeCssVars } from '../lib/themes.js';

function SlideBody({ deck, slide, index }) {
  const layout = slide?.layout || 'content';
  const bullets = Array.isArray(slide?.bullets) ? slide.bullets : [];
  const title = slide?.title || '';
  const subtitle = slide?.subtitle || '';
  const meta = deck.meta || {};
  const credit = [meta.teacherName, meta.schoolName].filter(Boolean).join(' · ');

  if (layout === 'title') {
    return (
      <div className={`title-body ${String(title || deck.title || '').length > 52 ? 'long-title' : ''}`}>
        <span className="eyebrow">
          Aralin sa {deck.subjectLabel || 'Lesson'} · Grade {deck.gradeLevel}
        </span>
        <h1>{title || deck.title}</h1>
        <div className="accent-stroke" />
        {subtitle ? <p className="lead">{subtitle}</p> : null}
        <div className="meta-chips">
          {deck.quarter ? <span>Quarter {deck.quarter}</span> : null}
          {deck.approachLabel ? <span>{deck.approachLabel}</span> : null}
          <span>{languageById(deck.language).label}</span>
        </div>
        {credit ? <p className="credit">{credit}</p> : null}
      </div>
    );
  }

  if (layout === 'objectives') {
    return (
      <>
        <div className="slide-head">
          <h2>{title}</h2>
          {subtitle ? <p className="lead">{subtitle}</p> : null}
        </div>
        <ol className="obj-list">
          {bullets.slice(0, 5).map((bullet, i) => (
            <li key={i}>
              <span className="obj-num">{i + 1}</span>
              <span>{bullet}</span>
            </li>
          ))}
        </ol>
      </>
    );
  }

  if (layout === 'section') {
    return (
      <div className="section-body">
        <span className="section-index">{String(index + 1).padStart(2, '0')}</span>
        <div className="section-copy">
          <h2>{title}</h2>
          {subtitle ? <p className="lead">{subtitle}</p> : null}
          <span className="phase-chip">{deck.approachLabel || 'Lesson flow'}</span>
        </div>
      </div>
    );
  }

  if (layout === 'activity' || layout === 'assessment') {
    return (
      <div className="panel-body">
        <span className="panel-label">
          {layout === 'assessment' ? 'Check for understanding' : 'Activity'}
        </span>
        <h2>{title}</h2>
        {subtitle ? <p className="lead">{subtitle}</p> : null}
        <ol className="panel-list">
          {bullets.slice(0, 6).map((bullet, i) => (
            <li key={i}>
              <span className="panel-num">{i + 1}</span>
              <span>{bullet}</span>
            </li>
          ))}
        </ol>
      </div>
    );
  }

  if (layout === 'summary') {
    return (
      <>
        <div className="slide-head">
          <h2>{title}</h2>
          {subtitle ? <p className="lead">{subtitle}</p> : null}
        </div>
        <ul className="summary-list">
          {bullets.slice(0, 6).map((bullet, i) => (
            <li key={i}>
              <span className="summary-check">✓</span>
              <span>{bullet}</span>
            </li>
          ))}
        </ul>
      </>
    );
  }

  if (layout === 'quiz') {
    return (
      <>
        <div className="slide-head quiz-head">
          <span className="quiz-label">Quick check</span>
          <h2>{title}</h2>
          {subtitle ? <p className="lead">{subtitle}</p> : null}
        </div>
        <div className="quiz-grid">
          {bullets.slice(0, 4).map((bullet, i) => (
            <div className="quiz-option" key={i}>
              <span className="quiz-letter">{String.fromCharCode(65 + i)}</span>
              <span>{bullet}</span>
            </div>
          ))}
        </div>
      </>
    );
  }

  if (layout === 'quote') {
    return (
      <div className="quote-body">
        <span className="quote-mark">“</span>
        <h2>{title}</h2>
        {subtitle ? <p className="lead">{subtitle}</p> : null}
      </div>
    );
  }

  if (layout === 'closing') {
    return (
      <div className="closing-body">
        <h2>{title || 'Salamat!'}</h2>
        <div className="accent-stroke center" />
        {subtitle ? <p className="lead">{subtitle}</p> : null}
        {credit ? <p className="credit">{credit}</p> : null}
        <span className="made-chip">Made with TeachSlides PH</span>
      </div>
    );
  }

  return (
    <>
      <div className="slide-head">
        <h2>{title}</h2>
        {subtitle ? <p className="lead">{subtitle}</p> : null}
      </div>
      <ul className="bullet-list">
        {bullets.slice(0, 8).map((bullet, i) => (
          <li key={i}>
            <span className="bullet-dot" />
            <span>{bullet}</span>
          </li>
        ))}
      </ul>
    </>
  );
}

export default function SlideCanvas({ deck, slide, index = 0, theme: themeProp, className = '' }) {
  if (!deck || !slide) return null;
  const theme = themeProp || getTheme(deck.themeId);
  const layout = slide.layout || 'content';
  const bulletCount = slide.bullets?.length || 0;
  const density = bulletCount >= 6 ? 'dense' : bulletCount >= 5 ? 'compact' : '';
  const total = deck.slides?.length || 0;
  const subject = deck.subjectLabel || 'Lesson';
  const showChrome = layout !== 'title' && layout !== 'closing';

  return (
    <div className={`slide-frame ${className}`} style={themeCssVars(theme)}>
      <div className={`slide-canvas layout-${layout} ${density}`}>
        <div className="slide-rail" />
        <div className="slide-sun sun-a" />
        <div className="slide-sun sun-b" />

        {showChrome ? (
          <div className="slide-top">
            <span className="slide-chip">
              {subject} · Grade {deck.gradeLevel}
            </span>
            <span className="slide-count">
              {index + 1} / {total}
            </span>
          </div>
        ) : null}

        <SlideBody deck={deck} slide={slide} index={index} />

        {showChrome ? (
          <div className="slide-foot">
            <span>
              {[deck.meta?.teacherName, deck.meta?.schoolName].filter(Boolean).join(' · ') ||
                'TeachSlides PH'}
            </span>
            <span>{deck.approachLabel || ''}</span>
          </div>
        ) : null}
      </div>
    </div>
  );
}
