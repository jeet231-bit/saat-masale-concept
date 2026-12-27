// Writes one real HTML file per page, each with its own title, description and content, plus 404.html.
import { existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { PAGES, render } from '../.ssr/entry-server.js';

// Vercel sets this to the project's own domain at build time.
const origin = `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL ?? 'saat-masale-concept.vercel.app'}`;
const escape = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const template = readFileSync('dist/index.html', 'utf8');
const fonts = readdirSync('dist/assets').filter((f) => /^(rozha|anek)-latin.*\.woff2$/.test(f));

// Each page's own scripts, so the browser can fetch them alongside the main one instead of after it.
const manifest = JSON.parse(readFileSync('dist/.vite/manifest.json', 'utf8'));
const chunksOf = (key, found = new Set()) => {
  const chunk = manifest[key];
  if (!chunk || chunk.isEntry || found.has(chunk.file)) return found;
  found.add(chunk.file);
  chunk.imports?.forEach((k) => chunksOf(k, found));
  return found;
};
const pageFile = (path) => `src/pages/${path === '/' ? 'Home' : path[1].toUpperCase() + path.slice(2)}.tsx`;

const { rewrites } = JSON.parse(readFileSync('vercel.json', 'utf8'));
const listed = new Set(['/', '/404', ...rewrites.map((r) => r.source)]);

for (const [path, page] of Object.entries(PAGES)) {
  if (!listed.has(path)) throw new Error(`${path} is missing from vercel.json, so it would 404 on the live site.`);
  const url = origin + (path === '/' ? '/' : path);
  const head = [
    `<title>${escape(page.title)}</title>`,
    `<meta name="description" content="${escape(page.description)}" />`,
    page.noindex ? '<meta name="robots" content="noindex" />' : `<link rel="canonical" href="${url}" />`,
    '<meta property="og:type" content="website" />',
    '<meta property="og:site_name" content="Saat Masale" />',
    `<meta property="og:title" content="${escape(page.title)}" />`,
    `<meta property="og:description" content="${escape(page.description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${origin}/share.png" />`,
    '<meta property="og:image:width" content="1200" />',
    '<meta property="og:image:height" content="630" />',
    '<meta property="og:image:alt" content="A thali of seven regional dishes beside the words Seven masalas. One kitchen." />',
    '<meta name="twitter:card" content="summary_large_image" />',
    ...fonts.map((f) => `<link rel="preload" href="/assets/${f}" as="font" type="font/woff2" crossorigin />`),
    // The dark plaster fills the first screen of these pages, so it should not wait for the stylesheet.
    ...(['/menu', '/about', '/visit'].includes(path) ? ['<link rel="preload" href="/photos/plaster-phone.avif" as="image" type="image/avif" media="(max-width: 39.99rem)" />'] : []),
    ...(existsSync(pageFile(path)) ? [...chunksOf(pageFile(path))].map((f) => `<link rel="modulepreload" crossorigin href="/${f}" />`) : []),
  ].join('\n    ');
  const body = await render(path);
  const html = template.replace('<!--head-->', () => head).replace('<div id="root"></div>', () => `<div id="root">${body}</div>`);
  writeFileSync(`dist/${path === '/' ? 'index' : path.slice(1)}.html`, html);
}
rmSync('.ssr', { recursive: true });
rmSync('dist/.vite', { recursive: true });
console.log(`prerendered ${Object.keys(PAGES).length} pages for ${origin}`);
