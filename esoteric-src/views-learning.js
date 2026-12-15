// ============ views-learning.js: dashboard, series library, series page, curriculum ============

function pctRing(p, cls){ return `<div class="ring ${cls||""}" style="--p:${p}" role="img" aria-label="${p} percent"><span>${p>0?p:0}%</span></div>`; }

function statusTag(s){
  if (s==="live") return `<span class="tag teal">● live</span>`;
  if (s==="draft") return `<span class="tag gold">✎ draft</span>`;
  return `<span class="tag">◌ planned</span>`;
}

function chapterLine(ch, series){
  const done = STORE.progress[ch.id];
  return `<a class="ch-item" href="#/chapter/${ch.id}" style="text-decoration:none;color:inherit">
    <span class="ch-num">${String(ch.num).padStart(2,"0")}</span>
    <span class="ch-tt"><b>${esc(ch.title)}</b><small>${esc(ch.minutes)} ${t("min")} · ${esc(ch.summary)}</small></span>
    <span class="completion-dot ${done?"done":""}" title="${done?t("completedTag"):t("notStarted")}"></span>
  </a>`;
}

// ---------------- DASHBOARD ----------------
function viewDashboard(el){
  const doneCount = CHAPTERS.filter(c=>STORE.progress[c.id]).length;
  const streak = computeStreak();
  const pct = overallPct();
  // featured series = first live one not complete, else foundations
  const featured = SERIES.find(s=>s.status==="live" && seriesPct(s.id)<100) || SERIES_BY_ID["foundations"];
  // new this week: chapters from live series
  const newChs = CHAPTERS.filter(c=>c.status==="live").slice(-4).reverse();
  // continue learning
  const last = STORE.lastChapter && CHAPTERS_BY_ID[STORE.lastChapter];
  // next up: first not-done chapter in order
  const next = CHAPTERS.find(c=>!STORE.progress[c.id]);
  const cont = last && !STORE.progress[last.id] ? last : (last || next);
  const bms = Object.keys(STORE.bookmarks);
  // activity calendar last 12 weeks
  const cal = [];
  for (let i=83;i>=0;i--){
    const d = new Date(); d.setDate(d.getDate()-i);
    const k = ymd(d); const m = STORE.activeDays[k]||0;
    cal.push(`<span class="calday ${m===0?"":m<20?"l1":m<45?"l2":"l3"}" title="${k}: ${m} min"></span>`);
  }
  const totalMin = Object.values(STORE.activeDays).reduce((a,b)=>a+b,0);
  const quizN = STORE.quizAttempts.length;
  const quizAvg = quizN? Math.round(STORE.quizAttempts.reduce((a,q)=>a+q.score/q.total,0)/quizN*100) : 0;

  el.innerHTML = `
  <div class="hero">
    <div class="hero-main">
      <div class="hero-kicker">✦ ${esc(t("featuredSeries"))} · ${esc(t("monthLabel"))} ${featured.months[0]}</div>
      <h2>${esc(featured.title)}</h2>
      <p>${esc(featured.tagline)}</p>
      <div class="row">
        ${cont ? `<a class="btn" href="#/chapter/${cont.id}">▶ ${STORE.progress[cont.id]?t("resume"):t("start")} — ${esc(cont.title.length>34?cont.title.slice(0,34)+"…":cont.title)}</a>` : `<a class="btn" href="#/series/${featured.id}">${t("viewSeries")}</a>`}
        <a class="btn ghost" href="#/series/${featured.id}">${t("viewSeries")} →</a>
      </div>
      <div style="margin-top:18px" class="row">
        <span class="tag teal">${esc(DOMAINS_BY_ID[featured.domain].name)}</span>
        ${statusTag(featured.status)}
        <span class="tag">${seriesChapters(featured.id).length} ${t("lessons")}</span>
      </div>
    </div>
    <div class="newch">
      <div class="toc-title" style="margin:2px 0 4px">◈ ${esc(t("newThisWeek"))}</div>
      ${newChs.map(c=>{
        const s = SERIES_BY_ID[c.seriesId]; const d = DOMAINS_BY_ID[s.domain];
        return `<a class="newch-item" href="#/chapter/${c.id}" style="text-decoration:none">
          <span class="nc-ico ${d?"d"+DOMAINS.indexOf(d):""}" style="--dcs:var(--accent-soft);--dc:var(--accent)">${s.ico}</span>
          <span><b>${esc(c.title)}</b><small>${esc(s.title.length>30?s.title.slice(0,30)+"…":s.title)} · ${c.minutes} ${t("min")}</small></span>
        </a>`;
      }).join("")}
    </div>
  </div>

  <div class="statgrid" style="margin-bottom:26px">
    <div class="stat"><div class="s-num">${nfmt(doneCount)}<span class="muted" style="font-size:.9rem">/${nfmt(CHAPTERS.length)}</span></div><div class="s-lab">${esc(t("lessonsDone"))}</div></div>
    <div class="stat"><div class="s-num">${nfmt(pct)}%</div><div class="s-lab">${esc(t("progressPct"))}</div></div>
    <div class="stat"><div class="s-num">${nfmt(streak)}</div><div class="s-lab">${esc(t("studyStreak"))} (${t("days")})</div></div>
    <div class="stat"><div class="s-num">${nfmt(Math.round(totalMin/60))}${t("hour")}</div><div class="s-lab">${esc(t("timeStudied"))}</div></div>
    <div class="stat"><div class="s-num">${nfmt(quizAvg)}%</div><div class="s-lab">${esc(t("avgScore"))} (${nfmt(quizN)})</div></div>
  </div>

  <div class="grid g2">
    <div class="card card-p">
      <div class="toc-title">◈ ${esc(t("weeklyActivity"))}</div>
      <div class="calstrip" style="margin:10px 0 8px">${cal.join("")}</div>
      <div class="row" style="justify-content:space-between">
        <span class="small muted">${nfmt(84)} ${t("days")}</span>
        <span class="small">${nfmt(Math.round((STORE.activeDays[todayYMD()]||0)))} ${t("min")} ${esc(LANG==="ar"?"اليوم":"today")}</span>
      </div>
    </div>
    <div class="card card-p">
      <div class="toc-title">✓ ${esc(t("milestones"))}</div>
      ${[[1,"Finish your first chapter"],[3,"Complete 3 chapters"],[6,"Finish the live curriculum"],[1,"Take your first quiz"],[10,"10 journal entries"]]
        .map(([n,m])=>{
          const ok = n>=3 ? doneCount>=n : (n===1 && m.includes("quiz") ? quizN>=1 : doneCount>=1);
          return `<div class="checkline ${ok?"done":""}"><span class="cb">${ok?"✓":""}</span><span>${nfmt(n)} — ${esc(m)}</span></div>`;
        }).join("")}
    </div>
    <div class="card card-p">
      <div class="toc-title">◆ ${esc(LANG==="ar"?"الخزانة (Obsidian / OK)":"Vault (Obsidian / OK)")}</div>
      ${(VAULT.mode==="live" || VAULT.mode==="reconnect") ? `
        <div class="checkline done"><span class="cb">✓</span><span>${VAULT.mode==="live"
          ? Object.keys(VAULT.knownFiles).length+" vault files indexed — notes/tasks generate directly"
          : "Connected before — one click to reconnect this session"}</span></div>`
      : `<div class="checkline"><span class="cb"></span><span>${esc(LANG==="ar"
          ?"لم تُوصَّل الخزانة بعد — الملاحظات ستُنزَّل كملفات Markdown"
          :"Vault not connected — generated notes download as Markdown files")}</span></div>`}
      <a class="btn sm subtle" style="margin-top:10px" href="#/vault">◈ ${esc(LANG==="ar"?"فتح التكامل":"Open integration")}</a>
    </div>
    <div class="card card-p">
      <div class="toc-title">☆ ${esc(t("bookmarksT"))}</div>
      ${bms.length ? bms.slice(-3).reverse().map(id=>{
        const c = CHAPTERS_BY_ID[id];
        return c ? `<div class="checkline"><span class="cb" style="background:var(--gold);border-color:var(--gold)">★</span><span><a href="#/chapter/${id}">${esc(c.title)}</a></span></div>` : "";
      }).join("") : `<div class="small muted">${esc(t("noProgress"))}</div>`}
    </div>
  </div>`;
}

// ---------------- SERIES LIBRARY ----------------
function viewLibrary(el, params){
  const domainFilter = params[0] || null;
  const q = (el.__q||"").toLowerCase();
  const doms = DOMAINS.map(d=>({d, n:SERIES.filter(s=>s.domain===d.id).length}));
  let list = SERIES.filter(s=>{
    if (domainFilter && s.domain!==domainFilter) return false;
    if (q && !(s.title+" "+s.tagline+" "+s.desc).toLowerCase().includes(q)) return false;
    return true;
  });
  el.innerHTML = `
  <div class="page-head">
    <h1 class="pt">${esc(t("seriesLibrary"))}</h1>
    <p class="page-sub">${esc(LANG==="ar"?"سلاسل تعليمية متعددة الفصول عبر المجالات الستة":"Multi-chapter tutorial series across all six domains. Progress is tracked per chapter.")}</p>
  </div>
  <div class="searchbar" style="margin-bottom:18px"><span class="s-ico">⌕</span>
    <input id="lib-q" placeholder="${esc(t("searchPh"))}" value="${esc(el.__q||"")}">
  </div>
  <div class="row" style="margin-bottom:20px">
    <a class="chip ${!domainFilter?"on":""}" href="#/library">${esc(t("allDomains"))} (${nfmt(SERIES.length)})</a>
    ${doms.map(({d,n})=>`<a class="chip ${domainFilter===d.id?"on":""}" href="#/library/${d.id}">${esc(d.ico+" "+d.name)} (${nfmt(n)})</a>`).join("")}
  </div>
  ${list.length ? `<div class="grid g3">${list.map(s=>{
    const d = DOMAINS_BY_ID[s.domain]; const pct = seriesPct(s.id);
    const chs = seriesChapters(s.id);
    const doneChs = chs.filter(c=>STORE.progress[c.id]).length;
    const cls = "d"+DOMAINS.indexOf(d);
    return `<div class="scard d${DOMAINS.indexOf(d)}">
      <div class="sc-top">
        <span class="sc-ico">${s.ico}</span>
        <div style="flex:1"><h3>${esc(s.title)}</h3>
        <div class="row" style="margin-top:6px">${statusTag(s.status)}<span class="tag">${t("monthLabel")} ${s.months.join(", ")}</span></div></div>
      </div>
      <div class="sc-body"><p>${esc(s.tagline)}</p></div>
      <div class="sc-foot">
        <div style="flex:1"><div class="row" style="justify-content:space-between;margin-bottom:5px">
          <span class="pct">${nfmt(pct)}%</span>
          <span class="small muted">${nfmt(doneChs)}/${nfmt(chs.length||((PLANNED_CHAPTERS[s.id]||[]).length))} ${t("lessons")}</span>
        </div><div class="pbar"><i style="width:${pct}%"></i></div></div>
        <a class="btn sm" href="#/series/${s.id}">${t("open")} →</a>
      </div>
    </div>`;
  }).join("")}</div>` : `<div class="empty"><span class="e-ico">⌕</span>${esc(t("noResults"))}</div>`}`;
  $("#lib-q").addEventListener("input", e=>{
    el.__q = e.target.value;
    const v = e.target.value; const pos = e.target.selectionStart;
    viewLibrary(el, params);
    const inp = $("#lib-q"); inp.focus(); inp.setSelectionRange(pos,pos);
  });
}

// ---------------- SERIES PAGE ----------------
function viewSeries(el, params){
  const s = SERIES_BY_ID[params[0]];
  if (!s){ el.innerHTML = `<div class="empty">Series not found</div>`; return; }
  const d = DOMAINS_BY_ID[s.domain];
  const di = DOMAINS.indexOf(d);
  const chs = seriesChapters(s.id);
  const planned = PLANNED_CHAPTERS[s.id] || [];
  const pct = seriesPct(s.id);
  const doneChs = chs.filter(c=>STORE.progress[c.id]).length;
  const prereqs = s.prereqIds.map(id=>SERIES_BY_ID[id]);
  // prerequisite readiness
  const prereqOk = s.prereqIds.every(id=>seriesPct(id)>=50);
  const months = PROGRAM.filter(m=>s.months.includes(m.month));

  el.innerHTML = `
  <div class="page-head">
    <div class="crumb"><a href="#/dashboard">${esc(t("dashboard"))}</a> › <a href="#/library">${esc(t("seriesLibrary"))}</a> › <a href="#/library/${d.id}">${esc(d.name)}</a></div>
    <div class="row">
      <span class="sc-ico d${di}" style="width:52px;height:52px;font-size:1.4rem">${s.ico}</span>
      <div style="flex:1">
        <h1 class="pt">${esc(s.title)}</h1>
        <div class="row" style="margin-top:8px">${statusTag(s.status)}
          <a class="tag" href="#/library/${d.id}" style="color:var(--dc)">${esc(d.ico+" "+d.name)}</a>
          <span class="tag">${t("monthLabel")} ${s.months.join("–")}</span>
        </div>
      </div>
      ${pctRing(pct)}
    </div>
  </div>

  <div class="grid g2" style="margin-bottom:24px">
    <div class="card card-p">
      <p style="font-size:.95rem">${esc(s.desc)}</p>
      <div class="sep"></div>
      <div class="toc-title">◈ ${esc(t("objectives"))}</div>
      ${ul(s.outcomes.map(o=>`<span style="color:var(--accent)">◆</span> ${esc(o)}`))}
    </div>
    <div class="card card-p">
      <div class="toc-title">⌘ ${esc(t("prerequisites"))}</div>
      ${prereqs.length ? prereqs.map(p=>{
        const pp = seriesPct(p.id);
        return `<div class="row" style="justify-content:space-between;padding:7px 0;border-bottom:1px solid var(--line)">
          <a href="#/series/${p.id}">${esc(p.title)}</a>
          <span class="pct" style="color:${pp>=50?"var(--ok)":"var(--warn)"}">${pp>=50?"✓ ":""}${pp}%</span></div>`;
      }).join("") + `<div class="small ${prereqOk?"":"muted"}" style="margin-top:10px">${prereqOk? "✓ "+esc(LANG==="ar"?"المتطلبات مستوفاة":"Prerequisites met") : "△ "+esc(LANG==="ar"?"أكمل ٥٠٪ من المتطلبات للاستفادة الكاملة":"Complete ≥50% of prerequisites for full benefit")}</div>`
      : `<div class="small muted">${esc(LANG==="ar"?"لا متطلبات — ابدأ هنا":"No prerequisites — start here.")}</div>`}
      <div class="sep"></div>
      <div class="toc-title">◈ ${esc(t("keyConcepts"))}</div>
      <div class="row">${CONCEPTS.filter(c=>chs.some(ch=>ch.concepts.includes(c.id))).map(c=>
        `<a class="prereq-pill" href="#/concept/${c.id}">${esc((c.ar?c.ar+" · ":"")+c.name)}</a>`).join("")}</div>
      ${months.length?`<div class="sep"></div><div class="toc-title">◈ ${esc(t("deliverable"))}</div><p class="small">${esc(months[0].deliverable)}</p>`:""}
    </div>
  </div>

  <div class="card" style="margin-bottom:24px">
    <div id="prereq-mount"></div>
  </div>

  <div class="card">
    <div class="chapter-list">
      <div style="padding:14px 16px;border-bottom:1px solid var(--line)" class="row">
        <b style="flex:1">${esc(t("chapters"))} <span class="muted small">(${nfmt(doneChs)}/${nfmt(chs.length)} ${esc(t("completedTag"))})</span></b>
        ${chs.length?`<a class="btn sm" href="#/chapter/${(chs.find(c=>!STORE.progress[c.id])||chs[0]).id}">${STORE.progress[chs[0].id]?t("continue"):"▷ "+t("start")}</a>`:""}
      </div>
      ${chs.map(c=>chapterLine(c,s)).join("")}
      ${planned.map(p=>`
        <div class="ch-item" style="opacity:.55">
          <span class="ch-num">${String(p.num).padStart(2,"0")}</span>
          <span class="ch-tt"><b>${esc(p.title)}</b><small>${p.minutes} ${t("min")}</small></span>
          <span class="tag gold" title="${esc(LANG==="ar"?"قيد الكتابة":"Being written")}">✎ draft</span>
        </div>`).join("")}
    </div>
  </div>`;
}

// ---------------- PREREQ MAP (interactive node graph on series page) ----------------
function mountPrereqMap(container, focusSeriesId){
  const nodes = [], links = [];
  const reachable = new Set([focusSeriesId]);
  // collect ancestors + descendants of focus
  let frontier = [focusSeriesId];
  while (frontier.length){
    const next = [];
    frontier.forEach(sid=>{
      SERIES_BY_ID[sid].prereqIds.forEach(p=>{ if(!reachable.has(p)){reachable.add(p);next.push(p);} links.push({from:p,to:sid}); });
    });
    frontier = next;
  }
  frontier = [focusSeriesId];
  while (frontier.length){
    const next = [];
    frontier.forEach(sid=>{
      SERIES.forEach(s=>{ if(s.prereqIds.includes(sid)&&!reachable.has(s.id)){reachable.add(s.id);next.push(s.id);links.push({from:sid,to:s.id});} });
    });
    frontier = next;
  }
  reachable.forEach(sid=>nodes.push(SERIES_BY_ID[sid]));
  if (nodes.length===1){ // no prereqs nor dependents: show domain-mates lightly? just show single node
  }
  const W = container.clientWidth||700, H = Math.max(240, Math.min(420, nodes.length*90+120));
  const cx=W/2, cy=H/2;
  const ring = nodes.filter(n=>n.id!==focusSeriesId);
  nodes.forEach(n=>{
    if (n.id===focusSeriesId){ n.x=cx; n.y=cy; }
    else {
      const i = ring.indexOf(n);
      const ang = (i/ring.length)*Math.PI*2 - Math.PI/2;
      const r = Math.min(W,H)/2 - 46;
      n.x = cx + Math.cos(ang)*r; n.y = cy + Math.sin(ang)*r;
    }
  });
  let svg = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto" role="img" aria-label="series prerequisite map">
    <defs><marker id="arr" viewBox="0 0 10 10" refX="22" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0 0L10 5L0 10z" fill="var(--line2)"/></marker></defs>`;
  links.forEach(l=>{
    const a=SERIES_BY_ID[l.from], b=SERIES_BY_ID[l.to];
    const dx=b.x-a.x, dy=b.y-a.y, len=Math.hypot(dx,dy)||1;
    const ox=dx/len*21, oy=dy/len*21;
    svg += `<line x1="${a.x+ox}" y1="${a.y+oy}" x2="${b.x-ox}" y2="${b.y-oy}" stroke="var(--line2)" stroke-width="2" marker-end="url(#arr)" ${l.to===focusSeriesId||l.from===focusSeriesId?'stroke="var(--accent)" stroke-opacity=".8"':""}/>`;
  });
  nodes.forEach(n=>{
    const di = DOMAINS.indexOf(DOMAINS_BY_ID[n.domain]);
    const isFocus = n.id===focusSeriesId;
    const pct = seriesPct(n.id);
    svg += `<g class="gnode-group" data-series="${n.id}" style="cursor:pointer" transform="translate(${n.x},${n.y})">
      <circle r="${isFocus?26:20}" fill="var(--dcs,transparent)" class="d${di}" stroke="${isFocus?"var(--accent)":"var(--line2)"}" stroke-width="${isFocus?3:2}"/>
      <text y="5" text-anchor="middle" font-size="${isFocus?17:14}" fill="var(--dc)">${n.ico}</text>
      <text y="${isFocus?40:34}" text-anchor="middle" font-size="10" fill="var(--ink2)" style="font-family:var(--mono)">${esc(n.title.length>22?n.title.slice(0,22)+"…":n.title)}</text>
      <text y="${isFocus?52:46}" text-anchor="middle" font-size="9" fill="var(--accent)" style="font-family:var(--mono)">${pct}%</text>
    </g>`;
  });
  svg += "</svg>";
  container.innerHTML = `<div class="graph-wrap" style="height:auto">
    <div style="padding:10px 14px 0" class="toc-title">◈ ${esc(LANG==="ar"?"خريطة المتطلبات التفاعلية — انقر عقدة للانتقال":"Interactive prerequisite map — click a node")}</div>
    ${svg}
    <div class="graph-legend"><span><span class="gleg-dot" style="background:var(--accent)"></span>${esc(LANG==="ar"?"هذه السلسلة":"this series")}</span>
    <span><span class="gleg-dot" style="background:var(--line2)"></span>${esc(LANG==="ar"?"سلسلة مرتبطة":"linked series")}</span>
    <span class="spacer"></span><span class="small muted">${esc(LANG==="ar"?"السهم يعني \"متطلب لـ\"":"arrow = prerequisite of")}</span></div>
  </div>`;
  container.querySelectorAll("[data-series]").forEach(g=>{
    g.addEventListener("click", ()=>go("series/"+g.dataset.series));
  });
}

// ---------------- CURRICULUM (12-month roadmap) ----------------
function viewCurriculum(el, params){
  const phases = [...new Set(PROGRAM.map(m=>m.phase))];
  el.innerHTML = `
  <div class="page-head">
    <h1 class="pt">${esc(t("monthRoadmap"))}</h1>
    <p class="page-sub">${esc(LANG==="ar"?"برنامج اثني عشر شهرًا: المنهجية أولًا، ثم التراث الإسلامي، ثم الدراسة المقارنة، ثم العلم والتقنية، وأخيرًا التركيب."
      :"Twelve months: methodology first, then the Islamic tradition, then comparative esotericism, then science and technology, and finally synthesis. Self-paced — reorder, skip, repeat freely.")}</p>
  </div>
  ${phases.map(ph=>`
    <div style="margin-bottom:30px">
      <div class="toc-title" style="font-size:.74rem;color:var(--accent)">◆ ${esc(ph)}</div>
      <div class="grid g2">
      ${PROGRAM.filter(m=>m.phase===ph).map(m=>{
        const d = DOMAINS_BY_ID[m.domain];
        const s = SERIES_BY_ID[m.seriesId];
        const pct = seriesPct(m.seriesId);
        const started = CHAPTERS.some(c=>c.seriesId===m.seriesId);
        return `<div class="card card-p d${DOMAINS.indexOf(d)}" style="border-top:3px solid var(--dc)">
          <div class="row">
            <span class="dom-ico" style="width:38px;height:38px;font-size:1rem">${esc(t("monthLabel")==="الشهر"?"٠":"M")+nfmt(m.month)}</span>
            <div style="flex:1">
              <h3 style="font-size:1rem">${esc(m.title)}</h3>
              <div class="row" style="margin-top:5px"><a class="tag" href="#/library/${d.id}" style="color:var(--dc)">${esc(d.ico+" "+d.name)}</a></div>
            </div>
            ${pctRing(pct)}
          </div>
          <div class="small" style="margin-top:10px"><b class="mono" style="font-size:.68rem;letter-spacing:.1em;color:var(--ink3)">OBJECTIVES</b></div>
          ${ul(m.objectives.map(o=>`<span class="small">${esc(o)}</span>`))}
          <div class="sep" style="margin:12px 0"></div>
          <div class="small"><b class="mono" style="font-size:.68rem;letter-spacing:.1em;color:var(--gold)">◈ ${esc(t("deliverable"))}</b><br>${esc(m.deliverable)}</div>
          <div class="row" style="margin-top:14px">
            <a class="btn sm" href="#/series/${m.seriesId}">${esc(s? s.title.split(":")[0] : t("open"))} →</a>
            ${started?`<span class="tag teal">${t("inProgress")} ${pct}%</span>`:`<span class="tag">${t("planned")}</span>`}
          </div>
        </div>`;
      }).join("")}
      </div>
    </div>`).join("")}`;
}
