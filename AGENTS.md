# AGENTS.md - esoteric-studies

Offline single-file web app (EN/AR, RTL) built by splicing plain script modules into one
HTML file. Zero npm dependencies - do not add packages or a bundler.

## Commands (Node >= 18)

- `npm run build` - `scripts/assemble-webapp.js` -> `dist/index.html` (open it directly)
- `npm test` - all three suites
- `npm run test:app` - calendar anchors, astronomy, numerology and data checks
- `npm run test:vault` - vault integration against `scripts/fixture-vault/`
- `npm run check` - cross-file integrity (concept/resource/prereq ids, `{{QUIZ}}`,
  `{{PG:*}}`, `{{DIFF:*}}` tokens, graph edges)

CI (`.github/workflows/pages.yml`) runs `npm test` then `npm run build` on pushes to `main`
and deploys `dist/` to GitHub Pages. `vercel.json` also builds `dist/` for a Vercel deploy.

## Layout

- `esoteric-src/index.html` - template with `/*NAME_PLACEHOLDER*/` markers; the build fails if any survive.
- `esoteric-src/` - vanilla JS core:
  - `core.js` - localStorage store, router, helpers, celebration
  - `data-curriculum.js` / `data-knowledge.js` - editable content layer (domains, series, chapters, concepts, library, graph)
  - `lessons-a|b|c.js` - lesson bodies
  - `player.js` - chapter player (TOC, playgrounds, diffs, quiz, comments)
  - `views-learning.js`, `views-research.js`, `views-vault.js` - screens
  - `vault-core.js` - pure Markdown/vault logic (no DOM, localStorage or fetch; tested in Node)
  - `vault-fs.js` - File System Access API, IndexedDB handle, backups
  - `shell.js` - domain explorer, search, palette, app boot; `i18n.js`; `styles.css`
- `web-src/` - Observatory + Calendar Lab (Preact + htm for stateless layout; calculators
  update the DOM directly after mount): `cal-core.js`, `astro-core.js`, `numerology.js`,
  `data-hijri.js`, `views-observatory.js`, `views-callab.js`.
- `web-src/libs/` - vendored UMD builds (preact, htm, suncalc, adhan) + license texts.
  Module order matters and is defined in `scripts/assemble-webapp.js`.
- `dist/` - generated, gitignored: never edit.

## Rules

- Edit sources only; rebuild instead of touching `dist/`.
- New module? Add its placeholder to the template and to the `replacements` / `WEB_MODULES`
  map in `scripts/assemble-webapp.js`.
- A lesson body must keep `{{QUIZ}}` and one playground/diff token per declared
  `playgrounds` / `diffs` entry, or `npm run check` fails.
- Vendored libraries are license-audited (MIT / Apache-2.0 / BSD-2-Clause; see `LICENSES.md`).
  Do not add GPL code (e.g. @hebcal) - the Hebrew calendar is an original implementation.
- Platform architecture authority is in `../esoteric-studies-platform/docs/architecture/`;
  this app remains the only home of the Observatory/Calendar Lab engines until their port is unfrozen.
