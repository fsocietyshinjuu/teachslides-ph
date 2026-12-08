const { app, BrowserWindow } = require('electron');
const fs = require('fs');
const path = require('path');
const { buildDeckHtml } = require('../electron/export.cjs');
const { FALLBACK_THEME } = require('../electron/pptx-builder.cjs');
const sample = require('../electron/sample-deck.cjs');

app.disableHardwareAcceleration();

async function main() {
  const outDir = path.join(__dirname, '..', '.test-output');
  fs.mkdirSync(outDir, { recursive: true });

  const html = buildDeckHtml(sample, FALLBACK_THEME);
  const htmlPath = path.join(outDir, 'print-check.html');
  fs.writeFileSync(htmlPath, html, 'utf8');

  const printWindow = new BrowserWindow({
    show: false,
    width: 1280,
    height: 720,
    webPreferences: {
      offscreen: true,
      sandbox: true,
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  await printWindow.loadFile(htmlPath);
  await new Promise((resolve) => setTimeout(resolve, 350));

  const pdf = await printWindow.webContents.printToPDF({
    printBackground: true,
    preferCSSPageSize: true,
    margins: { marginType: 'none' },
  });

  const pdfPath = path.join(outDir, 'sample.pdf');
  fs.writeFileSync(pdfPath, pdf);
  const stat = fs.statSync(pdfPath);
  const header = fs.readFileSync(pdfPath).subarray(0, 5).toString('utf8');
  if (header !== '%PDF-') throw new Error('Output is not a PDF file.');
  if (stat.size < 20000) throw new Error(`PDF looks too small: ${stat.size} bytes`);

  console.log(`PDF: ${(stat.size / 1024).toFixed(1)} KB, ${sample.slides.length} slides`);
  printWindow.destroy();
  app.exit(0);
}

app.whenReady().then(main).catch((error) => {
  console.error('PDF check failed:', error.message);
  app.exit(1);
});
