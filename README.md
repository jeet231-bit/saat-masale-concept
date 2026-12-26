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

- **New page:** add it to `PAGES` in `site.ts`, to `LOADERS` in `src/pages/registry.tsx` and to `rewrites` in `vercel.json`. The build stops if `vercel.json` is missing a page.
- **New dish:** add it to `DISHES`, draw it in `scripts/dish-art.mjs`, then run `npm i --no-save playwright-core` and `node scripts/render-art.mjs <dish-id>`. This uses Microsoft Edge.
- **Hero stills, share image and favicons:** `node scripts/render-stills.mjs`.

## How it works

- React, TypeScript, Vite, Tailwind and React Router. There is no server.
- Every page is pre-rendered to its own HTML file, and unknown addresses get a real 404.
- Controls are shadcn/ui components in `src/components/ui`, restyled with the brand tokens in `src/styles.css`. Components added later with `npx shadcn add` pick up the colours and square corners, but check them against the existing ones.
- Each page is its own bundle. The cart, dialogs and toast load on the visitor's first interaction, and the calendar when they reach for the date, so none of them slow the first paint.
- Motion (`src/lib/motion.tsx`) handles the toast, removed cart lines, the order tracker and tickets moving across the kitchen board. It follows the visitor's reduced-motion setting.
- The hero is a small three.js scene that loads after the page and draws only while something moves. With reduced motion, data saver or no WebGL, visitors see a still image.
- The cart and orders live in `localStorage`. Open `/order` and `/kitchen` in two tabs and they update each other.
- Dish pictures are original SVG drawings, saved as WebP.

The rolling rupee totals use Counter from [React Bits](https://reactbits.dev) (MIT with the Commons Clause: free to use in a site, not to resell as a component).

Fonts: Rozha One and Anek Latin, both under the SIL Open Font License (see `src/fonts`).
