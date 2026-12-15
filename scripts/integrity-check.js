// integrity-check.js — validates all data files together
const fs = require('fs');
const path = require('path');

const base = path.join(path.resolve(__dirname, '..'), 'esoteric-src') + '/';
const code = ['data-curriculum.js','lessons-a.js','lessons-b.js','lessons-c.js','data-knowledge.js']
  .map(f => fs.readFileSync(base + f, 'utf8')).join('\n');
eval(code.replace(/const /g, 'var '));

// stub the prose helpers that the real app defines
function h2(){return ''} function h3(){return ''} function p(){return ''} function ayah(){return ''}
function tbl(){return ''} function quote(){return ''} function term(){return ''} function tag_ep(){return ''}
function t(){return ''} function ul(){return ''} function li(){return ''}

let bad = 0;
CHAPTERS.forEach(c => c.concepts.forEach(k => { if (!CONCEPTS_BY_ID[k]) { console.log('BAD concept:', k, 'in', c.id); bad++; } }));
CHAPTERS.forEach(c => c.resources.forEach(r => { if (!LIB_BY_ID[r]) { console.log('BAD resource:', r, 'in', c.id); bad++; } }));
SERIES.forEach(s => s.prereqIds.forEach(p => { if (!SERIES_BY_ID[p]) { console.log('BAD prereq:', p); bad++; } }));
PROGRAM.forEach(m => {
  if (!SERIES_BY_ID[m.seriesId]) { console.log('BAD series in month', m.month); bad++; }
  if (!DOMAINS_BY_ID[m.domain]) { console.log('BAD domain in month', m.month); bad++; }
});
CHAPTERS.forEach(c => {
  const body = c.body();
  for (const k in c.playgrounds) { if (!body.includes('{{PG:' + k + '}}')) { console.log('missing PG token', k, 'in', c.id); bad++; } }
  for (const k in c.diffs) { if (!body.includes('{{DIFF:' + k + '}}')) { console.log('missing DIFF token', k, 'in', c.id); bad++; } }
  if (!body.includes('{{QUIZ}}')) { console.log('missing QUIZ token in', c.id); bad++; }
});
GRAPH_EDGES.forEach(e => { if (!CONCEPTS_BY_ID[e.from] || !CONCEPTS_BY_ID[e.to]) { console.log('BAD EDGE:', e.from, e.to); bad++; } });
console.log(bad ? bad + ' PROBLEMS' : 'ALL INTEGRITY CHECKS PASS');
process.exit(bad ? 1 : 0);
