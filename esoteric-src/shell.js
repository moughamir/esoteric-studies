// ============ shell.js: domain explorer, search, palette, app boot ============

// ---------------- DOMAIN EXPLORER ----------------
function viewDomains(el){
  el.innerHTML = `
  <div class="page-head">
    <h1 class="pt">${esc(t("exploreDomains"))}</h1>
    <p class="page-sub">${esc(LANG==="ar"?"ستة مجالات: التراث الإسلامي أساسًا، والباطنية الغربية والقبالة دراسة تاريخية مقارنة، وعلم النفس والأعصاب عدسة تجريبية، والتقنية أداة تحليل."
      :"Six domains. Islamic tradition as the foundation; Kabbalah and Western esotericism as comparative history; psychology and neuroscience as the empirical lens; technology as the analytical instrument.")}</p>
  </div>
  <div class="grid g3">
    ${DOMAINS.map((d,i)=>{
      const ss = SERIES.filter(s=>s.domain===d.id);
      const nLessons = ss.reduce((n,s)=>n+(seriesChapters(s.id).length||((PLANNED_CHAPTERS[s.id]||[]).length)),0);
      const pct = domainPct(d.id);
      return `<div class="dcard d${i}">
        <div class="row"><span class="dom-ico">${d.ico}</span>
          <div><div class="small mono muted">${esc(t("domain"))} ${nfmt(d.num)}</div><h3>${esc(d.name)}</h3></div></div>
        <p>${esc(d.desc)}</p>
        <details class="acc" style="background:var(--bg2);border:none">
          <summary style="font-size:.78rem;padding:9px 12px" class="mono">${esc(LANG==="ar"?"الموضوعات":"Topics")} (${nfmt(d.topics.length)})</summary>
          <div class="acc-b" style="padding:0 12px 12px;font-size:.78rem">
            ${ul(d.topics.map(x=>esc(x)).map(s=>`<span style="color:var(--dc)">·</span> ${s}`))}</div>
        </details>
        <div class="row" style="margin-top:auto">
          <div style="flex:1"><div class="pbar"><i style="width:${pct}%"></i></div>
            <div class="small muted" style="margin-top:5px">${nfmt(ss.length)} series · ${nfmt(nLessons)} ${t("lessons")} · ${nfmt(pct)}%</div></div>
          <a class="btn sm" href="#/library/${d.id}">${t("open")} →</a>
        </div>
      </div>`;
    }).join("")}
  </div>`;
}

// ---------------- MY LEARNING ----------------
function viewMyLearning(el){
  const started = SERIES.filter(s=>seriesChapters(s.id).some(c=>STORE.progress[c.id]));
  const inProg = SERIES.filter(s=>{ const chs=seriesChapters(s.id); return chs.some(c=>STORE.progress[c.id]) && seriesPct(s.id)<100; });
  const el2 = el;
  el.innerHTML = `
  <div class="page-head"><h1 class="pt">${esc(t("myLearning"))}</h1>
  <p class="page-sub">${esc(LANG==="ar"?"سلاسلك النشطة والعلامات المرجعية والدرس التالي.":"Your active series, bookmarks and next chapter. Fully self-paced — reorder, skip, repeat.")}</p></div>
  <div class="grid g2">
    ${inProg.length? inProg.map(s=>{
      const d=DOMAINS_BY_ID[s.domain]; const chs=seriesChapters(s.id); const pct=seriesPct(s.id);
      const nextCh = chs.find(c=>!STORE.progress[c.id]);
      return `<div class="card card-p d${DOMAINS.indexOf(d)}">
        <div class="row"><span class="dom-ico">${s.ico}</span>
          <b style="flex:1">${esc(s.title)}</b>${pctRing(pct)}</div>
        <div class="pbar" style="margin:12px 0 6px"><i style="width:${pct}%"></i></div>
        <div class="row">
          <span class="small muted">${nfmt(chs.filter(c=>STORE.progress[c.id]).length)}/${nfmt(chs.length)} ${t("lessons")}</span>
          <span class="spacer"></span>
          ${nextCh?`<a class="btn sm" href="#/chapter/${nextCh.id}">▶ ${esc(t("continue"))}</a>`:`<span class="tag teal">✓ ${esc(t("completed"))}</span>`}
        </div>
      </div>`;
    }).join("") : `<div class="empty" style="grid-column:1/-1"><span class="e-ico">◈</span>
      ${esc(LANG==="ar"?"لم تبدأ أي سلسلة بعد":"You haven't started a series yet.")}
      <br><a class="btn sm" style="margin-top:10px" href="#/chapter/f1">${"▷ "+esc(t("start"))} — Foundations Ch. 1</a></div>`}
  </div>
  <div class="card card-p" style="margin-top:22px">
    <div class="toc-title">✓ ${esc(t("chapters"))} — ${esc(t("completedTag"))}</div>
    ${CHAPTERS.filter(c=>STORE.progress[c.id]).length? `<div class="chapter-list">
      ${CHAPTERS.filter(c=>STORE.progress[c.id]).map(c=>`
        <div class="ch-item"><span class="ch-num">✓</span>
        <span class="ch-tt"><b>${esc(c.title)}</b><small>${esc(SERIES_BY_ID[c.seriesId].title.split(":")[0])}</small></span>
        <a class="btn sm subtle" href="#/chapter/${c.id}">${esc(t("review"))}</a></div>`).join("")}
    </div>` : `<div class="small muted">${esc(t("noProgress"))}</div>`}
  </div>`;
}

// ---------------- UNIFIED SEARCH + COMMAND PALETTE ----------------
function searchAll(q){
  q = q.toLowerCase().trim();
  if (!q) return [];
  const res = [];
  CHAPTERS.forEach(c=>{
    if ((c.title+" "+c.summary).toLowerCase().includes(q))
      res.push({ ico:"◈", title:c.title, sub:`${t("lesson")} · ${SERIES_BY_ID[c.seriesId].title.split(":")[0]}`, nav:"chapter/"+c.id, w:3 });
  });
  SERIES.forEach(s=>{
    if ((s.title+" "+s.tagline).toLowerCase().includes(q))
      res.push({ ico:"❖", title:s.title, sub:`${t("viewSeries")} · ${(DOMAINS_BY_ID[s.domain]).name}`, nav:"series/"+s.id, w:2 });
  });
  CONCEPTS.forEach(c=>{
    if ((c.name+" "+(c.ar||"")+" "+c.short+" "+c.def).toLowerCase().includes(q))
      res.push({ ico:"◆", title:c.name, sub:`${t("graph")} · ${t("epi."+c.epistemic)}`, nav:"concept/"+c.id, w:2 });
  });
  LIBRARY.concat(STORE.resources).forEach(r=>{
    if ((r.title+" "+r.author+" "+r.desc).toLowerCase().includes(q))
      res.push({ ico:"📚", title:r.title, sub:`${t("library")} · ${r.author}`, nav:"library-res", w:1 });
  });
  Object.keys(VAULT.knownFiles).forEach(p=>{
    if (p.toLowerCase().includes(q))
      res.push({ ico:"◆", title:p.split("/").pop(), sub:t("graph")+" · vault file", nav:"vault/notes", w:1 });
  });
  DOMAINS.forEach(d=>{
    if (d.name.toLowerCase().includes(q))
      res.push({ ico:d.ico, title:d.name, sub:t("domain")+" "+d.num, nav:"library/"+d.id, w:2 });
  });
  if (typeof HIJRI_BOOK !== "undefined"){
    if (("calendar hijri al-khuza'i khuzai taqwim "+HIJRI_BOOK.titleEn).toLowerCase().includes(q))
      res.push({ ico:"🗓", title:"Calendar Lab — "+HIJRI_BOOK.titleEn.split(":")[0], sub:"research · primary source", nav:"callab/book", w:2 });
    EVIDENCE_REGISTRY.forEach(ev=>{
      if ((ev.claimEn+" "+ev.id).toLowerCase().includes(q))
        res.push({ ico:"⚖", title:ev.claimEn, sub:"evidence "+ev.id+" · p."+ev.printedPage, nav:"callab/evidence", w:1 });
    });
  }
  // nav commands
  [["dashboard","◈"],["my","❖"],["library","📚"],["library-res","◈"],["graph","◆"],["vault","◆"],["observatory","◎"],["callab","🗓"],["flashcards","⬢"],["assess","✎"],["progress","◐"],["settings","⚙"],["domains","✦"]].forEach(([r,ico])=>{
    const navLab = { dashboard:"dashboard", my:"myLearning", "library-res":"library", assess:"assessments", observatory:"observatory", callab:"calendarLab" };
    const lab = navLab[r] || r;
    if (t(lab).toLowerCase().includes(q))
      res.push({ ico, title:t(lab), sub:"page", nav:r==="my"?"my":r, w:2 });
  });
  return res.sort((a,b)=>b.w-a.w).slice(0,9);
}
function mountPalette(){
  const ov = document.createElement("div");
  ov.className = "overlay"; ov.id = "palette";
  ov.innerHTML = `<div class="modal palette">
    <input id="pal-q" placeholder="${esc(t("searchPh"))}" autocomplete="off">
    <div class="pal-res" id="pal-res"></div>
  </div>`;
  document.body.appendChild(ov);
  const inp = $("#pal-q"), resBox = $("#pal-res");
  let sel = 0, items = [];
  const renderRes = ()=>{
    items = searchAll(inp.value);
    sel = 0;
    resBox.innerHTML = items.length? items.map((r,i)=>`
      <div class="pal-item ${i===0?"sel":""}" data-i="${i}"><span class="pi-ico">${r.ico}</span>
      <span style="flex:1"><b>${esc(r.title)}</b><small>${esc(r.sub)}</small></span>
      <span class="muted small">↵</span></div>`).join("")
      : `<div class="pal-empty">${esc(t("noResults"))}</div>`;
    resBox.querySelectorAll(".pal-item").forEach(it=>{
      it.addEventListener("click", ()=>{ go(items[+it.dataset.i].nav); ov.remove(); });
      it.addEventListener("mousemove", ()=>{ sel=+it.dataset.i; mark(); });
    });
  };
  const mark = ()=> resBox.querySelectorAll(".pal-item").forEach((x,i)=>x.classList.toggle("sel", i===sel));
  inp.addEventListener("input", renderRes);
  inp.addEventListener("keydown", e=>{
    if (e.key==="ArrowDown"){ e.preventDefault(); sel=Math.min(sel+1,items.length-1); mark(); }
    else if (e.key==="ArrowUp"){ e.preventDefault(); sel=Math.max(sel-1,0); mark(); }
    else if (e.key==="Enter" && items[sel]){ go(items[sel].nav); ov.remove(); }
    else if (e.key==="Escape"){ ov.remove(); }
  });
  ov.addEventListener("click", e=>{ if (e.target===ov) ov.remove(); });
  renderRes();
  inp.focus();
}
document.addEventListener("keydown", e=>{
  if ((e.ctrlKey||e.metaKey) && e.key==="k"){ e.preventDefault(); if ($("#palette")) $("#palette").remove(); else mountPalette(); }
  else if (e.key==="Escape" && $("#palette")) $("#palette").remove();
});

// ---------------- boot ----------------
function applyTheme(){
  document.documentElement.dataset.theme = STORE.theme==="dim"?"dim":"light";
}
function retranslate(){
  // re-render current view + static chrome
  renderChrome();
  render();
}
function renderChrome(){
  // static section labels via data-i18n
  $$("[data-i18n]").forEach(n=>{ n.textContent = t(n.dataset.i18n); });
  const bn = $("#brand-name");
  if (bn){
    // keep the <small> tag child; update only the leading text node
    const tagEl = bn.querySelector("small");
    if (tagEl){ tagEl.id = "brand-tag"; tagEl.textContent = t("appTag");
      if (bn.firstChild) bn.firstChild.textContent = t("appName");
      else bn.insertBefore(document.createTextNode(t("appName")), tagEl);
    } else { bn.innerHTML = esc(t("appName")) + `<br><small id="brand-tag">${esc(t("appTag"))}</small>`; }
  }
  // nav counts badge (due flashcards) appended to flashcards nav item
  const fcNav = document.querySelector('.nav-item[href="#/flashcards"]');
  if (fcNav){
    let badge = fcNav.querySelector(".nbadge");
    if (!badge){ badge = document.createElement("span"); badge.className="nbadge"; fcNav.appendChild(badge); }
    const due = dueCards().length;
    badge.textContent = due? nfmt(due) : "";
    badge.style.display = due? "" : "none";
  }
  const nav = [
    ["dashboard","◈","dashboard"],
    ["my","❖","myLearning"],
    ["domains","✦","exploreDomains"],
    ["curriculum","🗓","monthRoadmap"],
  ];
  const nav2 = [
    ["library","📚","library"],
    ["observatory","◎","observatory"],
    ["callab","🗓","calendarLab"],
    ["graph","◆","graph"],
    ["vault","◆","vaultIntegration"],
  ];
  const nav3 = [
    ["flashcards","⬢","flashcards"],
    ["assess","✎","assessments"],
    ["progress","◐","progress"],
    ["settings","⚙","settings"],
  ];
  const item = ([r,ico,lab])=>`<a class="nav-item" data-route="${r==="my"?"my":r}" href="#/${r}"><span class="ico">${ico}</span>${esc(t(lab))}</a>`;
  $("#nav-learn").innerHTML = nav.map(item).join("");
  $("#nav-research").innerHTML = nav2.map(item).join("");
  $("#nav-system").innerHTML = nav3.map(item).join("");
  $("#nav-foot").innerHTML = (LANG==="ar"
    ?"منصة بحثية شخصية · كل البيانات محلية<br>v1.0 · الدراسات الباطنية"
    :"Personal research platform · data stays local<br>v1.0 · Esoteric Studies");
  $$(".nav-item").forEach(a=>a.setAttribute("data-route", a.getAttribute("href").replace("#/","").split("/")[0]));
}

function boot(){
  vaultLoad(); // restore vault conventions/config/mcp status before any view renders
  // theme + lang from store
  if (!localStorage.getItem("es_theme") && STORE.theme) applyTheme();
  setLang(localStorage.getItem("es_lang")||"en");
  STORE.theme = STORE.theme||"light";
  applyTheme();

  // routes
  ROUTES.dashboard = viewDashboard;
  ROUTES.library = viewLibrary;
  ROUTES.series = (el,p)=>{ viewSeries(el,p); mountPrereqMap($("#prereq-mount"), p[0]); };
  ROUTES.chapter = viewChapter;
  ROUTES.curriculum = viewCurriculum;
  ROUTES.domains = viewDomains;
  ROUTES.my = viewMyLearning;
  ROUTES["library-res"] = viewResources;
  ROUTES.graph = viewGraph;
  ROUTES.concept = viewConcept;
  ROUTES.vault = viewVault;
  ROUTES.flashcards = viewFlashcards;
  ROUTES.assess = viewAssessments;
  ROUTES.progress = viewProgress;
  ROUTES.settings = viewSettings;
  ROUTES.observatory = (el,p)=>{ viewObservatory(el,p); };
  ROUTES.callab = (el,p)=>{ viewCalendarLab(el,p); wireCalabPdf(el); };

  renderChrome();
  render();
  // palette trigger buttons
  $("#btn-search").addEventListener("click", mountPalette);
  $("#btn-search-m").addEventListener("click", mountPalette);
  $("#btn-menu").addEventListener("click", ()=>$("#sidebar").classList.toggle("open"));
  // theme toggles
  const toggleTheme = ()=>{
    STORE.theme = STORE.theme==="dim"?"light":"dim"; save(); applyTheme();
    toast(STORE.theme==="dim" ? "☾ "+t("dim") : "☀ "+t("light"));
  };
  $("#btn-theme").addEventListener("click", toggleTheme);
  $("#btn-theme-m").addEventListener("click", toggleTheme);
  document.addEventListener("click", e=>{
    if (e.target.closest("#sidebar")===null && $("#sidebar").classList.contains("open") && !e.target.closest("#btn-menu"))
      closeSidebar();
  }, true);
}
document.addEventListener("DOMContentLoaded", boot);
