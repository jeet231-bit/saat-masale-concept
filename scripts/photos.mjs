// Builds every picture the site serves. Unsplash originals are downloaded; Wikimedia Commons originals are kept in art/photos.
// Run once: npm i --no-save sharp && node scripts/photos.mjs [name …]
import { mkdirSync, readFileSync } from 'node:fs';
import sharp from 'sharp';
import { CREDITS } from '../src/data/credits.ts';

const only = process.argv.slice(2);
const wanted = (name) => !only.length || only.includes(name);
mkdirSync('public/dishes', { recursive: true });
mkdirSync('public/photos', { recursive: true });

const cache = new Map();
function original(id) {
  if (!cache.has(id)) cache.set(id, !CREDITS[id].raw ? Promise.resolve(readFileSync(`art/photos/${id}.jpg`)) : fetch(`${CREDITS[id].raw}&w=2400&q=90&fm=jpg`).then(async (r) => Buffer.from(await r.arrayBuffer())));
  return cache.get(id);
}
/** Cuts a box out of a photo. Centre is a fraction of each side; half-width and half-height are fractions of the width. */
async function cut(id, [cx, cy, rx, ry]) {
  const img = sharp(await original(id));
  const { width: w, height: h } = await img.metadata();
  const width = Math.min(w, Math.round(2 * rx * w));
  const height = Math.min(h, Math.round(2 * ry * w));
  const left = Math.max(0, Math.min(w - width, Math.round(cx * w - width / 2)));
  const top = Math.max(0, Math.min(h - height, Math.round(cy * h - height / 2)));
  return img.extract({ left, top, width, height });
}
const shade = (w, h, from, dark) =>
  Buffer.from(`<svg width="${w}" height="${h}"><defs><radialGradient id="g" cx="50%" cy="50%" r="72%"><stop offset="${from}" stop-color="#180710" stop-opacity="0"/><stop offset="1" stop-color="#180710" stop-opacity="${dark}"/></radialGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`);
async function save(buffer, file, sizes, webp) {
  await Promise.all([
    ...sizes.map((s) => sharp(buffer).resize({ width: s }).avif({ quality: 52, effort: 6 }).toFile(`${file}-${s}.avif`)),
    sharp(buffer).resize({ width: webp }).webp({ quality: 72 }).toFile(`${file}.webp`),
  ]);
}

// ---------- dark plaster ----------
const plasterRaw = await sharp(await original('XXuVXLy5gHU')).resize(1600, 1000).grayscale().linear(1.1, -8).toBuffer();
const plaster = await sharp(plasterRaw).toColourspace('srgb').composite([{ input: { create: { width: 1600, height: 1000, channels: 3, background: '#6b2f45' } }, blend: 'multiply' }]).png().toBuffer();
if (wanted('plaster')) {
  await sharp(plaster).avif({ quality: 32 }).toFile('public/photos/plaster.avif');
  await sharp(plaster).resize(480, 560, { fit: 'cover' }).avif({ quality: 30 }).toFile('public/photos/plaster-phone.avif');
}

// ---------- dish cards, 4:3 ----------
// photo, centre x, centre y, half-width, brightness, how dark the edges go, colour strength
const CARDS = {
  'tambda-rassa': ['kolhapur-plate', 0.7, 0.3, 0.17, 1.05, 0.6],
  'pandhra-rassa': ['kolhapur-plate', 0.3, 0.185, 0.115, 1.08, 0.7],
  'akkha-masoor': ['FaALWRtvyzw', 0.72, 0.3, 0.26, 0.9, 0.75],
  'surmai-fry': ['cRoLdfhDeLc', 0.48, 0.5, 0.305, 0.98, 0.7],
  'prawn-sukka': ['oFCOwtVXp0A', 0.47, 0.34, 0.225, 0.98, 0.7],
  'kaju-usal': ['kaju-usal', 0.5, 0.42, 0.5, 0.95, 0.75],
  'mushroom-varuval': ['mushroom-varuval', 0.5, 0.55, 0.4, 1.12, 0.5],
  'kuzhi-paniyaram': ['kuzhi-paniyaram', 0.44, 0.52, 0.36, 0.95, 0.7],
  'galouti-kebab': ['galouti-kebab', 0.55, 0.6, 0.42, 0.95, 0.7],
  'chicken-chettinad': ['PxFWjOBUqOg', 0.42, 0.5, 0.41, 1, 0.6],
  'mutton-nihari': ['YAfJ0LC-uNE', 0.5, 0.55, 0.42, 0.9, 0.75],
  'subz-tehri': ['EE6nIhmmhJo', 0.5, 0.49, 0.29, 0.92, 0.7],
  'shorshe-maach': ['Lsiv0oAIfFk', 0.49, 0.5, 0.4, 0.92, 0.75],
  'kosha-mangsho': ['IG1tuTRSGAk', 0.48, 0.5, 0.41, 1.02, 0.55],
  'rogan-josh': ['LxkWpGMEwIM', 0.43, 0.42, 0.29, 1.08, 0.5],
  'cholar-dal': ['cholar-dal', 0.5, 0.5, 0.42, 0.92, 0.75],
  'kokur-yakhni': ['WjiqK-cr7uc', 0.5, 0.5, 0.22, 0.95, 0.65],
  'sev-tameta': ['sev-tameta', 0.45, 0.52, 0.4, 0.98, 0.75],
  'ringan-olo': ['84pFUCvEuL4', 0.55, 0.48, 0.35, 0.88, 0.8],
  'lasaniya-batata': ['lasaniya-batata', 0.5, 0.6, 0.44, 0.9, 0.85],
  'jowar-bhakri': ['OE87GAgPG18', 0.5, 0.5, 0.32, 1.08, 0.55],
  'khamiri-roti': ['khamiri-roti', 0.48, 0.36, 0.3, 1, 0.7],
  'ambemohar-rice': ['qM8PlclZGg4', 0.5, 0.5, 0.34, 1.08, 0.5, 0.6],
  'shahi-tukda': ['shahi-tukda', 0.5, 0.52, 0.42, 1.05, 0.6],
  'mishti-doi': ['mishti-doi', 0.45, 0.48, 0.4, 0.98, 0.65],
  solkadhi: ['solkadhi', 0.52, 0.52, 0.34, 0.95, 0.75],
  'dum-olav': ['mDXDRdqtnYI', 0.52, 0.54, 0.165, 0.92, 0.7],
  'ghee-parotta': ['Q_lbJP1NBoI', 0.5, 0.56, 0.5, 1.08, 0.6],
  'masala-chaas': ['0sz-sfC_ekc', 0.6, 0.52, 0.4, 0.95, 0.65],
};
const W = 960;
const H = 720;
await Promise.all(
  Object.entries(CARDS)
    .filter(([id]) => wanted(id))
    .map(async ([id, [photo, cx, cy, rx, brightness, edges, saturation = 1.05]]) => {
      const base = await (await cut(key(photo), [cx, cy, rx, rx * 0.75])).resize(W, H, { fit: 'cover' }).modulate({ brightness, saturation }).toBuffer();
      const done = await sharp(base).composite([{ input: shade(W, H, 0.45, edges) }]).png().toBuffer();
      await save(done, `public/dishes/${id}`, [480, 720, 960], 640);
    }),
);

// ---------- what each bowl of the 3D dabba holds ----------
const BOWLS = {
  'tambda-rassa': ['kolhapur-plate', 0.697, 0.29, 0.115, 0.066],
  'prawn-sukka': ['oFCOwtVXp0A', 0.47, 0.34, 0.2, 0.2],
  'chicken-chettinad': ['PxFWjOBUqOg', 0.42, 0.54, 0.19, 0.13],
  'subz-tehri': ['EE6nIhmmhJo', 0.5, 0.49, 0.265, 0.265],
  'shorshe-maach': ['Lsiv0oAIfFk', 0.49, 0.5, 0.31, 0.31],
  'rogan-josh': ['LxkWpGMEwIM', 0.41, 0.39, 0.16, 0.16],
  'sev-tameta': ['sev-tameta', 0.43, 0.56, 0.21, 0.155],
};
for (const [id, [photo, ...box]] of Object.entries(BOWLS)) {
  if (!wanted('bowls')) break;
  const food = await (await cut(key(photo), box)).resize(384, 384, { fit: 'fill' }).modulate({ brightness: 1.08, saturation: 1.1 }).toBuffer();
  await sharp(food).composite([{ input: shade(384, 384, 0.5, 0.9) }]).webp({ quality: 82 }).toFile(`public/photos/${id}-bowl.webp`);
}

// ---------- hero, rooms and spices ----------
if (wanted('hero')) {
  const hero = sharp(await sharp(await original('5dCl_1GBB7c')).flop().toBuffer());
  await save(await hero.clone().png().toBuffer(), 'public/photos/hero', [1100, 1920], 1600);
  // The phone crop: just the handi, sized for the space it fills.
  const { width: w, height: h } = await hero.metadata();
  await save(await hero.clone().extract({ left: Math.round(w * 0.27), top: Math.round(h * 0.06), width: Math.round(w * 0.62), height: Math.round(h * 0.94) }).png().toBuffer(), 'public/photos/hero-phone', [480, 820], 640);
}
if (wanted('room')) await save(await sharp(await original('wrW1mQTja7w')).resize(1200, 1500, { fit: 'cover', position: 'centre' }).png().toBuffer(), 'public/photos/room', [480, 960], 720);
if (wanted('tables')) await save(await sharp(await original('4OcwZ7SwsJI')).png().toBuffer(), 'public/photos/tables', [640, 1280], 900);
if (wanted('spices')) await save(await sharp(await original('rENB3sYrNA0')).resize(1200, 1500, { fit: 'cover', position: 'centre' }).modulate({ brightness: 0.95 }).png().toBuffer(), 'public/photos/spices', [480, 960], 720);

/** Unsplash ids mix up easily (I, l, 0, O), so match them loosely. */
function key(id) {
  const loose = (x) => x.replace(/[Il]/g, '1').replace(/[0O]/g, '0');
  return Object.keys(CREDITS).find((k) => loose(k) === loose(id)) ?? id;
}
console.log('done');
