# ClearPass

U.S. passport, DS-160 visa and DV lottery photos that take themselves. The camera guide, the checks and the finished file all run in the browser. English and Spanish.

## Work on it

```bash
npm install
npm run dev      # local site
npm test         # crop, coaching and print-size rules
npm run build    # writes every page to dist/
```

Pushing to `main` publishes `dist/` to GitHub Pages.

## Where things are

- `src/lib/specs.ts`: size, file and framing rules for each kind of photo
- `src/lib/checks.ts`: what counts as good light, wall, distance, pose and eyes, for adults and babies
- `src/lib/crop.ts`, `src/lib/output.ts`: cropping, file size limits, print sheets
- `src/lib/backdrops.ts`: background choices
- `src/app/`: the camera screen and its text
- `src/pages/content.ts`: home page and guides in both languages
- `scripts/`: page generator, sitemap, offline support

## Rules to keep

- Faces are never retouched. Background changes are the user's choice, and official photos show a note about the State Department's no-editing rule.
- The camera page's content security policy (`src/entry-server.tsx`) stops it from contacting other sites. The privacy promise depends on it, so keep ads and analytics off `/app/`.

## Use your own domain

Change the address in `scripts/site-url.mjs`, or set `SITE_URL` when building. Links, sitemap and app settings follow it.

The face and segmentation models in `public/models/` are Google MediaPipe models (Apache 2.0).
