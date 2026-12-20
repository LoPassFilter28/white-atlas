# 407 FYI design and build

Run `node design/build.mjs` at the repository root, then `node design/check.mjs`. Serve `dist/` as the site root to preview. Vercel builds the same folder. Node 22 or later works without installing packages.

## Editing a place

Start with the matching record in `places.json`. For a single place, read the matching `venue/<id>.html` write-up, facts, photos, credits and JSON-LD. The source files also hold related places, district links and affiliate disclosures. Keep those editorial fields and the directory in sync. The build derives the compact typeahead index and active bookmark controls from the directory. Standalone venue pages outside the directory retain their URLs.

For a layout change, edit `design/venue.mjs` and `design/site/inside.css` once. Preview one place with a wide photo, one portrait and one without a photo, for example AVA, Aphrodisiaco and 1921 Mount Dora. The build regenerates every venue and the check compares all source write-ups and images. Generated pages and cached styles stay out of version control.

## Other entry points

- `home.mjs` holds the front page layout, gallery links, guide covers and picks. Existing head metadata, calendar season, neighborhood groups, footer and ChatFYI come from the root HTML sources.
- `ui.mjs` holds shared markup, theme and performance selection. `site/base.css` and `site/site.js` serve all routes. `site/home.css` only loads on the homepage.
- `site/gallery.js` supports a static mode, a standard crossfade, and a desktop WebGL mode. Only the last mode requests `liquid.js` on interaction. It has no continuous render loop. Reduced motion, low memory, Data Saver and slow connections use the static transition.
- Candy SVGs were exported from Divino’s icon set, with the relevant notices inside the SVGs. Daybreak is adapted from its spring switch. `motion.js` bundles Motion 15.0.3's `animate` export from `motion/mini` with esbuild. Its license is included. The original shader takes inspiration from [Liquid Drag](https://reactbits.dev/components/liquid-drag). Photo credits are in the home footer and guide pages.
- Test the main search by typing and pressing Enter, choosing a suggestion, and using the arrow keys. Check the archive filters, map and export, theme persistence, saved places, nearby location opt-in, photo viewer, events and a district guide. Test a narrow phone and reduced motion as well as desktop.
