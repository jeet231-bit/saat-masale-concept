# Saat Masale

A concept website for a fictional regional-Indian restaurant in Mumbai, with online ordering, table booking and a kitchen screen. Designed and built by [Jeet Panchaal](https://jeet-panchaal-portfolio.web.app).

**It's not a real business.** Nothing is charged, no messages are sent, and orders stay in the visitor's own browser.

## Run it

```
npm install
npm run dev        # local development
npm run build      # type-check, build and pre-render every page into dist/
npm run preview    # serve dist/ with the same routes and 404 behaviour as Vercel
```

## Change it

Words, dishes, prices, opening hours, tax and delivery rules are all in `src/data/site.ts`.

- **New page:** add it to `PAGES` in `site.ts`, to `ROUTES` in `src/App.tsx` and to `rewrites` in `vercel.json`. The build stops if `vercel.json` is missing a page.
- **New dish:** add it to `DISHES`, draw it in `scripts/dish-art.mjs`, then run `npm i --no-save playwright-core` and `node scripts/render-art.mjs <dish-id>`. This uses Microsoft Edge.
- **Hero stills, share image and favicons:** `node scripts/render-stills.mjs`.

## How it works

- React, TypeScript, Vite, Tailwind and React Router. There is no server.
- Every page is pre-rendered to its own HTML file, and unknown addresses get a real 404.
- The hero is a small three.js scene that loads after the page and draws only while something moves. With reduced motion, data saver or no WebGL, visitors see a still image.
- The cart and orders live in `localStorage`. Open `/order` and `/kitchen` in two tabs and they update each other.
- Dish pictures are original SVG drawings, saved as WebP.

Fonts: Rozha One and Anek Latin, both under the SIL Open Font License (see `src/fonts`).
