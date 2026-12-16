# Esoteric Studies — Learning Platform, Research Lab & Celestial Observatory

A personal interdisciplinary study platform: a **single-file, offline, serverless web app** for Islamic sciences, Qur'an study, rouhaniyat (taṣawwuf), Kabbalah, Western esotericism, and the psychology/neuroscience of consciousness — with a celestial observatory and a historical calendar laboratory.

- One HTML file (~460 KB), no server, no install, works offline in any modern browser
- English + Arabic with full RTL support, light/dim themes, Ctrl+K search
- Designed to **complement an Obsidian + OpenKnowledge vault, not replace it**: the vault stays the canonical home for notes, research and journaling; the app adds structured curricula, progress tracking, assessment and analysis
- Long-term architecture authority: `../esoteric-studies-platform/docs/architecture/ESOTERIC-STUDIES-OS.md` (this app remains the offline prototype and the only home of the Observatory/Calendar-Lab engines until their port is unfrozen) — see `docs/architecture/` in that repo, ADR-001/§4

## Quick start

| Goal | How |
| --- | --- |
| Run the app locally | `npm run build` → open `dist/index.html` (Node ≥ 18, zero dependencies) |
| Run the tests | `npm test` — 19 app checks + 65 vault-integration checks + data-integrity sweep |
| Publish as a site | Enable GitHub Pages once (see [below](#github-pages-optional)); the included workflow then builds and deploys on every push to `main` |

## Modules

### M0–M1 · Learning core

6 domains, 11 series, 12-month roadmap, full lesson player: Arabic verses with labelled Tafsir paraphrases, epistemic tags on every claim, progress, bookmarks, quizzes, discussions, playgrounds.

### M2 · Vault integration

Live Obsidian/OpenKnowledge connection: vault conventions detected, idempotent study notes and tasks (never duplicates, never rewrites your frontmatter), honest MCP probe — no invented APIs, no silent writes.

### M3 · Observatory (`#/observatory`)

Sun/moon events (SunCalc), prayer times + qibla (adhan.js — 8 calculation methods including a documented Morocco 19°/17° authority profile), historical planetary hours (unequal seasonal hours, Chaldean order), crescent-visibility estimate (labelled heuristic), Abjad + gematria calculators, calendar comparison. Every computed value carries a method card.

### M4 · Calendar Lab (`#/callab`)

al-Khuza'i's «التقويم الإلهي الهجري» treated as a falsifiable research hypothesis: 22-chapter table of contents with printed page references from the book's own contents, an 18-item evidence registry with research statuses and notes, a configurable model (intercalation pattern, epoch) with computed cycle properties, dated test-event comparison across 6 calendar models (Gregorian, Julian, tabular Hijri, Umm al-Qura, independent Hebrew, al-Khuza'i), and Markdown export to the vault. The book's "124+ evidences" figure is flagged as the author's claim, not an established count.

### M5–M6 · Study tools

Flashcards (SM-2 scheduling), assessments, analytics, vault export.

## Cognitive transparency

Every claim in every lesson carries an epistemic tag from a seven-level source taxonomy:

`SCRIPTURAL · CLASSICAL SCHOLARSHIP · HISTORICAL · EMPIRICAL · PHILOSOPHICAL · THEOLOGICAL · SPECULATIVE`

Standing rules: historical esoteric claims are never presented as Islamic doctrine or scientific fact; the platform does not equate Ruh with consciousness, Qalb with brain structures, or Sefirot with al-Asma' wa as-Sifat; and it never fabricates Qur'an verses, hadith, scholar quotations or scientific results.

## Architecture

Zero npm dependencies, no bundler, no server. The "build" is a Node script that splices plain script modules and vendored library builds into one HTML template:

```shell
esoteric-src/    V1 core (vanilla JS): curriculum data, lessons, player, views,
                 vault bridge, shell, styles — placeholder-marked template + modules
web-src/         Observatory + Calendar Lab engines and views (Preact + htm)
  libs/          vendored builds: preact (MIT), htm (Apache-2.0),
                 suncalc (BSD-2-Clause), adhan.js (MIT) + license texts
scripts/         assemble-webapp.js (build), test-webapp.js, test-vault.js,
                 integrity-check.js + fixture vault
dist/            build output (gitignored; built locally or by CI)
```

`esoteric-src/index.html` is a template with `/*NAME_PLACEHOLDER*/` markers; the assembler inlines every module and license-headed vendor bundle, then fails the build if any placeholder survives.

**Preact note:** interactive widgets use direct DOM updates wired after Preact mounts stateless layout templates. The official `preact-hooks` npm name is an empty registry placeholder, so no substitute is pulled in (see [LICENSES.md](LICENSES.md)).

## Calendars — implementation honesty

- **Tabular Hijri**: arithmetic approximation, ±1–2 days vs official — labelled as such
- **Umm al-Qura**: embedded civil table 1420–1500 AH; religious dates shift by official announcement
- **Hebrew**: original molad/dehiyot implementation (no `@hebcal` — GPL excluded by design), anchor-tested: Rosh Hashanah 5784 = 2023-09-16, 5785 = 2024-10-03, Hanukkah 5787 = 2026-12-05, 1 Nisan 5784 = 2024-04-09

## GitHub Pages (optional)

`.github/workflows/pages.yml` runs the full test suite, builds `dist/`, and deploys it on every push to `main`. One-time setup: **Settings → Pages → Source: GitHub Actions**. Until Pages is enabled, the build job still runs as CI (tests + build validation).

## Licenses

Application code: original work from this project (all rights reserved).
Vendored libraries: MIT / Apache-2.0 / BSD-2-Clause — full audit and license texts in [LICENSES.md](LICENSES.md) and `web-src/libs/licenses/`.
