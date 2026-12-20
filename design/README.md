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

## Navigation, photos and seasonal features

- The drawer, nested branches, Dock interactions and Glide Select adapt React Bits interactions to native links, details, dialogs, popovers and selects. The shared controls do not load React. Phone and touch visitors keep their native select picker.
- To add a second distinct venue image in `assets/picks`, edit the descriptions in `features.mjs`. The accordion gallery also supports the EDC photo band. The venue template retains the primary photo and source credit.
- Edit `season.mjs` for organizer links, local end dates, areas, copy and the gift invitation. Check yearly dates and update the home and events invitations before the next season. Test `/christmas.html#unwrap`, Escape, reduced motion and the area picker.
- The two optional graphics bundles in `site/fx` are loaded only by the EDM page and the gift opening. Laser Flow and Acid Squares unmount offscreen. Pause affects both. Reduced motion skips both bundles.

### Rebuilding the optional graphics

For effect changes, copy `design/effects` to a scratch folder as `effects`. Extract the supplied Gift Box TypeScript archive there as `gift/GiftBox`. Put the [Laser Flow](https://reactbits.dev/animations/laser-flow) and [Acid Squares](https://reactbits.dev/backgrounds/acid-squares) JS + CSS source files and the React Bits license as `LICENSE.txt` in the scratch `effects` directory. Keep these inputs outside the published site.

From the scratch folder run `npm install --no-save esbuild@0.28.2 react@19.3.1 react-dom@19.3.1 three@0.187.0` and `node effects/rebuild.cjs`. Review and copy the generated `site/fx` files into `design/site/fx`. Use the regular static build to test. Notices ship with the bundles at `/guide/fx/licenses.txt`.
