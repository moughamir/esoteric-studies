// ============ vault-core.js — pure Markdown/vault logic ============
// NO DOM, NO localStorage, NO fetch. Everything takes input / returns output.
// Testable in Node (see scripts/test-vault.js). Loaded in browser as-is.

// ---------- YAML frontmatter (subset: scalars, block lists, inline lists, one-level maps) ----------
function fmParse(text){
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(text);
  if (!m) return { data:{}, hasFm:false, fmRaw:"", body:text, bodyOffset:0 };
  const body = text.slice(m[0].length);
  return { data: yamlParse(m[1]), hasFm:true, fmRaw:m[1], body, bodyOffset:m[0].length };
}
function yamlScalar(s){
  s = s.trim();
  if (!s) return "";
  if (/^".*"$/.test(s) || /^'.*'$/.test(s)) return s.slice(1,-1);
  if (s === "true") return true;
  if (s === "false") return false;
  if (s === "null" || s === "~") return null;
  if (/^-?\d+$/.test(s)) return parseInt(s,10);
  if (/^-?\d+\.\d+$/.test(s)) return parseFloat(s);
  return s;
}
function yamlParse(raw){
  const out = {}; const stack = [{indent:-1, obj:out}];
  const lines = raw.split(/\r?\n/);
  for (let i=0;i<lines.length;i++){
    const line = lines[i];
    if (!line.trim() || line.trim().startsWith("#")) continue;
    // block-list item: "- value" under the current key
    const li = /^(\s*)-\s+(.*)$/.exec(line);
    if (li){
      while (stack.length > 1 && li[1].length <= stack[stack.length-1].indent) stack.pop();
      const cur = stack[stack.length-1];
      if (cur.list !== undefined){ cur.list.push(yamlScalar(li[2])); continue; }
      continue; // stray item outside a list key — ignore
    }
    const indent = line.match(/^\s*/)[0].length;
    const m = /^([^:]+):(?:\s+(.*))?$/.exec(line.trim());
    if (!m) continue;
    const key = m[1].trim().replace(/^["']|["']$/g,"");
    let val = m[2];
    while (stack.length > 1 && indent <= stack[stack.length-1].indent) stack.pop();
    const cur = stack[stack.length-1].obj;
    if (val === undefined || val === ""){
      // peek: block list ("- x") or nested map ("k: v") on following lines?
      const next = lines[i+1] || "";
      const nli = /^(\s*)-\s+/.exec(next);
      const nmap = /^\s*[^:#-][^:]*:/.test(next);
      if (nli){
        const arr = []; cur[key] = arr;
        stack.push({indent, obj:{}, list:arr});
      } else if (nmap && nli === null){
        const child = {}; cur[key] = child;
        stack.push({indent, obj:child});
      } else {
        cur[key] = null;
      }
    } else if (/^\[.*\]$/.test(val.trim())){
      cur[key] = val.trim().slice(1,-1).split(",").map(x=>yamlScalar(x)).filter(x=>x!=="");
    } else {
      cur[key] = yamlScalar(val);
    }
  }
  return out;
}
function yamlStr(v){
  if (v === null || v === undefined) return "";
  if (typeof v === "boolean" || typeof v === "number") return String(v);
  const s = String(v);
  if (/[:#\-?*&!|>'"%@`{}[\],]/.test(s) || s !== s.trim() || s === "") return JSON.stringify(s);
  return s;
}
function fmStringify(obj){
  const lines = ["---"];
  for (const k in obj){
    const v = obj[k];
    if (Array.isArray(v)){
      lines.push(`${k}:`);
      v.forEach(x=>lines.push(`  - ${yamlStr(x)}`));
    } else if (typeof v === "object" && v !== null){
      // nested map: one level, inline
      const inner = Object.entries(v).map(([ik,iv])=>`${ik}: ${yamlStr(iv)}`).join(", ");
      lines.push(`${k}: { ${inner} }`);
    } else {
      lines.push(`${k}: ${yamlStr(v)}`);
    }
  }
  lines.push("---");
  return lines.join("\n") + "\n";
}
// append ONLY missing keys to raw frontmatter — existing lines stay byte-identical (preserves formatting)
function fmAppendKeys(text, newKeys){
  const m = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text);
  if (!m){
    return fmStringify(newKeys) + "\n" + text;
  }
  const raw = m[1];
  const lines = raw.split(/\r?\n/);
  const present = new Set(lines.filter(l=>l.includes(":")).map(l=>l.split(":")[0].trim()));
  const add = [];
  for (const k in newKeys){
    if (present.has(k)) continue;
    const v = newKeys[k];
    if (Array.isArray(v)){ add.push(`${k}:`); v.forEach(x=>add.push(`  - ${yamlStr(x)}`)); }
    else add.push(`${k}: ${yamlStr(v)}`);
  }
  if (!add.length) return text;
  return text.slice(0, m[0].lastIndexOf("---")) + add.join("\n") + "\n" + text.slice(m[0].lastIndexOf("---"));
}

// ---------- wikilinks / inline tags ----------
const WIKILINK_RE = /(!?)\[\[([^\]|#]+)(?:#([^\]|]+))?(?:\|([^\]]+))?\]\]/g;
function parseWikilinks(text){
  const out = []; let m;
  WIKILINK_RE.lastIndex = 0;
  while ((m = WIKILINK_RE.exec(text)) !== null){
    out.push({ embed: m[1]==="!", target: m[2].trim(), heading: m[3]||null, alias: m[4]||null, raw: m[0] });
  }
  return out;
}
function inlineTags(text){
  const out = new Set(); let m;
  const re = /(^|\s)#([A-Za-z][\w\/-]*)/g;
  while ((m = re.exec(text)) !== null) out.add(m[2]);
  return [...out];
}

// ---------- tasks (plain checkboxes + Obsidian Tasks plugin syntax) ----------
const TASK_LINE_RE = /^(\s*)[-*+]\s+\[([ xX\/>dc\-?!DOCORPTfFbBLiIuU]{1,2})\]\s*(.*)$/;
const TASK_FIELDS = [
  { key:"due",        re:/📅\s*(\d{4}-\d{2}-\d{2})/ },
  { key:"scheduled",  re:/⏳\s*(\d{4}-\d{2}-\d{2})/ },
  { key:"start",      re:/🛫\s*(\d{4}-\d{2}-\d{2})/ },
  { key:"done",       re:/✅\s*(\d{4}-\d{2}-\d{2})/ },
  { key:"cancelled",  re:/❌\s*(\d{4}-\d{2}-\d{2})/ },
  { key:"recurrence", re:/🔁\s*([^\s⚡⏬⏫🔼📅⏳🛫✅❌]+)/ },
];
const TASK_PRIORITY = { "⏫":"high", "🔼":"medium", "🔽":"low", "⏬":"lowest" };
function taskStatus(chr){
  if (chr===" " ) return "open";
  if (/x/i.test(chr)) return "done";
  if (chr==="/") return "in-progress";
  if (chr===">") return "deferred";
  if (chr==="-") return "cancelled";
  return "custom:"+chr;
}
function parseTasks(text){
  const tasks = [];
  text.split(/\r?\n/).forEach((line, idx)=>{
    const m = TASK_LINE_RE.exec(line);
    if (!m) return;
    let body = m[3];
    // normalize "- [/ ]" (trailing space inside brackets) → "/"
    const rawStatus = m[2].trim() || " ";
    const fields = {};
    let esoteric = null;
    const am = /\[esoteric:([a-z0-9-]+)\]/i.exec(body);
    if (am){ esoteric = am[1]; body = body.replace(am[0], ""); }
    let clean = body;
    TASK_FIELDS.forEach(f=>{
      const fm2 = f.re.exec(clean);
      if (fm2){ fields[f.key] = fm2[1]; clean = clean.replace(fm2[0], ""); }
    });
    let priority = null;
    for (const sym in TASK_PRIORITY){ if (clean.includes(sym)){ priority = TASK_PRIORITY[sym]; clean = clean.split(sym).join(""); break; } }
    const tags = inlineTags(clean);
    tasks.push({
      line: idx, indent: m[1].length, status: taskStatus(rawStatus),
      text: clean.trim(), tags, priority, fields,
      esoteric, raw: line,
    });
  });
  return tasks;
}
function taskSignature(text){
  // normalized text for duplicate detection — strips our anchors, priority/date markers, spaces, case
  return text.toLowerCase()
    .replace(/\[esoteric:[^\]]*\]/gi,"")
    .replace(/\[([a-z]+):([^\]]*)\]/gi,"$2")   // [[wikilinks]] and [other:anchors] keep visible text
    .replace(/[⏫🔼🔽⏬📅⏳🛫✅❌🔁]/gu,"")
    .replace(/[#*`_]/g,"")
    .replace(/\s+/g," ").trim();
}
function makeTaskLine(text, opts){
  opts = opts || {};
  let s = `- [ ] ${text}`;
  if (opts.priority === "high") s = s.replace("- [ ] ", "- [ ] ⏫ ");
  if (opts.due) s += ` 📅 ${opts.due}`;
  if (opts.esoteric) s += ` [esoteric:${opts.esoteric}]`;
  return s;
}

// ---------- convention detection over a set of markdown files ----------
function detectConventions(files){
  // files: [{path, text}] — a SAMPLE is fine
  const R = {
    fileCount: files.length,
    mdCount: files.filter(f=>f.path.endsWith(".md")).length,
    sampled: 0, withFm: 0,
    fmKeys: {}, tagStyle: {fmList:0, fmInline:0, inlineHash:0},
    wikilinkCount: 0, embedCount: 0, aliasCount: 0,
    taskCount: 0, taskDone: 0, obsidianTasks: 0, taskFiles: [],
    folders: {}, dateStyle: {iso:0, slash:0},
    aliases: 0, sampleTaskLine: null, sampleFmKeys: null,
  };
  const topDirs = {};
  for (const f of files){
    const dir = f.path.split("/").slice(0,-1);
    if (dir.length) topDirs[dir[0]] = (topDirs[dir[0]]||0)+1; else topDirs["(root)"] = (topDirs["(root)"]||0)+1;
    if (!f.path.endsWith(".md")) continue;
    R.sampled++;
    const fm = fmParse(f.text);
    if (fm.hasFm){
      R.withFm++;
      for (const k in fm.data){
        R.fmKeys[k] = (R.fmKeys[k]||0)+1;
        if (k==="tags"){
          const v = fm.data[k];
          if (Array.isArray(v)) R.tagStyle.fmList++;
          else if (typeof v === "string" && v) R.tagStyle.fmInline++;
        }
        if (k==="alias" || k==="aliases") R.aliases++;
      }
    }
    const links = parseWikilinks(f.text);
    R.wikilinkCount += links.length;
    R.embedCount += links.filter(l=>l.embed).length;
    R.aliasCount += links.filter(l=>l.alias).length;
    const bodyText = fm.hasFm? fm.body : f.text;
    const inline = inlineTags(bodyText);
    if (inline.length) R.tagStyle.inlineHash++;
    const tasks = parseTasks(f.text);
    if (tasks.length){
      R.taskCount += tasks.length;
      R.taskDone += tasks.filter(t=>t.status==="done").length;
      if (tasks.some(t=>Object.keys(t.fields).length||t.priority)) R.obsidianTasks++;
      if (!R.sampleTaskLine) R.sampleTaskLine = tasks[0].raw.trim();
      R.taskFiles.push(f.path);
    }
    const iso = /20\d{2}-\d{2}-\d{2}/.exec(f.text); if (iso) R.dateStyle.iso++;
    const slash = /\b\d{2}\/\d{2}\/20\d{2}\b/.exec(f.text); if (slash) R.dateStyle.slash++;
  }
  R.folders = topDirs;
  // best-guess folder mapping by name
  const guess = (names) => {
    const hits = Object.keys(topDirs).filter(d=>names.some(n=>d.toLowerCase().includes(n)));
    return hits.length? hits[0] : null;
  };
  R.notesFolder = guess(["note","study","learning","lesson"]);
  R.journalFolder = guess(["journal","diary","daily","log"]);
  R.tasksFolder = guess(["task","todo","kanban","plan"]);
  R.tagStyleDominant = Object.entries(R.tagStyle).sort((a,b)=>b[1]-a[1])[0][0];
  R.frontmatterPct = R.sampled? Math.round(100*R.withFm/R.sampled) : 0;
  R.hasTypeKey = (R.fmKeys.type||0) > R.sampled*0.3;
  R.hasObsidianTasks = R.obsidianTasks > 0 && R.obsidianTasks >= R.taskFiles.length*0.5;
  return R;
}

// ---------- study note generation ----------
function extractAyat(bodyHtml){
  // pulls ayah blocks out of rendered lesson HTML
  const out = []; let m;
  const re = /<span class="ar"[^>]*>([\s\S]*?)<\/span><span class="tr">([\s\S]*?)<\/span><span class="ref">◈\s*([^·<]+)·/g;
  while ((m = re.exec(bodyHtml)) !== null){
    out.push({ ar: m[1].trim(), tr: m[2].trim(), ref: m[3].trim() });
  }
  return out;
}
function stripHtml(html){
  return html.replace(/<[^>]+>/g,"").replace(/\s+/g," ").trim();
}
function vaultDate(d){ return (d||new Date()).toISOString().slice(0,10); }
function slugify(s){ return s.toLowerCase().replace(/[^\w\s-]/g,"").trim().replace(/\s+/g,"-").slice(0,60); }

function noteFilename(ch){
  return `study-note-${ch.id}-${slugify(ch.title)}.md`;
}
function studyNoteFm(ch, conventions){
  const fm = {
    type: "study-note",
    domain: ch.seriesId ? (SERIES_BY_ID[ch.seriesId]?.domain || "general") : "general",
    subject: ch.seriesId ? slugify(SERIES_BY_ID[ch.seriesId].title).split("-").slice(0,4).join("-") : "general",
    status: "draft",
    source: `Esoteric Studies platform — ${ch.title}`,
    created: vaultDate(),
    tags: ["esoteric-studies", ch.seriesId || "lesson"],
  };
  if (ch.epistemic && ch.epistemic.length) fm.epistemic = ch.epistemic.map(e=>e.toLowerCase());
  return fm;
}
function generateStudyNote(ch, opts){
  // ch: chapter object with body(); opts: {researchQuestions:[], tasks:[], conventions, links:{concepts:[...], resources:[...]}}
  opts = opts || {};
  const s = ch.seriesId? SERIES_BY_ID[ch.seriesId] : null;
  const d = s? DOMAINS_BY_ID[s.domain] : null;
  const bodyHtml = ch.body();
  const ayat = extractAyat(bodyHtml);
  const concepts = (ch.concepts||[]).map(cid=>CONCEPTS_BY_ID[cid]).filter(Boolean);
  const L = [];
  L.push(`# ${ch.title}`);
  L.push("");
  L.push(`> [!info] Study note generated from the lesson "${ch.title}"${s? ` — *${s.title}*`:""}.`);
  L.push("> Review, correct and enrich. This note is yours; the platform only wrote the first draft.");
  L.push("");
  L.push(`## Summary`);
  L.push("");
  L.push(ch.summary || "");
  L.push("");
  if ((ch.objectives||[]).length){
    L.push(`## Learning objectives`);
    L.push("");
    ch.objectives.forEach(o=>L.push(`- ${o}`));
    L.push("");
  }
  if (ayat.length){
    L.push(`## Key verses`);
    L.push("");
    L.push("| Arabic | Translation | Reference |");
    L.push("| --- | --- | --- |");
    ayat.forEach(a=>L.push(`| ${a.ar} | ${a.tr.replace(/\|/g,"\\|")} | ${a.ref} |`));
    L.push("");
  }
  if (concepts.length){
    L.push(`## Key concepts`);
    L.push("");
    concepts.forEach(c=>{
      const wiki = c.ar? `${c.name} (${c.ar})` : c.name;
      L.push(`- [[${wiki}]] — ${c.short}`);
    });
    L.push("");
  }
  if ((opts.researchQuestions||[]).filter(Boolean).length){
    L.push(`## Research questions`);
    L.push("");
    opts.researchQuestions.filter(Boolean).forEach(q=>L.push(`- [ ] ${q.trim()} [esoteric:research]`));
    L.push("");
  }
  if ((opts.tasks||[]).filter(Boolean).length){
    L.push(`## Follow-up tasks`);
    L.push("");
    opts.tasks.filter(Boolean).forEach(tk=>L.push(makeTaskLine(tk, {esoteric:ch.id})));
    L.push("");
  }
  if ((opts.resources||[]).length){
    L.push(`## Sources & further reading`);
    L.push("");
    opts.resources.forEach(r=>{
      L.push(`- ${r.url? `[${r.title}](${r.url})` : r.title} — ${r.author}${r.year? `, ${r.year}`:""}`);
    });
    L.push("");
  }
  L.push(`## Links`);
  L.push("");
  L.push(`- Lesson: ${ch.title} (Esoteric Studies platform)`);
  if (s) L.push(`- Series: ${s.title}`);
  if (d) L.push(`- Domain: ${d.name}`);
  L.push("");
  return {
    filename: noteFilename(ch),
    content: fmStringify(studyNoteFm(ch)) + L.join("\n"),
    anchor: ch.id,
  };
}

function generateJournalEntry(entry){
  // entry: {date, kind, title, body, tags[]}
  const L = [];
  L.push(`# ${entry.title||"Journal entry"}`);
  L.push("");
  L.push(`**Date:** ${entry.date||vaultDate()} · **Kind:** ${entry.kind||"learning"}`);
  L.push("");
  L.push(entry.body||"");
  L.push("");
  return {
    filename: `journal-${entry.date||vaultDate()}-${slugify(entry.title||entry.kind||"entry")}.md`,
    content: fmStringify({ type:"journal", status:"private", created: vaultDate(),
      tags:["esoteric-studies","journal",(entry.kind||"learning")], ...((entry.tags||[]).length? {}:{}) }) + L.join("\n"),
    anchor: "journal:"+(entry.date||vaultDate()),
  };
}

function generateBibliography(resources, opts){
  const L = [];
  L.push(`# Bibliography — Esoteric Studies research library`);
  L.push("");
  L.push(`_Exported ${vaultDate()} from the Esoteric Studies platform. ${resources.length} sources._`);
  L.push("");
  const byDom = {};
  resources.forEach(r=>{ (byDom[r.domain] = byDom[r.domain]||[]).push(r); });
  for (const dom in byDom){
    const d = DOMAINS_BY_ID[dom];
    L.push(`## ${d? d.name : dom}`);
    L.push("");
    byDom[dom].forEach(r=>{
      L.push(`- ${r.title} — ${r.author}${r.year? `, ${r.year}`:""}${r.url? ` — [source](${r.url})`:""}`);
      if (r.desc) L.push(`  - ${r.desc}`);
    });
    L.push("");
  }
  return { filename:"esoteric-bibliography.md", content: fmStringify({type:"bibliography", created:vaultDate(), tags:["esoteric-studies","bibliography"]}) + L.join("\n") };
}

function generateProgressReport(stats){
  // stats: {pct, doneCount, totalChapters, streak, hours, quizAvg, quizN, byDomain:[{name,pct}], journalN, notesN, month}
  const L = [];
  L.push(`# Learning progress report`);
  L.push("");
  L.push(`_Generated ${vaultDate()} — Esoteric Studies platform._`);
  L.push("");
  L.push(`| Metric | Value |`);
  L.push(`| --- | --- |`);
  L.push(`| Chapters completed | ${stats.doneCount}/${stats.totalChapters} (${stats.pct}%) |`);
  L.push(`| Study streak | ${stats.streak} days |`);
  L.push(`| Time invested | ~${stats.hours}h |`);
  L.push(`| Quizzes | ${stats.quizN} attempts, avg ${stats.quizAvg}% |`);
  if (stats.notesN !== undefined) L.push(`| Study notes in vault | ${stats.notesN} |`);
  L.push("");
  L.push(`## By domain`);
  L.push("");
  L.push(`| Domain | Progress |`);
  L.push(`| --- | --- |`);
  (stats.byDomain||[]).forEach(x=>L.push(`| ${x.name} | ${x.pct}% |`));
  L.push("");
  L.push(`## Narrative`);
  L.push("");
  L.push(stats.narrative || "");
  L.push("");
  return { filename:`progress-report-${vaultDate()}.md`, content: fmStringify({type:"progress-report", created:vaultDate(), tags:["esoteric-studies","progress"]}) + L.join("\n") };
}

// ---------- idempotency & conflict ----------
function findGeneratedNote(files, chapterId){
  // files: [{path, text}]; identify by anchor in frontmatter or filename
  const wantName = `study-note-${chapterId}-`;
  for (const f of files){
    if (!f.path.endsWith(".md")) continue;
    if (f.path.split("/").pop().startsWith(wantName)) return f;
    const fm = fmParse(f.text);
    if (fm.data["esoteric-lesson"] === chapterId) return f;
  }
  return null;
}
function taskExists(fileText, taskText){
  const sig = taskSignature(taskText);
  return parseTasks(fileText).some(t=>taskSignature(t.text)===sig);
}
function vaultHash(text){
  // djb2 — good enough for change detection (not cryptographic)
  let h = 5381;
  for (let i=0;i<text.length;i++){ h = ((h<<5)+h) ^ text.charCodeAt(i); h |= 0; }
  return (h>>>0).toString(36);
}
function diffSnapshot(oldSnap, newSnap){
  // snapshots: {path: {size, mtime, hash?}}
  const added = [], changed = [], removed = [];
  for (const p in newSnap){
    const a = oldSnap[p], b = newSnap[p];
    if (!a) added.push(p);
    else if (a.size !== b.size || (a.mtime && b.mtime && a.mtime !== b.mtime)) changed.push(p);
  }
  for (const p in oldSnap){ if (!newSnap[p]) removed.push(p); }
  return { added, changed, removed };
}
function mergeVaultWritePlan(existingFile, newContent, mode){
  // mode: "skip" | "append" | "overwrite"
  if (!existingFile) return { action: "create" };
  if (existingFile.text === newContent) return { action: "none" };
  if (mode === "append"){
    return { action: "append", content: existingFile.text.replace(/\s*$/,"\n\n") + newContent };
  }
  return { action: "overwrite" };
}
