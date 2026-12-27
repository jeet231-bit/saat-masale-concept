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
- **New dish:** add it to `DISHES`, credit its photo in `src/data/credits.ts` (put the original in `art/photos` if it isn't from Unsplash), add its crop to `CARDS` in `scripts/photos.mjs`, then run `npm i --no-save sharp` and `node scripts/photos.mjs <dish-id>`. Only use a photo that really shows the dish.
- **Hero stills, share image and favicons:** `node scripts/render-stills.mjs`.

## How it works

- React, TypeScript, Vite, Tailwind and React Router. There is no server.
- Every page is pre-rendered to its own HTML file, and unknown addresses get a real 404.
- Controls are shadcn/ui components in `src/components/ui`, restyled with the brand tokens in `src/styles.css`. Components added later with `npx shadcn add` pick up the colours and square corners, but check them against the existing ones.
- Each page is its own bundle. The cart, dialogs and toast load on the visitor's first interaction, and the calendar when they reach for the date, so none of them slow the first paint.
- Motion (`src/lib/motion.tsx`) handles the toast, removed cart lines, the order tracker and tickets moving across the kitchen board. It follows the visitor's reduced-motion setting.
- The 3D spice tin under the hero is a three.js scene. Its code loads only when the tin scrolls into view, and it draws only while something moves. With reduced motion, data saver or no WebGL, visitors see a still image.
- The cart and orders live in `localStorage`. Open `/order` and `/kitchen` in two tabs and they update each other.
- Pictures are AVIF with a WebP fallback, sized for phones and desktops. All 29 dishes use a photo that shows that dish.

## Photo credits

These are free stock photos, not pictures of a real Saat Masale. We cropped them and adjusted their light and colour. Photos marked CC BY-SA 4.0 come from Wikimedia Commons, and the edited versions in this repo are shared under the same licence. The same list is on the site's About page.

| Used for | Photographer | Licence |
| --- | --- | --- |
| Home hero (Rogan Josh) | [LOLA AZIZADA](https://unsplash.com/photos/5dCl_1GBB7c) | Unsplash |
| Rogan Josh | [LOLA AZIZADA](https://unsplash.com/photos/LxkWpGMEwlM) | Unsplash |
| Surmai Tawa Fry | [Ruthra Malai](https://unsplash.com/photos/cRoLdfhDeLc) | Unsplash |
| Kolambi Sukka | [Krunal Prajapati](https://unsplash.com/photos/oFCOwtVXp0A) | Unsplash |
| Chicken Chettinad | [Anil Sharma](https://unsplash.com/photos/PxFWjOBUqOg) | Unsplash |
| Mutton Nihari | [Rimsha Noor](https://unsplash.com/photos/YAfJ0LC-uNE) | Unsplash |
| Subz Tehri | [Zoshua Colah](https://unsplash.com/photos/EE6nlhmmhJo) | Unsplash |
| Shorshe Maach | [Abhik Paul](https://unsplash.com/photos/Lsiv0oAIfFk) | Unsplash |
| Kosha Mangsho | [Anil Sharma](https://unsplash.com/photos/lG1tuTRSGAk) | Unsplash |
| Dum Olav | [Kalyani Akella](https://unsplash.com/photos/mDXDRdqtnYI) | Unsplash |
| Ghee Parotta | [Hamza Dildar](https://unsplash.com/photos/Q_lbJP1NBoI) | Unsplash |
| Masala Chaas | [Mario Raj](https://unsplash.com/photos/0sz-sfC_ekc) | Unsplash |
| Dining room (Home) | [Dmitry Spravko](https://unsplash.com/photos/wrW1mQTja7w) | Unsplash |
| Dining room (Reserve) | [Joseph Sung](https://unsplash.com/photos/4OcwZ7SwsJI) | Unsplash |
| Spice tin (About) | [Omkar Mangalekar](https://unsplash.com/photos/rENB3sYrNA0) | Unsplash |
| Dark plaster backdrop | [František G.](https://unsplash.com/photos/XXuVXLy5gHU) | Unsplash |
| Akkha Masoor | [kazim hussain](https://unsplash.com/photos/FaALWRtvyzw) | Unsplash |
| Kokur Yakhni | [Anil Sharma](https://unsplash.com/photos/WjiqK-cr7uc) | Unsplash |
| Ringan no Olo | [Adil Murshed](https://unsplash.com/photos/84pFUCvEuL4) | Unsplash |
| Jowar Bhakri | [Nilantha Sanjeewa](https://unsplash.com/photos/OE87GAgPG18) | Unsplash |
| Ambemohar Rice | [Seiya Maeda](https://unsplash.com/photos/qM8PlclZGg4) | Unsplash |
| Tambda Rassa Chicken and Pandhra Rassa | [Nitinberlekar](https://commons.wikimedia.org/wiki/File:Tambda_Pandhara.jpg) | CC BY-SA 4.0 |
| Kaju Usal | [Prasadsovani](https://commons.wikimedia.org/wiki/File:Cashew_Curry.JPG) | CC BY-SA 4.0 |
| Sev Tameta | [Heenah](https://commons.wikimedia.org/wiki/File:Sev-tomato_nu_shaak.jpg) | CC BY-SA 4.0 |
| Bharela Bateka | [Nikitasorathia](https://commons.wikimedia.org/wiki/File:Bharela_bateka_01.jpg) | CC BY-SA 4.0 |
| Khamiri Roti | [Lillottama](https://commons.wikimedia.org/wiki/File:Khameeri_Tandoori_Roti.jpg) | CC BY-SA 4.0 |
| Solkadhi | [Kashmira3091](https://commons.wikimedia.org/wiki/File:Solkadhi.jpg) | CC BY-SA 4.0 |
| Kuzhi Paniyaram | [Divya Kudua](https://commons.wikimedia.org/wiki/File:Kuzhi_Paniyaram_India.jpg) | CC BY 2.0 |
| Galouti Kebab | [Cakeoverlord](https://commons.wikimedia.org/wiki/File:Galouti_Kebabs_cooked_on_a_tava.jpg) | CC BY-SA 4.0 |
| Kaalan Milagu Varuval | [Gowthydaas](https://commons.wikimedia.org/wiki/File:Ghee_Pepper_Mushroom_Fry.jpg) | CC BY-SA 4.0 |
| Cholar Dal | [Pkd2512](https://commons.wikimedia.org/wiki/File:Cholar_daal_-_Kolkata_-_West_Bengal.jpg) | CC BY-SA 4.0 |
| Shahi Tukda | [Hartej.hundal](https://commons.wikimedia.org/wiki/File:Shahi_tukda_or_toast.JPG) | CC BY-SA 4.0 |
| Mishti Doi | [Amana Hossain](https://commons.wikimedia.org/wiki/File:%E0%A6%AC%E0%A6%BE%E0%A6%82%E0%A6%B2%E0%A6%BE_%E0%A6%AE%E0%A6%BF%E0%A6%B7%E0%A7%8D%E0%A6%9F%E0%A6%BF_%E0%A6%A6%E0%A6%87.jpg) | CC BY-SA 4.0 |

Licences: [Unsplash](https://unsplash.com/license), [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

## Other credits

The rolling rupee totals use Counter from [React Bits](https://reactbits.dev) (MIT with the Commons Clause: free to use in a site, not to resell as a component).

Fonts: Rozha One and Anek Latin, both under the SIL Open Font License (see `src/fonts`).
