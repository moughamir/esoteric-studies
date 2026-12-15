// ============ player.js: chapter player with TOC, playgrounds, diffs, quiz, comments ============

// ---- tiny JS playground: evaluate user code with captured console ----
function runPlayground(code){
  const out = [];
  const push = (args, cls)=> out.push({txt: args.map(a=>{
    if (typeof a === "string") return a;
    try { return JSON.stringify(a); } catch(e){ return String(a); }
  }).join(" "), cls});
  const fakeConsole = {
    log: (...a)=>push(a), info: (...a)=>push(a), warn: (...a)=>push(a,"err"),
    error: (...a)=>push(a,"err"),
  };
  try {
    const fn = new Function("console", "\"use strict\";\n" + code);
    const r = fn(fakeConsole);
    if (r !== undefined) push([r], "sys");
  } catch(err){
    push([String(err)], "err");
  }
  return out;
}
function renderPlaygroundOutput(panel, lines){
  panel.innerHTML = lines.map(l=>{
    const cls = l.cls==="err"?"err":l.cls==="sys"?"sys":"";
    return `<div class="${cls}">${esc(l.txt)||"&nbsp;"}</div>`;
  }).join("") || `<div class="sys">— ${esc(t("output"))} —</div>`;
}

function mountPlayground(host, pg){
  host.innerHTML = `
    <div class="pg">
      <div class="pg-head"><span class="dot"></span><span style="flex:1">${esc(pg.label)}</span>
        <button class="btn sm" data-reset style="background:rgba(255,255,255,.08);color:#cfe3ea">${esc(t("reset"))}</button></div>
      <div class="pg-io">
        <textarea spellcheck="false" aria-label="${esc(t("playground"))}"></textarea>
        <div class="pg-out" aria-live="polite"></div>
      </div>
    </div>`;
  const ta = host.querySelector("textarea");
  const out = host.querySelector(".pg-out");
  ta.value = pg.code;
  let timer = null;
  const run = ()=> renderPlaygroundOutput(out, runPlayground(ta.value));
  ta.addEventListener("input", ()=>{
    clearTimeout(timer);
    timer = setTimeout(run, 120); // instant-feel debounce
  });
  // handle tab key
  ta.addEventListener("keydown", e=>{
    if (e.key==="Tab"){
      e.preventDefault();
      const s = ta.selectionStart, epos = ta.selectionEnd;
      ta.value = ta.value.slice(0,s) + "  " + ta.value.slice(epos);
      ta.selectionStart = ta.selectionEnd = s+2;
      run();
    }
  });
  host.querySelector("[data-reset]").addEventListener("click", ()=>{ ta.value = pg.code; run(); });
  run();
}

// ---- diff widget: before → after with animation ----
function mountDiff(host, diff){
  function render(mode){
    // line-based: lines only in before = del, only in after = add, shared = plain
    const b = diff.before.split("\n"), a = diff.after.split("\n");
    const setB = new Set(b.map(x=>x.trim()));
    const setA = new Set(a.map(x=>x.trim()));
    const src = mode==="after" ? a : b;
    let html = src.map(line=>{
      const trim = line.trim();
      if (mode==="after"){
        if (!setB.has(trim) && trim) return `<span class="add">${esc(line)}</span>`;
        return esc(line);
      } else {
        if (!setA.has(trim) && trim) return `<span class="del">${esc(line)}</span>`;
        return esc(line);
      }
    }).join("\n");
    return html;
  }
  host.innerHTML = `
    <div class="diffw">
      <div class="diff-head"><span class="dot" style="background:var(--gold)"></span>
        <span style="flex:1">${esc(diff.label)}</span>
        <span class="diff-toggle" role="tablist">
          <button class="on" data-m="before" role="tab">${esc(t("before"))}</button>
          <button data-m="after" role="tab">▶ ${esc(t("after"))}</button>
        </span>
      </div>
      <div class="diff-body"></div>
    </div>`;
  const body = host.querySelector(".diff-body");
  const btns = host.querySelectorAll(".diff-toggle button");
  let cur = "before";
  function show(mode, animate){
    cur = mode;
    body.innerHTML = render(mode);
    body.classList.remove("flash-add","flash-del");
    void body.offsetWidth;
    if (animate) body.classList.add(mode==="after"?"flash-add":"flash-del");
    btns.forEach(b=>b.classList.toggle("on", b.dataset.m===mode));
  }
  btns.forEach(b=>b.addEventListener("click", ()=>show(b.dataset.m, true)));
  // also make the body clickable to animate to after
  body.addEventListener("click", ()=>{
    show(cur==="before"?"after":"before", true);
  });
  body.style.cursor = "pointer";
  show("before", false);
}

// ---- quiz block ----
function mountQuiz(host, ch){
  const qs = ch.quiz || [];
  if (!qs.length){ host.innerHTML = ""; return; }
  const seed = ch.id.length*7 + ch.num;
  let html = `<div class="quiz" data-quiz>
    <div class="row" style="margin-bottom:6px">
      <b style="flex:1;font-size:1rem">✎ ${esc(t("reviewQuestions"))}</b>
      <button class="btn sm subtle" data-check>${esc(t("checkAnswers"))}</button>
      <span class="tag" data-score hidden></span>
    </div>`;
  qs.forEach((q,qi)=>{
    if (q.type==="mc"){
      const opts = shuffleSeed(q.opts, seed+qi);
      html += `<div class="quiz-q" data-q="${qi}">${nfmt(qi+1)}. ${esc(q.q)}
        ${opts.map((o,oi)=>`<div class="opt" data-v="${esc(o)}"><span class="okey">${String.fromCharCode(65+oi)}</span><span>${esc(o)}</span></div>`).join("")}
        <div class="expl">${esc(q.expl)}</div></div>`;
    } else if (q.type==="tf"){
      html += `<div class="quiz-q" data-q="${qi}">${nfmt(qi+1)}. ${esc(q.q)}
        <div class="tf-row">
          <div class="opt" data-v="__true">✓ ${LANG==="ar"?"صحيح":"True"}</div>
          <div class="opt" data-v="__false">✗ ${LANG==="ar"?"خطأ":"False"}</div>
        </div><div class="expl">${esc(q.expl)}</div></div>`;
    } else if (q.type==="sa"){
      html += `<div class="quiz-q" data-q="${qi}">${nfmt(qi+1)}. ${esc(q.q)}
        <input class="editor" data-sa style="margin-top:6px" placeholder="…">
        <div class="expl">${esc(q.expl)}</div></div>`;
    } else if (q.type==="match"){
      const right = shuffleSeed(q.pairs.map(p=>p.r), seed+qi*3);
      html += `<div class="quiz-q" data-q="${qi}">${nfmt(qi+1)}. ${esc(q.q)}
        ${q.pairs.map(p=>`<div class="match-row"><span class="m-lab">${esc(p.l)}</span>
          <select data-match data-a="${esc(p.r)}"><option value="">—</option>${right.map(r=>`<option value="${esc(r)}">${esc(r)}</option>`).join("")}</select></div>`).join("")}
        <div class="expl">${esc(q.expl)}</div></div>`;
    }
  });
  html += `</div>`;
  host.innerHTML = html;

  const root = host.querySelector("[data-quiz]");
  root.querySelectorAll(".opt").forEach(o=>o.addEventListener("click", ()=>{
    const q = o.closest("[data-q]");
    if (q.classList.contains("locked")) return;
    q.querySelectorAll(".opt").forEach(x=>x.classList.remove("sel"));
    o.classList.add("sel");
  }));

  root.querySelector("[data-check]").addEventListener("click", ()=>{
    let score = 0;
    qs.forEach((q,qi)=>{
      const qEl = root.querySelector(`[data-q="${qi}"]`);
      let ok = false, answered = false;
      if (q.type==="mc"){
        const sel = qEl.querySelector(".opt.sel");
        if (sel){ answered = true; ok = sel.dataset.v === q.opts[q.a]; }
        qEl.querySelectorAll(".opt").forEach(o=>{
          if (o.dataset.v === q.opts[q.a]) o.classList.add("right");
          else if (o.classList.contains("sel")) o.classList.add("wrong");
        });
      } else if (q.type==="tf"){
        const sel = qEl.querySelector(".opt.sel");
        if (sel){ answered = true; ok = (sel.dataset.v === "__true") === q.a; }
        qEl.querySelectorAll(".opt").forEach(o=>{
          if ((o.dataset.v==="__true")===q.a) o.classList.add("right");
          else if (o.classList.contains("sel")) o.classList.add("wrong");
        });
      } else if (q.type==="sa"){
        const inp = qEl.querySelector("[data-sa]");
        if (inp.value.trim()){ answered = true; ok = saAccepts(inp.value, q.a); }
        inp.style.borderColor = ok? "var(--ok)":"var(--bad)";
      } else if (q.type==="match"){
        answered = true;
        qEl.querySelectorAll("[data-match]").forEach(sel=>{
          const good = sel.value === sel.dataset.a;
          if (sel.value && good) sel.style.borderColor = "var(--ok)";
          else if (sel.value) sel.style.borderColor = "var(--bad)";
          if (good) ok = true; else ok = false;
        });
        // match: all correct required
        ok = Array.from(qEl.querySelectorAll("[data-match]")).every(sel=>sel.value===sel.dataset.a);
      }
      if (answered && ok) score++;
      qEl.classList.add("locked");
      qEl.querySelector(".expl").classList.add("show");
    });
    const total = qs.length;
    const tag = root.querySelector("[data-score]");
    tag.hidden = false;
    tag.textContent = `${t("score")}: ${score}/${total}`;
    tag.className = "tag " + (score===total?"teal":score>=total/2?"gold":"rose");
    STORE.quizAttempts.push({ id:"qz"+Date.now(), chapterId:ch.id, score, total, at:new Date().toISOString() });
    logSession(5);
    save();
    toast(`✓ ${t("score")}: ${score}/${total}`);
  });
}

// ---- comments ----
function mountComments(host, ch){
  const list = STORE.comments[ch.id] || [];
  host.innerHTML = `
    <div class="comments">
      <div class="toc-title" style="margin-bottom:6px">◈ ${esc(t("discussion"))} <span class="muted">(${nfmt(list.length)})</span></div>
      <div class="c-list">${list.map(c=>`
        <div class="comment">
          <span class="avatar">${esc((c.name||"?")[0].toUpperCase())}</span>
          <div class="c-body"><div class="c-head"><b>${esc(c.name)}</b><span>${fmtDate(c.at)}</span></div>
          <div class="c-text">${esc(c.text)}</div></div>
        </div>`).join("") || `<div class="small muted" style="padding:8px 0">${esc(LANG==="ar"?"كن أول من يعلّق":"Be the first to discuss this chapter.")}</div>`}
      </div>
      <div class="c-form">
        <input class="editor" data-name style="max-width:140px;padding:10px 14px;min-height:52px;height:52px" placeholder="${esc(LANG==="ar"?"الاسم":"Name")}">
        <textarea class="editor" data-text placeholder="${esc(t("commentPh"))}"></textarea>
        <button class="btn" data-post>${esc(t("postComment"))}</button>
      </div>
    </div>`;
  host.querySelector("[data-post]").addEventListener("click", ()=>{
    const name = host.querySelector("[data-name]").value.trim() || (LANG==="ar"?"باحث":"Learner");
    const text = host.querySelector("[data-text]").value.trim();
    if (!text){ toast(t("required")); return; }
    (STORE.comments[ch.id] = STORE.comments[ch.id] || []).push({ id:"c"+Date.now(), name, text, at:new Date().toISOString() });
    logSession(2); save();
    mountComments(host, ch);
    toast(t("saved"));
  });
}

// ---- notes on chapter ----
// ---- main chapter view ----
function viewChapter(el, params){
  const ch = CHAPTERS_BY_ID[params[0]];
  if (!ch){ el.innerHTML = `<div class="empty">Chapter not found. <a href="#/library">← ${esc(t("seriesLibrary"))}</a></div>`; return; }
  const s = SERIES_BY_ID[ch.seriesId];
  const d = DOMAINS_BY_ID[s.domain];
  const di = DOMAINS.indexOf(d);
  const sibs = seriesChapters(ch.seriesId);
  const prev = sibs[sibs.findIndex(c=>c.id===ch.id)-1];
  const next = sibs[sibs.findIndex(c=>c.id===ch.id)+1];
  const done = !!STORE.progress[ch.id];
  STORE.lastChapter = ch.id; save();

  // build body; TOC collected from the expanded <h2 id> tags
  const bodyHtml = ch.body();
  const tocItems = [];
  bodyHtml.replace(/<h2 id="([^"]+)">(.*?)<\/h2>/g, (m, id, txt)=>{
    tocItems.push({ id, txt: txt.replace(/<[^>]+>/g,"") });
    return m;
  });

  el.innerHTML = `
  <div class="crumb"><a href="#/library">${esc(t("seriesLibrary"))}</a> ›
    <a href="#/series/${s.id}">${esc(s.title.split(":")[0])}</a> ›
    <span>${esc(t("chapters"))} ${nfmt(ch.num)}</span></div>
  <div class="player">
    <article class="prose">
      <div class="row" style="margin-bottom:8px">
        <span class="tag teal">${esc(d.ico+" "+d.name)}</span>
        ${ch.epistemic.map(e=>tag_ep(e)).join("")}
        <span class="spacer"></span>
        <button class="icon-btn" data-bm title="${esc(t("bookmark"))}" style="color:${STORE.bookmarks[ch.id]?"var(--gold)":"var(--ink3)"}">${STORE.bookmarks[ch.id]?"★":"☆"}</button>
      </div>
      <h1 style="font-size:clamp(1.5rem,3.2vw,2rem);line-height:1.3;margin-bottom:6px">${esc(ch.title)}</h1>
      <p class="muted" style="margin-bottom:18px">${esc(ch.summary)} · <span class="mono small">${nfmt(ch.minutes)} ${t("min")}</span></p>

      <div class="card card-p" style="margin-bottom:28px;background:var(--card2)">
        <div class="toc-title">◈ ${esc(t("objectives"))}</div>
        ${ul(ch.objectives.map(o=>`<span class="small">${esc(o)}</span>`))}
        <div class="row" style="margin-top:8px">
          <div class="toc-title" style="margin:0">✦ ${esc(t("keyConcepts"))}</div>
          <span class="spacer"></span>
          <div class="row">${ch.concepts.map(cid=>{const c=CONCEPTS_BY_ID[cid]; return c?`<a class="prereq-pill" href="#/concept/${c.id}">${esc((c.ar?c.ar+" ":"")+c.name)}</a>`:"";}).join("")}</div>
        </div>
      </div>

      ${bodyHtml}

      <div id="pg-mounts"></div>
      <div class="sep"></div>
      <div class="row">
        ${prev?`<a class="btn subtle" href="#/chapter/${prev.id}">← ${esc(t("prevLesson"))}</a>`:`<span></span>`}
        <span class="spacer"></span>
        <button class="btn" data-complete style="${done?"background:var(--ok)":""}">
          ${done? "✓ "+esc(t("completedTag")) : "✓ "+esc(t("markComplete"))}
        </button>
        ${done?`<button class="btn ghost" data-gennote title="${esc(LANG==="ar"?"توليد ملاحظة دراسة إلى الخزانة":"Generate a study note into your vault")}">✎ ${esc(LANG==="ar"?"ملاحظة دراسة":"Study note")}</button>`:""}
        ${next?`<a class="btn subtle" href="#/chapter/${next.id}">${esc(t("nextLesson"))} →</a>`:`<a class="btn subtle" href="#/series/${s.id}">${esc(t("viewSeries"))} →</a>`}
      </div>
      <div id="ch-comments"></div>
    </article>
    <aside class="toc">
      <div class="toc-title">◈ ${esc(t("chapters"))}</div>
      ${sibs.map(c=>`<a href="#/chapter/${c.id}" class="${c.id===ch.id?"active":""} ${STORE.progress[c.id]?"toc-done":""}">
        ${STORE.progress[c.id]?"✓ ":""}${nfmt(c.num)}. ${esc(c.title.length>30?c.title.slice(0,30)+"…":c.title)}</a>`).join("")}
      <div class="toc-title" style="margin-top:16px">⌖ ${esc(LANG==="ar"?"محتوى الصفحة":"On this page")}</div>
      <nav id="toc-nav">
        ${tocItems.map((it,i)=>`<a href="#${it.id}" data-toc="${it.id}">${nfmt(i+1)}. ${esc(it.txt)}</a>`).join("")}
      </nav>
      <div class="toc-title" style="margin-top:16px">◈ ${esc(LANG==="ar"?"خريطة المتطلبات":"Prerequisite map")}</div>
      <div id="prereq-mini"></div>
    </aside>
  </div>`;

  // TOC note: the {{PG}} mounts need real DOM. Find token placeholders and replace:
  const mounts = $("#pg-mounts");
  // Move PG/DIFF/QUIZ tokens: they are inline in bodyHtml as placeholder comments
  // We replace them at parse time by splitting:
  mountTokens(el, ch);

  // interactions
  el.querySelector("[data-bm]").addEventListener("click", function(){
    if (STORE.bookmarks[ch.id]) delete STORE.bookmarks[ch.id]; else STORE.bookmarks[ch.id] = true;
    save(); this.style.color = STORE.bookmarks[ch.id]?"var(--gold)":"var(--ink3)";
    this.textContent = STORE.bookmarks[ch.id]?"★":"☆";
    toast(STORE.bookmarks[ch.id]? "★ "+t("bookmarked") : "☆ "+t("bookmark"));
  });
  el.querySelector("[data-complete]").addEventListener("click", function(){
    if (STORE.progress[ch.id] && STORE.progress[ch.id].completed){
      // toggle off allowed for self-paced repeat
      delete STORE.progress[ch.id]; save();
      this.textContent = "✓ "+t("markComplete"); this.style.background = "";
      render(); return;
    }
    completeChapter(ch.id);
    this.textContent = "✓ "+t("completedTag"); this.style.background = "var(--ok)";
    // offer study-note generation right after completion (workflow C)
    const gn = el.querySelector("[data-gennote]");
    if (!gn){
      const btn = document.createElement("button");
      btn.className = "btn ghost"; btn.dataset.gennote = "1";
      btn.innerHTML = "✎ "+esc(LANG==="ar"?"ملاحظة دراسة":"Study note");
      btn.title = LANG==="ar"?"توليد ملاحظة دراسة إلى الخزانة":"Generate a study note into your vault";
      this.after(btn);
    }
    setTimeout(()=>{ if (mountStudyNoteModal) mountStudyNoteModal(ch); }, 900);
  });
  el.querySelector("[data-gennote]")?.addEventListener("click", ()=>mountStudyNoteModal(ch));

  mountComments($("#ch-comments"), ch);

  // scroll: progress ring auto-complete at >=80% + TOC highlight
  const tocLinks = $$("#toc-nav a");
  let onScroll = null;
  const curOnScroll = window.__chScrollCleanup;
  if (curOnScroll) { window.removeEventListener("scroll", curOnScroll); window.__chScrollCleanup = null; }
  onScroll = ()=>{
    const art = el.querySelector("article.prose");
    if (!art || !document.body.contains(art)) return; // view changed — ignore
    const rect = art.getBoundingClientRect();
    const total = art.scrollHeight - window.innerHeight;
    const pct = Math.max(0, Math.min(100, Math.round((-rect.top) / Math.max(total,1) * 100)));
    // update a thin progress bar at top of page
    let bar = $("#readbar");
    if (!bar){
      bar = document.createElement("div");
      bar.id = "readbar"; bar.style.cssText = "position:fixed;top:0;left:0;height:3px;background:linear-gradient(90deg,var(--accent),var(--gold));z-index:50;width:0;transition:width .2s";
      document.body.appendChild(bar);
    }
    bar.style.width = pct + "%";
    // TOC active highlight
    let active = null;
    tocItems.forEach(it=>{
      const h = document.getElementById(it.id);
      if (h && h.getBoundingClientRect().top < 140) active = it.id;
    });
    tocLinks.forEach(a=>a.classList.toggle("active", a.dataset.toc===active));
    // auto-complete at >=80%
    const p = STORE.progress[ch.id];
    if ((!p || !p.completed) && pct >= 80){
      completeChapter(ch.id);
      const btn = el.querySelector("[data-complete]");
      if (btn){ btn.textContent = "✓ "+t("completedTag"); btn.style.background = "var(--ok)"; }
      const tocCh = el.querySelector(`.toc a[href="#/chapter/${ch.id}"]`);
      if (tocCh) tocCh.classList.add("toc-done");
    }
  };
  window.addEventListener("scroll", onScroll, { passive:true });
  window.__chScrollCleanup = onScroll;
  onScroll();
}

// replace {{PG:x}} {{DIFF:x}} {{QUIZ}} tokens with mounted widgets
function mountTokens(scope, ch){
  scope.querySelectorAll("p, div").forEach(node=>{
    // find direct text nodes containing tokens inside article
  });
  // simpler: tokens render as plain text in paragraphs; walk and swap
  const walk = (node)=>{
    if (node.nodeType===3){
      const txt = node.textContent;
      if (txt.includes("{{PG:") || txt.includes("{{DIFF:") || txt.includes("{{QUIZ}}")){
        const parent = node.parentElement;
        let html = parent.innerHTML;
        Object.keys(ch.playgrounds).forEach(k=>{
          html = html.replace(new RegExp(`\\{\\{PG:${k}\\}\\}`,"g"), `<div data-pg="${k}"></div>`);
        });
        Object.keys(ch.diffs).forEach(k=>{
          html = html.replace(new RegExp(`\\{\\{DIFF:${k}\\}\\}`,"g"), `<div data-diff="${k}"></div>`);
        });
        html = html.replace(/\{\{QUIZ\}\}/g, `<div data-quizmount></div>`);
        parent.innerHTML = html;
        return true;
      }
    }
    return false;
  };
  // first pass: replace in any element containing tokens
  let found = true;
  while (found){
    found = false;
    const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = walker.nextNode())){
      if (/\{\{(PG:|DIFF:|QUIZ)/.test(n.textContent)){
        const parent = n.parentElement;
        let html = parent.innerHTML;
        let changed = false;
        Object.keys(ch.playgrounds).forEach(k=>{
          const re = new RegExp(`\\{\\{PG:${k}\\}\\}`,"g");
          if (re.test(html)){ html = html.replace(re, `<div data-pg="${k}"></div>`); changed = true; }
        });
        Object.keys(ch.diffs).forEach(k=>{
          const re = new RegExp(`\\{\\{DIFF:${k}\\}\\}`,"g");
          if (re.test(html)){ html = html.replace(re, `<div data-diff="${k}"></div>`); changed = true; }
        });
        if (/\{\{QUIZ\}\}/.test(html)){ html = html.replace(/\{\{QUIZ\}\}/g, `<div data-quizmount></div>`); changed = true; }
        if (changed){
          parent.innerHTML = html;
          found = true;
          break;
        }
      }
    }
  }
  // mount widgets
  scope.querySelectorAll("[data-pg]").forEach(m=>{
    mountPlayground(m, ch.playgrounds[m.dataset.pg]);
    if (m.parentElement && m.parentElement.tagName==="P") unwrap(m);
  });
  scope.querySelectorAll("[data-diff]").forEach(m=>{
    mountDiff(m, ch.diffs[m.dataset.diff]);
    if (m.parentElement && m.parentElement.tagName==="P") unwrap(m);
  });
  scope.querySelectorAll("[data-quizmount]").forEach(m=>{
    mountQuiz(m, ch);
    if (m.parentElement && m.parentElement.tagName==="P") unwrap(m);
  });
}
function unwrap(el){ const p = el.parentElement; while (el.firstChild) p.insertBefore(el.firstChild, el); p.removeChild(el); }
