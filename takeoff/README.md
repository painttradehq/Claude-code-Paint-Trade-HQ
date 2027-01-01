# Paint takeoff

Open a PDF floor plan, check the suggested rooms, doors and windows, enter rates, get a draft painting estimate.
Standalone. Not connected to Paint Trade HQ yet.

- `npm install`, `npm test` (engine), `npm run test:e2e` (real browser), `npm run build` (makes `dist/paint-takeoff.html`)
- `src/painting.js`: quantities and pricing. `exportJson()` is the planned hand-over to Paint Trade HQ (`paint-takeoff/1`).
- `src/read-page.js`: PDF page to suggestions. `src/detect.js` finds rooms, `src/swings.js` finds doors, `src/plan-text.js` reads labels and scale.
- `src/app.js`, `src/index.html`: the screen.
- `LEARNINGS.md`: what testing taught us. `ROADMAP.md`: steps, in order. `skill/SKILL.md`: the rules for an AI or the SaaS.

Third-party code: `vendor/open-takeoff` (MIT, see its LICENSE), `pdfjs-dist` (Apache-2.0). Keep their notices.
