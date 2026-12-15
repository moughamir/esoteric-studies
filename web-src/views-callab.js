// ============ views-callab.js — Historical Calendar Laboratory (Preact) ============
// Research environment for testing al-Khuza'i's hypothesis per spec §9.
// Core principles enforced by the UI itself:
//  - the author's model is labeled a hypothesis everywhere
//  - evidence statuses are visible and changeable with notes
//  - the comparison engine shows each model's method card
//  - no "theological verdicts"; contradictions get logged, not resolved

var hh = window.hh || (window.hh = htm.bind(preact.h));

function calabState(){
  if (!STORE.calab) STORE.calab = {
    tab: "book",
    // al-Khuza'i model configuration (research parameters — spec §9E)
    alk: { cycleYears: 19, intercalYears: [3,6,9,12,14,17,19], epochJdn: JDN_ISLAMIC_EPOCH, dayBoundary: "sunset" },
    compareIso: "0632-06-08", // Prophet's death, conventional date
    evidence: {}, // EV-id -> { status?, note? } overrides
  };
  return STORE.calab;
}
function alkModel(){
  const st = calabState();
  return makeAlKhuzaModel({
    cycleYears: st.alk.cycleYears,
    intercalYears: st.alk.intercalYears.slice(),
    epochJdn: st.alk.epochJdn,
    dayBoundary: st.alk.dayBoundary,
  });
}
function evStatus(ev){
  const st = calabState();
  const o = st.evidence[ev.id];
  return (o && o.status) || ev.status || "unreviewed";
}
const STATUS_LABEL = {
  "unreviewed":["◌ Unreviewed",""],
  "under-investigation":["◐ Under investigation","blue"],
  "partially-corroborated":["◑ Partially corroborated","gold"],
  "contradicted-by-evidence":["✗ Contradicted by evidence","rose"],
  "independently-reproduced":["✓ Independently reproduced","teal"],
  "peer-reviewed":["✓✓ Peer-reviewed","teal"],
  "unresolved":["? Unresolved",""],
};

// ---------------- tabs ----------------
function viewCalendarLab(el, params){
  const st = calabState();
  if (params[0]) st.tab = params[0];
  el.__params = params;
  const tabs = [
    ["book","📖 Book & TOC"],["evidence","⚖ Evidence registry"],
    ["compare","⇄ Model comparison"],["model","⚙ Al-Khuza'i model"],["export","⇩ Export"],
  ];
  el.innerHTML = `
  <div class="page-head row">
    <div style="flex:1">
      <h1 class="pt">${esc(LANG==="ar"?"مختبر التقويم التاريخي":"Historical Calendar Laboratory")}</h1>
      <p class="page-sub">${esc(LANG==="ar"
        ?"بيئة بحثية لاختبار فرضية «التقويم الإلهي الهجري» للخزعلي كفرضية قابلة للفحص — لا إصدار أحكام."
        :"A research environment for testing al-Khuza'i's 'Divine Hijri Calendar' as a falsifiable hypothesis — never a verdict generator.")}</p>
    </div>
    <span class="tag gold">hypothesis — under investigation</span>
  </div>
  <div class="row" style="margin-bottom:16px">
    ${tabs.map(([id,l])=>`<a class="chip ${st.tab===id?"on":""}" href="#/callab/${id}">${l}</a>`).join("")}
  </div>
  <div id="calab-mount"></div>`;
  const mount = el.querySelector("#calab-mount");
  const views = { book: CalabBook, evidence: CalabEvidence, compare: CalabCompare, model: CalabModel, export: CalabExport };
  mount.innerHTML = "";
  preact.render(preact.h(views[st.tab]||CalabBook), mount);
  // per-tab interactivity (direct DOM — reliable after mount)
  wireCalabPdf(el);
  if (st.tab === "evidence") wireCalabEvidence(el, mount);
  if (st.tab === "compare"){
    mount.querySelector("#cmp-date").addEventListener("change", e=>{
      calabState().compareIso = e.target.value; save(); viewCalendarLab(el, params);
    });
  }
  if (st.tab === "model"){
    mount.querySelector("#alk-years").addEventListener("blur", e=>{
      const v = e.target.value.split(",").map(x=>parseInt(x.trim())).filter(x=>x>=1&&x<=19);
      if (v.length){ calabState().alk.intercalYears = [...new Set(v)].sort((a,b)=>a-b); save(); viewCalendarLab(el, params); }
    });
  }
}

// ---------------- 1. Book & TOC ----------------
function CalabBook(){
  const b = HIJRI_BOOK;
  return hh`
  <div class="grid g2">
    <div class="card card-p">
      <div class="toc-title">📖 ${LANG==="ar"?"المصدر الأساسي":"Primary source"}</div>
      <div dir="rtl" style="text-align:start;font-size:1.05rem;line-height:1.9">
        <b>${b.titleAr}</b><br/>
        <span class="muted">${b.subtitleAr}</span>
      </div>
      <div style="margin-top:8px"><b>${b.titleEn}</b><br/><span class="muted">${b.subtitleEn}</span></div>
      <div class="sep"></div>
      <table class="obs-table"><tbody>
        <tr><td class="muted">Author</td><td>${b.author}</td></tr>
        <tr><td class="muted">Edition</td><td>${b.edition}</td></tr>
        <tr><td class="muted">Published</td><td>${b.published}</td></tr>
        <tr><td class="muted">Language</td><td>${b.language} · ${b.pages} pages</td></tr>
        <tr><td class="muted">Evidence claim</td><td>${b.advertisedEvidenceCount}</td></tr>
      </tbody></table>
      <div class="sep"></div>
      <div class="small" style="border-inline-start:3px solid var(--gold);padding-inline-start:10px">
        <b>${LANG==="ar"?"شرط الإسناد":"Attribution condition"} (p. 2):</b> ${b.attributionCondition}
      </div>
      <p class="small muted">${LANG==="ar"
        ?"يُخزَّن ملف PDF الخاص بك محليًا للاستخدام البحثي؛ لا يُعاد نشر الكتاب كاملًا من هذه المنصة."
        :"Your private PDF copy stays local for research; this platform does not republish the complete book."}</p>
      <div class="row">
        <button class="btn sm" id="pdf-open-btn">📕 ${LANG==="ar"?"افتح ملف PDF الخاص بك":"Open your PDF copy"}</button>
        <input type="file" id="pdf-file" accept="application/pdf" hidden />
      </div>
    </div>
    <div class="card card-p">
      <div class="toc-title">⊕ ${LANG==="ar"?"فرضية المؤلف (ملخص)":"The author's hypothesis"}</div>
      <ul class="small">${b.hypothesisSummary.claims.map(c=>hh`<li style="margin:6px 0">${c}</li>`)}</ul>
      <div class="sep"></div>
      <div class="small"><b>Model rules:</b> ${b.hypothesisSummary.rulesPages}</div>
      <div class="small muted" style="margin-top:6px">${b.hypothesisSummary.status}</div>
      <div class="sep"></div>
      <div class="toc-title small">? ${LANG==="ar"?"أسئلة بحثية مزروعة":"Seeded research questions"}</div>
      <ul class="small">${HIJRI_RESEARCH_QUESTIONS.map(q=>hh`<li style="margin:6px 0">${q}</li>`)}</ul>
    </div>
  </div>
  <div class="card card-p" style="margin-top:16px">
    <div class="toc-title">☰ ${LANG==="ar"?"فهرس الكتاب (من الكتاب نفسه)":"Book TOC (from the book's own contents pages)"}</div>
    <div class="calab-toc">
      ${HIJRI_TOC.map(ch=>hh`
        <div class="toc-row">
          <details class="acc" style="background:var(--bg2);border:none">
            <summary class="mono" style="font-size:.8rem;padding:9px 12px">
              ${ch.n===0?"◆":"Ch "+ch.n} · ${ch.titleEn} <span class="muted small">— p.${ch.printedPage}</span>
            </summary>
            <div class="toc-detail" style="padding:0 12px 12px">
              <div dir="rtl" class="small">${ch.titleAr}</div>
              ${(ch.subs||[]).length? hh`<ul class="small muted">
                ${ch.subs.map(s2=>hh`<li style="margin:4px 0">${s2.titleEn} <span class="small">— p.${s2.printedPage}</span></li>`)}
              </ul>`:null}
              ${ch.evidence? hh`<span class="tag gold">${ch.evidence} numbered evidence items begin in this chapter</span>`:null}
            </div>
          </details>
        </div>`)}
    </div>
  </div>`;
}

function PdfModal(){
  const openPdf = ()=>{ document.getElementById("pdf-file").click(); };
  const onFile = (e)=>{
    const f = e.target.files[0]; if (!f) return;
    const url = URL.createObjectURL(f);
    const w = window.open("", "_blank");
    if (w){ w.document.write(`<title>${f.name} — private copy</title>
      <iframe src="${url}" style="width:100vw;height:100vh;border:0"></iframe>`);
      w.document.close();
      toast(LANG==="ar"?"فُتح ملف PDF في تبويب جديد (نسختك الخاصة)":"PDF opened in a new tab (your private copy)");
    } else {
      toast(LANG==="ar"?"المتصفح منع النافذة المنبثقة":"Popup blocked — allow popups to open the PDF");
    }
  };
  return hh`<button hidden id="pdf-open-hidden"></button>`;
}
// wire the PDF open button at mount time (called from viewCalendarLab)
function wireCalabPdf(el){
  const btn = el.querySelector("#pdf-open-btn");
  const inp = el.querySelector("#pdf-file");
  if (!btn || !inp || btn.__wired) return;
  btn.__wired = true;
  btn.addEventListener("click", ()=>inp.click());
  inp.addEventListener("change", e=>{
    const f = e.target.files[0]; if (!f) return;
    const url = URL.createObjectURL(f);
    const w = window.open("", "_blank");
    if (w){
      w.document.write(`<title>${f.name} — private copy</title><iframe src="${url}" style="width:100vw;height:100vh;border:0"></iframe>`);
      w.document.close();
      toast(LANG==="ar"?"فُتح الملف (نسختك الخاصة، محليًا)":"Opened (your private local copy)");
    } else toast(LANG==="ar"?"المتصفح منع النافذة":"Popup blocked — allow popups for the PDF viewer");
  });
}

// ---------------- 2. Evidence registry ----------------
function CalabEvidence(){
  const st = calabState();
  const filter = st.evFilter || "all";
  // filter changes go through wireCalabEvidence() → viewCalendarLab re-entry.
  const cats = [["all","All"],["astronomical-event","Astronomical"],["papyri","Papyri"],["inscription","Inscriptions"],["hadith-report","Hadith reports"],["quranic-interpretation","Tafsir"],["historical-chronicle","Chronicles"],["numerical-symbolism","Numerical"]];
  const list = EVIDENCE_REGISTRY.filter(ev=>filter==="all"||ev.cat===filter);
  return hh`
  <div class="card card-p">
    <div class="toc-title">⚖ ${LANG==="ar"?"سجل الأدلة":"Evidence registry"}
      <span class="small muted">— ${LANG==="ar"?"عيّنة من دليل الفصل 18 مع صفحاته؛ الحالة قابلة للتغيير مع تدوين"
        :"a sample of chapter 18's evidence sequence with printed page refs; statuses change with notes"}</span></div>
    <div class="row" id="ev-filters">${cats.map(([id,l])=>hh`<button class="chip ${filter===id?"on":""}" data-evf="${id}">${l}</button>`)}</div>
    <p class="small muted" style="margin-top:10px">${LANG==="ar"
      ?"«أكثر من 124 دليلًا» هي دعوى المؤلف؛ لا تمثل هذه المنصة أيًّا منها كدليل مستقل مُثبَت. الأدلة المتكررة أو المترابطة لا تُعدّ براهين مستقلة."
      :"The '124+ evidences' is the author's claim; this platform represents none of them as independently validated. Correlated or repeated items are not counted as separate proofs."}</p>
    <div class="calab-ev">
      ${list.map(ev=>{
        const s = STATUS_LABEL[evStatus(ev)] || ["?",""];
        const userNote = (st.evidence[ev.id]||{}).note || "";
        return hh`<div class="ev-card card card-p">
        <div class="row">
          <b class="mono">${ev.id}</b>
          <span class="tag ${s[1]}">${s[0]}</span>
          <span class="tag">${ev.cat}</span>
          <span class="spacer"></span>
          <span class="small muted">${LANG==="ar"?"ص":"p."} ${ev.printedPage}${ev.testable?" · testable":""}</span>
        </div>
        <div dir="rtl" class="small" style="margin:8px 0">${ev.claimAr}</div>
        <div class="small"><b>${ev.claimEn}</b></div>
        <div class="small muted">${LANG==="ar"?"استخدام المؤلف":"Author's use"}: ${ev.authorUse}</div>
        <div class="small">${LANG==="ar"?"الفحص المستقل":"Independent check"}: ${ev.independentCheck}</div>
        ${ev.note? hh`<div class="small" style="border-inline-start:3px solid var(--accent);padding-inline-start:10px;margin-top:6px">${ev.note}</div>`:null}
        <div class="row" style="margin-top:10px">
          <select data-evstat="${ev.id}">
            ${RESEARCH_STATUSES.map(rs=>hh`<option value=${rs} selected=${evStatus(ev)===rs}>${(STATUS_LABEL[rs]||[rs])[0]}</option>`)}
          </select>
          <input class="small" placeholder="${LANG==="ar"?"تدوينة بحثية…":"research note…"}" data-evnote="${ev.id}" value="${userNote}" />
        </div>
      </div>`;})}
    </div>
  </div>`;
}
function wireCalabEvidence(el, mount){
  mount.querySelectorAll("[data-evf]").forEach(b=>b.addEventListener("click", ()=>{
    calabState().evFilter = b.dataset.evf; save();
    const tabs = mount.querySelectorAll("#ev-filters .chip");
    tabs.forEach(x=>x.classList.toggle("on", x.dataset.evf===b.dataset.evf));
    viewCalendarLab(el, el.__params||[]);
  }));
  mount.querySelectorAll("[data-evstat]").forEach(s2=>s2.addEventListener("change", ()=>{
    const st = calabState();
    st.evidence[s2.dataset.evstat] = Object.assign(st.evidence[s2.dataset.evstat]||{}, {status: s2.value});
    save(); toast(t("saved"));
  }));
  mount.querySelectorAll("[data-evnote]").forEach(inp=>inp.addEventListener("blur", ()=>{
    const st = calabState();
    st.evidence[inp.dataset.evnote] = Object.assign(st.evidence[inp.dataset.evnote]||{}, {note: inp.value});
    save();
  }));
}

// ---------------- 3. Model comparison ----------------
function CalabCompare(){
  const st = calabState();
  const C = calendarRegistry();
  const alk = alkModel();
  const models = C.filter(m=>m.id!=="alkhuza").concat([alkRegistry(alk)]);
  const jdn = isoToJdn(st.compareIso);
  const rows = compareDates(jdn, models.map(m=>({model:m, label:m.label})));
  const events = [
    ["0624-03-13","Battle of Badr (conventional 17 Ramadan 2 AH)"],
    ["0632-06-08","Death of the Prophet (conventional 12 Rabi' I, 11 AH)"],
    ["0657-07-26","Siffin (summer 657 CE)"],
    ["0680-10-10","Karbala (conventional 10 Muharram 61 AH)"],
  ];
  const evRows = events.map(([iso,label])=>{
    const j = isoToJdn(iso);
    const t = tabularHijriFromJdn(j);
    const u = uaqFromJdn(j);
    const a = alk.fromJdn(j);
    return { iso, label, t, u, a };
  });
  return hh`
  <div class="card card-p">
    <div class="toc-title">⇄ ${LANG==="ar"?"مقارنة نماذج التقويم":"Calendar model comparison"}</div>
    <div class="field"><label>${LANG==="ar"?"التاريخ الميلادي":"Gregorian date (ISO)"}</label>
      <input type="date" id="cmp-date" value="${st.compareIso}" /></div>
    <table class="obs-table" style="margin-top:12px"><thead><tr><th>${LANG==="ar"?"النموذج":"Model"}</th><th>${LANG==="ar"?"التاريخ":"Date"}</th><th>Weekday</th></tr></thead>
      <tbody id="cmp-body">${rows.map((r,i)=>hh`
        <tr class=${models[i].id==="alkhuza"?"row-alkhuza":""}>
          <td><b>${r.label}</b>${models[i].id==="alkhuza"?hh`<span class="tag gold small">hypothesis</span>`:null}</td>
          <td>${r.text}</td><td>${r.weekday||"—"}</td></tr>`)}
      </tbody></table>
    <details style="margin-top:12px"><summary class="small mono">▸ ${LANG==="ar"?"بطاقات منهج كل نموذج":"Each model's method card"}</summary>
      <div class="grid g2" style="margin-top:10px">${models.map(m=>hh`
        <div class="card card-p"><div class="toc-title small">${m.label}</div>
          <div class="small"><b>Source:</b> ${m.method.source}</div>
          <div class="small"><b>Basis:</b> ${m.method.basis}</div>
          <div class="small"><b>Accuracy:</b> ${m.method.accuracy}</div>
          <ul class="small muted">${(m.method.limitations||[]).map(l=>hh`<li>${l}</li>`)}</ul>
        </div>`)}
      </div>
    </details>
  </div>
  <div class="card card-p" style="margin-top:16px">
    <div class="toc-title">◈ ${LANG==="ar"?"أحداث اختبار مؤرَّخة":"Dated test events"}
      <span class="small muted">— ${LANG==="ar"?"قارن كل حدث عبر النماذج دون تركيب رجعي للمعاملات"
        :"compare each across models; no retrospective parameter fitting"}</span></div>
    <table class="obs-table"><thead><tr><th>Event</th><th>Tabular</th><th>Umm al-Qura</th><th>Al-Khuza'i*</th></tr></thead>
      <tbody>${evRows.map(e2=>hh`<tr>
          <td class="small">${e2.label}<br/><span class="mono small muted">${e2.iso}</span></td>
          <td class="small">${e2.t.d} ${HIJRI_MONTHS[e2.t.m-1].slice(0,8)} ${e2.t.y}</td>
          <td class="small">${e2.u? e2.u.d+" "+HIJRI_MONTHS[e2.u.m-1].slice(0,8)+" "+e2.u.y : "—"}</td>
          <td class="small">${e2.a? e2.a.d+" "+alk.monthNames(e2.a.y)[e2.a.m-1].slice(0,8)+" "+e2.a.y+"*" : "—"}</td>
        </tr>`)}
      </tbody></table>
    <p class="small muted">${LANG==="ar"
      ?"* نموذج الخزعلي فرضية قابلة للتكوين — لا يعني التطابق التاريخي إثباتًا، ولا يُعدّ حدثٌ موافقٌ للتنبؤ دليلًا على أصله الإلهي."
      :"* The al-Khuza'i model is a configurable hypothesis. A match does not prove the hypothesis, and an event fitting a predicted date is not evidence of divine origin."}</p>
  </div>`;
}

// ---------------- 4. Model configuration ----------------
function CalabModel(){
  const st = calabState();
  const alk = alkModel();
  const patterns = [
    ["author-default (3,6,9,12,14,17,19)",[3,6,9,12,14,17,19]],
    ["Metonic classical (3,6,8,11,14,17,19)",[3,6,8,11,14,17,19]],
    ["tritos-adjusted (2,5,8,11,14,17,19)",[2,5,8,11,14,17,19]],
  ];
  let days = 0, leaps = 0;
  for (let y=1; y<=st.alk.cycleYears; y++){ days += alk.yearLen(y); if (alk.isLeap(y)) leaps++; }
  const lunations = days / 29.530589;
  const cycleInfo = { days, leaps, lunations: lunations.toFixed(1), driftPerCycle: (lunations-235).toFixed(2) };
  return hh`
  <div class="grid g2">
    <div class="card card-p">
      <div class="toc-title">⚙ ${LANG==="ar"?"تهيئة نموذج الخزعلي":"Al-Khuza'i model configuration"}</div>
      <p class="small muted">${LANG==="ar"
        ?"كل معامل بحثي مكشوف: يعرض الكتاب بدائل لسنوات الكبس؛ لا نصحّحها بصمت إلى نموذج ميتوني تقليدي."
        :"Every parameter is an exposed research knob: the book presents alternative intercalation placements; we never silently correct them to a conventional Metonic calendar."}</p>
      <div class="field"><label>Intercalation years (comma list within the ${st.alk.cycleYears}-year frame)</label>
        <input id="alk-years" value="${st.alk.intercalYears.join(",")}" /></div>
      <div class="sep"></div>
      <div class="toc-title small">◈ ${LANG==="ar"?"خصائص الدورة المحسوبة":"Computed cycle properties"}</div>
      <table class="obs-table"><tbody>
        <tr><td>${LANG==="ar"?"أيام الدورة":"Cycle length"}</td><td><b>${cycleInfo.days}</b> days</td></tr>
        <tr><td>Intercations per cycle</td><td><b>${cycleInfo.leaps}</b> (author's frame: 7)</td></tr>
        <tr><td>Implied lunations</td><td>${cycleInfo.lunations} (Metonic: 235)</td></tr>
        <tr><td>${LANG==="ar"?"انحراف عن ميتون":"Drift vs Metonic"}</td><td>${cycleInfo.driftPerCycle} lunations/cycle</td></tr>
      </tbody></table>
      <${MethodNote} m=${alk.method} />
    </div>
    <div class="card card-p">
      <div class="toc-title">⊙ ${LANG==="ar"?"حدود قابلية الاختبار":"Falsifiability boundaries"}</div>
      <ul class="small">
        <li>${LANG==="ar"?"تُختبَر الفرضية بأحداث مؤرَّخة مستقلة (برديات، نقوش، خسوف وكسوف قابلة لإعادة الحساب)."
          :"The hypothesis is tested against independently dated events (papyri, inscriptions, astronomically recomputable eclipses)."}</li>
        <li>${LANG==="ar"?"يُمنع ضبط المعاملات لتلائم الأحداث — أي ملاءمة رجعية تُدوَّن كتحيّز."
          :"Parameters must never be tuned to fit events — retrospective fitting is logged as bias."}</li>
        <li>${LANG==="ar"?"التطابق الحسابي ليس دليل سلطة دينية أو أصالة إلهية."
          :"Astronomical correspondence is not proof of religious authority or divine origin."}</li>
        <li>${LANG==="ar"?"المختبر لا يصدر أحكامًا فقهية ولا يبطل عبادة أحد."
          :"The laboratory issues no religious rulings and never declares anyone's worship invalid."}</li>
      </ul>
      <div class="sep"></div>
      <div class="toc-title small">⚙ ${LANG==="ar"?"تكامل الخزانة":"Vault integration"}</div>
      <p class="small muted">${LANG==="ar"
        ?"يُصدَّر سجل الأدلة والملاحظات كملف Markdown إلى خزانتك بضغطة واحدة (تبويب التصدير)."
        :"Export the evidence registry with your notes as Markdown into your vault (Export tab)."}</p>
    </div>
  </div>`;
}

// ---------------- 5. Export ----------------
function CalabExport(){
  const st = calabState();
  const buildMd = ()=>{
    const b = HIJRI_BOOK;
    const L = [];
    L.push(`# Calendar Lab — evidence registry export`);
    L.push(``);
    L.push(`_Generated ${todayYMD()} by the Esoteric Studies Calendar Laboratory._`);
    L.push(``);
    L.push(`**Primary source:** ${b.titleEn} — ${b.author}, ${b.edition}.`);
    L.push(`**Attribution condition (book p.2):** ${b.attributionCondition}`);
    L.push(``);
    L.push(`> The "124+ evidences" is the author's claim. This registry is a research sample with statuses; nothing here is represented as validated proof.`);
    L.push(``);
    L.push(`## Model configuration under test`);
    L.push(``);
    L.push(`- Intercalation years (cycle frame): ${st.alk.intercalYears.join(", ")}`);
    L.push(`- Epoch JDN: ${st.alk.epochJdn}`);
    L.push(`- Compare date: ${st.compareIso}`);
    L.push(``);
    L.push(`## Evidence items`);
    L.push(``);
    EVIDENCE_REGISTRY.forEach(ev=>{
      const s = evStatus(ev);
      L.push(`### ${ev.id} — ${ev.claimEn} (book p.${ev.printedPage})`);
      L.push(`- **Author's use:** ${ev.authorUse}`);
      L.push(`- **Independent check:** ${ev.independentCheck}`);
      L.push(`- **Category:** ${ev.cat}`);
      L.push(`- **Research status:** ${s}`);
      if ((st.evidence[ev.id]||{}).note) L.push(`- **My note:** ${st.evidence[ev.id].note}`);
      if (ev.note) L.push(`- **Platform note:** ${ev.note}`);
      L.push(``);
    });
    L.push(`## Research questions`);
    L.push(``);
    HIJRI_RESEARCH_QUESTIONS.forEach(q=>L.push(`- [ ] ${q} [esoteric:calendar-lab]`));
    L.push(``);
    return L.join("\n");
  };
  const doExport = async ()=>{
    const gen = { filename:`calendar-lab-${todayYMD()}.md`, content: buildMd() };
    const res = await vaultWriteGenerated(gen, { subfolder:"notesFolder", backup:true, mode:"skip-if-exists" });
    toast(res.status==="downloaded"? "⇧ Markdown downloaded — drop into your vault" : `✓ ${res.status}: ${res.path}`);
  };
  return hh`
  <div class="card card-p">
    <div class="toc-title">⇩ ${LANG==="ar"?"تصدير إلى الخزانة":"Export to vault"}</div>
    <p class="small muted">${LANG==="ar"
      ?"سجل الأدلة بحالاتك وملاحظاتك + أسئلة بحثية كمهام — باتفاقيات خزانتك."
      :"The evidence registry with your statuses and notes + research questions as tasks — in your vault's conventions."}</p>
    <details><summary class="small mono">▸ ${LANG==="ar"?"معاينة":"Preview"}</summary>
      <pre class="mono small" style="white-space:pre-wrap;background:var(--bg2);padding:12px;border-radius:8px;max-height:340px;overflow:auto">${buildMd()}</pre>
    </details>
    <div class="row" style="margin-top:12px">
      <button class="btn" onClick=${doExport}>⇩ ${LANG==="ar"?"حفظ في الخزانة / تنزيل":"Save to vault / download"}</button>
    </div>
  </div>`;
}
