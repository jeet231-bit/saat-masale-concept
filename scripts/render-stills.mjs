// Photographs the 3D hero for its still images, then draws the share image and favicons from them.
// Needs: npm i --no-save playwright-core
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';

mkdirSync('public/hero', { recursive: true });
const server = await createServer({ server: { port: 5188 }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1000, height: 1000 } });
page.on('pageerror', (e) => console.error(e.message));
await page.goto('http://localhost:5188/tools/capture.html');
await page.waitForFunction('window.shoot', null, { timeout: 30000 });
const shoot = (t, size, type) => page.evaluate(([a, b, c]) => window.shoot(a, b, c), [t, size, type]);
const save = (file, url) => writeFileSync(file, Buffer.from(url.split(',')[1], 'base64'));

for (const [name, t] of [['tin', 0], ['thali', 4.3]]) {
  save(`public/hero/${name}-960.webp`, await shoot(t, 960));
  save(`public/hero/${name}-560.webp`, await shoot(t, 560));
}
// Extra frames for checking the motion: node scripts/render-stills.mjs --frames <folder>
const at = process.argv.indexOf('--frames');
if (at > 0) for (const t of [0.6, 1.2, 1.8, 2.4, 3, 3.6]) save(`${process.argv[at + 1]}/frame-${t}.png`, await shoot(t, 480, 'image/png'));

const font = readFileSync('src/fonts/rozha-latin.woff2').toString('base64');
const anek = readFileSync('src/fonts/anek-latin.woff2').toString('base64');
await page.setViewportSize({ width: 1200, height: 630 });
await page.setContent(`<style>@font-face{font-family:R;src:url(data:font/woff2;base64,${font})}@font-face{font-family:A;src:url(data:font/woff2;base64,${anek})}
body{margin:0;width:1200px;height:630px;background:#180710;color:#F7EFE0;position:relative;overflow:hidden}
h1{font:400 96px/0.98 R;margin:0;position:absolute;left:64px;top:62px;width:500px}p{font:500 31px/1.35 A;position:absolute;left:68px;bottom:64px;width:500px;margin:0}
img{position:absolute;right:0;top:0;height:630px;mask-image:linear-gradient(90deg,transparent 8%,#000 46%)}h1,p{z-index:1}</style><h1>Seven masalas. One kitchen.</h1><p>Saat Masale, Mumbai. A concept restaurant site by Jeet Panchaal.</p><img src="data:image/webp;base64,${readFileSync('public/photos/hero.webp').toString('base64')}">`);
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(300);
await page.screenshot({ path: 'public/share.png' });

const icon = readFileSync('public/favicon.svg', 'utf8');
for (const [file, size] of [['favicon-32.png', 32], ['apple-touch-icon.png', 180]]) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<style>body{margin:0}svg{display:block;width:${size}px;height:${size}px}</style>${icon}`);
  await page.screenshot({ path: `public/${file}`, omitBackground: true });
}
await browser.close();
await server.close();
console.log('stills rendered');
process.exit(0);
