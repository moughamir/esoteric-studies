// ============ views-vault.js — Vault integration view + study-note workflow ============

function vaultStatusBadge(){
  if (VAULT.mode === "live") return `<span class="tag teal">● connected — live</span>`;
  if (VAULT.mode === "reconnect") return `<span class="tag gold">◐ reconnect needed</span>`;
  if (VAULT.mode === "import") return `<span class="tag blue">◇ imported (read-only snapshot)</span>`;
  return `<span class="tag">◌ not connected</span>`;
}
function mcpStatusBadge(){
  if (VAULT.mcp === "available") return `<span class="tag teal">● MCP reachable</span>`;
  if (VAULT.mcp === "unavailable") return `<span class="tag rose">✗ MCP not available</span>`;
  return `<span class="tag">? MCP unknown</span>`;
}

// ---------------- VAULT VIEW ----------------
function viewVault(el, params){
  const R = VAULT.conventions;
  const sub = params[0] || "overview";
  const tabs = [
    ["overview", "◈ Overview"], ["conventions", "⌗ Conventions"],
    ["notes", "✎ Study notes"], ["tasks", "☑ Tasks"],
  ];
  el.innerHTML = `
  <div class="page-head row">
    <div style="flex:1">
      <h1 class="pt">${esc(LANG==="ar"?"تكامل الخزانة — Obsidian / OpenKnowledge":"Vault integration — Obsidian / OpenKnowledge")}</h1>
      <p class="page-sub">${esc(LANG==="ar"
        ?"خزانتك هي المصدر الموثوق للملاحظات واليوميات والمهام. المنصة تُولّد إليها ولا تنافسها."
        :"Your vault is the canonical home for notes, journal, bibliography and tasks. This platform generates into it — never competes with it.")}</p>
    </div>
    ${vaultStatusBadge()} ${mcpStatusBadge()}
  </div>
  <div class="row" style="margin-bottom:18px">
    ${tabs.map(([id,l])=>`<a class="chip ${sub===id?"on":""}" href="#/vault/${id}">${l}</a>`).join("")}
    <span class="spacer"></span>
    <button class="btn" data-connect>${VAULT.mode==="live"?"⟳ Rescan":"⧉ Connect vault folder"}</button>
    <button class="btn subtle" data-import>⇩ Import (fallback)</button>
    <input type="file" id="vault-import-input" webkitdirectory multiple hidden>
  </div>
  <div id="vault-body"></div>`;
  const body = el.querySelector("#vault-body");
  const renderSub = ()=>{
    if (sub==="overview") vaultRenderOverview(body);
    else if (sub==="conventions") vaultRenderConventions(body);
    else if (sub==="notes") vaultRenderNotes(body);
    else if (sub==="tasks") vaultRenderTasks(body);
  };
  el.querySelector("[data-connect]").addEventListener("click", async ()=>{
    const res = await vaultConnect();
    if (res.ok){ toast(`✓ ${res.scanned} files scanned`); viewVault(el, params); }
    else toast(res.error || "Connection failed");
  });
  const imp = el.querySelector("#vault-import-input");
  el.querySelector("[data-import]").addEventListener("click", ()=>imp.click());
  imp.addEventListener("change", async ()=>{
    if (!imp.files.length) return;
    const res = await vaultImportFiles(imp.files);
    toast(`✓ Imported ${res.scanned} markdown files (read-only)`);
    viewVault(el, params);
  });
  renderSub();
}

function vaultRenderOverview(body){
  const R = VAULT.conventions;
  const okLive = VAULT.mode === "live";
  body.innerHTML = `
  <div class="grid g2">
    <div class="card card-p">
      <div class="toc-title">◈ ${esc(LANG==="ar"?"الحالة":"Status")}</div>
      ${okLive ? `
        <div class="checkline done"><span class="cb">✓</span><span>Live connection — read/write to your vault folder</span></div>
        <div class="checkline done"><span class="cb">✓</span><span>${Object.keys(VAULT.knownFiles).length} markdown files indexed</span></div>
        <div class="checkline"><span class="cb"></span><span>.obsidian/ and .ok/ directories are never touched</span></div>`
      : VAULT.mode === "reconnect" ? `
        <p class="small">A live connection was granted in a previous session. Browsers require you to re-pick the folder once per session — one click, then everything reconnects.</p>
        <button class="btn" onclick="document.querySelector('[data-connect]').click()">Reconnect folder</button>`
      : VAULT.mode === "import" ? `
        <p class="small">You imported a read-only snapshot of vault files. Conventions were detected and note generation will produce <b>downloads</b> you can drop into the vault. For live writes, connect the folder.</p>`
      : `
        <p class="small">Not connected. Connect your vault folder for live generation into your conventions, or import a sample to detect conventions first.</p>`}
      <div class="sep"></div>
      <div class="toc-title">⌘ OpenKnowledge MCP</div>
      <p class="small muted">${esc(LANG==="ar"
        ?"صفحة الويب لا تستطيع اختراع أدوات MCP. إن كان لدى OpenKnowledge نقطة MCP قابلة للتهيئة، أدخل رابطها في الإعدادات وسنجرّب الوصول بصدق."
        :"This page will not invent OpenKnowledge APIs. If your OK setup exposes a configurable MCP endpoint, set its URL in Settings — we probe it honestly and report the result.")}</p>
      <div class="row">${mcpStatusBadge()}
        <button class="btn sm subtle" data-mcp-probe>Probe again</button></div>
      <div class="sep"></div>
      <div class="toc-title">⇩ ${esc(LANG==="ar"?"تصدير إلى الخزانة":"Export to vault")}</div>
      <div class="row">
        <button class="btn sm subtle" data-export-bib>📚 Bibliography (Markdown)</button>
        <button class="btn sm subtle" data-export-report>◐ Progress report</button>
        ${STORE.notes.length || STORE.journal.length ? `<button class="btn sm ghost" data-export-legacy>⇩ Migrate old in-app notes/journal</button>` : ""}
      </div>
    </div>
    <div class="card card-p">
      <div class="toc-title">◆ ${esc(LANG==="ar"?"تقسيم الملكية (بند F)":"Ownership split (spec F)")}</div>
      <table style="width:100%;font-size:.84rem">
        <tr><td style="padding:5px 0;color:var(--accent)">◆ Vault-owned</td><td>personal notes · research docs · bibliography · journal entries · study tasks · concept definitions</td></tr>
        <tr><td style="padding:5px 0;color:var(--gold)">◈ App-owned</td><td>course definitions · completion state · quiz attempts · flashcard scheduling · analytics · preferences</td></tr>
      </table>
      <p class="small muted" style="margin-top:10px">${esc(LANG==="ar"
        ?"لا توجد نسختان متنافستان من نفس المعلومة: الملاحظات واليوميات تُكتب في الخزانة فقط، والتقدم يبقى في التطبيق."
        :"Never two competing copies: notes/journal/tasks live only in the vault; progress/quiz/SRS state only in the app.")}</p>
      <div class="sep"></div>
      <div class="toc-title">⊘ ${esc(LANG==="ar"?"أُزيل من التطبيق":"Removed from this app")}</div>
      <p class="small muted">${esc(LANG==="ar"
        ?"أُزيلت الملاحظات الداخلية واليوميات الداخلية (كانت تنافس الخزانة). نظّرة داخلية موجودة تظهر هنا وتُصدَّر إلى الخزانة."
        :"The in-app Notes and Journal views were removed (they competed with your vault). The in-app concept glossary and graph remain app-side reading aids; personal notes are vault-side only.")}</p>
    </div>
  </div>`;
  body.querySelector("[data-mcp-probe]")?.addEventListener("click", async ()=>{
    const r = await vaultProbeMcp();
    toast(r.available? "● MCP reachable" : "✗ MCP not available (no configured URL or unreachable)");
    vaultRenderOverview(body);
  });
  body.querySelector("[data-export-bib]")?.addEventListener("click", async ()=>{
    const gen = generateBibliography(allResources());
    const res = await vaultWriteGenerated(gen, { subfolder:"notesFolder", backup:true });
    toast(res.status==="downloaded"? "⇩ Bibliography downloaded — drop into vault" : `✓ ${res.status}: ${res.path}`);
  });
  body.querySelector("[data-export-report]")?.addEventListener("click", async ()=>{
    const doneChs = CHAPTERS.filter(c=>STORE.progress[c.id]);
    const totalMin = Object.values(STORE.activeDays).reduce((a,b)=>a+b,0);
    const quizN = STORE.quizAttempts.length;
    const quizAvg = quizN? Math.round(STORE.quizAttempts.reduce((s,a)=>s+a.score/a.total,0)/quizN*100):0;
    const gen = generateProgressReport({
      pct: overallPct(), doneCount: doneChs.length, totalChapters: CHAPTERS.length,
      streak: computeStreak(), hours: Math.round(totalMin/60), quizAvg, quizN,
      byDomain: DOMAINS.map(d=>({name:d.name, pct:domainPct(d.id)})),
      narrative: doneChs.length
        ? `Completed: ${doneChs.map(c=>c.title).join("; ")}. Next unfinished chapter continues the current series.`
        : "No chapters completed yet — the first study note is waiting to be generated.",
    });
    const res = await vaultWriteGenerated(gen, { subfolder:"notesFolder", backup:true });
    toast(res.status==="downloaded"? "⇩ Report downloaded — drop into vault" : `✓ ${res.status}: ${res.path}`);
  });
  body.querySelector("[data-export-legacy]")?.addEventListener("click", ()=>{
    // one-time migration: old in-app notes/journal → vault files (download)
    let n = 0;
    STORE.notes.forEach(nt=>{
      const gen = { filename:`study-note-${nt.id}-migrated.md`,
        content: fmStringify({type:"study-note",status:"draft",created:(nt.at||"").slice(0,10),tags:["esoteric-studies","migrated"]})
          + `# ${nt.title}\n\n${nt.body}\n` };
      downloadVaultFile(gen.filename, gen.content); n++;
    });
    STORE.journal.forEach(j=>{
      const gen = generateJournalEntry(j);
      downloadVaultFile(gen.filename, gen.content); n++;
    });
    toast(`⇩ ${n} files downloaded — move into vault, then use "Clear migrated in-app copies"`);
    STORE.notes = []; STORE.journal = []; save();
  });
}

function vaultRenderConventions(body){
  const R = VAULT.conventions;
  if (!R){
    body.innerHTML = `<div class="empty"><span class="e-ico">⌗</span>${
      esc(LANG==="ar"?"لم تُفحص خزانة بعد. اتصل بالخزانة أو استورد عيّنة لاستنتاج الاتفاقيات — لا نفترض شيئًا."
      :"No vault scanned yet. Connect or import a sample to detect your conventions — nothing is assumed.")}
      <br><button class="btn sm" style="margin-top:12px" onclick="document.querySelector('[data-connect]').click()">Connect folder</button></div>`;
    return;
  }
  const pct = R.frontmatterPct;
  body.innerHTML = `
  <div class="grid g2">
    <div class="card card-p">
      <div class="toc-title">⌗ ${esc(LANG==="ar"?"الاتفاقيات المكتشفة":"Detected conventions")}</div>
      <table style="width:100%;font-size:.86rem">
        <tr><td style="padding:4px 0" class="muted">Markdown files scanned</td><td><b>${nfmt(R.sampled)}</b></td></tr>
        <tr><td style="padding:4px 0" class="muted">With YAML frontmatter</td><td><b>${nfmt(pct)}%</b> ${pct>=50?"— frontmatter expected in generated notes":"— plain Markdown headings style"}</td></tr>
        <tr><td style="padding:4px 0" class="muted">Top-level folders</td><td>${Object.entries(R.folders).map(([d,n])=>`<span class="prereq-pill">${esc(d)} ${nfmt(n)}</span>`).join(" ")||"—"}</td></tr>
        <tr><td style="padding:4px 0" class="muted">Frontmatter keys (frequency)</td><td>${Object.entries(R.fmKeys).sort((a,b)=>b[1]-a[1]).slice(0,10).map(([k,n])=>`<span class="prereq-pill">${esc(k)}·${nfmt(n)}</span>`).join(" ")||"—"}</td></tr>
        <tr><td style="padding:4px 0" class="muted">Tag style</td><td><b>${esc(R.tagStyleDominant)}</b> (frontmatter list: ${nfmt(R.tagStyle.fmList)}, inline: ${nfmt(R.tagStyle.inlineHash)})</td></tr>
        <tr><td style="padding:4px 0" class="muted">Wikilinks</td><td><b>${nfmt(R.wikilinkCount)}</b> ${R.aliasCount?`(${nfmt(R.aliasCount)} with aliases)`:''} ${R.embedCount?`(${nfmt(R.embedCount)} embeds)`:''}</td></tr>
        <tr><td style="padding:4px 0" class="muted">Tasks</td><td><b>${nfmt(R.taskCount)}</b> checkboxes, ${nfmt(R.taskDone)} done · Obsidian-Tasks syntax: <b>${R.hasObsidianTasks?"detected ✓":"not found"}</b></td></tr>
        <tr><td style="padding:4px 0" class="muted">Dates</td><td>${R.dateStyle.iso>=R.dateStyle.slash? "ISO (YYYY-MM-DD)":"slash (DD/MM/YYYY)"} dominant</td></tr>
      </table>
      ${R.sampleTaskLine?`<div class="sep"></div><div class="small"><span class="muted">Sample task line from your vault:</span><br><code class="mono small" style="background:var(--bg2);padding:2px 6px;border-radius:4px">${esc(R.sampleTaskLine)}</code></div>`:""}
    </div>
    <div class="card card-p">
      <div class="toc-title">⚙ ${esc(LANG==="ar"?"تخطيط الوجهة (قابل للتهيئة)":"Destination mapping (configurable)")}</div>
      <p class="small muted">${esc(LANG==="ar"?"تُستخدم أسماء المجلدات المكتشفة كاقتراحات فقط — لا ننقل أو نعيد تسمية أي شيء موجود."
        :"Detected folder names are suggestions only. Existing files are never moved or renamed.")}</p>
      ${[["notesFolder","Study notes folder",R.notesFolder],["journalFolder","Journal folder",R.journalFolder],["tasksFolder","Tasks folder",R.tasksFolder]].map(([k,l,g])=>`
        <div class="field"><label>${l} <span class="muted">(suggested: ${esc(g||"—")})</span></label>
          <input data-cfg="${k}" value="${esc(VAULT.config[k]||"")}" placeholder="${esc(g||"e.g. Notes")}">
        </div>`).join("")}
      <div class="row"><button class="btn sm" data-save-cfg>${esc(t("save"))}</button>
        <span class="small muted">${esc(LANG==="ar"?"اتركه فارغًا للكتابة في جذر الخزانة":"Leave empty to write at vault root")}</span></div>
      <div class="sep"></div>
      <div class="toc-title">◈ ${esc(LANG==="ar"?"سياسة الكتابة":"Write policy")}</div>
      <div class="small muted">${esc(LANG==="ar"
        ?"الملاحظات المولَّدة: إنشاء جديد مع نسخة احتياطية عند الاستبدال. المهام: إضافة غير مكررة فقط (idempotent). لا تعديل لملفات .obsidian أو .ok أبدًا."
        :"Generated notes: create new; backup copy before any replacement. Tasks: append-only, idempotent (duplicates skipped). .obsidian/ and .ok/ are never modified.")}</div>
    </div>
  </div>`;
  body.querySelector("[data-save-cfg]")?.addEventListener("click", ()=>{
    body.querySelectorAll("[data-cfg]").forEach(inp=>{ VAULT.config[inp.dataset.cfg] = inp.value.trim(); });
    vaultSave(); toast(t("saved"));
  });
}

function vaultRenderNotes(body){
  // registry of study notes we generated (live mode reads back from vault)
  const known = Object.keys(VAULT.knownFiles).filter(p=>p.includes("study-note-"));
  const chapters = CHAPTERS;
  body.innerHTML = `
  <div class="card card-p" style="margin-bottom:16px">
    <div class="toc-title">✎ ${esc(LANG==="ar"?"ملاحظات مولَّدة في الخزانة":"Study notes in vault")}</div>
    ${VAULT.mode==="live" ? (known.length? `<div class="chapter-list">${known.map(p=>`
      <div class="ch-item"><span class="ch-num">◆</span>
      <span class="ch-tt"><b>${esc(p.split("/").pop())}</b><small>${esc(p)}</small></span>
      <span class="spacer"></span><span class="tag teal">in vault</span></div>`).join("")}</div>`
      : `<div class="small muted">${esc(LANG==="ar"?"لا ملاحظات بعد — أكمل درسًا واضغط \"Generate study note\".":"None yet — complete a chapter and press \"Generate study note\".")}</div>`)
    : `<div class="small muted">${VAULT.mode==="import"?"Import snapshot has no write access — notes will download.":"Connect the vault to track generated notes here."}</div>`}
  </div>
  <div class="card card-p">
    <div class="toc-title">◈ ${esc(LANG==="ar"?"كل فصل جاهز للتوليد":"Chapters — generate on demand")}</div>
    <div class="chapter-list">
    ${chapters.map(c=>{
      const done = !!STORE.progress[c.id];
      const has = VAULT.mode==="live" && known.some(p=>p.includes("study-note-"+c.id+"-"));
      return `<div class="ch-item"><span class="ch-num">${done?"✓":"○"}</span>
        <span class="ch-tt"><b>${esc(c.title)}</b><small>${done?"completed — note recommended":"finish the chapter first"}</small></span>
        <span class="spacer"></span>
        ${has?`<span class="tag teal">◆ note in vault</span>`:""}
        <button class="btn sm ${done?"":"subtle"}" data-gen="${c.id}">${done?"✎ Generate":"Preview"}</button>
      </div>`;
    }).join("")}
    </div>
  </div>`;
  body.querySelectorAll("[data-gen]").forEach(b=>b.addEventListener("click", ()=>{
    const ch = CHAPTERS_BY_ID[b.dataset.gen];
    mountStudyNoteModal(ch);
  }));
}

function vaultRenderTasks(body){
  // scan vault files for [esoteric:*] tasks and plain open tasks
  let vaultTasks = [];
  if (VAULT.mode==="live" || VAULT.mode==="import"){
    Object.entries(VAULT.knownFiles).forEach(([path,v])=>{
      parseTasks(v.text).forEach(tk=>{
        if (tk.esoteric || tk.tags.some(tg=>/esoteric|study/i.test(tg))){
          vaultTasks.push({ ...tk, path });
        }
      });
    });
  }
  // app-side suggestions: follow-up tasks from completed chapters not yet in vault
  const suggestions = [];
  CHAPTERS.filter(c=>STORE.progress[c.id]).forEach(c=>{
    suggestions.push({
      text: `Write reflection: ${c.title}`,
      esoteric: c.id,
      inVault: vaultTasks.some(vt=>vt.esoteric===c.id && taskSignature(vt.text).includes(taskSignature("Write reflection: "+c.title).slice(0,20))),
    });
  });
  body.innerHTML = `
  <div class="grid g2">
    <div class="card card-p">
      <div class="toc-title">☑ ${esc(LANG==="ar"?"مهام التعلم في الخزانة":"Learning tasks in vault")}</div>
      <p class="small muted">${esc(LANG==="ar"?"تُقرأ حالة الإكمال من ملفات الخزانة نفسها — الخزانة تبقى مدير المهام الوحيد."
        :"Completion state is read from your vault files — the vault stays the single task manager.")}</p>
      ${vaultTasks.length? `<div class="chapter-list">${vaultTasks.slice(0,40).map(vt=>`
        <div class="ch-item"><span class="ch-num">${vt.status==="done"?"✓":vt.status==="open"?"○":"◐"}</span>
          <span class="ch-tt"><b>${esc(vt.text)}</b><small>${esc(vt.path)}${vt.fields.due?" · due "+vt.fields.due:""}</small></span>
          <span class="tag ${vt.status==="done"?"teal":vt.status==="open"?"gold":"blue"}">${esc(vt.status)}</span></div>`).join("")}
      </div>` : `<div class="small muted">${VAULT.mode==="none"?"Connect or import to read tasks.":"No esoteric-tagged tasks found yet."}</div>`}
    </div>
    <div class="card card-p">
      <div class="toc-title">＋ ${esc(LANG==="ar"?"مهام مقترحة (idempotent)":"Suggested follow-up tasks (idempotent)")}</div>
      ${suggestions.length? suggestions.map(s=>`
        <div class="row" style="padding:7px 0;border-bottom:1px solid var(--line)">
          <span style="flex:1" class="small">${esc(s.text)}</span>
          ${s.inVault?`<span class="tag teal">exists ✓</span>`:`<button class="btn sm" data-addtask="${esc(s.esoteric)}" data-ttext="${esc(s.text)}">＋ Add</button>`}
        </div>`).join("")
      : `<div class="small muted">Complete chapters to unlock task suggestions.</div>`}
      <div class="sep"></div>
      <div class="field"><label>${esc(LANG==="ar"?"ملف المهام الهدف":"Target task file")}</label>
        <input data-taskfile value="${esc(VAULT.config.taskFile||"Esoteric Studies Tasks.md")}" placeholder="Esoteric Studies Tasks.md"></div>
      <button class="btn sm" data-save-tf>${esc(t("save"))}</button>
    </div>
  </div>`;
  body.querySelector("[data-save-tf]")?.addEventListener("click", e=>{
    VAULT.config.taskFile = body.querySelector("[data-taskfile]").value.trim() || "Esoteric Studies Tasks.md";
    vaultSave(); toast(t("saved"));
  });
  body.querySelectorAll("[data-addtask]").forEach(b=>b.addEventListener("click", async ()=>{
    const res = await addVaultTask(b.dataset.ttext, b.dataset.addtask);
    if (res.status==="duplicate") toast("○ Already in vault — skipped (idempotent)");
    else if (res.status==="downloaded") toast("⇩ Task file downloaded — merge into vault");
    else { toast(`✓ ${res.status}: ${res.path}`); vaultRenderTasks(body); }
  }));
}

// append a task idempotently into the vault's task file (creates it with heading if missing)
async function addVaultTask(text, esotericId, opts){
  opts = opts||{};
  const fname = VAULT.config.taskFile || "Esoteric Studies Tasks.md";
  const due = opts.due || vaultDate(new Date(Date.now()+7*86400000));
  const line = makeTaskLine(text, { esoteric: esotericId, due });
  if (VAULT.mode === "live"){
    const path = (VAULT.config.tasksFolder? VAULT.config.tasksFolder+"/":"") + fname;
    const existing = await vaultReadFile(path);
    if (existing !== null && taskExists(existing, text)) return { status:"duplicate", path };
    const content = (existing===null)
      ? fmStringify({type:"task-collection", tags:["esoteric-studies","tasks"]}) + `# Esoteric Studies — tasks\n\n${line}\n`
      : existing.replace(/\s*$/,"\n") + line + "\n";
    const res = await vaultWriteFile(path, content, { backup:true });
    vaultSave();
    return { status: res.created? "created":"appended", path };
  }
  // fallback: download a snippet the user merges
  downloadVaultFile("esoteric-task-"+slugify(text).slice(0,30)+".md", `# Task to merge into your task file\n\n${line}\n`);
  return { status:"downloaded", path: fname };
}

// ---------------- STUDY NOTE GENERATION MODAL (workflow C) ----------------
function mountStudyNoteModal(ch, onClose){
  const s = ch.seriesId? SERIES_BY_ID[ch.seriesId] : null;
  const res = (ch.resources||[]).map(r=>LIB_BY_ID[r]).filter(Boolean);
  const gen = generateStudyNote(ch, {
    researchQuestions: [],
    tasks: [],
    resources: res,
  });
  const host = document.createElement("div");
  host.className = "overlay";
  host.innerHTML = `<div class="modal" style="max-width:760px">
    <div class="modal-h"><h3>✎ ${esc(LANG==="ar"?"توليد ملاحظة دراسة → الخزانة":"Generate study note → vault")}</h3>
      <button class="icon-btn" data-x>✕</button></div>
    <div class="modal-b">
      <p class="small muted" style="margin-bottom:14px">${esc(LANG==="ar"
        ?"مسودة أولى باتفاقيات خزانتك. راجع وعدّل قبل الحفظ — الملاحظة ملكك، والمنصة كتبت المسودة فقط."
        :"First draft using your vault's conventions. Review and edit before saving — the note is yours; the platform only wrote the draft.")}</p>
      <div class="row" style="margin-bottom:12px">
        <span class="tag teal">${esc(ch.title)}</span>
        ${VAULT.mode==="live"?`<span class="tag teal">● live write</span>`:`<span class="tag gold">⇩ download (no live connection)</span>`}
      </div>
      <div class="field"><label>${esc(LANG==="ar"?"اسم الملف":"Filename")}</label>
        <input data-nf value="${esc(gen.filename)}"></div>
      <div class="field"><label>${esc(LANG==="ar"?"أسئلة بحثية (سطر لكل سؤال) — تصبح مهامًا في الخزانة":"Research questions (one per line) — become vault tasks")}</label>
        <textarea data-rq rows="3" placeholder="${esc("e.g. How do Tabari and Ibn Kathir differ on 17:85's closing clause?")}"></textarea></div>
      <div class="field"><label>${esc(LANG==="ar"?"مهام متابعة (سطر لكل مهمة)":"Follow-up tasks (one per line)")}</label>
        <textarea data-ft rows="3" placeholder="${esc("e.g. Draft the al-Qalb dictionary entry from Q 22:46")}"></textarea></div>
      <div class="field"><label>${esc(LANG==="ar"?"معاينة المحتوى (قابل للتعديل)":"Content preview (editable)")}</label>
        <textarea data-content class="mono" style="font-size:.78rem;min-height:280px;white-space:pre">${esc(gen.content)}</textarea></div>
      <div class="form-err" data-err hidden></div>
    </div>
    <div class="modal-f">
      <button class="btn subtle" data-x>${esc(t("cancel"))}</button>
      <button class="btn ghost" data-copy>${esc(LANG==="ar"?"نسخ إلى الحافظة":"Copy to clipboard")}</button>
      <button class="btn" data-save>${esc(LANG==="ar"?"حفظ في الخزانة":"Save to vault")}</button>
    </div>
  </div>`;
  document.body.appendChild(host);
  const rebuildPreview = ()=>{
    const rq = host.querySelector("[data-rq]").value.split("\n").filter(x=>x.trim());
    const ft = host.querySelector("[data-ft]").value.split("\n").filter(x=>x.trim());
    host.querySelector("[data-content]").value = generateStudyNote(ch, { researchQuestions: rq, tasks: ft, resources: res }).content;
  };
  host.querySelector("[data-rq]").addEventListener("change", rebuildPreview);
  host.querySelector("[data-ft]").addEventListener("change", rebuildPreview);
  host.querySelectorAll("[data-x]").forEach(b=>b.addEventListener("click", ()=>{ host.remove(); if(onClose) onClose(); }));
  host.querySelector("[data-copy]").addEventListener("click", async ()=>{
    try { await navigator.clipboard.writeText(host.querySelector("[data-content]").value); toast("✓ Copied"); }
    catch(e){ toast(t("error")+": clipboard"); }
  });
  host.querySelector("[data-save]").addEventListener("click", async ()=>{
    const fname = host.querySelector("[data-nf]").value.trim();
    const content = host.querySelector("[data-content]").value;
    const err = host.querySelector("[data-err]");
    if (!fname.endsWith(".md")){ err.hidden=false; err.textContent="Filename must end with .md"; return; }
    if (fname.includes("..")||fname.startsWith("/")){ err.hidden=false; err.textContent="Invalid filename"; return; }
    const out = { filename: fname, content };
    const res = await vaultWriteGenerated(out, { subfolder:"notesFolder", backup:true, mode:"skip-if-exists" });
    if (res.status==="exists"){ err.hidden=false; err.textContent="A note with this name already exists — rename or review it in the vault."; return; }
    // also append research questions as tasks (idempotent)
    const rq = host.querySelector("[data-rq]").value.split("\n").filter(x=>x.trim());
    for (const q of rq){ await addVaultTask(q, ch.id); }
    toast(res.status==="downloaded"? "⇩ Note downloaded — drop into your vault" : `✓ ${res.status}: ${res.path}`);
    host.remove();
    if (onClose) onClose();
  });
}
