import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import pngToIco from 'png-to-ico';

const outDir = path.resolve('build');
fs.mkdirSync(outDir, { recursive: true });

const svg = `
<svg width="512" height="512" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#15473d"/>
      <stop offset="0.55" stop-color="#0d2c26"/>
      <stop offset="1" stop-color="#081b17"/>
    </linearGradient>
    <linearGradient id="sun" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#f7d27d"/>
      <stop offset="1" stop-color="#e7a62b"/>
    </linearGradient>
    <linearGradient id="screen" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fffdf7"/>
      <stop offset="1" stop-color="#f4ecdd"/>
    </linearGradient>
    <filter id="shadow" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="0" dy="14" stdDeviation="18" flood-color="#000000" flood-opacity="0.35"/>
    </filter>
    <clipPath id="round">
      <rect width="512" height="512" rx="112"/>
    </clipPath>
  </defs>

  <rect width="512" height="512" rx="112" fill="url(#bg)"/>
  <g clip-path="url(#round)" opacity="0.18">
    <path d="M-60 420 L420 -60 M-10 500 L500 -10 M40 580 L580 40" stroke="#ffffff" stroke-width="2"/>
    <path d="M-60 480 L480 -60 M-10 560 L560 -10" stroke="#ffffff" stroke-width="1" opacity="0.5"/>
  </g>

  <circle cx="390" cy="122" r="66" fill="url(#sun)"/>
  <g stroke="#e7a62b" stroke-width="12" stroke-linecap="round" opacity="0.65">
    <path d="M390 26v-16"/>
    <path d="M390 234v16"/>
    <path d="M290 122h-16"/>
    <path d="M506 122h-16"/>
    <path d="M319 51l-11-11"/>
    <path d="M472 204l11 11"/>
    <path d="M461 51l11-11"/>
    <path d="M308 204l-11 11"/>
  </g>

  <g filter="url(#shadow)">
    <rect x="76" y="162" width="316" height="232" rx="30" fill="url(#screen)"/>
    <path d="M76 192a30 30 0 0 1 30-30h256a30 30 0 0 1 30 30v26H76z" fill="#0f766e"/>
    <circle cx="108" cy="190" r="7" fill="#f4c95d"/>
    <circle cx="130" cy="190" r="7" fill="#fbf7ec" opacity="0.75"/>
    <circle cx="152" cy="190" r="7" fill="#fbf7ec" opacity="0.45"/>

    <rect x="108" y="248" width="168" height="22" rx="11" fill="#17332d"/>
    <rect x="108" y="288" width="242" height="16" rx="8" fill="#35544b" opacity="0.72"/>
    <rect x="108" y="316" width="212" height="16" rx="8" fill="#35544b" opacity="0.55"/>
    <rect x="108" y="344" width="130" height="16" rx="8" fill="#35544b" opacity="0.36"/>
    <rect x="108" y="366" width="74" height="8" rx="4" fill="#e7a62b"/>
  </g>
</svg>`;

const base = await sharp(Buffer.from(svg)).png().toFile(path.join(outDir, 'icon.png'));

const sizes = [16, 24, 32, 48, 64, 128, 256];
const files = [];
for (const size of sizes) {
  const file = path.join(outDir, `icon-${size}.png`);
  await sharp(path.join(outDir, 'icon.png')).resize(size, size).png().toFile(file);
  files.push(file);
}

const ico = await pngToIco(files);
fs.writeFileSync(path.join(outDir, 'icon.ico'), ico);
for (const file of files) fs.unlinkSync(file);
console.log('Wrote build/icon.png and build/icon.ico');
