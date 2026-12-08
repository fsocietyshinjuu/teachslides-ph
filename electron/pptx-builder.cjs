const PptxGenJSModule = require('pptxgenjs');

const PptxGenJS = PptxGenJSModule.default || PptxGenJSModule;

const FALLBACK_THEME = {
  bg: '#FBF7EC',
  surface: '#FFFFFF',
  ink: '#172A2E',
  muted: '#5B6D70',
  accent: '#0E7C72',
  accent2: '#E7A62B',
  accentInk: '#FFFFFF',
  panel: '#E7F1EC',
  panelInk: '#173D39',
  line: '#E6DCC8',
  pptHeading: 'Georgia',
  pptBody: 'Segoe UI',
};

const W = 13.333;
const H = 7.5;

function hex(color) {
  return String(color || '').replace('#', '').toUpperCase();
}

function safeText(value) {
  return String(value ?? '').replace(/\r/g, '').trim();
}

function titleSize(title) {
  const length = safeText(title).length;
  if (length > 78) return 24;
  if (length > 55) return 27;
  return 31;
}

function addChip(slide, pptx, text, x, y, fill, color, options = {}) {
  const label = safeText(text).toUpperCase();
  if (!label) return;
  const width = options.w || Math.min(4.8, Math.max(1.1, 0.28 + label.length * 0.095));
  const height = options.h || 0.32;
  slide.addShape(pptx.ShapeType.roundRect, {
    x,
    y,
    w: width,
    h: height,
    rectRadius: 0.08,
    fill: { color: hex(fill) },
    line: { color: hex(fill), transparency: 100 },
  });
  slide.addText(label, {
    x,
    y: y - 0.01,
    w: width,
    h: height + 0.02,
    align: 'center',
    valign: 'middle',
    fontFace: themeFontBody(options),
    fontSize: options.fontSize || 9,
    bold: true,
    charSpacing: 1.2,
    color: hex(color),
  });
}

function themeFontBody(options) {
  return options.fontFace || 'Segoe UI';
}

function addSun(slide, pptx, theme, variant = 'normal') {
  const big = variant === 'title' ? 5.0 : 3.3;
  const x = variant === 'title' ? 9.2 : 11.0;
  const y = variant === 'title' ? -1.4 : -1.1;
  slide.addShape(pptx.ShapeType.ellipse, {
    x,
    y,
    w: big,
    h: big,
    fill: { color: hex(theme.accent2), transparency: 82 },
    line: { color: hex(theme.accent2), transparency: 100 },
  });
  slide.addShape(pptx.ShapeType.ellipse, {
    x: x + big * 0.28,
    y: y + big * 0.28,
    w: big * 0.44,
    h: big * 0.44,
    fill: { color: hex(theme.accent), transparency: 86 },
    line: { color: hex(theme.accent), transparency: 100 },
  });
}

function addBaseSlide(pptx, theme, variant = 'normal') {
  const slide = pptx.addSlide();
  slide.background = { color: hex(theme.bg) };
  slide.addShape(pptx.ShapeType.rect, {
    x: 0,
    y: 0,
    w: 0.14,
    h: H,
    fill: { color: hex(theme.accent) },
    line: { color: hex(theme.accent), transparency: 100 },
  });
  addSun(slide, pptx, theme, variant);
  slide.addShape(pptx.ShapeType.rect, {
    x: 0.55,
    y: H - 0.55,
    w: 12.1,
    h: 0.03,
    fill: { color: hex(theme.line) },
    line: { color: hex(theme.line), transparency: 100 },
  });
  return slide;
}

function addFooter(slide, deck, theme, index, total) {
  const meta = deck.meta || {};
  const left = [meta.teacherName, meta.schoolName].filter(Boolean).join('  •  ');
  slide.addText(left || `${deck.subjectLabel || 'Lesson'} • Grade ${deck.gradeLevel || ''}`, {
    x: 0.95,
    y: H - 0.48,
    w: 8.7,
    h: 0.3,
    fontFace: theme.pptBody,
    fontSize: 8.5,
    color: hex(theme.muted),
  });
  slide.addText(`${index + 1} / ${total}`, {
    x: 11.2,
    y: H - 0.48,
    w: 1.5,
    h: 0.3,
    align: 'right',
    fontFace: theme.pptBody,
    fontSize: 8.5,
    color: hex(theme.muted),
  });
}

function renderTitle(slide, pptx, deck, slideData, theme) {
  const subject = deck.subjectLabel || 'Lesson';
  const chipText = `Grade ${deck.gradeLevel || ''}  •  ${subject}  •  Quarter ${deck.quarter || ''}`;
  addChip(slide, pptx, chipText, 0.95, 0.75, theme.accent, theme.accentInk, {
    w: 5.4,
    fontSize: 9.5,
  });
  slide.addText(safeText(slideData.title) || safeText(deck.title), {
    x: 0.95,
    y: 1.85,
    w: 8.7,
    h: 2.1,
    fontFace: theme.pptHeading,
    fontSize: 44,
    bold: true,
    color: hex(theme.ink),
    valign: 'bottom',
    fit: 'shrink',
  });
  slide.addShape(pptx.ShapeType.rect, {
    x: 0.98,
    y: 4.12,
    w: 1.6,
    h: 0.07,
    fill: { color: hex(theme.accent2) },
    line: { color: hex(theme.accent2), transparency: 100 },
  });
  if (safeText(slideData.subtitle)) {
    slide.addText(safeText(slideData.subtitle), {
      x: 0.95,
      y: 4.4,
      w: 8.9,
      h: 0.9,
      fontFace: theme.pptBody,
      fontSize: 17,
      color: hex(theme.muted),
    });
  }
  const meta = deck.meta || {};
  const credit = [meta.teacherName, meta.schoolName].filter(Boolean).join('  •  ');
  if (credit) {
    slide.addText(credit, {
      x: 0.95,
      y: 5.75,
      w: 8.5,
      h: 0.4,
      fontFace: theme.pptBody,
      fontSize: 11,
      color: hex(theme.muted),
    });
  }
  addChip(slide, pptx, deck.approachLabel || 'Lesson', 0.95, 6.3, theme.panel, theme.panelInk, {
    w: 2.4,
    fontSize: 8.5,
  });
}

function renderObjectives(slide, pptx, deck, slideData, theme) {
  slide.addText(safeText(slideData.title) || 'Learning Objectives', {
    x: 0.95,
    y: 1.15,
    w: 11.3,
    h: 0.8,
    fontFace: theme.pptHeading,
    fontSize: 32,
    bold: true,
    color: hex(theme.ink),
  });
  if (safeText(slideData.subtitle)) {
    slide.addText(safeText(slideData.subtitle), {
      x: 0.95,
      y: 1.98,
      w: 11.2,
      h: 0.45,
      fontFace: theme.pptBody,
      fontSize: 14,
      color: hex(theme.muted),
    });
  }
  const items = (slideData.bullets || []).slice(0, 4);
  const step = 0.95;
  const start = 2.62;
  items.forEach((item, index) => {
    const y = start + index * step;
    slide.addShape(pptx.ShapeType.ellipse, {
      x: 1.0,
      y,
      w: 0.5,
      h: 0.5,
      fill: { color: hex(theme.accent) },
      line: { color: hex(theme.accent), transparency: 100 },
    });
    slide.addText(String(index + 1), {
      x: 1.0,
      y: y - 0.01,
      w: 0.5,
      h: 0.52,
      align: 'center',
      valign: 'middle',
      fontFace: theme.pptBody,
      fontSize: 15,
      bold: true,
      color: hex(theme.accentInk),
    });
    slide.addText(safeText(item), {
      x: 1.72,
      y: y - 0.02,
      w: 10.2,
      h: 0.6,
      fontFace: theme.pptBody,
      fontSize: 17,
      color: hex(theme.ink),
      valign: 'middle',
      fit: 'shrink',
    });
  });
}

function renderSection(slide, pptx, deck, slideData, theme, index) {
  slide.addText(String(index + 1).padStart(2, '0'), {
    x: 0.8,
    y: 0.85,
    w: 2.4,
    h: 1.4,
    fontFace: theme.pptHeading,
    fontSize: 84,
    bold: true,
    color: hex(theme.accent),
  });
  slide.addShape(pptx.ShapeType.rect, {
    x: 0.85,
    y: 2.3,
    w: 0.08,
    h: 1.3,
    fill: { color: hex(theme.accent2) },
    line: { color: hex(theme.accent2), transparency: 100 },
  });
  slide.addText(safeText(slideData.title), {
    x: 1.2,
    y: 2.2,
    w: 10.9,
    h: 1.25,
    fontFace: theme.pptHeading,
    fontSize: 46,
    bold: true,
    color: hex(theme.ink),
    valign: 'middle',
    fit: 'shrink',
  });
  if (safeText(slideData.subtitle)) {
    slide.addText(safeText(slideData.subtitle), {
      x: 1.22,
      y: 3.6,
      w: 10.2,
      h: 0.8,
      fontFace: theme.pptBody,
      fontSize: 18,
      color: hex(theme.muted),
    });
  }
  addChip(slide, pptx, deck.approachLabel || 'Lesson flow', 1.22, 4.75, theme.panel, theme.panelInk, {
    w: 3.0,
    fontSize: 8.5,
  });
}

function renderContent(slide, pptx, deck, slideData, theme) {
  slide.addText(safeText(slideData.title), {
    x: 0.95,
    y: 1.12,
    w: 11.2,
    h: 1.1,
    fontFace: theme.pptHeading,
    fontSize: titleSize(slideData.title),
    bold: true,
    color: hex(theme.ink),
    fit: 'shrink',
  });
  let y = 2.15;
  if (safeText(slideData.subtitle)) {
    slide.addText(safeText(slideData.subtitle), {
      x: 0.95,
      y,
      w: 11.0,
      h: 0.5,
      fontFace: theme.pptBody,
      fontSize: 14,
      color: hex(theme.muted),
    });
    y += 0.55;
  }
  const items = (slideData.bullets || []).slice(0, 6);
  const step = items.length >= 6 ? 0.65 : items.length >= 5 ? 0.72 : 0.83;
  const fontSize = items.length >= 6 ? 14.5 : items.length >= 5 ? 16 : 17.5;
  items.forEach((item, index) => {
    const top = y + index * step;
    slide.addShape(pptx.ShapeType.ellipse, {
      x: 1.02,
      y: top + 0.13,
      w: 0.12,
      h: 0.12,
      fill: { color: hex(theme.accent2) },
      line: { color: hex(theme.accent2), transparency: 100 },
    });
    slide.addText(safeText(item), {
      x: 1.32,
      y: top,
      w: 10.5,
      h: step - 0.06,
      fontFace: theme.pptBody,
      fontSize,
      color: hex(theme.ink),
      fit: 'shrink',
      valign: 'top',
    });
  });
}

function renderPanelSlide(slide, pptx, deck, slideData, theme, kind) {
  slide.addShape(pptx.ShapeType.roundRect, {
    x: 0.82,
    y: 1.35,
    w: 11.7,
    h: 5.15,
    rectRadius: 0.06,
    fill: { color: hex(theme.panel) },
    line: { color: hex(theme.line) },
  });
  slide.addShape(pptx.ShapeType.rect, {
    x: 0.82,
    y: 1.35,
    w: 0.1,
    h: 5.15,
    fill: { color: hex(kind === 'assessment' ? theme.accent2 : theme.accent) },
    line: {
      color: hex(kind === 'assessment' ? theme.accent2 : theme.accent),
      transparency: 100,
    },
  });
  const label = kind === 'assessment' ? 'Check for understanding' : 'Activity';
  addChip(slide, pptx, label, 1.15, 1.62, kind === 'assessment' ? theme.accent2 : theme.accent, theme.accentInk, {
    w: 2.7,
    fontSize: 8.5,
  });
  slide.addText(safeText(slideData.title), {
    x: 1.15,
    y: 2.08,
    w: 10.7,
    h: 0.8,
    fontFace: theme.pptHeading,
    fontSize: 29,
    bold: true,
    color: hex(theme.panelInk),
    fit: 'shrink',
  });
  if (safeText(slideData.subtitle)) {
    slide.addText(safeText(slideData.subtitle), {
      x: 1.15,
      y: 2.88,
      w: 10.5,
      h: 0.38,
      fontFace: theme.pptBody,
      fontSize: 13.5,
      color: hex(theme.muted),
    });
  }
  const items = (slideData.bullets || []).slice(0, 5);
  const start = safeText(slideData.subtitle) ? 3.38 : 3.05;
  const step = items.length >= 5 ? 0.58 : 0.64;
  const fontSize = items.length >= 5 ? 14 : 15.5;
  items.forEach((item, index) => {
    const top = start + index * step;
    slide.addShape(pptx.ShapeType.ellipse, {
      x: 1.2,
      y: top + 0.05,
      w: 0.3,
      h: 0.3,
      fill: { color: hex(kind === 'assessment' ? theme.accent2 : theme.accent) },
      line: {
        color: hex(kind === 'assessment' ? theme.accent2 : theme.accent),
        transparency: 100,
      },
    });
    slide.addText(String(index + 1), {
      x: 1.2,
      y: top + 0.035,
      w: 0.3,
      h: 0.33,
      align: 'center',
      valign: 'middle',
      fontFace: theme.pptBody,
      fontSize: 10,
      bold: true,
      color: hex(theme.accentInk),
    });
    slide.addText(safeText(item), {
      x: 1.68,
      y: top,
      w: 10.0,
      h: step - 0.03,
      fontFace: theme.pptBody,
      fontSize,
      color: hex(theme.panelInk),
      fit: 'shrink',
    });
  });
}

function renderSummary(slide, pptx, deck, slideData, theme) {
  slide.addText(safeText(slideData.title) || 'Key Takeaways', {
    x: 0.95,
    y: 1.15,
    w: 11.2,
    h: 0.8,
    fontFace: theme.pptHeading,
    fontSize: 32,
    bold: true,
    color: hex(theme.ink),
  });
  if (safeText(slideData.subtitle)) {
    slide.addText(safeText(slideData.subtitle), {
      x: 0.95,
      y: 1.98,
      w: 11.0,
      h: 0.45,
      fontFace: theme.pptBody,
      fontSize: 14,
      color: hex(theme.muted),
    });
  }
  const items = (slideData.bullets || []).slice(0, 5);
  const start = 2.65;
  const step = 0.78;
  items.forEach((item, index) => {
    const top = start + index * step;
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 1.0,
      y: top,
      w: 0.34,
      h: 0.34,
      rectRadius: 0.08,
      fill: { color: hex(theme.accent) },
      line: { color: hex(theme.accent), transparency: 100 },
    });
    slide.addText('✓', {
      x: 1.0,
      y: top - 0.02,
      w: 0.34,
      h: 0.38,
      align: 'center',
      valign: 'middle',
      fontFace: 'Segoe UI Symbol',
      fontSize: 13,
      bold: true,
      color: hex(theme.accentInk),
    });
    slide.addText(safeText(item), {
      x: 1.55,
      y: top - 0.03,
      w: 10.3,
      h: 0.58,
      fontFace: theme.pptBody,
      fontSize: 16.5,
      color: hex(theme.ink),
      fit: 'shrink',
    });
  });
}

function renderQuiz(slide, pptx, deck, slideData, theme) {
  addChip(slide, pptx, 'Quick check', 0.95, 0.72, theme.accent2, theme.accentInk, {
    w: 1.9,
    fontSize: 8.5,
  });
  slide.addText(safeText(slideData.title), {
    x: 0.95,
    y: 1.25,
    w: 11.3,
    h: 1.35,
    fontFace: theme.pptHeading,
    fontSize: titleSize(slideData.title) + 1,
    bold: true,
    color: hex(theme.ink),
    fit: 'shrink',
  });
  if (safeText(slideData.subtitle)) {
    slide.addText(safeText(slideData.subtitle), {
      x: 0.95,
      y: 2.66,
      w: 11.0,
      h: 0.35,
      fontFace: theme.pptBody,
      fontSize: 13,
      color: hex(theme.muted),
    });
  }
  const items = (slideData.bullets || []).slice(0, 4);
  const boxW = 5.55;
  const boxH = 1.12;
  const gapX = 0.22;
  const gapY = 0.18;
  items.forEach((item, index) => {
    const column = index % 2;
    const row = Math.floor(index / 2);
    const x = 0.95 + column * (boxW + gapX);
    const y = 3.3 + row * (boxH + gapY);
    slide.addShape(pptx.ShapeType.roundRect, {
      x,
      y,
      w: boxW,
      h: boxH,
      rectRadius: 0.08,
      fill: { color: hex(theme.surface) },
      line: { color: hex(theme.line) },
    });
    slide.addShape(pptx.ShapeType.ellipse, {
      x: x + 0.22,
      y: y + 0.28,
      w: 0.45,
      h: 0.45,
      fill: { color: hex(theme.panel) },
      line: { color: hex(theme.panel), transparency: 100 },
    });
    slide.addText(String.fromCharCode(65 + index), {
      x: x + 0.22,
      y: y + 0.27,
      w: 0.45,
      h: 0.47,
      align: 'center',
      valign: 'middle',
      fontFace: theme.pptBody,
      fontSize: 14,
      bold: true,
      color: hex(theme.accent),
    });
    slide.addText(safeText(item), {
      x: x + 0.82,
      y: y + 0.1,
      w: boxW - 1.0,
      h: boxH - 0.2,
      fontFace: theme.pptBody,
      fontSize: 14,
      color: hex(theme.ink),
      valign: 'middle',
      fit: 'shrink',
    });
  });
}

function renderQuote(slide, pptx, deck, slideData, theme) {
  slide.addText('“', {
    x: 0.85,
    y: 0.7,
    w: 1.5,
    h: 2.0,
    fontFace: theme.pptHeading,
    fontSize: 120,
    bold: true,
    color: hex(theme.accent2),
  });
  slide.addText(safeText(slideData.title), {
    x: 1.55,
    y: 2.0,
    w: 10.2,
    h: 2.0,
    fontFace: theme.pptHeading,
    fontSize: 36,
    italic: true,
    color: hex(theme.ink),
    fit: 'shrink',
  });
  if (safeText(slideData.subtitle)) {
    slide.addText(safeText(slideData.subtitle), {
      x: 1.58,
      y: 4.25,
      w: 9.8,
      h: 0.8,
      fontFace: theme.pptBody,
      fontSize: 16,
      color: hex(theme.muted),
    });
  }
}

function renderClosing(slide, pptx, deck, slideData, theme) {
  slide.addText(safeText(slideData.title) || 'Salamat!', {
    x: 0.95,
    y: 2.15,
    w: 11.3,
    h: 1.3,
    align: 'center',
    fontFace: theme.pptHeading,
    fontSize: 56,
    bold: true,
    color: hex(theme.ink),
    fit: 'shrink',
  });
  slide.addShape(pptx.ShapeType.rect, {
    x: 5.9,
    y: 3.62,
    w: 1.5,
    h: 0.07,
    fill: { color: hex(theme.accent2) },
    line: { color: hex(theme.accent2), transparency: 100 },
  });
  if (safeText(slideData.subtitle)) {
    slide.addText(safeText(slideData.subtitle), {
      x: 1.9,
      y: 3.95,
      w: 9.4,
      h: 1.0,
      align: 'center',
      fontFace: theme.pptBody,
      fontSize: 19,
      color: hex(theme.muted),
    });
  }
  const meta = deck.meta || {};
  const credit = [meta.teacherName, meta.schoolName].filter(Boolean).join('  •  ');
  if (credit) {
    slide.addText(credit, {
      x: 1.9,
      y: 5.35,
      w: 9.4,
      h: 0.4,
      align: 'center',
      fontFace: theme.pptBody,
      fontSize: 11,
      color: hex(theme.muted),
    });
  }
  addChip(slide, pptx, 'Made with TeachSlides PH', 5.45, 6.15, theme.panel, theme.panelInk, {
    w: 2.45,
    fontSize: 7.5,
  });
}

function buildPptx(deck, themeInput) {
  const theme = { ...FALLBACK_THEME, ...(themeInput || {}) };
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE';
  pptx.author = deck?.meta?.teacherName || 'TeachSlides PH';
  pptx.company = deck?.meta?.schoolName || 'TeachSlides PH';
  pptx.subject = `${deck?.subjectLabel || 'Lesson'} — Grade ${deck?.gradeLevel || ''}`;
  pptx.title = deck?.title || 'TeachSlides presentation';
  pptx.lang = 'en-PH';
  pptx.theme = {
    headFontFace: theme.pptHeading,
    bodyFontFace: theme.pptBody,
    lang: 'en-PH',
  };

  const slides = Array.isArray(deck?.slides) ? deck.slides : [];
  const total = slides.length;

  slides.forEach((slideData, index) => {
    const variant = slideData.layout === 'title' ? 'title' : 'normal';
    const slide = addBaseSlide(pptx, theme, variant);
    const layout = slideData.layout || 'content';

    if (layout === 'title') renderTitle(slide, pptx, deck, slideData, theme);
    else if (layout === 'objectives') renderObjectives(slide, pptx, deck, slideData, theme);
    else if (layout === 'section') renderSection(slide, pptx, deck, slideData, theme, index);
    else if (layout === 'activity' || layout === 'assessment') {
      renderPanelSlide(slide, pptx, deck, slideData, theme, layout);
    } else if (layout === 'summary') renderSummary(slide, pptx, deck, slideData, theme);
    else if (layout === 'quiz') renderQuiz(slide, pptx, deck, slideData, theme);
    else if (layout === 'quote') renderQuote(slide, pptx, deck, slideData, theme);
    else if (layout === 'closing') renderClosing(slide, pptx, deck, slideData, theme);
    else renderContent(slide, pptx, deck, slideData, theme);

    addFooter(slide, deck, theme, index, total);

    const notes = safeText(slideData.notes);
    slide.addNotes(
      notes
        ? `${notes}\n\n— TeachSlides PH • Slide ${index + 1} of ${total}`
        : `TeachSlides PH • Slide ${index + 1} of ${total}`
    );
  });

  return pptx;
}

module.exports = { buildPptx, FALLBACK_THEME };
