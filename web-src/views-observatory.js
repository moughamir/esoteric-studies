// ============ views-observatory.js — Time, Cycles & Celestial Observatory (Preact) ============
// Framework layer: Preact + htm for STATELESS layout rendering. Interactive
// widgets (calculators) use direct DOM updates wired after mount — the
// official preact-hooks npm name is a registry placeholder and a custom
// useState adapter proved too fragile against Preact's minified internals.
// Every calculated value carries a method note — spec §7A.

var hh = window.hh || (window.hh = htm.bind(preact.h));
var ASTRO = ASTRO || makeAstroCore(window.SunCalc, window.adhan);

function obsState(){
  if (!STORE.observatory){
    STORE.observatory = { locationId:"mecca", method:"UmmAlQura", asrSchool:"standard",
      dateIso: todayYMD(), tab:"dashboard" };
  }
  return STORE.observatory;
}
function obsLoc(){
  const s = obsState();
  return ASTRO.LOCATIONS.find(l=>l.id===s.locationId) || ASTRO.LOCATIONS[0];
}
function obsDate(){
  const s = obsState();
  const [y,m,d] = s.dateIso.split("-").map(Number);
  return new Date(Date.UTC(y, m-1, d, 12, 0, 0));
}
function fmtLocal(d, tzOffset){
  if (!d || isNaN(d)) return "—";
  return new Date(d.getTime() + (tzOffset||0)*3600000).toISOString().slice(11,16);
}

function MethodNote({ m, compact }){
  if (!m) return null;
  return compact ? hh`<div class="mnote small muted">⌘ ${m.source}</div>`
    : hh`<div class="mnote card card-p">
      <div class="toc-title small">⌘ ${LANG==="ar"?"كيف حُسب هذا؟":"How was this calculated?"}</div>
      <table><tbody>
        <tr><td class="muted small">Source</td><td class="small">${m.source}</td></tr>
        <tr><td class="muted small">Basis</td><td class="small">${m.basis}</td></tr>
        ${(m.notes||[]).map(n=>hh`<tr><td class="muted small">Note</td><td class="small">${n}</td></tr>`)}
      </tbody></table></div>`;
}
function Stat({ ico, label, value, sub }){
  return hh`<div class="card card-p stat-card">
    <div class="stat-ico">${ico}</div>
    <div class="small muted">${label}</div>
    <div class="stat-val">${value}</div>
    ${sub? hh`<div class="small muted">${sub}</div>`:null}
  </div>`;
}

function ObsDashboard(){
  const s = obsState(), loc = obsLoc(), date = obsDate();
  const sun = ASTRO.sunEvents(date, loc.lat, loc.lng);
  const moon = ASTRO.moonEvents(date, loc.lat, loc.lng);
  const pt = ASTRO.prayerTimes(date, loc.lat, loc.lng, { method: s.method, asrSchool: s.asrSchool });
  const C = calendarRegistry();
  const jdn = isoToJdn(s.dateIso);
  const uaq = C.find(c=>c.id==="uaq").fromJdn(jdn);
  const heb = C.find(c=>c.id==="hebrew").fromJdn(jdn);
  const tab = C.find(c=>c.id==="hijri-tabular").fromJdn(jdn);
  const daylightH = (sun.daylightMs/3600000).toFixed(1);
  return hh`
  <div class="grid g4">
    ${Stat({ ico:"☀", label:LANG==="ar"?"الشروق":"Sunrise", value:fmtLocal(sun.sunrise, loc.tzOffset), sub:LANG==="ar"?"SunCalc":"SunCalc" })}
    ${Stat({ ico:"☾", label:LANG==="ar"?"الغروب":"Sunset", value:fmtLocal(sun.sunset, loc.tzOffset), sub:LANG==="ar"?"SunCalc":"SunCalc" })}
    ${Stat({ ico:"◐", label:LANG==="ar"?"ضوء النهار":"Daylight", value:daylightH+"h", })}
    ${Stat({ ico:"◆", label:LANG==="ar"?"القمر":"Moon", value:moon.phaseName, sub:`${Math.round(moon.fraction*100)}% · ${moon.ageDays}d` })}
    ${Stat({ ico:"Islamic", label:"Hijri (tabular)", value:`${tab.d} ${HIJRI_MONTHS[tab.m-1].split(" ")[0]} ${tab.y}` })}
    ${Stat({ ico:"UAQ", label:"Hijri (Umm al-Qura)", value:uaq? `${uaq.d} ${HIJRI_MONTHS[uaq.m-1].split(" ")[0]} ${uaq.y}` : "—" })}
    ${Stat({ ico:"✡", label:"Hebrew", value:heb? `${heb.d} ${hebrewMonthName(heb.y,heb.m)} ${heb.y}` : "—" })}
    ${Stat({ ico:"→", label:LANG==="ar"?"القِبلة":"Qibla", value:(pt? Math.round(pt.qibla)+"° N":"—"), sub:loc.name })}
  </div>

  <div class="card card-p" style="margin-top:16px">
    <div class="toc-title">☀ ${LANG==="ar"?"مسار الشمس اليوم":"Today's sun path"}</div>
    <${SunArc} sun=${sun} tz=${loc.tzOffset} />
    <table class="obs-table">
      <tbody>
        <tr><td>Solar noon</td><td>${fmtLocal(sun.solarNoon, loc.tzOffset)}</td><td>Solar midnight</td><td>${fmtLocal(sun.solarMidnight, loc.tzOffset)}</td></tr>
        <tr><td>Civil twilight</td><td>${fmtLocal(sun.civilDawn, loc.tzOffset)} – ${fmtLocal(sun.civilDusk, loc.tzOffset)}</td><td>Nautical</td><td>${fmtLocal(sun.nauticalDawn, loc.tzOffset)} – ${fmtLocal(sun.nauticalDusk, loc.tzOffset)}</td></tr>
        <tr><td>Astronomical</td><td>${fmtLocal(sun.astroDawn, loc.tzOffset)} – ${fmtLocal(sun.astroDusk, loc.tzOffset)}</td><td>Golden hour</td><td>${fmtLocal(sun.goldenHourStart, loc.tzOffset)} / ${fmtLocal(sun.goldenHourEnd, loc.tzOffset)}</td></tr>
        <tr><td>Elevation now</td><td>${sun.elevation.toFixed(1)}°</td><td>Azimuth</td><td>${sun.azimuth.toFixed(1)}°</td></tr>
      </tbody>
    </table>
    <${MethodNote} m=${sun.method} compact=${true} />
  </div>

  <div class="grid g2" style="margin-top:16px">
    <div class="card card-p">
      <div class="toc-title">☾ ${LANG==="ar"?"القمر والهلال":"Moon & crescent"}</div>
      <div class="moon-vis"><div class="moon-disc" data-illum=${moon.fraction} data-phase=${moon.phase}>
        <span>${Math.round(moon.fraction*100)}%</span></div>
        <div class="small">
          <div>${LANG==="ar"?"الشروق/الغروب":"Moonrise/set"}: <b>${moon.moonrise?fmtLocal(moon.moonrise,loc.tzOffset):"—"} / ${moon.moonset?fmtLocal(moon.moonset,loc.tzOffset):"—"}</b></div>
          <div>${LANG==="ar"?"العمر":"Age"}: <b>${moon.ageDays} ${LANG==="ar"?"يوم":"days"}</b> · ${LANG==="ar"?"الارتفاع":"Altitude"}: <b>${moon.altitude.toFixed(1)}°</b></div>
        </div>
      </div>
      <${CrescentCard} date=${date} loc=${loc} />
      <${MethodNote} m=${moon.method} compact=${true} />
    </div>
    <div class="card card-p">
      <div class="toc-title">🕋 ${LANG==="ar"?"أوقات الصلاة":"Prayer times"}</div>
      ${pt? hh`
      <table class="obs-table prayer-t">
        <tbody>
          ${[["Fajr","fajr","التجلي"],["Sunrise","sunrise","الشروق"],["Dhuhr","dhuhr","الظهر"],["Asr","asr","العصر"],["Maghrib","maghrib","المغرب"],["Isha","isha","العشاء"]]
            .map(([en,k,ar])=>hh`<tr><td>${LANG==="ar"?ar:en}</td><td><b>${fmtLocal(pt[k], loc.tzOffset)}</b></td></tr>`)}
          <tr><td class="muted">${LANG==="ar"?"منتصف الليل":"Islamic midnight"}</td><td>${fmtLocal(pt.middleOfTheNight, loc.tzOffset)}</td></tr>
          <tr><td class="muted">${LANG==="ar"?"الثلث الأخير":"Last third of night"}</td><td>${fmtLocal(pt.lastThirdOfTheNight, loc.tzOffset)}</td></tr>
        </tbody>
      </table>
      <${MethodNote} m=${pt.method} compact=${true} />`
      : hh`<p class="small muted">adhan-js unavailable.</p>`}
    </div>
  </div>`;
}

function SunArc({ sun, tz }){
  // lightweight SVG arc: sunrise→noon→sunset
  const W = 600, H = 130;
  const pts = [];
  for (let i=0;i<=24;i++){
    // sample altitude through the day
    const t = new Date(sun.sunrise.getTime() + i*(sun.sunset-sun.sunrise)/24);
    const pos = window.SunCalc.getPosition(t, 0, 0); // elevation-only shape (lat-free visual)
    pts.push(`${(i/24*W).toFixed(0)},${(H-8-pos.altitude*70).toFixed(0)}`);
  }
  return hh`<svg viewBox="0 0 ${W} ${H}" class="sun-arc" role="img" aria-label="sun path">
    <line x1="0" y1="${H-8}" x2="${W}" y2="${H-8}" stroke="var(--line)"/>
    <polyline points="${pts.join(" ")}" fill="none" stroke="var(--gold)" stroke-width="2.5"/>
  </svg>`;
}

function CrescentCard({ date, loc }){
  const c = ASTRO.crescentEstimate(date, loc.lat, loc.lng);
  return hh`<div class="sep"></div>
    <div class="toc-title small">☪ ${LANG==="ar"?"تقدير رؤية الهلال (بحثي)":"Crescent visibility estimate (research)"}</div>
    <div class="small">${c.verdict}</div>
    <div class="small muted">${LANG==="ar"?"ارتفاع القمر عند الغروب":"Moon alt at sunset"}: ${c.moonAltAtSunset}° · lag: ${c.lagMinutes==null?"—":c.lagMinutes+"min"}</div>
    <${MethodNote} m=${c.method} compact=${true} />`;
}

function ObsPrayer(){
  const s = obsState(), loc = obsLoc(), date = obsDate();
  const pt = ASTRO.prayerTimes(date, loc.lat, loc.lng, { method: s.method, asrSchool: s.asrSchool });
  if (!pt) return hh`<div class="empty">adhan-js not loaded.</div>`;
  return hh`
  <div class="grid g2">
    <div class="card card-p">
      <div class="toc-title">🕋 ${LANG==="ar"?"الإعدادات":"Calculation settings"}</div>
      <p class="small muted">${LANG==="ar"
        ?"أوقات الصلاة تقديرات محسوبة للمراجعة — ليست إعلانات رسمية؛ التواريخ الدينية تتبع الجهات الرسمية."
        :"Prayer times are calculated estimates for review — never official announcements; religious dates follow your local authority."}</p>
      <div class="sep"></div>
      <div class="small"><b>${LANG==="ar"?"الطريقة الحالية":"Current method"}:</b> ${s.method} · Asr: ${s.asrSchool==="hanafi"?"Hanafi":"Standard"}</div>
      <div class="small muted">${LANG==="ar"?"الطريقة والموقع يُغيَّران من أدوات أعلى صفحة المرصد.":"Method and location are changed via the controls at the top of the Observatory."}</div>
      <${MethodNote} m=${pt.method} />
    </div>
    <div class="card card-p">
      <div class="toc-title">⟀ ${loc.name} — ${s.dateIso}</div>
      <table class="obs-table prayer-t">
        <tbody>
          ${[["Fajr","fajr"],["Sunrise","sunrise"],["Dhuhr","dhuhr"],["Asr","asr"],["Maghrib","maghrib"],["Isha","isha"]]
            .map(([en,k])=>hh`<tr class=${pt.current===k?"pt-now":""}><td>${en}</td><td><b>${fmtLocal(pt[k], loc.tzOffset)}</b></td></tr>`)}
        </tbody>
      </table>
      <div class="sep"></div>
      <div class="small">Qibla: <b>${pt.qibla.toFixed(1)}°</b> from true north.</div>
    </div>
  </div>`;
}

function ObsPlanetary(){
  const s = obsState(), loc = obsLoc(), date = obsDate();
  const ph = ASTRO.planetaryHours(date, loc.lat, loc.lng, loc.tzOffset);
  const ico = { Saturn:"♄", Jupiter:"♃", Mars:"♂", Sun:"☉", Venus:"♀", Mercury:"☿", Moon:"☽" };
  return hh`
  <div class="card card-p">
    <div class="toc-title">⌚ ${LANG==="ar"?"الساعات الكوكبية التاريخية":"Historical planetary hours"}</div>
    <p class="small muted">${LANG==="ar"
      ?"الساعات الموسمية غير المتساوية: يُقسَّم النهار والليل كلٌّ إلى 12 ساعة. أداة بحث تاريخي في التنجيم الكلاسيكي — ليست تنبؤًا."
      :"Unequal seasonal hours: daylight and night each divide into 12. A historical research tool for classical astrology — never presented as validated prediction."}</p>
    <div class="row"><span class="tag teal">Day ruler: ${ico[ph.dayRuler]} ${ph.dayRuler}</span>
      <span class="tag blue">Night ruler: ${ico[ph.nightRuler]} ${ph.nightRuler}</span>
      <span class="small muted">day hour ${ph.dayHourLenMin}m · night hour ${ph.nightHourLenMin}m</span></div>
    <div class="grid g2" style="margin-top:12px">
      <div>
        <div class="toc-title small">☀ Day hours</div>
        <table class="obs-table"><tbody>
          ${ph.dayHours.map(h=>hh`<tr><td class="mono small">${h.n}</td><td class="small">${ico[h.ruler]} ${h.ruler}</td><td class="small">${fmtLocal(h.start,loc.tzOffset)}–${fmtLocal(h.end,loc.tzOffset)}</td></tr>`)}
        </tbody></table>
      </div>
      <div>
        <div class="toc-title small">☾ Night hours</div>
        <table class="obs-table"><tbody>
          ${ph.nightHours.map(h=>hh`<tr><td class="mono small">${h.n}</td><td class="small">${ico[h.ruler]} ${h.ruler}</td><td class="small">${fmtLocal(h.start,loc.tzOffset)}–${fmtLocal(h.end,loc.tzOffset)}</td></tr>`)}
        </tbody></table>
      </div>
    </div>
    <${MethodNote} m=${ph.method} />
  </div>`;
}

function ObsTools(){
  // stateless template; interactivity wired after mount by wireObsTools()
  return hh`
  <div class="grid g2">
    <div class="card card-p">
      <div class="toc-title">Σ ${LANG==="ar"?"حاسبة الأبجد":"Abjad calculator"}</div>
      <div class="field"><label>Arabic text</label>
        <textarea id="abj-in" rows="2" dir="rtl" placeholder="بسم الله الرحمن الرحيم"></textarea></div>
      <div class="stat-val" id="abj-out">—</div>
      <div class="small mono muted" id="abj-bd" dir="rtl"></div>
      <${MethodNote} m=${ABJAD_METHOD} compact=${true} />
    </div>
    <div class="card card-p">
      <div class="toc-title">✡ ${LANG==="ar"?"حاسبة الجيماتريا":"Gematria calculator"}</div>
      <div class="field"><label>Hebrew text</label>
        <textarea id="gem-in" rows="2" dir="rtl" placeholder="עץ חיים"></textarea></div>
      <div class="stat-val" id="gem-out">—</div>
      <div class="small mono muted" id="gem-bd" dir="rtl"></div>
      <${MethodNote} m=${GEMATRIA_METHOD} compact=${true} />
    </div>
    <div class="card card-p" style="grid-column:1/-1">
      <div class="toc-title">⇄ ${LANG==="ar"?"مقارنة التقاويم":"Calendar comparison"}</div>
      <div class="field"><label>Date (Gregorian ISO)</label>
        <input type="date" id="cmp-date" value="${todayYMD()}" /></div>
      <table class="obs-table"><thead><tr><th>Calendar</th><th>Date</th><th>Weekday</th></tr></thead>
        <tbody id="cmp-body"></tbody></table>
      <${MethodNote} m=${{source:"cal-core.js registry — each model carries its own method card (Calendar Lab)", basis:"JDN integer arithmetic", notes:["Tabular Hijri ±1–2 days vs observed crescents","Umm al-Qura matches the official civil table; religious dates may shift by announcement"]}} />
    </div>
  </div>`;
}
function wireObsTools(mount){
  const abj = mount.querySelector("#abj-in"), gem = mount.querySelector("#gem-in");
  const upd = ()=>{
    const a = abjadValue(abj.value), g = gematriaValue(gem.value);
    mount.querySelector("#abj-out").textContent = a.total? nfmt(a.total) : "—";
    mount.querySelector("#abj-bd").textContent = a.breakdown.map(b=>b.ch+"="+b.v).join(" · ");
    mount.querySelector("#gem-out").textContent = g.total? nfmt(g.total) : "—";
    mount.querySelector("#gem-bd").textContent = g.breakdown.map(b=>b.ch+"="+b.v).join(" · ");
  };
  abj.addEventListener("input", upd); gem.addEventListener("input", upd);
  const rebuildCmp = ()=>{
    const iso = mount.querySelector("#cmp-date").value;
    if (!iso) return;
    const C = calendarRegistry();
    const rows = compareDates(isoToJdn(iso), C.map(m=>({model:m, label:m.label})));
    mount.querySelector("#cmp-body").innerHTML = rows.map(r=>
      "<tr><td><b>"+esc(r.label)+"</b></td><td>"+esc(r.text)+"</td><td>"+esc(r.weekday||"—")+"</td></tr>").join("");
  };
  mount.querySelector("#cmp-date").addEventListener("change", rebuildCmp);
  rebuildCmp();
}

// ---------------- view mount (router entry) ----------------
function viewObservatory(el, params){
  const s = obsState();
  if (params[0]) s.tab = params[0];
  const tabs = [
    ["dashboard","◈ Dashboard"],["prayer","🕋 Prayer & Qibla"],
    ["planetary","⌚ Planetary hours"],["tools","⚙ Calculators"],
  ];
  el.innerHTML = `
  <div class="page-head row">
    <div style="flex:1">
      <h1 class="pt">${esc(LANG==="ar"?"مرصد الزمن والدورات":"Time, Cycles & Celestial Observatory")}</h1>
      <p class="page-sub">${esc(LANG==="ar"
        ?"كل قيمة محسوبة مع مصدرها وطريقتها. لا بيانات مفبركة؛ التقدير ≠ الإعلان الرسمي."
        :"Every calculated value shows its method and source. Nothing fabricated; an estimate is never an official announcement.")}</p>
    </div>
    <div>
      <select id="obs-loc"></select><input type="date" id="obs-date" value="${s.dateIso}">
    </div>
  </div>
  <div class="row" style="margin-bottom:16px" id="obs-tabs"></div>
  <div id="obs-mount"></div>`;
  // location + date controls (vanilla; state persists in STORE)
  const locSel = el.querySelector("#obs-loc");
  locSel.innerHTML = ASTRO.LOCATIONS.map(l=>`<option value="${l.id}" ${l.id===s.locationId?"selected":""}>${esc(l.name)}</option>`).join("");
  locSel.addEventListener("change", ()=>{ s.locationId = locSel.value; save(); viewObservatory(el, params); });
  el.querySelector("#obs-date").addEventListener("change", e=>{ s.dateIso = e.target.value || todayYMD(); save(); viewObservatory(el, params); });
  // tabs
  const tabsEl = el.querySelector("#obs-tabs");
  tabsEl.innerHTML = tabs.map(([id,l])=>`<a class="chip ${s.tab===id?"on":""}" href="#/observatory/${id}">${l}</a>`).join("");
  // Preact content
  const mount = el.querySelector("#obs-mount");
  const views = { dashboard: ObsDashboard, prayer: ObsPrayer, planetary: ObsPlanetary, tools: ObsTools };
  mount.innerHTML = "";
  preact.render(preact.h(views[s.tab]||ObsDashboard), mount);
  if (s.tab === "tools") wireObsTools(mount);
}
