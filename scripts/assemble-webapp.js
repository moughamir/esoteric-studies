#!/usr/bin/env node
// assemble-webapp.js — build the single-file app: vanilla V1 modules +
// vendored framework libs (preact/htm/suncalc/adhan) + Preact verticals
// (observatory, calendar lab) into dist/index.html
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'esoteric-src');
const WEB = path.join(ROOT, 'web-src');
const OUT_DIR = path.join(ROOT, 'dist');
const OUT = path.join(OUT_DIR, 'index.html');

function read(p){ return fs.readFileSync(p, 'utf8'); }

// license headers appended above each vendored bundle
const LIB_HEADERS = {
  'preact.umd.js': '/*! Preact v10.19.3 | MIT License | https://preactjs.com */',
  'htm.umd.js': '/*! htm v3.1.1 | Apache-2.0 License | https://github.com/developit/htm */',
  'adhan.umd.js': '/*! adhan.js v4.4.6 | MIT License | https://github.com/batoulapps/adhan-js */',
  'suncalc.js': '/*! SunCalc v1.9.0 | BSD-2 License | (c) 2011-2015 Vladimir Agafonkin | https://github.com/mourner/suncalc */',
};

let html = read(path.join(SRC, 'index.html'));

const replacements = {
  "CORE": read(path.join(SRC, 'core.js')),
  "I18N": read(path.join(SRC, 'i18n.js')),
  "DATA_CURR": read(path.join(SRC, 'data-curriculum.js')),
  "DATA_KNOW": read(path.join(SRC, 'data-knowledge.js')),
  "LESSONS_A": read(path.join(SRC, 'lessons-a.js')),
  "LESSONS_B": read(path.join(SRC, 'lessons-b.js')),
  "LESSONS_C": read(path.join(SRC, 'lessons-c.js')),
  "VIEWS_LEARN": read(path.join(SRC, 'views-learning.js')),
  "PLAYER": read(path.join(SRC, 'player.js')),
  "VIEWS_RESEARCH": read(path.join(SRC, 'views-research.js')),
  "VAULT_CORE": read(path.join(SRC, 'vault-core.js')),
  "VAULT_FS": read(path.join(SRC, 'vault-fs.js')),
  "VIEWS_VAULT": read(path.join(SRC, 'views-vault.js')),
  "SHELL": read(path.join(SRC, 'shell.js')),
  "STYLES": read(path.join(SRC, 'styles.css')),
};

// new framework layer + domain modules (order matters)
const WEB_MODULES = {
  "PREACT_LIB": [
    ['preact.umd.js', LIB_HEADERS['preact.umd.js']],
    ['htm.umd.js', LIB_HEADERS['htm.umd.js']],
    ['suncalc.js', LIB_HEADERS['suncalc.js']],
    ['adhan.umd.js', LIB_HEADERS['adhan.umd.js']],
  ].map(([f, hdr]) => `${hdr}\n${read(path.join(WEB, 'libs', f))}`).join('\n;\n'),
  "CAL_CORE": read(path.join(WEB, 'cal-core.js')),
  "ASTRO_CORE": read(path.join(WEB, 'astro-core.js')),
  "NUMEROLOGY": read(path.join(WEB, 'numerology.js')),
  "DATA_HIJRI": read(path.join(WEB, 'data-hijri.js')),
  "VIEWS_OBS": read(path.join(WEB, 'views-observatory.js')),
  "VIEWS_CALAB": read(path.join(WEB, 'views-callab.js')),
};

// inject web placeholders into the html template right after the vault ones
html = html.replace('/*VIEWS_VAULT_PLACEHOLDER*/\n/*SHELL_PLACEHOLDER*/',
  `/*VIEWS_VAULT_PLACEHOLDER*/
/*PREACT_LIB_PLACEHOLDER*/
/*CAL_CORE_PLACEHOLDER*/
/*ASTRO_CORE_PLACEHOLDER*/
/*NUMEROLOGY_PLACEHOLDER*/
/*DATA_HIJRI_PLACEHOLDER*/
/*VIEWS_OBS_PLACEHOLDER*/
/*VIEWS_CALAB_PLACEHOLDER*/
/*SHELL_PLACEHOLDER*/`);

// apply all replacements (escape $ in replacement strings!)
for (const [key, code] of Object.entries(replacements)){
  html = html.split(`/*${key}_PLACEHOLDER*/`).join(code);
}
for (const [key, code] of Object.entries(WEB_MODULES)){
  html = html.split(`/*${key}_PLACEHOLDER*/`).join(code);
}

// verify no placeholder survived
const leftovers = [...html.matchAll(/\/\*[A-Z_]+_PLACEHOLDER\*\//g)].map(m=>m[0]);
if (leftovers.length){
  console.error('✗ unreplaced placeholders:', leftovers);
  process.exit(1);
}

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.writeFileSync(OUT, html);
console.log(`assembled: ${OUT} (${(fs.statSync(OUT).size/1024).toFixed(1)} KB)`);
