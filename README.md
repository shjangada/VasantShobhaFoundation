# Vasant Shobha Foundation — website

React (Create React App, ejected webpack config) site for https://vasantshobha.org, hosted on Vercel. Pushing to `main` deploys.

## Run it
```
npm install
npm start          # dev server
npm run build      # production build (also regenerates public/sitemap.xml)
npm test           # data + navigation tests
npm run photos     # optimise photographs (see below)
```

## Updating content (no code needed)
| What | Where |
| --- | --- |
| Classes (name, description, place, **Day + time**, Open `Yes`/`No`, age group) | `src/csv/Classes.csv` — `Time` must look like `Sunday 5pm` so it lands in the weekly schedule |
| Events (past and **upcoming**) | `src/csv/Events.csv` — set `type` to `upcoming` to feature it with a Sign up button; extra photos go in `galleryPhotos` separated by `|` |
| People | `src/csv/OurTeam.csv` |
| Class place coordinates | `src/data/locations.js` (unknown places are geocoded on demand) |
| Registration / contact forms | `FORMS` in `src/data/site.js` (the existing Jotform forms) |

After adding photos to a CSV, run `npm run photos` and commit `public/photos` + `src/data/photoManifest.json`. Photos not yet processed still display (from the original URL), just unoptimised.

## Architecture
```
src/styles/tokens.css   colour, type, space, motion tokens — the only place raw values live
src/styles/base.css     reset, typography, buttons, chips, forms, dialog, reveal helpers
src/styles/<page>.css   page/component styles, BEM-style names, all built from tokens
src/data/               CSV loaders + normalisers, locations, geocoding, photo manifest
src/hooks/              motion (reveal, scroll progress), dialog focus handling, page meta
src/components/         NavBar, Footer, Photo, Dialog, RegisterDialog, MapView (lazy), motifs
src/pages/              Home, Classes, Events, Team, GetInvolved (lazy-loaded)
```
Motion is CSS + one shared rAF scroll loop (no animation library). Everything has a `prefers-reduced-motion` static equivalent. Registration uses the existing Jotform forms, pre-filled with the chosen class/event.

## Notes
- Map tiles: OpenStreetMap (attribution kept). Location search: Nominatim, no API key. The old OpenCage key was removed from the code — **rotate it in OpenCage** since it remains in git history.
- Rollback: tag `pre-redesign` is the last commit of the previous site.
