// Draws every dish on the menu as an original SVG, seen from above.
// Run `node scripts/render-art.mjs` after a change to turn them into WebP files.

const C = 400; // centre of the 800 x 800 drawing
export const BOWL_R = 268; // radius of the food inside a bowl

function rngFrom(text) {
  let h = 2166136261;
  for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const f = (n) => n.toFixed(1);

/** Closed smooth path through points. */
function smooth(pts) {
  const n = pts.length;
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const [p0, p1, p2, p3] = [pts[(i + n - 1) % n], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]];
    d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + 'Z';
}

function blob(rng, cx, cy, r, wobble = 0.22, n = 9, squash = 1) {
  const turn = rng() * 6.28;
  return smooth(
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2;
      const rr = r * (1 - wobble / 2 + rng() * wobble);
      const x = Math.cos(a) * rr;
      const y = Math.sin(a) * rr * squash;
      return [cx + x * Math.cos(turn) - y * Math.sin(turn), cy + x * Math.sin(turn) + y * Math.cos(turn)];
    }),
  );
}

/** Points spread over a circle, kept apart from each other. */
function scatter(rng, n, R, gap, cx = C, cy = C) {
  const out = [];
  for (let tries = 0; out.length < n && tries < n * 90; tries++) {
    const a = rng() * 6.28;
    const d = Math.sqrt(rng()) * R;
    const p = [cx + Math.cos(a) * d, cy + Math.sin(a) * d];
    const g = gap * (tries > n * 50 ? 0.6 : 1);
    if (out.every((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) > g)) out.push(p);
  }
  return out;
}

const pick = (rng, list) => list[Math.floor(rng() * list.length)];

/** Lit, raised surface. `rough` adds a fried or charred texture. */
function litFilter(id, blur, rough, shine, freq = 0.05) {
  return `<filter id="${id}" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB">
<feGaussianBlur in="SourceAlpha" stdDeviation="${blur}" result="b"/>
<feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="4" seed="4" result="n"/>
<feColorMatrix in="n" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1.6 0 0 0 -.3" result="na"/>
<feComposite in="b" in2="na" operator="arithmetic" k1="${rough}" k2="${1 - rough / 2}" result="h"/>
<feDiffuseLighting in="h" surfaceScale="${blur * 1.5}" diffuseConstant="1.18" lighting-color="#fff6e6" result="d"><feDistantLight azimuth="235" elevation="56"/></feDiffuseLighting>
<feBlend in="d" in2="SourceGraphic" mode="multiply" result="m"/>
<feSpecularLighting in="h" surfaceScale="${blur}" specularConstant="${shine}" specularExponent="24" lighting-color="#fff" result="s"><feDistantLight azimuth="235" elevation="50"/></feSpecularLighting>
<feComposite in="s" in2="SourceAlpha" operator="in" result="s2"/>
<feComposite in="m" in2="SourceAlpha" operator="in" result="m2"/>
<feOffset in="SourceAlpha" dx="5" dy="7"/><feGaussianBlur stdDeviation="6"/><feColorMatrix values="0 0 0 0 .12 0 0 0 0 .03 0 0 0 0 .02 0 0 0 .5 0" result="sh"/>
<feMerge><feMergeNode in="sh"/><feMergeNode in="m2"/><feMergeNode in="s2"/></feMerge></filter>`;
}

/** Lit liquid. Low `freq` and `depth` give thin or creamy surfaces. */
const gravyFilter = (id, freq, oct, depth) => `<filter id="${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="${oct}" seed="8" result="n"/>
<feColorMatrix in="n" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1.5 0 0 0 -.25" result="na"/>
<feDiffuseLighting in="na" surfaceScale="${depth * 1.5}" diffuseConstant="1.2" lighting-color="#fff4e0" result="d"><feDistantLight azimuth="235" elevation="58"/></feDiffuseLighting>
<feBlend in="d" in2="SourceGraphic" mode="multiply" result="m"/>
<feSpecularLighting in="na" surfaceScale="${depth}" specularConstant=".5" specularExponent="30" lighting-color="#fff" result="s"><feDistantLight azimuth="235" elevation="52"/></feSpecularLighting>
<feMerge result="all"><feMergeNode in="m"/><feMergeNode in="s"/></feMerge>
<feComposite in="all" in2="SourceAlpha" operator="in"/></filter>`;

const DEFS = `
${litFilter('lit', 8, 0.35, 0.55)}
${litFilter('litSmall', 3, 0.2, 0.6)}
${litFilter('fried', 9, 0.55, 0.45, 0.06)}
${litFilter('bread', 13, 0.16, 0.05, 0.022)}
${litFilter('leafy', 6, 0.05, 0.25, 0.02)}
${litFilter('metal', 5, 0, 0.5)}
${gravyFilter('gravy', 0.021, 5, 8)}${gravyFilter('thin', 0.011, 2, 5.5)}${gravyFilter('cream', 0.008, 2, 3)}
<filter id="soft"><feGaussianBlur stdDeviation="16"/></filter>
<filter id="blur4"><feGaussianBlur stdDeviation="4"/></filter>`;

const lit = (content, filter = 'lit') => `<g filter="url(#${filter})">${content}</g>`;

// ---------- things that go on a dish ----------
const PIECES = {
  chunk(rng, o) {
    const pts = scatter(rng, o.n, o.R ?? 190, o.r * 1.55);
    return lit(pts.map(([x, y]) => `<path d="${blob(rng, x, y, o.r * (0.85 + rng() * 0.3), 0.34, 8, 0.78)}" fill="${pick(rng, o.c)}"/>`).join(''), o.fry ? 'fried' : 'lit');
  },
  ball(rng, o) {
    const pts = o.ring
      ? Array.from({ length: o.n }, (_, i) => (i === 0 && o.centre ? [C, C] : [C + Math.cos(i * (6.283 / (o.n - (o.centre ? 1 : 0)))) * o.ring, C + Math.sin(i * (6.283 / (o.n - (o.centre ? 1 : 0)))) * o.ring]))
      : scatter(rng, o.n, o.R ?? 185, o.r * 1.9);
    return lit(pts.map(([x, y]) => `<path d="${blob(rng, x, y, o.r, 0.09, 10, 0.94)}" fill="${pick(rng, o.c)}"/>`).join(''), o.fry ? 'fried' : 'lit');
  },
  fish(rng, o) {
    const at = o.at ?? [[330, 300, -18], [470, 480, 14]];
    return at
      .map(([x, y, a]) => {
        const s = o.s ?? 1;
        const steak = `M-118 -8C-112 -72 -40 -92 22 -84C86 -76 128 -36 124 10C120 52 74 78 14 78C-50 80 -122 58 -118 -8Z`;
        return `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${lit(`<path d="${steak}" fill="${o.skin}"/><path d="${steak}" transform="scale(.9 .88)" fill="${o.c}"/>`, o.fry ? 'fried' : 'lit')}
<g fill="none" stroke="${o.line}" stroke-width="4" stroke-linecap="round" opacity=".55"><path d="M-84 -6Q-30 -30 -8 -4Q30 -34 92 -2"/><path d="M-70 -36Q-30 -52 -4 -30"/><path d="M-66 30Q-24 44 -4 18"/><path d="M14 -34Q54 -54 84 -34"/><path d="M14 22Q54 46 84 28"/></g>
<ellipse cx="2" cy="-4" rx="13" ry="10" fill="${o.bone ?? '#F4E3C2'}" stroke="${o.line}" stroke-width="3"/></g>`;
      })
      .join('');
  },
  prawn(rng, o) {
    return scatter(rng, o.n, o.R ?? 170, 98)
      .map(([x, y]) => {
        const a = rng() * 360;
        const c = pick(rng, o.c);
        return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)}) scale(${o.s ?? 1})">${lit(
          `<path d="M-46 30C-66 -16 -34 -58 12 -54C48 -50 64 -18 50 10C46 20 34 20 32 10C34 -8 24 -22 4 -22C-18 -22 -24 0 -14 20C-10 34 -38 46 -46 30Z" fill="${c}"/><path d="M34 8L58 34L38 40L30 58L20 14Z" fill="${o.tail}"/>`,
        )}<g fill="none" stroke="${o.tail}" stroke-width="4" opacity=".7" stroke-linecap="round"><path d="M-48 6L-22 2"/><path d="M-40 -24L-18 -10"/><path d="M-16 -46L-8 -24"/><path d="M14 -52L10 -24"/><path d="M40 -36L24 -16"/></g></g>`;
      })
      .join('');
  },
  mushroom(rng, o) {
    return lit(
      scatter(rng, o.n, o.R ?? 180, 80)
        .map(([x, y]) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rng() * 360)}) scale(${f(0.8 + rng() * 0.35)})"><path d="M-46 6C-50 -36 -22 -50 0 -50C24 -50 50 -34 46 6C40 18 22 14 14 10L16 42C10 54 -10 54 -16 42L-14 10C-22 14 -40 18 -46 6Z" fill="${pick(rng, o.c)}"/><path d="M-32 2C-24 -14 24 -14 32 2C20 8 -20 8 -32 2Z" fill="#4A2A18" opacity=".6"/></g>`)
        .join(''),
    );
  },
  lotus(rng, o) {
    return lit(
      scatter(rng, o.n, o.R ?? 185, 92)
        .map(([x, y]) => {
          const holes = Array.from({ length: 7 }, (_, i) => `<ellipse cx="${f(Math.cos(i * 0.898) * 25)}" cy="${f(Math.sin(i * 0.898) * 25)}" rx="8" ry="6.5" transform="rotate(${f(i * 51)} ${f(Math.cos(i * 0.898) * 25)} ${f(Math.sin(i * 0.898) * 25)})" fill="${o.hole}"/>`).join('');
          return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rng() * 360)})"><ellipse rx="47" ry="43" fill="${pick(rng, o.c)}"/><circle r="6" fill="${o.hole}"/>${holes}</g>`;
        })
        .join(''),
    );
  },
  bean(rng, o) {
    return lit(
      scatter(rng, o.n, o.R ?? 245, o.r * 1.5)
        .map(([x, y]) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rng() * 360)})"><ellipse rx="${o.r}" ry="${f(o.r * (o.sq ?? 0.7))}" fill="${pick(rng, o.c)}"/></g>`)
        .join(''),
      'litSmall',
    );
  },
  cashew(rng, o) {
    return lit(
      scatter(rng, o.n, o.R ?? 200, 56)
        .map(([x, y]) => `<path transform="translate(${f(x)} ${f(y)}) rotate(${f(rng() * 360)})" d="M-34 10C-38 -20 -8 -34 18 -24C40 -16 42 6 28 10C16 12 14 -2 0 -2C-12 -2 -10 12 -14 20C-20 28 -32 24 -34 10Z" fill="${pick(rng, o.c)}"/>`)
        .join(''),
    );
  },
  rice(rng, o) {
    const grains = Array.from({ length: o.n }, () => {
      const a = rng() * 6.28;
      const d = Math.sqrt(rng()) * (o.R ?? 250);
      return `<ellipse cx="${f(C + Math.cos(a) * d)}" cy="${f(C + Math.sin(a) * d)}" rx="${o.long ?? 15}" ry="4.6" transform="rotate(${f(rng() * 180)} ${f(C + Math.cos(a) * d)} ${f(C + Math.sin(a) * d)})" fill="${pick(rng, o.c)}"/>`;
    });
    const third = Math.ceil(grains.length / 3);
    return [0, 1, 2].map((i) => lit(grains.slice(i * third, (i + 1) * third).join(''), 'litSmall')).join('');
  },
  sev(rng, o) {
    const strands = Array.from({ length: o.n }, () => {
      const a = rng() * 6.28;
      const d = Math.sqrt(rng()) * (o.R ?? 170);
      const [x, y] = [C + Math.cos(a) * d, C + Math.sin(a) * d];
      const b = rng() * 6.28;
      const l = 22 + rng() * 34;
      const bend = (rng() - 0.5) * 34;
      return `<path d="M${f(x)} ${f(y)}q${f(Math.cos(b) * l * 0.5 - Math.sin(b) * bend)} ${f(Math.sin(b) * l * 0.5 + Math.cos(b) * bend)} ${f(Math.cos(b) * l)} ${f(Math.sin(b) * l)}" stroke="${pick(rng, o.c)}"/>`;
    });
    const half = Math.ceil(strands.length / 2);
    return [0, 1].map((i) => `<g fill="none" stroke-width="7" stroke-linecap="round" filter="url(#litSmall)">${strands.slice(i * half, (i + 1) * half).join('')}</g>`).join('');
  },
  oil(rng, o) {
    return `<g opacity="${o.o ?? 0.75}">${scatter(rng, o.n, 235, 26)
      .map(([x, y]) => {
        const r = 7 + rng() * (o.max ?? 24);
        return `<path d="${blob(rng, x, y, r, 0.3, 8)}" fill="${o.c}"/><ellipse cx="${f(x - r * 0.3)}" cy="${f(y - r * 0.35)}" rx="${f(r * 0.28)}" ry="${f(r * 0.16)}" fill="#fff" opacity=".75"/>`;
      })
      .join('')}</g>`;
  },
  swirl(rng, o) {
    return `<path d="M${C - 120} ${C + 20}C${C - 110} ${C - 110} ${C + 80} ${C - 130} ${C + 118} ${C - 10}C${C + 130} ${C + 90} ${C - 30} ${C + 120} ${C - 62} ${C + 30}C${C - 70} ${C - 30} ${C + 40} ${C - 50} ${C + 50} ${C + 6}" fill="none" stroke="${o.c}" stroke-width="${o.w ?? 15}" stroke-linecap="round" opacity=".88" filter="url(#litSmall)"/>`;
  },
  coriander(rng, o) {
    return lit(
      scatter(rng, o.n, o.R ?? 170, 52)
        .map(([x, y]) => {
          const g = pick(rng, ['#3F8A34', '#2F7030', '#5BA13F']);
          return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rng() * 360)}) scale(${f(0.7 + rng() * 0.5)})"><path d="M0 30Q2 10 0 0" stroke="${g}" stroke-width="4" fill="none"/><path d="M0 4C-12 8 -28 4 -30 -8C-24 -8 -24 -12 -28 -18C-18 -22 -10 -16 -8 -12C-12 -22 -8 -32 0 -36C8 -32 12 -22 8 -12C10 -16 18 -22 28 -18C24 -12 24 -8 30 -8C28 4 12 8 0 4Z" fill="${g}"/></g>`;
        })
        .join(''),
      'litSmall',
    );
  },
  curryleaf(rng, o) {
    return lit(
      scatter(rng, o.n, o.R ?? 175, 60)
        .map(([x, y]) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rng() * 360)}) scale(${f(0.8 + rng() * 0.4)})"><path d="M-40 0C-20 -20 18 -20 42 0C18 20 -20 20 -40 0Z" fill="${pick(rng, ['#2B5A2A', '#3B6E30', '#224A25'])}"/><path d="M-38 0H38" stroke="#8DB05E" stroke-width="2.5"/></g>`)
        .join(''),
      'litSmall',
    );
  },
  chilli(rng, o) {
    return lit(
      scatter(rng, o.n, o.R ?? 150, 100)
        .map(([x, y]) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rng() * 360)}) scale(${o.s ?? 1})"><path d="M-62 -8C-30 -26 24 -18 70 14C28 14 -20 22 -58 12C-68 8 -70 -2 -62 -8Z" fill="${o.c ?? '#A3150F'}"/><path d="M-60 2L-88 -8" stroke="#5E7A2E" stroke-width="7" stroke-linecap="round"/></g>`)
        .join(''),
    );
  },
  onion(rng, o) {
    return lit(
      (o.at ?? [[560, 250], [600, 300]])
        .map(([x, y]) => `<g transform="translate(${x} ${y})" fill="none"><ellipse rx="54" ry="48" stroke="#B9437A" stroke-width="7"/><ellipse rx="45" ry="39" stroke="#F3DCE6" stroke-width="10"/><ellipse rx="27" ry="23" stroke="#D987AC" stroke-width="7"/></g>`)
        .join(''),
      'litSmall',
    );
  },
  lemon(rng, o) {
    return (o.at ?? [[590, 540, 30]])
      .map(([x, y, a]) => `<g transform="translate(${x} ${y}) rotate(${a})">${lit(`<path d="M-58 0A58 58 0 0 0 58 0Z" fill="#E9C21B"/><path d="M-48 3A48 48 0 0 0 48 3Z" fill="#FBF3B8"/><g fill="#F0DC58"><path d="M-42 6L-6 6L-26 34Z"/><path d="M-2 8L-18 42L18 42Z"/><path d="M6 6L42 6L26 34Z"/></g>`, 'litSmall')}</g>`)
      .join('');
  },
  ginger(rng, o) {
    return lit(scatter(rng, o.n, o.R ?? 120, 20).map(([x, y]) => `<rect x="${f(x)}" y="${f(y)}" width="44" height="6" rx="3" transform="rotate(${f(rng() * 180)} ${f(x)} ${f(y)})" fill="${pick(rng, o.c ?? ['#F2DA95', '#E9C978'])}"/>`).join(''), 'litSmall');
  },
  bits(rng, o) {
    return lit(scatter(rng, o.n, o.R ?? 220, 12).map(([x, y]) => `<path d="${blob(rng, x, y, o.r * (0.7 + rng() * 0.6), 0.4, 6)}" fill="${pick(rng, o.c)}"/>`).join(''), 'litSmall');
  },
  mash(rng, o) {
    return lit(`<path d="${blob(rng, C, C, o.r, 0.14, 16)}" fill="${o.c[0]}"/>${scatter(rng, 24, o.r * 0.8, 40).map(([x, y]) => `<path d="${blob(rng, x, y, 34, 0.5, 8)}" fill="${pick(rng, o.c)}"/>`).join('')}`, 'fried');
  },
  slab(rng, o) {
    return (o.at ?? [[320, 300, -18], [480, 490, 10]])
      .map(([x, y, a]) => `<g transform="translate(${x} ${y}) rotate(${a})">${lit(`<path d="M-112 84L-112 -76Q-112 -92 -96 -92L96 -92Q112 -92 112 -76L112 84Q112 92 96 92L-96 92Q-112 92 -112 84Z" transform="scale(1.32 1.05)" fill="${o.c}"/>`, 'fried')}</g>`)
      .join('');
  },
  round(rng, o) {
    const [x, y] = o.at ?? [C, C];
    const spots = scatter(rng, o.spots ?? 26, o.r * 0.86, 30, x, y)
      .map(([a, b]) => `<path d="${blob(rng, a, b, 7 + rng() * 17, 0.5, 8)}" fill="${o.char}" opacity="${f(0.3 + rng() * 0.45)}"/>`)
      .join('');
    const layers = o.flaky
      ? `<g fill="none" stroke="${o.char}" stroke-width="5" opacity=".55">${Array.from({ length: 9 }, (_, i) => `<path d="${blob(rng, x, y, o.r * (0.14 + i * 0.095), 0.08, 11)}"/>`).join('')}</g>`
      : '';
    return lit(`<path d="${blob(rng, x, y, o.r, 0.05, 18)}" fill="${o.c}"/>${spots}${layers}`, 'bread');
  },
  butter(rng, o) {
    return lit(`<rect x="${C - 32}" y="${C - 30}" width="66" height="54" rx="10" transform="rotate(14 ${C} ${C})" fill="#FBE28A"/>`, 'lit');
  },
};

// ---------- what it is served in ----------
const shadow = (r = 335) => `<ellipse cx="418" cy="438" rx="${r}" ry="${r}" fill="#1B0614" opacity=".34" filter="url(#soft)"/>`;

function ringVessel(outer, inner, rim, wall, deep) {
  return `${shadow(outer)}<g filter="url(#metal)"><circle cx="400" cy="400" r="${outer}" fill="${rim}"/></g><circle cx="400" cy="400" r="${outer - 16}" fill="${wall}"/><circle cx="400" cy="400" r="${inner + 12}" fill="${deep}"/><path d="M${400 - outer + 9} 400A${outer - 9} ${outer - 9} 0 0 1 400 ${400 - outer + 9}" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".75"/>`;
}

const VESSELS = {
  katori: () => ringVessel(330, BOWL_R, '#C9CFD0', '#8E989B', '#59646A'),
  kansa: () => ringVessel(332, BOWL_R, '#D9A441', '#9A6A22', '#5E3C12'),
  clay: () => ringVessel(338, BOWL_R, '#5A2E22', '#3D1D17', '#241010'),
  iron: () =>
    `<g filter="url(#metal)"><path d="M52 352Q14 400 52 448L96 430V370Z" fill="#33363A"/><path d="M748 352Q786 400 748 448L704 430V370Z" fill="#33363A"/></g>${ringVessel(326, BOWL_R, '#3A3E43', '#25282C', '#15171A')}`,
  plate: () =>
    `${shadow(372)}<g filter="url(#metal)"><circle cx="400" cy="400" r="368" fill="#CBD1D2"/></g><circle cx="400" cy="400" r="336" fill="#AEB7B9"/><circle cx="404" cy="405" r="326" fill="#D8DDDD"/><path d="M44 400A356 356 0 0 1 400 44" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".8"/>`,
  leaf: () =>
    `<g transform="rotate(-9 400 400)"><path d="M36 196Q400 134 764 190Q786 400 760 612Q400 668 42 616Q14 400 36 196Z" transform="translate(12 20)" fill="#1B0614" opacity=".35" filter="url(#soft)"/>${lit(`<path d="M36 196Q400 134 764 190Q786 400 760 612Q400 668 42 616Q14 400 36 196Z" fill="#3F7A36"/>`, 'leafy')}<g stroke="#2A5C2A" stroke-width="4" opacity=".45" fill="none" clip-path="url(#leafclip)">${Array.from({ length: 22 }, (_, i) => `<path d="M${60 + i * 32} 400Q${70 + i * 32} 270 ${86 + i * 32} 172M${60 + i * 32} 400Q${70 + i * 32} 530 ${86 + i * 32} 636"/>`).join('')}</g><path d="M26 402Q400 388 776 400" stroke="#A9C66B" stroke-width="13" fill="none"/></g>`,
  glass: () =>
    `${shadow(250)}<g filter="url(#metal)"><circle cx="400" cy="400" r="252" fill="#DDE4E4"/></g><circle cx="400" cy="400" r="232" fill="#9DA9AB"/>`,
  kulhad: () => `${shadow(262)}<g filter="url(#metal)"><circle cx="400" cy="400" r="270" fill="#B5623C"/></g><circle cx="400" cy="400" r="244" fill="#7C3B22"/>`,
};

const gravy = (c1, c2, r = BOWL_R, body = 'gravy') => `<g filter="url(#${body})"><circle cx="400" cy="400" r="${r}" fill="${c1}"/><circle cx="400" cy="400" r="${r}" fill="url(#g2)"/></g><circle cx="400" cy="400" r="${r}" fill="url(#edge)"/>|${c2}`;

// ---------- the menu ----------
const P = (t, o = {}) => ({ t, ...o });
const leaf = (n = 4, R) => P('coriander', { n, R });

export const ART = {
  'tambda-rassa': { v: 'katori', g: 'thin', b: ['#B3200F', '#7E0F08'], p: [P('oil', { n: 46, c: '#F0560F', max: 26 }), P('chunk', { n: 5, r: 62, c: ['#A64A1E', '#B85A28', '#944018'] }), P('oil', { n: 12, c: '#FF7A1A', max: 14 }), leaf(5)] },
  'pandhra-rassa': { v: 'katori', g: 'cream', b: ['#F1DFBE', '#D9BC8A'], p: [P('oil', { n: 26, c: '#F6C95E', max: 16 }), P('chunk', { n: 5, r: 58, c: ['#9C6A48', '#AB7A56', '#8A5A3C'] }), P('chilli', { n: 1, c: '#8E1410' }), leaf(3)] },
  'akkha-masoor': { v: 'iron', b: ['#7A2F14', '#511B0C'], p: [P('bean', { n: 260, r: 13, c: ['#8E4A22', '#6F3216', '#A35A2C', '#5D2711'], sq: 0.82 }), P('oil', { n: 16, c: '#D9560F', max: 14 }), P('ginger', { n: 9 }), leaf(4)] },

  'surmai-fry': { v: 'plate', p: [P('fish', { fry: true, s: 1.32, skin: '#6E1C0C', c: '#C4481A', line: '#5C1608', at: [[330, 300, -16], [452, 508, 10]] }), P('onion', { at: [[606, 262], [640, 330]] }), P('lemon', { at: [[200, 540, -24]] }), leaf(3, 120)] },
  'prawn-sukka': { v: 'iron', b: ['#8F3A12', '#5E1F0A'], p: [P('bits', { n: 190, r: 8, c: ['#E9C79A', '#C7793A', '#A24E1C'] }), P('prawn', { n: 9, c: ['#F08A4B', '#E8763A', '#F39B5E'], tail: '#B8330F' }), P('curryleaf', { n: 4 }), P('bits', { n: 34, r: 7, c: ['#FFF3DC', '#F6E2BC'] })] },
  'kaju-usal': { v: 'katori', g: 'thin', b: ['#C97A2A', '#94501A'], p: [P('oil', { n: 18, c: '#E8590F', max: 13 }), P('cashew', { n: 24, c: ['#F5E2B8', '#EED49E', '#F9ECCB'] }), leaf(5)] },

  'chicken-chettinad': { v: 'clay', b: ['#4B2110', '#2A0F08'], p: [P('chunk', { n: 7, r: 64, c: ['#6B3014', '#7C3C1A', '#5A270F'] }), P('oil', { n: 14, c: '#B8480F', max: 12 }), P('bits', { n: 70, r: 5, c: ['#1C0D08', '#8E5A2C'] }), P('curryleaf', { n: 6 }), P('chilli', { n: 2, s: 0.9 })] },
  'mushroom-varuval': { v: 'leaf', p: [P('mushroom', { n: 13, R: 170, c: ['#A4683A', '#8F5529', '#BB7E4B'] }), P('bits', { n: 80, r: 5, R: 190, c: ['#1C0D08', '#3A1E10'] }), P('curryleaf', { n: 6, R: 180 }), P('bits', { n: 18, r: 9, R: 170, c: ['#F6E9CF'] })] },
  'kuzhi-paniyaram': { v: 'leaf', p: [P('ball', { n: 7, r: 66, ring: 150, centre: true, fry: true, c: ['#D89A48', '#CB8936', '#E2A958'] }), P('bits', { n: 60, r: 5, R: 190, c: ['#2A1509', '#B3200F', '#3F7A36'] }), P('curryleaf', { n: 3, R: 200 })] },

  'galouti-kebab': { v: 'plate', p: [P('round', { r: 285, c: '#EBCB8C', char: '#9C5A20', spots: 34 }), P('ball', { n: 5, r: 74, ring: 128, fry: true, c: ['#6B3218', '#7A3C1E', '#5E2A13'] }), P('ginger', { n: 7, R: 60, c: ['#D98AAE', '#EBB8CF'] }), leaf(4, 130)] },
  'mutton-nihari': { v: 'kansa', g: 'thin', b: ['#8A3E12', '#5B220A'], p: [P('oil', { n: 40, c: '#D9680F', max: 24 }), P('chunk', { n: 4, r: 78, c: ['#6E3418', '#7F4122'] }), P('ginger', { n: 14 }), leaf(5), P('chilli', { n: 1, c: '#3F8A34', s: 0.8 })] },
  'subz-tehri': { v: 'kansa', b: ['#D9A21F', '#A97812'], p: [P('rice', { n: 620, c: ['#F6D25A', '#F9E08A', '#FBEDBB', '#EDBE36'] }), P('ball', { n: 4, r: 40, c: ['#E8B94A', '#DFAA38'] }), P('bean', { n: 24, r: 15, c: ['#5BA13F', '#6FB34B'], sq: 0.95 }), P('bits', { n: 14, r: 19, c: ['#E86A1B', '#F07F2E'] }), P('bits', { n: 34, r: 8, c: ['#5A2A12', '#7A3E1A'] }), leaf(4)] },

  'shorshe-maach': { v: 'kansa', g: 'thin', b: ['#E0A90F', '#B17A06'], p: [P('oil', { n: 22, c: '#F8D23C', max: 18 }), P('fish', { s: 1, skin: '#7C7A6A', c: '#F1E0B4', line: '#A88A4A', at: [[330, 318, -22], [470, 482, 16]] }), P('chilli', { n: 3, c: '#3F8A34', s: 0.85 }), P('bits', { n: 110, r: 4.5, c: ['#4A2A0C', '#7A4A10'] })] },
  'kosha-mangsho': { v: 'iron', b: ['#54200E', '#2F0F07'], p: [P('chunk', { n: 7, r: 62, c: ['#6A2A12', '#7C3618', '#58210E'] }), P('ball', { n: 2, r: 52, c: ['#C98A3A'] }), P('oil', { n: 16, c: '#B8420C', max: 14 }), P('curryleaf', { n: 2 })] },
  'cholar-dal': { v: 'kansa', g: 'thin', b: ['#E3AE35', '#B98217'], p: [P('bean', { n: 190, r: 15, c: ['#F0C24A', '#E5B238', '#F6D26C'], sq: 0.86 }), P('ginger', { n: 16, R: 200, c: ['#FFF8E8', '#F6E9CF'] }), P('chilli', { n: 2, s: 0.8 }), P('bits', { n: 12, r: 11, c: ['#7A3E1A'] })] },

  'rogan-josh': { v: 'kansa', g: 'thin', b: ['#94160E', '#5F0A08'], p: [P('oil', { n: 34, c: '#D9300F', max: 26 }), P('chunk', { n: 5, r: 70, c: ['#6B2114', '#7C2C1A', '#5C1A10'] }), P('ginger', { n: 6 }), P('bits', { n: 10, r: 9, c: ['#C9B27A'] })] },
  'dum-olav': { v: 'katori', g: 'thin', b: ['#B53A14', '#7E1F0A'], p: [P('oil', { n: 22, c: '#EE6414', max: 18 }), P('ball', { n: 8, r: 57, fry: true, c: ['#C8641E', '#D47428', '#B95616'] }), P('swirl', { c: '#F6E7CC', w: 9 }), leaf(3)] },
  'nadru-yakhni': { v: 'katori', g: 'cream', b: ['#F5EBD3', '#DCC9A0'], p: [P('oil', { n: 16, c: '#F0D98C', max: 12 }), P('lotus', { n: 9, c: ['#F3DDB2', '#EACF9C', '#F7E6C4'], hole: '#A98552' }), P('bits', { n: 60, r: 5, c: ['#4F8A3C', '#6A7A3A'] }), P('chilli', { n: 1, s: 0.7 })] },

  'sev-tameta': { v: 'katori', g: 'thin', b: ['#C8300F', '#951B08'], p: [P('oil', { n: 22, c: '#F06A14', max: 16 }), P('chunk', { n: 7, r: 44, c: ['#D8361A', '#E24A26'] }), P('sev', { n: 260, c: ['#F3B21A', '#F8C63C', '#E89E0C'] }), leaf(5)] },
  'ringan-olo': { v: 'clay', b: ['#8E5A24', '#5E3812'], p: [P('mash', { r: 238, c: ['#9A6A30', '#7E5222', '#B07C3C', '#6B4219'] }), P('bits', { n: 34, r: 11, c: ['#CF3A1C', '#5BA13F', '#F3DCE6'] }), P('butter'), leaf(4)] },
  'lasaniya-batata': { v: 'iron', g: 'thin', b: ['#A82A0C', '#6E1606'], p: [P('ball', { n: 11, r: 50, fry: true, c: ['#D8641A', '#C9540F', '#E0762A'] }), P('bits', { n: 60, r: 7, c: ['#F6E2B0', '#E9C978'] }), leaf(6)] },

  'jowar-bhakri': { v: 'plate', p: [P('round', { r: 262, c: '#DCCBA6', char: '#8A6A3E', spots: 40 }), P('butter')] },
  'khamiri-roti': { v: 'plate', p: [P('round', { r: 215, at: [350, 370], c: '#E9C27E', char: '#7A3E14', spots: 30 }), P('round', { r: 215, at: [450, 436], c: '#EFCB8A', char: '#7A3E14', spots: 30 }), P('bits', { n: 40, r: 5, R: 150, c: ['#1C0D08', '#F9ECCB'] })] },
  'ghee-parotta': { v: 'plate', p: [P('round', { r: 255, c: '#EBC67C', char: '#9C6220', spots: 16, flaky: true })] },
  'ambemohar-rice': { v: 'kansa', g: 'cream', b: ['#EFE9DA', '#CFC6B0'], p: [P('rice', { n: 720, long: 11, c: ['#FFFDF6', '#F8F3E6', '#EFE7D4'] }), leaf(2, 60)] },

  solkadhi: { v: 'glass', g: 'cream', r: 226, b: ['#E77FA0', '#C9527C'], p: [P('oil', { n: 14, c: '#F6BACB', max: 14 }), P('coriander', { n: 4, R: 110 })] },
  'mishti-doi': { v: 'kulhad', g: 'cream', r: 236, b: ['#E9BE86', '#C98F4C'], p: [P('bits', { n: 30, r: 8, R: 90, c: ['#6FA044', '#8AB65A', '#4F8A3C'] })] },
  'shahi-tukda': { v: 'plate', p: [P('slab', { c: '#D07C22' }), P('swirl', { c: '#FBEBC8', w: 30 }), P('bits', { n: 46, r: 9, R: 180, c: ['#6FA044', '#8AB65A', '#F4DFB4', '#B3200F'] })] },
  'masala-chaas': { v: 'glass', g: 'cream', r: 226, b: ['#F6F0DD', '#DDD2B2'], p: [P('bits', { n: 60, r: 5, R: 170, c: ['#6B4A22', '#8A6A3E'] }), P('coriander', { n: 5, R: 120 })] },
};

/** @param {string} id @param {'dish' | 'surface'} mode surface = food only, cropped to the bowl, for the 3D hero */
export function dishSvg(id, mode, size) {
  const spec = ART[id];
  const rng = rngFrom(id);
  const r = spec.r ?? BOWL_R;
  let body = '';
  let c2 = '#000';
  if (spec.b) {
    const [g, second] = gravy(spec.b[0], spec.b[1], r, spec.g).split('|');
    body += g;
    c2 = second;
  }
  body += spec.p.map((o) => PIECES[o.t](rng, o)).join('');
  // Food in a bowl must not spill over its rim.
  const inBowl = spec.b ? `<g clip-path="url(#bowl)">${body}</g>` : body;
  const box = mode === 'surface' ? `${C - r} ${C - r} ${r * 2} ${r * 2}` : '0 0 800 800';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="${box}"><defs>${DEFS}
<clipPath id="leafclip"><path d="M36 196Q400 134 764 190Q786 400 760 612Q400 668 42 616Q14 400 36 196Z"/></clipPath>
<clipPath id="bowl"><circle cx="400" cy="400" r="${r}"/></clipPath>
<radialGradient id="g2"><stop offset=".3" stop-color="${c2}" stop-opacity="0"/><stop offset="1" stop-color="${c2}" stop-opacity=".9"/></radialGradient>
<radialGradient id="edge"><stop offset=".86" stop-opacity="0"/><stop offset="1" stop-opacity=".45"/></radialGradient></defs>
${mode === 'dish' ? VESSELS[spec.v]() : ''}${inBowl}</svg>`;
}
