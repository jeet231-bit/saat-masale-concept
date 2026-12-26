// Turns the SVG dishes into WebP files in public/dishes, using the Edge or Chrome already on the PC.
// Needs: npm i --no-save playwright-core
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { ART, dishSvg } from './dish-art.mjs';

const only = process.argv.slice(2);
const HERO = ['tambda-rassa', 'prawn-sukka', 'chicken-chettinad', 'subz-tehri', 'shorshe-maach', 'nadru-yakhni', 'sev-tameta'];
mkdirSync('public/dishes', { recursive: true });

const browser = await chromium.launch({ channel: 'msedge' });
const jobs = Object.keys(ART)
  .filter((id) => !only.length || only.includes(id))
  .flatMap((id) => [
    { file: `${id}-640`, svg: dishSvg(id, 'dish', 800), size: 640, q: 0.8 },
    { file: `${id}-280`, svg: dishSvg(id, 'dish', 800), size: 280, q: 0.78 },
    ...(HERO.includes(id) ? [{ file: `${id}-surface`, svg: dishSvg(id, 'surface', 512), size: 256, q: 0.82 }] : []),
  ]);

const worker = async () => {
  const page = await browser.newPage();
  for (let job = jobs.shift(); job; job = jobs.shift()) {
    const data = await page.evaluate(async ({ svg, size, q }) => {
      const img = new Image();
      img.src = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
      await img.decode();
      const canvas = Object.assign(document.createElement('canvas'), { width: size, height: size });
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, size, size);
      return canvas.toDataURL('image/webp', q).split(',')[1];
    }, job);
    writeFileSync(`public/dishes/${job.file}.webp`, Buffer.from(data, 'base64'));
  }
};
await Promise.all([worker(), worker(), worker(), worker()]);
await browser.close();
console.log('dishes rendered');
