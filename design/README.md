# 407 FYI design and build

Run `node design/build.mjs` at the repository root, then `node design/check.mjs`. Serve `dist/` as the site root to preview. Vercel builds the same folder. Node 22 or later works without installing packages.

## Archive and button checks

The archive card in `archive.html` uses a media area, a two-column action grid and secondary text links. `site/listings.css` switches to a side image based on the individual card width. Shared control radii and edge highlights live in `site/base.css`.

After building, open `/archive.html?district=downtown&cat=drink` at 320, 390, 1024 and 1280 pixels. On Celine Orlando, check that Save stays square, View venue and Directions share one row and the full Report a change link fits. Expand the description, save the place, switch themes, open the saved list, and verify the link. In Export, verify that copy feedback stays inside the dialog, Escape restores focus and the chat control stays behind the sheet. Check a card without Instagram as well.

## Editing a place

Start with the matching record in `places.json`. For a single place, read the matching `venue/<id>.html` write-up, facts, photos, credits and JSON-LD. The source files also hold related places, district links and affiliate disclosures. Keep those editorial fields and the directory in sync. The build derives the compact typeahead index and active bookmark controls from the directory. Standalone venue pages outside the directory retain their URLs.

For a layout change, edit `design/venue.mjs` and `design/site/inside.css` once. Preview one place with a wide photo, one portrait and one without a photo, for example AVA, Aphrodisiaco and 1921 Mount Dora. The build regenerates every venue and the check compares all source write-ups and images. Generated pages and cached styles stay out of version control.

## Other entry points

- `home.mjs` holds the front page layout, gallery links, guide covers and picks. Existing head metadata, calendar season, neighborhood groups, footer and ChatFYI come from the root HTML sources.
- `stories.mjs` pairs the illustrated district guides with their historical articles using the directory in `history.html`. The switch on `/stories.html` selects `#today` or `#past`. The chapter dialog uses the source page’s original links. They remain available at the end of the article if JavaScript is disabled.
- `archive.html` has a single neighborhood selector. Its value feeds the list, map, URL, copy and export functions. The desktop Glide control and the touch picker use that same select. For a quick check, start at `/archive.html?district=winter-garden`, select Eat, clear Eat, reset all filters and use Back.
- `photos.mjs` records the additional image sources, authors, licenses and alternative text. The build adds these to the published place data. Five entries reuse existing local photographs. For a new asset, place the image at `assets/venue-<id>.webp`. Check the venue, finder, archive and saved list after rebuilding. Places without a photograph use Divino category artwork from `ui.mjs`.
- `site/reading.css` styles the home directory, Stories, reading tools and shared links. `site/listings.css` handles the archive and finder cards. The finder build uses the directory description and the venue's directions when a hand-edited listing lacks them.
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

The holiday renderer reserves 30% extra space on each side for the burst. Keep the zoom calculation in `effects/season.js`, the canvas dimensions in `site/winter.js` and the edge mask in `site/winter.css` in sync. Test halfway through the burst as well as at the end.

From the scratch folder run `npm install --no-save esbuild@0.28.2 react@19.3.1 react-dom@19.3.1 three@0.187.0` and `node effects/rebuild.cjs`. Review and copy the generated `site/fx` files into `design/site/fx`. Use the regular static build to test. Notices ship with the bundles at `/guide/fx/licenses.txt`.
