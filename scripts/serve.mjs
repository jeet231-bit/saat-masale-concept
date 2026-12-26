// Serves dist the way Vercel will: the routes in vercel.json, no trailing slashes, a real 404. `npm run preview`
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { createGzip } from 'node:zlib';

const { rewrites } = JSON.parse(readFileSync('vercel.json', 'utf8'));
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2' };
const port = Number(process.env.PORT ?? 4173);

createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const path = decodeURIComponent(url.pathname);
  if (path !== '/' && path.endsWith('/')) {
    res.writeHead(308, { Location: path.replace(/\/+$/, '') + url.search }).end();
    return;
  }
  const isFile = (p) => existsSync(p) && statSync(p).isFile();
  let file = join('dist', normalize(path === '/' ? '/index.html' : path));
  let status = 200;
  if (!isFile(file)) {
    const rule = rewrites.find((r) => r.source === path);
    file = join('dist', rule ? rule.destination : '404.html');
    status = rule ? 200 : 404;
  }
  const type = TYPES[extname(file)] ?? 'application/octet-stream';
  const zip = /text|svg/.test(type);
  res.writeHead(status, { 'Content-Type': type, ...(zip ? { 'Content-Encoding': 'gzip' } : {}), 'Cache-Control': path.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'public, max-age=0' });
  const body = createReadStream(file);
  (zip ? body.pipe(createGzip()) : body).pipe(res);
}).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}`));
