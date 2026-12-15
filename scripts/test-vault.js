#!/usr/bin/env node
// test-vault.js — integration tests for vault-core against the fixture vault
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'esoteric-src');

// load vault-core in a browser-free context
const core = fs.readFileSync(path.join(SRC, 'vault-core.js'), 'utf8');
// it references SERIES_BY_ID / CONCEPTS_BY_ID / DOMAINS_BY_ID at generation time — stub minimal versions
const curriculum = fs.readFileSync(path.join(SRC, 'data-curriculum.js'), 'utf8');
const knowledge = fs.readFileSync(path.join(SRC, 'data-knowledge.js'), 'utf8');
const lessons = ['lessons-a.js','lessons-b.js','lessons-c.js']
  .map(f => fs.readFileSync(path.join(SRC, f), 'utf8')).join('\n');
const HELPERS = `
function h2(id,txt){return '<h2 id="'+id+'">'+txt+'</h2>'}
function h3(id,txt){return '<h3 id="'+id+'">'+txt+'</h3>'}
function p(html){return '<p>'+html+'</p>'}
function ul(items){return '<ul>'+items.map(i=>'<li>'+i+'</li>').join('')+'</ul>'}
function ayah(ar,tr,ref){return '<div class="ayah"><span class="ar" lang="ar" dir="rtl">'+ar+'</span><span class="tr">'+tr+'</span><span class="ref">◈ '+ref+' · Epistemic status: Scriptural</span></div>'}
function tbl(h,r,cls){return '<table>'+h.map(x=>'<th>'+x+'</th>').join('')+r.map(row=>'<tr>'+row.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</table>'}
function quote(t,s){return '<blockquote>'+t+'<span class="bq-src">— '+s+'</span></blockquote>'}
function term(t,id){return '<a class="term">'+t+'</a>'}
function tag_ep(l){return '<span class="ep-tag ep-'+l+'">'+l+'</span>'}
function t(){return ''} function ul(){return ''} function li(){return ''}
`;

function vmLoad(code){
  // indirect eval → global scope; declarations land on globalThis and are
  // reachable as bare identifiers below
  const g = (0,eval);
  g(code.replace(/^const /gm,'var '));
}
vmLoad(HELPERS + `\n${curriculum}\n${lessons}\n${knowledge}\n${core}`);

// ---- read fixture vault ----
const FIXTURE = path.join(__dirname, 'fixture-vault');
function readVault(dir, prefix, out){
  for (const name of fs.readdirSync(dir)){
    const full = path.join(dir, name);
    const rel = prefix ? prefix+'/'+name : name;
    if (fs.statSync(full).isDirectory()){ if (name.startsWith('.')) continue; readVault(full, rel, out); }
    else if (/\.(md)$/i.test(name)) out.push({ path: rel, text: fs.readFileSync(full,'utf8') });
  }
  return out;
}
const files = readVault(FIXTURE, '', []);

let pass = 0, fail = 0;
function T(name, cond, extra){
  if (cond){ pass++; console.log(`  ✓ ${name}`); }
  else { fail++; console.log(`  ✗ ${name}${extra? ' — '+extra : ''}`); }
}
console.log('== vault-core integration tests ==\n');

// 1. frontmatter parse
{
  const conceptFile = files.find(f=>f.path==='Notes/existing-concept.md');
  const fm = fmParse(conceptFile.text);
  T('fmParse: detects frontmatter', fm.hasFm);
  T('fmParse: type key', fm.data.type==='concept', JSON.stringify(fm.data));
  T('fmParse: block-list tags → array', Array.isArray(fm.data.tags) && fm.data.tags[0]==='islamic-metaphysics');
  T('fmParse: inline-list aliases → array', Array.isArray(fm.data.aliases) && fm.data.aliases[0]==='Al-Qalb');
  T('fmParse: created date string', fm.data.created==='2025-11-02');
  T('fmParse: body after fence', fm.body.startsWith('# Al-Qalb'));
  const noFm = fmParse(files.find(f=>f.path==='Notes/no-frontmatter.md').text);
  T('fmParse: no-frontmatter file OK', !noFm.hasFm && noFm.body.startsWith('# Loose'));
}

// 2. frontmatter preserve + append
{
  const conceptFile = files.find(f=>f.path==='Notes/existing-concept.md');
  const updated = fmAppendKeys(conceptFile.text, { esoteric_lesson: 'q1', type: 'x-would-not-apply' });
  T('fmAppendKeys: keeps original untouched lines',
    updated.includes('aliases: [Al-Qalb, Qalb]') && updated.includes('created: 2025-11-02'));
  T('fmAppendKeys: adds only missing key', updated.includes('esoteric_lesson: q1') && !updated.includes('type: x-would-not-apply'));
  const again = fmAppendKeys(updated, { esoteric_lesson: 'q1' });
  T('fmAppendKeys: idempotent (no change second time)', again === updated);
  const plain = fmAppendKeys('# Title\n\nbody', { type: 'study-note' });
  T('fmAppendKeys: creates fence on plain file', plain.startsWith('---\n') && /type: ["']?study-note/.test(plain));
}

// 3. wikilinks
{
  const links = parseWikilinks(files.find(f=>f.path==='Notes/existing-concept.md').text);
  T('wikilinks: parsed 2', links.length===2, 'got '+links.length);
  T('wikilinks: alias-free target', links[0].target==='Al-Ruh (الروح)');
}

// 4. tasks
{
  const tasksFile = files.find(f=>f.path==='Tasks/Learning Tasks.md').text;
  const tasks = parseTasks(tasksFile);
  T('tasks: 3 parsed', tasks.length===3, 'got '+tasks.length);
  const t0 = tasks[0];
  T('tasks: Obsidian due date field', t0.fields.due==='2025-12-10');
  T('tasks: priority high (⏫)', t0.priority==='high');
  T('tasks: esoteric anchor extracted', t0.esoteric==='kabbalah-origins');
  T('tasks: esoteric anchor stripped from text', !t0.text.includes('[esoteric:'));
  T('tasks: done status', tasks[1].status==='done' && tasks[1].fields.done==='2025-11-20');
  T('tasks: in-progress status (/)', tasks[2].status==='in-progress');
  const jTasks = parseTasks(files.find(f=>f.path==='Journal/2025-12-01.md').text);
  T('tasks: journal checkboxes parsed', jTasks.length===2 && jTasks[1].fields.due==='2025-12-05');
}

// 5. duplicate detection (idempotency)
{
  const tasksFile = files.find(f=>f.path==='Tasks/Learning Tasks.md').text;
  T('dup: exact existing task detected',
    taskExists(tasksFile, 'Read Sefer Yetzirah chapters 1-2'));
  T('dup: anchor/priority differences ignored',
    taskExists(tasksFile, 'Read Sefer Yetzirah chapters 1-2 ⏫ [esoteric:kabbalah-origins]') === true);
  T('dup: new task NOT detected as existing',
    taskExists(tasksFile, 'Draft the al-Qalb dictionary entry') === false);
  T('dup: case-insensitive', taskExists(tasksFile, 'read sefer yetzirah chapters 1-2'));
}

// 6. convention detection
{
  const R = detectConventions(files);
  T('conventions: sampled 5 md files (skips .obsidian)', R.sampled===5, 'got '+R.sampled);
  T('conventions: frontmatter pct 80%', R.frontmatterPct===80, 'got '+R.frontmatterPct);
  T('conventions: folders include Notes/Journal/Tasks',
    R.folders.Notes===2 && R.folders.Journal===1 && R.folders.Tasks===1);
  T('conventions: notesFolder guess', R.notesFolder==='Notes', 'got '+R.notesFolder);
  T('conventions: journalFolder guess', R.journalFolder==='Journal');
  T('conventions: tasksFolder guess', R.tasksFolder==='Tasks');
  T('conventions: Obsidian-Tasks syntax detected', R.hasObsidianTasks===true);
  T('conventions: wikilinks counted', R.wikilinkCount===3, 'got '+R.wikilinkCount);
  T('conventions: task count 7 (all vault files)', R.taskCount===7, 'got '+R.taskCount);
  T('conventions: type key dominant', R.hasTypeKey===true);
  T('conventions: no .obsidian leak', !Object.keys(R.folders).some(d=>d.includes('obsidian')));
}

// 7. change detection
{
  const snap1 = { 'a.md': {size:10, mtime:1}, 'b.md': {size:20, mtime:2} };
  const snap2 = { 'a.md': {size:10, mtime:1}, 'b.md': {size:99, mtime:9}, 'c.md': {size:1, mtime:3} };
  const d = diffSnapshot(snap1, snap2);
  T('changes: added detected', d.added.length===1 && d.added[0]==='c.md');
  T('changes: changed detected', d.changed.length===1 && d.changed[0]==='b.md');
  T('changes: removed detected', d.removed.length===0);
  const d2 = diffSnapshot(snap2, snap1);
  T('changes: removal detected', d2.removed[0]==='c.md');
}

// 8. generated study note
{
  const ch = CHAPTERS_BY_ID['q1'];
  const gen = generateStudyNote(ch, {
    researchQuestions: ['How do Tabari and Ibn Kathir differ on 17:85?'],
    tasks: ['Draft al-Qalb entry from Q 22:46'],
    resources: [LIB_BY_ID['tabari']],
  });
  T('note: filename pattern', /^study-note-q1-al-ruh.*\.md$/.test(gen.filename), gen.filename);
  const fm = fmParse(gen.content);
  T('note: frontmatter type study-note', fm.data.type==='study-note');
  T('note: created date ISO', /^\d{4}-\d{2}-\d{2}$/.test(fm.data.created));
  T('note: tags include esoteric-studies', Array.isArray(fm.data.tags) && fm.data.tags.includes('esoteric-studies'));
  T('note: domain set from series', fm.data.domain==='quran');
  T('note: summary present', gen.content.includes('## Summary'));
  T('note: ayah extracted with Arabic', gen.content.includes('الرُّوح') && gen.content.includes('17:85'));
  T('note: concepts as wikilinks', gen.content.includes('[[Al-Ruh (الروح)]]'));
  T('note: research question as esoteric-tagged task', gen.content.includes('- [ ] How do Tabari and Ibn Kathir differ on 17:85? [esoteric:research]'));
  T('note: follow-up task idempotent-anchored', gen.content.includes('[esoteric:q1]'));
  T('note: resource cited with URL', gen.content.includes('[Tafsir al-Tabari (Jami\' al-Bayan)]('));
  T('note: editable draft header', gen.content.includes('This note is yours'));
}

// 9. findGeneratedNote + merge plan
{
  const existing = [{ path:'Notes/study-note-q1-al-ruh-test.md', text:'---\nesoteric-lesson: q1\n---\n# old' }];
  T('find: locates by filename', findGeneratedNote(existing, 'q1')?.path.includes('study-note-q1'));
  const byFm = [{ path:'Notes/whatever.md', text:'---\nesoteric-lesson: q1\n---\n# x' }];
  T('find: locates by frontmatter anchor', findGeneratedNote(byFm, 'q1')?.path==='Notes/whatever.md');
  T('find: returns null when absent', findGeneratedNote([], 'q1')===null);
  const plan = mergeVaultWritePlan({text:'old'}, 'new', 'append');
  T('merge: append mode preserves old + adds new', plan.action==='append' && plan.content.includes('old') && plan.content.includes('new'));
  T('merge: identical content → none', mergeVaultWritePlan({text:'same'}, 'same', 'overwrite').action==='none');
  T('merge: no existing → create', mergeVaultWritePlan(null, 'x', 'overwrite').action==='create');
}

// 10. bibliography + progress report + journal
{
  const bib = generateBibliography([{title:'A',author:'B',year:2001,domain:'quran',url:'http://x',desc:'d'}]);
  T('bib: has heading + entry + url', bib.content.includes('# Bibliography') && bib.content.includes('- A — B, 2001 — [source](http://x)'));
  T('bib: filename', bib.filename==='esoteric-bibliography.md');
  const rep = generateProgressReport({ pct:50, doneCount:3, totalChapters:6, streak:2, hours:5, quizAvg:80, quizN:2,
    byDomain:[{name:'X',pct:50}], narrative:'n' });
  T('report: table + narrative', rep.content.includes('| Chapters completed | 3/6 (50%) |') && rep.content.includes('## By domain'));
  T('report: ISO filename', /^progress-report-\d{4}-\d{2}-\d{2}\.md$/.test(rep.filename));
  const j = generateJournalEntry({ date:'2026-12-14', kind:'learning', title:'Test', body:'Body text', tags:[] });
  T('journal: fm + body', j.content.includes('type: journal') && j.content.includes('Body text'));
  T('journal: filename has date', j.filename.startsWith('journal-2026-12-14'));
}

// 11. hash stability
{
  T('hash: stable', vaultHash('abc')===vaultHash('abc') && vaultHash('abc')!==vaultHash('abd'));
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
