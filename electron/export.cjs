const { app, dialog, BrowserWindow } = require('electron');
const fs = require('fs');
const path = require('path');
const { buildPptx, FALLBACK_THEME } = require('./pptx-builder.cjs');

function safeFileName(value, fallback = 'TeachSlides presentation') {
  return (
    String(value || '')
      .replace(/[\\/:*?"<>|]+/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 90) || fallback
  );
}

async function chooseSavePath(parentWindow, title, defaultName, extension, filterName) {
  const result = await dialog.showSaveDialog(parentWindow || undefined, {
    title,
    defaultPath: path.join(app.getPath('documents'), defaultName),
    filters: [{ name: filterName, extensions: [extension] }],
  });
  if (result.canceled || !result.filePath) return null;
  return result.filePath;
}

async function exportPptx(parentWindow, deck, theme) {
  const filePath = await chooseSavePath(
    parentWindow,
    'Export presentation to PowerPoint',
    `${safeFileName(deck?.title)}.pptx`,
    'pptx',
    'PowerPoint presentation'
  );
  if (!filePath) return { canceled: true };

  const pptx = buildPptx(deck, theme);
  const output = await pptx.write({ outputType: 'nodebuffer', compression: true });
  fs.writeFileSync(filePath, Buffer.from(output));
  return { canceled: false, path: filePath, format: 'pptx' };
}

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function footerHtml(deck, theme, index, total) {
  const meta = deck.meta || {};
  const left = [meta.teacherName, meta.schoolName].filter(Boolean).join('  •  ');
  return `<footer class="footer"><span>${esc(left || `${deck.subjectLabel || 'Lesson'} • Grade ${deck.gradeLevel || ''}`)}</span><span>${index + 1} / ${total}</span></footer>`;
}

function bulletsHtml(items, numbered = false) {
  return `<ol class="bullets ${numbered ? 'numbered' : ''}">${(items || [])
    .map(
      (item, index) =>
        `<li>${numbered ? `<span class="bullet-num">${index + 1}</span>` : '<span class="dot"></span>'}<span>${esc(item)}</span></li>`
    )
    .join('')}</ol>`;
}

function renderSlide(deck, slide, index, total, theme) {
  const layout = slide.layout || 'content';
  const chip = `${deck.subjectLabel || 'Lesson'} • Grade ${deck.gradeLevel || ''}`;
  const top = `<div class="topline"><span class="chip">${esc(chip)}</span><span>Quarter ${esc(deck.quarter || '')}</span></div>`;
  const foot = footerHtml(deck, theme, index, total);
  const shell = (inner, extra = '') =>
    `<section class="slide ${layout} ${extra}"><div class="rail"></div><div class="sun sun1"></div><div class="sun sun2"></div>${inner}${foot}</section>`;

  if (layout === 'title') {
    const meta = deck.meta || {};
    const credit = [meta.teacherName, meta.schoolName].filter(Boolean).join('  •  ');
    return `<section class="slide title"><div class="rail"></div><div class="sun sun1"></div><div class="sun sun2"></div>
      <div class="title-hero">
        <div class="chip">${esc(chip)} • Quarter ${esc(deck.quarter || '')}</div>
        <h1>${esc(slide.title || deck.title)}</h1>
        <div class="accent-line"></div>
        <p class="lead">${esc(slide.subtitle || deck.subtitle || '')}</p>
        <div class="meta"><span>${esc(deck.approachLabel || 'Lesson')}</span><span>${esc(deck.language === 'fil' ? 'Filipino' : deck.language === 'bilingual' ? 'Bilingual' : 'English')}</span></div>
        ${credit ? `<p class="credit">${esc(credit)}</p>` : ''}
      </div>${foot}</section>`;
  }

  if (layout === 'objectives') {
    return shell(
      `<div class="head"><h1>${esc(slide.title)}</h1>${slide.subtitle ? `<p class="lead">${esc(slide.subtitle)}</p>` : ''}</div>
       <ol class="checklist">${(slide.bullets || [])
         .map((item, i) => `<li><span class="num">${i + 1}</span><span>${esc(item)}</span></li>`)
         .join('')}</ol>`
    );
  }

  if (layout === 'section') {
    return shell(
      `<div class="section-wrap"><div class="big-num">${String(index + 1).padStart(2, '0')}</div><div class="section-copy"><h1>${esc(slide.title)}</h1>${slide.subtitle ? `<p class="lead">${esc(slide.subtitle)}</p>` : ''}<span class="phase">${esc(deck.approachLabel || 'Lesson flow')}</span></div></div>`
    );
  }

  if (layout === 'activity' || layout === 'assessment') {
    const label = layout === 'assessment' ? 'Check for understanding' : 'Activity';
    return shell(
      `<div class="panel ${layout}"><span class="badge">${esc(label)}</span>
       <h1>${esc(slide.title)}</h1>
       ${slide.subtitle ? `<p class="lead">${esc(slide.subtitle)}</p>` : ''}
       ${bulletsHtml(slide.bullets, true)}</div>`
    );
  }

  if (layout === 'summary') {
    return shell(
      `<div class="head"><h1>${esc(slide.title)}</h1>${slide.subtitle ? `<p class="lead">${esc(slide.subtitle)}</p>` : ''}</div>
       <ul class="summary-list">${(slide.bullets || [])
         .map((item) => `<li><span class="check">✓</span><span>${esc(item)}</span></li>`)
         .join('')}</ul>`
    );
  }

  if (layout === 'quiz') {
    return shell(
      `${top}<div class="head quiz-head"><span class="badge">Quick check</span><h1>${esc(slide.title)}</h1>${slide.subtitle ? `<p class="lead">${esc(slide.subtitle)}</p>` : ''}</div>
       <div class="quiz-grid">${(slide.bullets || [])
         .slice(0, 4)
         .map(
           (item, i) =>
             `<div class="option"><span class="letter">${String.fromCharCode(65 + i)}</span><span>${esc(item)}</span></div>`
         )
         .join('')}</div>`
    );
  }

  if (layout === 'quote') {
    return shell(
      `<div class="quote-mark">“</div><div class="quote-wrap"><h1>${esc(slide.title)}</h1>${slide.subtitle ? `<p class="lead">${esc(slide.subtitle)}</p>` : ''}</div>`
    );
  }

  if (layout === 'closing') {
    const meta = deck.meta || {};
    const credit = [meta.teacherName, meta.schoolName].filter(Boolean).join('  •  ');
    return shell(
      `<div class="closing-wrap"><h1>${esc(slide.title || 'Salamat!')}</h1><div class="accent-line center"></div>${slide.subtitle ? `<p class="lead">${esc(slide.subtitle)}</p>` : ''}${credit ? `<p class="credit">${esc(credit)}</p>` : ''}<span class="made">Made with TeachSlides PH</span></div>`
    );
  }

  return shell(
    `${top}<div class="head"><h1>${esc(slide.title)}</h1>${slide.subtitle ? `<p class="lead">${esc(slide.subtitle)}</p>` : ''}</div>${bulletsHtml(slide.bullets)}`
  );
}

function buildDeckHtml(deck, themeInput) {
  const theme = { ...FALLBACK_THEME, ...(themeInput || {}) };
  const total = Array.isArray(deck?.slides) ? deck.slides.length : 0;
  const slides = (deck?.slides || []).map((slide, index) => renderSlide(deck, slide, index, total, theme)).join('\n');

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${esc(deck?.title || 'TeachSlides presentation')}</title>
<style>
  @page { size: 13.333in 7.5in; margin: 0; }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; background: #ffffff; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  body { font-family: ${theme.fontBody || 'Segoe UI, sans-serif'}; }
  .slide {
    position: relative; width: 1280px; height: 720px; overflow: hidden;
    background: ${theme.bg}; color: ${theme.ink}; padding: 48px 72px 74px;
    page-break-after: always; break-after: page;
  }
  .slide:last-child { page-break-after: auto; break-after: auto; }
  .rail { position: absolute; left: 0; top: 0; width: 14px; height: 100%; background: ${theme.accent}; }
  .sun { position: absolute; border-radius: 50%; pointer-events: none; }
  .sun1 { width: 330px; height: 330px; right: -105px; top: -130px; background: ${theme.accent2}; opacity: .16; }
  .sun2 { width: 170px; height: 170px; right: 55px; top: -25px; background: ${theme.accent}; opacity: .12; }
  h1 { font-family: ${theme.fontHeading}; color: ${theme.ink}; margin: 0; }
  .head { margin-top: 22px; max-width: 1080px; }
  .head h1 { font-size: 46px; line-height: 1.1; letter-spacing: -.4px; }
  .head .lead { margin: 12px 0 0; font-size: 18px; color: ${theme.muted}; line-height: 1.4; }
  .topline { display: flex; justify-content: space-between; align-items: center; font-size: 13px; color: ${theme.muted}; }
  .chip, .badge, .phase { display: inline-block; background: ${theme.panel}; color: ${theme.panelInk}; border-radius: 999px; padding: 7px 14px; font-size: 11px; font-weight: 700; letter-spacing: .09em; text-transform: uppercase; font-family: ${theme.fontBody}; }
  .footer { position: absolute; left: 72px; right: 72px; bottom: 18px; display: flex; justify-content: space-between; border-top: 1px solid ${theme.line}; padding-top: 9px; font-size: 12.5px; color: ${theme.muted}; }
  .bullets { list-style: none; margin: 30px 0 0; padding: 0; }
  .bullets li { display: flex; gap: 16px; align-items: flex-start; margin: 0 0 20px; font-size: 22px; line-height: 1.38; color: ${theme.ink}; }
  .bullets .dot { flex: 0 0 auto; width: 10px; height: 10px; border-radius: 50%; background: ${theme.accent2}; margin-top: 12px; }
  .bullets .bullet-num { flex: 0 0 auto; width: 30px; height: 30px; border-radius: 50%; background: ${theme.accent}; color: ${theme.accentInk}; display: grid; place-items: center; font-size: 13px; font-weight: 700; margin-top: 2px; }
  .checklist { list-style: none; margin: 34px 0 0; padding: 0; }
  .checklist li { display: flex; gap: 20px; align-items: flex-start; margin-bottom: 26px; font-size: 22px; line-height: 1.35; }
  .checklist .num { flex: 0 0 auto; width: 46px; height: 46px; border-radius: 50%; background: ${theme.accent}; color: ${theme.accentInk}; display: grid; place-items: center; font-weight: 700; font-size: 18px; font-family: ${theme.fontBody}; }
  .title { padding-top: 62px; }
  .title-hero { position: absolute; left: 76px; top: 104px; width: 900px; }
  .title-hero h1 { font-size: 64px; line-height: 1.05; letter-spacing: -1px; margin: 26px 0 24px; max-width: 900px; }
  .title-hero .lead { font-size: 24px; line-height: 1.4; color: ${theme.muted}; max-width: 780px; margin: 0; }
  .accent-line { width: 150px; height: 7px; border-radius: 4px; background: ${theme.accent2}; }
  .accent-line.center { margin: 22px auto 0; }
  .meta { display: flex; gap: 10px; margin-top: 34px; flex-wrap: wrap; }
  .meta span { border: 1px solid ${theme.line}; color: ${theme.ink}; padding: 8px 16px; border-radius: 999px; font-size: 13px; font-weight: 600; }
  .credit { margin-top: 30px; color: ${theme.muted}; font-size: 15px; }
  .section-wrap { position: absolute; left: 90px; top: 170px; display: flex; gap: 42px; align-items: flex-start; width: 1080px; }
  .big-num { font-family: ${theme.fontHeading}; font-size: 96px; font-weight: 700; color: ${theme.accent}; line-height: 1; opacity: .95; }
  .section-copy { border-left: 8px solid ${theme.accent2}; padding-left: 34px; }
  .section-copy h1 { font-size: 60px; line-height: 1.05; }
  .section-copy .lead { color: ${theme.muted}; font-size: 22px; margin: 19px 0 26px; line-height: 1.4; }
  .panel { position: absolute; left: 62px; right: 62px; top: 116px; bottom: 96px; background: ${theme.panel}; border: 1px solid ${theme.line}; border-left: 10px solid ${theme.accent}; border-radius: 18px; padding: 34px 44px; }
  .panel.assessment { border-left-color: ${theme.accent2}; }
  .panel h1 { font-size: 38px; line-height: 1.12; margin: 18px 0 8px; color: ${theme.panelInk}; }
  .panel .lead { color: ${theme.muted}; font-size: 17px; margin: 0 0 4px; }
  .panel .bullets { margin-top: 18px; }
  .panel .bullets li { font-size: 20px; margin-bottom: 16px; color: ${theme.panelInk}; }
  .panel .badge { background: ${theme.accent}; color: ${theme.accentInk}; }
  .panel.assessment .badge { background: ${theme.accent2}; }
  .summary-list { list-style: none; margin: 34px 0 0; padding: 0; }
  .summary-list li { display: flex; gap: 20px; align-items: flex-start; margin-bottom: 22px; font-size: 22px; line-height: 1.35; }
  .summary-list .check { flex: 0 0 auto; width: 34px; height: 34px; border-radius: 9px; background: ${theme.accent}; color: ${theme.accentInk}; display: grid; place-items: center; font-weight: 700; font-size: 17px; }
  .quiz-head { margin-top: 24px; }
  .quiz-head .badge { background: ${theme.accent2}; color: ${theme.accentInk}; margin-bottom: 14px; }
  .quiz-head h1 { font-size: 36px; }
  .quiz-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-top: 28px; }
  .option { display: flex; gap: 16px; align-items: center; background: ${theme.surface}; border: 1px solid ${theme.line}; border-radius: 12px; padding: 18px 20px; min-height: 92px; font-size: 18px; line-height: 1.35; }
  .letter { flex: 0 0 auto; width: 38px; height: 38px; border-radius: 50%; background: ${theme.panel}; color: ${theme.accent}; display: grid; place-items: center; font-weight: 700; font-size: 15px; }
  .quote-mark { position: absolute; left: 66px; top: 54px; font-family: ${theme.fontHeading}; font-size: 150px; line-height: 1; color: ${theme.accent2}; }
  .quote-wrap { position: absolute; left: 150px; top: 200px; width: 990px; }
  .quote-wrap h1 { font-size: 40px; line-height: 1.25; font-style: italic; }
  .quote-wrap .lead { font-size: 19px; color: ${theme.muted}; margin-top: 24px; }
  .closing-wrap { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 0 120px; text-align: center; }
  .closing-wrap h1 { font-size: 68px; line-height: 1.05; }
  .closing-wrap .lead { font-size: 23px; color: ${theme.muted}; margin: 28px 0 0; line-height: 1.4; }
  .closing-wrap .credit { margin-top: 26px; }
  .made { margin-top: 26px; font-size: 10px; letter-spacing: .12em; text-transform: uppercase; color: ${theme.muted}; border: 1px solid ${theme.line}; border-radius: 999px; padding: 6px 14px; }
</style>
</head>
<body>
${slides}
</body>
</html>`;
}

async function exportPdf(parentWindow, deck, theme) {
  const filePath = await chooseSavePath(
    parentWindow,
    'Export presentation to PDF',
    `${safeFileName(deck?.title)}.pdf`,
    'pdf',
    'PDF document'
  );
  if (!filePath) return { canceled: true };

  const html = buildDeckHtml(deck, theme);
  const tempFile = path.join(app.getPath('temp'), `teachslides-print-${Date.now()}.html`);
  fs.writeFileSync(tempFile, html, 'utf8');

  const printWindow = new BrowserWindow({
    show: false,
    width: 1280,
    height: 720,
    webPreferences: {
      sandbox: true,
      contextIsolation: true,
      nodeIntegration: false,
      offscreen: true,
    },
  });

  try {
    await printWindow.loadFile(tempFile);
    await new Promise((resolve) => setTimeout(resolve, 350));
    const pdf = await printWindow.webContents.printToPDF({
      printBackground: true,
      preferCSSPageSize: true,
      margins: { marginType: 'none' },
    });
    fs.writeFileSync(filePath, pdf);
  } finally {
    printWindow.destroy();
    try {
      fs.unlinkSync(tempFile);
    } catch {
      // Best-effort cleanup.
    }
  }

  return { canceled: false, path: filePath, format: 'pdf' };
}

module.exports = { exportPptx, exportPdf, buildDeckHtml };
