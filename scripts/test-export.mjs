import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));

const { buildPptx, FALLBACK_THEME } = require('../electron/pptx-builder.cjs');
const { buildDeckHtml } = require('../electron/export.cjs');
const sample = require('../electron/sample-deck.cjs');

const outDir = path.join(__dirname, '..', '.test-output');
fs.mkdirSync(outDir, { recursive: true });

const pptx = buildPptx(sample, FALLBACK_THEME);
const buffer = await pptx.write({ outputType: 'nodebuffer', compression: true });
const pptxPath = path.join(outDir, 'sample.pptx');
fs.writeFileSync(pptxPath, Buffer.from(buffer));
const stat = fs.statSync(pptxPath);
if (stat.size < 15000) throw new Error(`PPTX looks too small: ${stat.size} bytes`);
const signature = fs.readFileSync(pptxPath).subarray(0, 2).toString('utf8');
if (signature !== 'PK') throw new Error('PPTX is not a ZIP/OOXML package.');

const html = buildDeckHtml(sample, FALLBACK_THEME);
const slideCount = (html.match(/<section class="slide/g) || []).length;
if (slideCount !== sample.slides.length) {
  throw new Error(`PDF HTML has ${slideCount} slides, expected ${sample.slides.length}`);
}
const htmlPath = path.join(outDir, 'sample-print.html');
fs.writeFileSync(htmlPath, html, 'utf8');

console.log(`PPTX: ${(stat.size / 1024).toFixed(1)} KB, ${sample.slides.length} slides`);
console.log(`PDF HTML: ${(fs.statSync(htmlPath).size / 1024).toFixed(1)} KB, ${slideCount} pages`);
console.log('Export pipeline: passed.');
