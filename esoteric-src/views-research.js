// ============ views-research.js: library, notes, journal, concepts, graph, flashcards, assessments, progress, settings ============

// ---------------- RESEARCH LIBRARY ----------------
function allResources(){
  const seed = LIBRARY.map(r=>{
    const ov = STORE.resStatus[r.id]||{};
    return { ...r, status: ov.status||r.status, rating: ov.rating!==undefined?ov.rating:r.rating, seed:true };
  });
  const user = STORE.resources.map(r=>({...r, seed:false}));
  return [...user, ...seed];
}
function viewResources(el, params){
  const filter = params[0]||"all";
  const q = (el.__q||"").toLowerCase();
  let list = allResources();
  if (filter!=="all") list = list.filter(r=>r.domain===filter);
  if (q) list = list.filter(r=>(r.title+" "+r.author+" "+r.desc+" "+(r.tags||[]).join(" ")).toLowerCase().includes(q));
  const doms = [...new Set(list.map(r=>r.domain))];
  el.innerHTML = `
  <div class="page-head">
    <h1 class="pt">${esc(t("library"))}</h1>
    <p class="page-sub">${esc(LANG==="ar"?"مكتبتك البحثية: كتب وأوراق ومصادر أولية ومراجع — كل مصدر مصنّف مع حالته وتقييمك."
      :"Your research library: books, papers, primary sources and reference links — each classified with status, rating and domain.")}</p>
  </div>
  <div class="row" style="margin-bottom:16px">
    <div class="searchbar" style="flex:1;min-width:220px"><span class="s-ico">⌕</span>
      <input id="res-q" placeholder="${esc(t("searchPh"))}" value="${esc(el.__q||"")}"></div>
    <button class="btn" data-add>${"＋ "+esc(t("addResource"))}</button>
  </div>
  <div class="row" style="margin-bottom:18px">
    <a class="chip ${filter==="all"?"on":""}" href="#/library-res">all (${nfmt(allResources().length)})</a>
    ${DOMAINS.map(d=>`<a class="chip ${filter===d.id?"on":""}" href="#/library-res/${d.id}">${esc(d.ico+" "+d.name)}</a>`).join("")}
  </div>
  ${list.length? `<div class="grid g2">${list.map(r=>{
    const d = DOMAINS_BY_ID[r.domain]; const di = d?DOMAINS.indexOf(d):0;
    const typeIco = {book:"📕",paper:"📄",article:"📰",link:"🔗",manuscript:"📜",video:"🎬",quran:"◈",hadith:"◈"}[r.type]||"📄";
    const status = r.status;
    return `<div class="res-card d${di}">
      <span class="r-ico">${typeIco}</span>
      <div style="flex:1;min-width:0">
        <h4>${esc(r.title)}</h4>
        <div class="r-meta"><span>${esc(r.author)}${r.year?" · "+nfmt(r.year):""}</span><span>${esc(r.lang||"")}</span>
          <span class="ep-tag ep-${d&&(r.type==="book"||r.type==="paper")?"HISTORICAL":"EMPIRICAL"}" style="font-size:.56rem">${esc(r.type)}</span></div>
        <div class="r-desc">${esc(r.desc)}</div>
        <div class="row" style="margin-top:8px">
          ${r.url?`<a class="btn sm subtle" href="${esc(r.url)}" target="_blank" rel="noopener">↗ ${esc(LANG==="ar"?"المصدر":"source")}</a>`:""}
          <span class="spacer"></span>
          <span class="stars" data-rate="${esc(r.id)}" title="${esc(t("rate"))}">${
            [1,2,3,4,5].map(i=>`<i data-v="${i}" class="${i<=(r.rating||0)?"on":""}" style="font-style:normal;cursor:pointer">★</i>`).join("")
          }</span>
        </div>
        <div class="row" style="margin-top:6px">
          ${[["unread","◌ "+t("statusUnread")],["reading","◐ "+t("statusReading")],["done","● "+t("statusDone")]].map(([v,l])=>
            `<button class="chip ${status===v?"on":""}" data-status="${v}" data-id="${esc(r.id)}" style="font-size:.68rem;padding:2px 9px">${l}</button>`).join("")}
          ${!r.seed?`<button class="chip" data-del="${esc(r.id)}" style="color:var(--bad)">✕</button>`:""}
        </div>
      </div>
    </div>`;
  }).join("")}</div>` : `<div class="empty"><span class="e-ico">📚</span>${esc(t("emptyLib"))}</div>`}
  <div id="res-form-mount"></div>`;

  $("#res-q").addEventListener("input", e=>{
    el.__q = e.target.value; const pos = e.target.selectionStart;
    viewResources(el, params);
    const inp = $("#res-q"); inp.focus(); inp.setSelectionRange(pos,pos);
  });
  el.querySelectorAll("[data-rate] i").forEach(star=>{
    star.addEventListener("click", ()=>{
      const id = star.parentElement.dataset.rate;
      const v = +star.dataset.v;
      STORE.resStatus[id] = STORE.resStatus[id]||{};
      STORE.resStatus[id].rating = STORE.resStatus[id].rating===v?0:v;
      save(); viewResources(el, params); toast(t("saved"));
    });
  });
  el.querySelectorAll("[data-status]").forEach(b=>{
    b.addEventListener("click", ()=>{
      const id = b.dataset.id;
      const isSeed = LIB_BY_ID[id];
      if (isSeed){ STORE.resStatus[id] = STORE.resStatus[id]||{}; STORE.resStatus[id].status = b.dataset.status; }
      else { const r = STORE.resources.find(x=>x.id===id); if (r) r.status = b.dataset.status; }
      save(); viewResources(el, params); toast(t("saved"));
    });
  });
  el.querySelectorAll("[data-del]").forEach(b=>{
    b.addEventListener("click", ()=>{
      STORE.resources = STORE.resources.filter(x=>x.id!==b.dataset.del);
      save(); viewResources(el, params); toast(t("saved"));
    });
  });
  el.querySelector("[data-add]").addEventListener("click", ()=>{
    mountResForm($("#res-form-mount"), ()=>viewResources(el, params));
  });
}
function mountResForm(host, onDone){
  host.innerHTML = `<div class="overlay"><div class="modal">
    <div class="modal-h"><h3>${esc(t("addResource"))}</h3><button class="icon-btn" data-x>✕</button></div>
    <div class="modal-b">
      <div class="field"><label>${esc(t("resTitle"))} *</label><input data-f="title"></div>
      <div class="field"><label>${esc(t("resAuthor"))}</label><input data-f="author"></div>
      <div class="row">
        <div class="field" style="flex:1"><label>${esc(t("resType"))}</label>
          <select data-f="type"><option>book</option><option>paper</option><option>article</option><option>manuscript</option><option>link</option><option>video</option></select></div>
        <div class="field" style="flex:1"><label>${esc(t("resDomain"))}</label>
          <select data-f="domain">${DOMAINS.map(d=>`<option value="${d.id}">${esc(d.name)}</option>`).join("")}</select></div>
      </div>
      <div class="field"><label>${esc(t("resUrl"))}</label><input data-f="url" placeholder="https://…"></div>
      <div class="field"><label>${esc(t("resDesc"))}</label><textarea data-f="desc" rows="3"></textarea></div>
      <div class="form-err" data-err hidden></div>
    </div>
    <div class="modal-f"><button class="btn subtle" data-x>${esc(t("cancel"))}</button>
      <button class="btn" data-save>${esc(t("save"))}</button></div>
  </div></div>`;
  host.querySelectorAll("[data-x]").forEach(b=>b.addEventListener("click", ()=>host.innerHTML=""));
  host.querySelector("[data-save]").addEventListener("click", ()=>{
    const g = k => host.querySelector(`[data-f="${k}"]`).value.trim();
    const err = host.querySelector("[data-err]");
    if (!g("title")){ err.hidden=false; err.textContent = "Title: "+t("required"); return; }
    let url = g("url");
    if (url && !/^https?:\/\//.test(url)){ err.hidden=false; err.textContent="URL must start with http(s)://"; return; }
    STORE.resources.push({ id:"r"+Date.now(), type:g("type"), domain:g("domain"), title:g("title"),
      author:g("author")||"—", year:null, lang:"", url, desc:g("desc"), status:"unread", rating:0, tags:[] });
    save(); host.innerHTML=""; toast(t("saved")); onDone();
  });
}

// ---------------- CONCEPT DETAIL ----------------
function viewConcept(el, params){
  const c = CONCEPTS_BY_ID[params[0]];
  if (!c){ el.innerHTML = `<div class="empty">Concept not found</div>`; return; }
  const d = DOMAINS_BY_ID[c.domain];
  const edges = GRAPH_EDGES.filter(e=>e.from===c.id||e.to===c.id).concat(STORE.edges.filter(e=>e.from===c.id||e.to===c.id));
  const lessons = (c.lessons||[]).map(id=>CHAPTERS_BY_ID[id]).filter(Boolean);
  const relatedRes = LIBRARY.filter(r=>r.domain===c.domain).slice(0,4);
  el.innerHTML = `
  <div class="crumb"><a href="#/graph">${esc(t("graph"))}</a> › <span>${esc(c.name)}</span></div>
  <div class="player">
    <article class="prose">
      <div class="row" style="margin-bottom:10px">
        <span class="tag teal">${esc(d.ico+" "+d.name)}</span>
        ${tag_ep(c.epistemic)}
      </div>
      <h1 style="font-size:1.7rem">${esc(c.name)} ${c.ar?`<span lang="ar" dir="rtl" style="font-size:1.4rem;color:var(--accent)">(${esc(c.ar)})</span>`:""}</h1>
      <p class="muted" style="margin-bottom:18px">${esc(c.short)}</p>
      <p>${esc(c.def)}</p>
      <div class="sep"></div>
      <div class="toc-title">◈ ${esc(LANG==="ar"?"المصادر":"Sources")}</div>
      ${ul(c.sources.map(s=>`<span class="small mono">${esc(s)}</span>`))}
      ${lessons.length?`<div class="sep"></div><div class="toc-title">◈ ${esc(t("lesson"))}${lessons.length>1?"s":""}</div>
      ${ul(lessons.map(l=>`<a href="#/chapter/${l.id}">${esc(l.title)}</a>`))}`:""}
      ${relatedRes.length?`<div class="sep"></div><div class="toc-title">◈ ${esc(LANG==="ar"?"قراءات ذات صلة":"Related reading")}</div>
      ${ul(relatedRes.map(r=>`<a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.title)}</a> <span class="muted small">— ${esc(r.author)}</span>`))}`:""}
    </article>
    <aside>
      <div class="card card-p" style="margin-bottom:16px">
        <div class="toc-title">⌘ ${esc(LANG==="ar"?"العلاقات":"Relationships")} <span class="muted">(${nfmt(edges.length)})</span></div>
        ${edges.length? edges.map(e=>{
          const other = e.from===c.id? CONCEPTS_BY_ID[e.to] : CONCEPTS_BY_ID[e.from];
          return `<div style="padding:8px 0;border-bottom:1px solid var(--line)">
            <div class="row"><span class="muted mono small">${esc(e.from===c.id?"→ "+e.rel:"← "+e.rel)}</span>
            <a href="#/concept/${other.id}"><b>${esc(other.name)}</b></a></div>
            <div class="small muted" style="margin-top:3px">${esc(e.src)}</div>
            <span class="ep-tag ep-${e.ep}" style="font-size:.56rem;margin-top:4px">${esc(t("epi."+e.ep))}</span>
          </div>`;
        }).join("") : `<div class="small muted">${esc(LANG==="ar"?"لا علاقات بعد":"No relationships yet")}</div>`}
      </div>
      <div class="card card-p">
        <div class="toc-title">＋ ${esc(t("addEdge"))}</div>
        <div class="field"><label>${esc(t("toConcept"))}</label>
          <select data-edge-to><option value="">—</option>${CONCEPTS.filter(x=>x.id!==c.id).map(x=>`<option value="${x.id}">${esc(x.name)}</option>`).join("")}</select></div>
        <div class="field"><label>${esc(t("relType"))}</label>
          <select data-edge-rel>${Object.keys(REL_TYPES).map(r=>`<option>${r}</option>`).join("")}</select></div>
        <div class="field"><label>${esc(t("relSource"))} *</label><input data-edge-src placeholder="e.g. Q 17:85 / Scholem 1941, p.45"></div>
        <button class="btn sm" data-edge-save>${esc(t("save"))}</button>
      </div>
    </aside>
  </div>`;
  el.querySelector("[data-edge-save]").addEventListener("click", ()=>{
    const to = el.querySelector("[data-edge-to]").value;
    const rel = el.querySelector("[data-edge-rel]").value;
    const src = el.querySelector("[data-edge-src]").value.trim();
    if (!to || !src){ toast(t("required")+" ("+t("relSource")+")"); return; }
    STORE.edges.push({ from:c.id, to, rel, ep:"HISTORICAL", src, user:true });
    save(); viewConcept(el, params); toast(t("saved"));
  });
}

// ---------------- KNOWLEDGE GRAPH ----------------
function viewGraph(el, params){
  const domFilter = params[0]||"all";
  const nodes = CONCEPTS.filter(c=>domFilter==="all"||c.domain===domFilter)
    .map(c=>({ id:c.id, name:c.name, dom:c.domain, ep:c.epistemic, x:0, y:0, vx:0, vy:0 }));
  const ids = new Set(nodes.map(n=>n.id));
  const edges = GRAPH_EDGES.concat(STORE.edges).filter(e=>ids.has(e.from)&&ids.has(e.to));
  el.innerHTML = `
  <div class="page-head">
    <h1 class="pt">${esc(t("graph"))}</h1>
    <p class="page-sub">${esc(LANG==="ar"?"كل علاقة تحمل مصدرًا صريحًا — لا علاقات مخترعة. اسحب للاستكشاف وانقر عقدة."
      :"Every edge carries an explicit source — no invented relationships. Drag to explore, click a node for its entry.")}</p>
  </div>
  <div class="row" style="margin-bottom:14px">
    <a class="chip ${domFilter==="all"?"on":""}" href="#/graph">all</a>
    ${DOMAINS.map(d=>`<a class="chip ${domFilter===d.id?"on":""}" href="#/graph/${d.id}">${esc(d.ico+" "+d.name)}</a>`).join("")}
  </div>
  <div class="graph-wrap">
    <canvas class="graph-canvas" id="gcanvas"></canvas>
    <div class="graph-tip" id="gtip"></div>
    <div class="graph-legend">
      ${DOMAINS.map((d,i)=>`<span><span class="gleg-dot" style="background:var(--accent);filter:hue-rotate(${i*55}deg)"></span>${esc(d.ico)}</span>`).join("")}
      <span class="spacer"></span>
      <span class="small muted">${nfmt(nodes.length)} nodes · ${nfmt(edges.length)} ${esc(LANG==="ar"?"علاقات مسندة":"sourced edges")}</span>
    </div>
  </div>
  <div class="grid g2" style="margin-top:18px">
    <div class="card card-p"><div class="toc-title">◈ ${esc(t("legend"))} — ${esc(LANG==="ar"?"أنواع العلاقات":"relationship types")}</div>
      <div class="row">${Object.keys(REL_TYPES).map(r=>`<span class="prereq-pill">${esc(r)}</span>`).join("")}</div></div>
    <div class="card card-p"><div class="toc-title">◈ ${esc(LANG==="ar"?"التصنيف المعرفي":"Epistemic levels")}</div>
      <div class="row">${["SCRIPTURAL","CLASSICAL","HISTORICAL","EMPIRICAL","PHILOSOPHICAL","THEOLOGICAL","SPECULATIVE"].map(e=>tag_ep(e)).join(" ")}</div></div>
  </div>`;
  mountGraph($("#gcanvas"), $("#gtip"), nodes, edges);
}
function mountGraph(canvas, tip, nodes, edges){
  const ctx = canvas.getContext("2d");
  let W, H, dpr = window.devicePixelRatio||1;
  const DOMCOL = ["#0f766e","#1e40af","#b45309","#166534","#5b21b6","#9f1239"];
  function resize(){
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W*dpr; canvas.height = H*dpr;
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  resize();
  // initial ring layout
  nodes.forEach((n,i)=>{
    const a = i/nodes.length*Math.PI*2;
    n.x = W/2 + Math.cos(a)*Math.min(W,H)*0.34;
    n.y = H/2 + Math.sin(a)*Math.min(W,H)*0.34;
  });
  let drag = null, hover = null, offx=0, offy=0;
  function colorOf(n){
    const d = DOMAINS.findIndex(x=>x.id===n.dom);
    return DOMCOL[(d<0?0:d)%6];
  }
  function draw(){
    ctx.clearRect(0,0,W,H);
    // edges
    edges.forEach(e=>{
      const a = nodes.find(n=>n.id===e.from), b = nodes.find(n=>n.id===e.to);
      if (!a||!b) return;
      const hi = hover && (hover.id===e.from||hover.id===e.to);
      ctx.strokeStyle = hi? getCss("--accent") : getCss("--line2");
      ctx.globalAlpha = hi?0.95:0.4; ctx.lineWidth = hi?2.2:1.2;
      ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.stroke();
      ctx.globalAlpha = 1;
    });
    // nodes
    nodes.forEach(n=>{
      const r = hover===n? 9 : 7;
      ctx.beginPath(); ctx.arc(n.x,n.y,r,0,Math.PI*2);
      ctx.fillStyle = colorOf(n); ctx.fill();
      ctx.strokeStyle = getCss("--card"); ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = getCss("--ink2"); ctx.font = "10.5px ui-monospace,monospace";
      const label = n.name.length>18? n.name.slice(0,18)+"…" : n.name;
      ctx.fillText(label, n.x+11, n.y+3.5);
    });
  }
  function getCss(v){ return getComputedStyle(document.documentElement).getPropertyValue(v).trim(); }
  function pick(mx,my){
    return nodes.find(n=>Math.hypot(n.x-mx,n.y-my) < 12);
  }
  canvas.addEventListener("pointerdown", e=>{
    const r = canvas.getBoundingClientRect();
    const n = pick(e.clientX-r.left, e.clientY-r.top);
    if (n){ drag = n; n._dx = e.clientX-r.left-n.x; n._dy = e.clientY-r.top-n.y; }
    else { drag = {pan:true, sx:e.clientX, sy:e.clientY}; }
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove", e=>{
    const r = canvas.getBoundingClientRect();
    const mx = e.clientX-r.left, my = e.clientY-r.top;
    if (drag && drag.pan){
      nodes.forEach(n=>{ n.x += e.clientX-drag.sx; n.y += e.clientY-drag.sy; });
      drag.sx = e.clientX; drag.sy = e.clientY;
    } else if (drag){
      drag.x = mx-drag._dx; drag.y = my-drag._dy;
    }
    hover = pick(mx,my);
    if (hover){
      const c = CONCEPTS_BY_ID[hover.id];
      tip.style.display = "block";
      tip.style.left = Math.min(mx+14, W-250)+"px"; tip.style.top = (my+10)+"px";
      tip.innerHTML = `<b style="color:${colorOf(hover)}">${esc(c.name)}</b><br>${esc(c.short)}<br><span class="ep-tag ep-${c.epistemic}" style="font-size:.55rem">${esc(t("epi."+c.epistemic))}</span>`;
      canvas.style.cursor = "pointer";
    } else { tip.style.display = "none"; canvas.style.cursor = "grab"; }
    draw();
  });
  canvas.addEventListener("pointerup", e=>{
    const moved = drag && !drag.pan && (Math.abs(e.clientX-(drag.x||0))>0);
    if (drag && !drag.pan && !moved){
      const r = canvas.getBoundingClientRect();
      const n = pick(e.clientX-r.left, e.clientY-r.top);
      if (n) go("concept/"+n.id);
    } else if (drag && drag.pan){
      // click on empty = nothing
    }
    drag = null;
  });
  canvas.addEventListener("dblclick", e=>{
    const r = canvas.getBoundingClientRect();
    const n = pick(e.clientX-r.left, e.clientY-r.top);
    if (n) go("concept/"+n.id);
  });
  draw();
}

// ---------------- FLASHCARDS ----------------
function dueCards(){
  const today = epochDays();
  return FLASHCARDS.filter(c=>{
    const s = STORE.flash[c.id];
    return !s || s.due <= today;
  });
}
function viewFlashcards(el, params){
  const due = dueCards();
  const known = FLASHCARDS.filter(c=>{ const s=STORE.flash[c.id]; return s && s.interval>=21; }).length;
  el.innerHTML = `
  <div class="page-head">
    <h1 class="pt">${esc(t("flashcards"))}</h1>
    <p class="page-sub">${esc(LANG==="ar"?"استرجاع فعلي بتكرار متباعد (نمط SM-2). المستحق اليوم:"
      :"Active recall with spaced repetition (SM-2 style). Due today:")} <b>${nfmt(due.length)}</b> ${esc(t("dueCount"))} · ${nfmt(known)} ${esc(t("known"))}</p>
  </div>
  ${due.length? `
    <div class="fc-stage">
      <div class="fc-card" id="fc-card" tabindex="0" role="button" aria-label="${esc(t("flipHint"))}">
        <div class="fc-face front"><span class="fc-dom">${esc((DOMAINS_BY_ID[due[0].domain]||{}).name||"")}</span><div>${esc(due[0].front)}</div></div>
        <div class="fc-face back"><span class="fc-dom">◈ ${esc(LANG==="ar"?"الجواب":"answer")}</span><div>${esc(due[0].back)}</div></div>
      </div>
      <div class="row" style="justify-content:center;margin-top:18px" id="fc-actions" hidden>
        <button class="btn subtle" data-grade="1">↺ ${esc(t("again"))}</button>
        <button class="btn ghost" data-grade="3">✓ ${esc(t("good"))}</button>
        <button class="btn" data-grade="5">★ ${esc(t("easy"))}</button>
      </div>
      <p class="small muted" style="text-align:center;margin-top:12px">${esc(t("flipHint"))} · ${nfmt(due.length)} ${esc(t("dueCount"))}</p>
    </div>` : `
    <div class="empty"><span class="e-ico">✓</span>${esc(LANG==="ar"?"لا بطاقات مستحقة اليوم — عد غدًا أو أكمل فصلًا جديدًا.":"No cards due today. Come back tomorrow, or finish another chapter to add more.")}</div>
    <div class="grid g3" style="margin-top:20px">
      ${FLASHCARDS.slice(0,6).map(c=>{
        const s = STORE.flash[c.id];
        return `<div class="fc-deck"><h4>${esc(c.front.slice(0,44))}…</h4>
          <div class="fc-meta">${esc((DOMAINS_BY_ID[c.domain]||{}).name||"")} · ${s? `${nfmt(s.interval)}d interval · ${nfmt(s.reps)} reps` : "new"}</div>
          <div class="small muted">${esc(c.back.slice(0,60))}…</div></div>`;
      }).join("")}
    </div>`}
  `;
  const card = $("#fc-card");
  if (!card) return;
  let current = 0;
  const showCard = ()=>{
    const c = due[current];
    card.classList.remove("flipped");
    $("#fc-actions").hidden = true;
    card.querySelector(".front > div").innerHTML = esc(c.front);
    card.querySelector(".front .fc-dom").textContent = (DOMAINS_BY_ID[c.domain]||{name:""}).name;
    card.querySelector(".back > div").innerHTML = esc(c.back) + (c.lessons&&c.lessons.length? `<br><br><a class="small" href="#/chapter/${c.lessons[0]}">◈ ${esc(t("readOn"))}</a>`:"");
  };
  card.addEventListener("click", ()=>{
    card.classList.toggle("flipped");
    if (card.classList.contains("flipped")) $("#fc-actions").hidden = false;
  });
  card.addEventListener("keydown", e=>{ if (e.key===" "||e.key==="Enter"){ e.preventDefault(); card.click(); } });
  $$("#fc-actions button").forEach(b=>b.addEventListener("click", e=>{
    e.stopPropagation();
    const grade = +b.dataset.grade;
    const c = due[current];
    const s = STORE.flash[c.id] || { due:epochDays(), interval:0, reps:0, lapses:0 };
    if (grade===1){ s.lapses++; s.interval = 0; }
    else if (grade===3){ s.interval = s.interval? Math.round(s.interval*2.5) : 1; }
    else { s.interval = s.interval? Math.round(s.interval*3.2) : 3; }
    s.reps++; s.due = epochDays() + s.interval + 1;
    STORE.flash[c.id] = s; logSession(1); save();
    current++;
    if (current < due.length) showCard();
    else { viewFlashcards(el, params); toast("✓ "+nfmt(due.length)+" — "+t("studied")); }
  }));
}

// ---------------- ASSESSMENTS ----------------
function viewAssessments(el){
  const attempts = STORE.quizAttempts.slice().reverse();
  const byChapter = {};
  attempts.forEach(a=>{ (byChapter[a.chapterId]=byChapter[a.chapterId]||[]).push(a); });
  const avg = attempts.length? Math.round(attempts.reduce((s,a)=>s+a.score/a.total,0)/attempts.length*100) : 0;
  el.innerHTML = `
  <div class="page-head">
    <h1 class="pt">${esc(t("assessments"))}</h1>
    <p class="page-sub">${esc(LANG==="ar"?"سجل اختباراتك — القياس فهم لا حفظ.":"Your quiz history — measuring understanding, not memorization.")}</p>
  </div>
  <div class="statgrid" style="margin-bottom:22px">
    <div class="stat"><div class="s-num">${nfmt(attempts.length)}</div><div class="s-lab">${esc(t("quizzesTaken"))}</div></div>
    <div class="stat"><div class="s-num">${nfmt(avg)}%</div><div class="s-lab">${esc(t("avgScore"))}</div></div>
    <div class="stat"><div class="s-num">${nfmt(dueCards().length)}</div><div class="s-lab">${esc(t("dueCount"))}</div></div>
    <div class="stat"><div class="s-num">${nfmt(Object.values(STORE.flash).filter(s=>s.interval>=21).length)}</div><div class="s-lab">${esc(t("known"))}</div></div>
  </div>
  ${attempts.length? `<div class="card">
    <div class="chapter-list">
    ${Object.entries(byChapter).map(([cid, list])=>{
      const ch = CHAPTERS_BY_ID[cid];
      const best = Math.max(...list.map(a=>a.score/a.total));
      return `<div class="ch-item"><span class="ch-num">${nfmt(list.length)}×</span>
        <span class="ch-tt"><b>${esc(ch?ch.title:cid)}</b>
        <small>${list.map(a=>`${nfmt(a.score)}/${nfmt(a.total)} · ${fmtDate(a.at)}`).join(" · ")}</small></span>
        <span class="tag ${best===1?"teal":best>=0.6?"gold":"rose"}">${nfmt(Math.round(best*100))}%</span></div>`;
    }).join("")}
    </div></div>` : `<div class="empty"><span class="e-ico">✎</span>${esc(LANG==="ar"?"لا اختبارات بعد — أكمل أي فصل للبدء.":"No quizzes yet — finish any chapter's review questions to begin.")}</div>`}
  <div class="grid g2" style="margin-top:20px">
    <a class="card card-p d0" href="#/flashcards" style="text-decoration:none;color:inherit">
      <b>◈ ${esc(t("flashcards"))}</b><p class="small muted" style="margin-top:6px">${nfmt(dueCards().length)} ${esc(t("dueCount"))}</p></a>
    <a class="card card-p d1" href="#/library" style="text-decoration:none;color:inherit">
      <b>✎ ${esc(LANG==="ar"?"راجع فصلًا":"Review a chapter")}</b><p class="small muted" style="margin-top:6px">${esc(LANG==="ar"?"كل فصل ينتهي بأسئلة مراجعة مصنفة":"Every chapter ends with classified review questions")}</p></a>
  </div>`;
}

// ---------------- PROGRESS ----------------
function viewProgress(el){
  const doneChs = CHAPTERS.filter(c=>STORE.progress[c.id]);
  const totalMin = Object.values(STORE.activeDays).reduce((a,b)=>a+b,0);
  const streak = computeStreak();
  const byDomain = DOMAINS.map(d=>({d, pct:domainPct(d.id)}));
  const cal = [];
  for (let i=27;i>=0;i--){
    const dt = new Date(); dt.setDate(dt.getDate()-i);
    const m = STORE.activeDays[ymd(dt)]||0;
    cal.push(`<div class="stat" style="text-align:center;padding:10px"><div style="font-size:.8rem">${m?nfmt(Math.round(m))+"m":"·"}</div><div style="font-size:.6rem" class="muted">${dt.toLocaleDateString("en",{weekday:"short"})}</div></div>`);
  }
  el.innerHTML = `
  <div class="page-head">
    <h1 class="pt">${esc(t("progress"))}</h1>
    <p class="page-sub">${esc(LANG==="ar"?"الأولوية للفهم المُثبت والمخرجات البحثية — لا لعدد الساعات."
      :"Demonstrated understanding and research outputs come first — streaks and hours are context, not the measure.")}</p>
  </div>
  <div class="statgrid" style="margin-bottom:24px">
    <div class="stat"><div class="s-num">${nfmt(doneChs.length)}/${nfmt(CHAPTERS.length)}</div><div class="s-lab">${esc(t("lessonsDone"))}</div></div>
    <div class="stat"><div class="s-num">${nfmt(Math.round(totalMin/60))}${t("hour")}</div><div class="s-lab">${esc(t("timeStudied"))}</div></div>
    <div class="stat"><div class="s-num">${nfmt(STORE.quizAttempts.length)}</div><div class="s-lab">${esc(t("quizzesTaken"))}</div></div>
    <div class="stat"><div class="s-num">${nfmt(streak)} ${t("days")}</div><div class="s-lab">${esc(t("studyStreak"))}</div></div>
    <div class="stat"><div class="s-num">${nfmt(Object.keys(VAULT.knownFiles).length)}</div><div class="s-lab">${esc(LANG==="ar"?"ملفات الخزانة":"vault files")}</div></div>
    <div class="stat"><div class="s-num">${nfmt(STORE.quizAttempts.length)}</div><div class="s-lab">${esc(t("quizzesTaken"))}</div></div>
  </div>
  <div class="card card-p" style="margin-bottom:20px">
    <div class="toc-title">◈ ${esc(LANG==="ar"?"آخر ٢٨ يومًا":"Last 28 days")}</div>
    <div class="grid" style="grid-template-columns:repeat(14,minmax(0,1fr));gap:4px">${cal.join("")}</div>
  </div>
  <div class="grid g2">
    ${byDomain.map(({d,pct})=>`
      <div class="card card-p d${DOMAINS.indexOf(d)}">
        <div class="row"><span class="dom-ico">${d.ico}</span>
          <b style="flex:1;font-size:.92rem">${esc(d.name)}</b><span class="pct">${nfmt(pct)}%</span></div>
        <div class="pbar" style="margin-top:10px"><i style="width:${pct}%"></i></div>
      </div>`).join("")}
  </div>`;
}

// ---------------- SETTINGS ----------------
function viewSettings(el){
  el.innerHTML = `
  <div class="page-head"><h1 class="pt">${esc(t("settings"))}</h1>
    <p class="page-sub">${esc(t("settingsIntro"))}</p></div>
  <div class="grid g2">
    <div class="card card-p">
      <div class="toc-title">◐ ${esc(t("theme"))}</div>
      <div class="row">
        <button class="chip ${STORE.theme==="light"?"on":""}" data-theme-set="light">☀ ${esc(t("light"))}</button>
        <button class="chip ${STORE.theme==="dim"?"on":""}" data-theme-set="dim">☾ ${esc(t("dim"))}</button>
      </div>
      <div class="sep"></div>
      <div class="toc-title">🌐 ${esc(t("language"))}</div>
      <div class="row">
        <button class="chip ${LANG==="en"?"on":""}" data-lang-set="en">English (LTR)</button>
        <button class="chip ${LANG==="ar"?"on":""}" data-lang-set="ar">العربية (RTL)</button>
        <span class="small muted">FR — ${esc(LANG==="ar"?"قادم قريبًا":"prepared (dictionary pending)")}</span>
      </div>
      <p class="small muted" style="margin-top:8px">${esc(t("rtlNote"))}</p>
      <div class="sep"></div>
      <div class="toc-title">◆ ${esc(LANG==="ar"?"تكامل الخزانة":"Vault integration")}</div>
      <div class="field"><label>${esc(LANG==="ar"?"رابط OpenKnowledge MCP (اختياري)":"OpenKnowledge MCP endpoint URL (optional)")}</label>
        <input data-mcp-url value="${esc(VAULT.config.mcpUrl||"")}" placeholder="http://localhost:… (only if your OK build exposes one)">
      </div>
      <div class="row"><button class="btn sm" data-save-mcp>${esc(t("save"))} + probe</button>
        ${VAULT.mcp==="available"?`<span class="tag teal">● reachable</span>`:VAULT.mcp==="unavailable"?`<span class="tag rose">✗ unavailable</span>`:`<span class="tag">? unknown</span>`}</div>
      <p class="small muted" style="margin-top:8px">${esc(LANG==="ar"
        ?"لا نبتكر أدوات MCP. الرابط يُفحص بصدق فقط؛ بدون اتصال حي استخدم الاستيراد أو التنزيل."
        :"No invented MCP APIs. The URL is probed honestly; without it, use folder connection or download fallback.")}</p>
    </div>
    <div class="card card-p">
      <div class="toc-title">◈ ${esc(LANG==="ar"?"البيانات":"Data")}</div>
      <p class="small muted" style="margin-bottom:12px">${esc(LANG==="ar"?"تُحفظ كل بياناتك محليًا في متصفحك":"All your data lives locally in this browser's storage.")}</p>
      <div class="row">
        <button class="btn subtle" data-export>⇩ ${esc(t("exportData"))}</button>
        <button class="btn subtle" data-import>⇧ ${esc(t("importData"))}</button>
        <input type="file" id="imp-file" accept=".json" hidden>
      </div>
      <div class="sep"></div>
      <div class="toc-title" style="color:var(--bad)">⚠ ${esc(t("resetAll"))}</div>
      <p class="small muted">${esc(t("resetWarn"))}</p>
      <button class="btn" style="background:var(--bad);color:#fff" data-reset-all>${esc(t("resetAll"))}</button>
    </div>
  </div>`;
  el.querySelectorAll("[data-theme-set]").forEach(b=>b.addEventListener("click", ()=>{
    STORE.theme = b.dataset.themeSet; save(); applyTheme(); viewSettings(el);
  }));
  el.querySelector("[data-save-mcp]")?.addEventListener("click", async ()=>{
    VAULT.config.mcpUrl = el.querySelector("[data-mcp-url]").value.trim();
    vaultSave();
    const r = await vaultProbeMcp();
    toast(r.available? "● MCP reachable" : "✗ MCP not available");
    viewSettings(el);
  });
  el.querySelectorAll("[data-lang-set]").forEach(b=>b.addEventListener("click", ()=>{
    setLang(b.dataset.langSet); retranslate(); viewSettings(el);
  }));
  el.querySelector("[data-export]").addEventListener("click", ()=>{
    const blob = new Blob([JSON.stringify(STORE, (k,v)=>k==="__save"?undefined:v, 2)], {type:"application/json"});
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "esoteric-studies-data.json"; a.click();
  });
  el.querySelector("[data-import]").addEventListener("click", ()=>$("#imp-file").click());
  $("#imp-file").addEventListener("change", e=>{
    const f = e.target.files[0]; if (!f) return;
    const rd = new FileReader();
    rd.onload = ()=>{
      try {
        const obj = JSON.parse(rd.result);
        for (const k in obj) STORE[k]=obj[k];
        save(); toast(t("saved")); viewSettings(el);
      } catch(err){ toast(t("error")+": invalid JSON"); }
    };
    rd.readAsText(f);
  });
  el.querySelector("[data-reset-all]").addEventListener("click", ()=>{
    if (confirm(t("confirmReset"))){
      localStorage.removeItem(STORE_KEY);
      location.reload();
    }
  });
}
