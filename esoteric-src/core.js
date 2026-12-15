// ============ core.js: store, router, helpers, celebration ============

// ---- persistent store (localStorage) ----
const STORE_KEY = "esoteric_platform_v1";
const STORE = (() => {
  let data = null;
  try { data = JSON.parse(localStorage.getItem(STORE_KEY) || "null"); } catch(e){ data = null; }
  if (!data) data = {};
  const defaults = {
    progress: {},        // chapterId -> {completed:bool, at:iso, scrollMax:number}
    bookmarks: {},       // chapterId -> true
    notes: [],           // {id, chapterId?, title, body, tags[], at}
    journal: [],         // {id, kind, date, title, body, tags[], at}
    comments: {},        // chapterId -> [{id, name, text, at}]
    resources: [],       // user-added, same schema as LIBRARY
    resStatus: {},       // libId -> {status, rating}  (overrides for seed)
    flash: {},           // cardId -> {due:epochDays, interval, reps, lapses}
    quizAttempts: [],    // {id, chapterId, score, total, at}
    sessions: [],        // study sessions {date:ymd, minutes}
    activeDays: {},      // ymd -> minutes (activity calendar)
    lastChapter: null,   // chapterId
    streakDates: [],     // ymds with any completion
    edges: [],           // user-added graph edges
    goals: { weeklyMinutes: 420 },
    theme: "light",
  };
  for (const k in defaults) if (data[k] === undefined) data[k] = defaults[k];
  data.__save = () => { localStorage.setItem(STORE_KEY, JSON.stringify(data)); };
  return data;
})();
function save(){ STORE.__save(); }

// ---- utils ----
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
function ymd(d){ return new Date(d||Date.now()).toISOString().slice(0,10); }
function todayYMD(){ return ymd(); }
function epochDays(){ return Math.floor(Date.now()/86400000); }
function logSession(mins){
  const k = todayYMD();
  STORE.activeDays[k] = (STORE.activeDays[k]||0) + mins;
  save();
}
function computeStreak(){
  // consecutive days ending today/yesterday with any activity
  const days = new Set(Object.keys(STORE.activeDays).filter(d=>STORE.activeDays[d]>0));
  let streak = 0; let d = new Date();
  if (!days.has(ymd(d))) { d.setDate(d.getDate()-1); }
  while (days.has(ymd(d))) { streak++; d.setDate(d.getDate()-1); }
  return streak;
}
function toast(msg){
  const el = document.createElement("div");
  el.className = "toast"; el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(()=>el.remove(), 2200);
}

// ---- celebration: gold tick + confetti + soft chime (WebAudio, no assets) ----
function playChime(){
  try {
    const ctx = new (window.AudioContext||window.webkitAudioContext)();
    const now = ctx.currentTime;
    // a soft two-note chime (major third), sine with gentle envelope
    [[523.25, 0.0], [659.25, 0.12], [783.99, 0.24]].forEach(([f, off]) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sine"; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, now+off);
      g.gain.exponentialRampToValueAtTime(0.12, now+off+0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, now+off+0.9);
      o.connect(g); g.connect(ctx.destination);
      o.start(now+off); o.stop(now+off+1);
    });
    setTimeout(()=>ctx.close(), 1500);
  } catch(e){ /* audio unavailable — visual celebration still fires */ }
}
function celebrate(){
  const wrap = document.createElement("div");
  wrap.className = "celebrate";
  wrap.innerHTML = `<div class="tickwrap">
    <div class="tick-big"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.6 4.6L19 7.6"/></svg></div>
    <div class="tick-label">✓ ${esc(t("celebrateMsg"))}</div>
  </div>`;
  const colors = ["#fbbf24","#0d9488","#b45309","#1e40af","#9f1239"];
  for (let i=0;i<36;i++){
    const c = document.createElement("i");
    c.className = "confetti";
    c.style.cssText = `left:${Math.random()*100}%;background:${colors[i%colors.length]};
      animation-duration:${(1.6+Math.random()*1.6).toFixed(2)}s;animation-delay:${(Math.random()*0.5).toFixed(2)}s;
      border-radius:${Math.random()>.5?"2px":"50%"};width:${6+Math.random()*6}px;height:${10+Math.random()*8}px;
      opacity:${.7+Math.random()*.3}`;
    wrap.appendChild(c);
  }
  document.body.appendChild(wrap);
  playChime();
  setTimeout(()=>wrap.remove(), 3600);
}
function completeChapter(id, opts){
  const p = STORE.progress[id];
  if (p && p.completed && !(opts&&opts.force)) return false;
  STORE.progress[id] = { completed:true, at:new Date().toISOString(), scrollMax:100 };
  STORE.streakDates.push(todayYMD());
  if (!STORE.lastChapter || STORE.lastChapter!==id) logSession(Math.min((CHAPTERS_BY_ID[id]?.minutes)||20, 45));
  STORE.lastChapter = id;
  save();
  celebrate();
  renderSidebar();
  return true;
}

// ---- prose helpers (used inside lesson body templates) ----
function h2(id, txt){ return `<h2 id="${id}">${txt}</h2>`; }
function h3(id, txt){ return `<h3 id="${id}">${txt}</h3>`; }
function p(html){ return `<p>${html}</p>`; }
function ul(items){ return `<ul>${items.map(i=>`<li>${i}</li>`).join("")}</ul>`; }
function ayah(ar, tr, ref){
  return `<div class="ayah"><span class="ar" lang="ar" dir="rtl">${ar}</span><span class="tr">${tr}</span><span class="ref">◈ ${ref} · ${t("epistemic")}: ${t("epi.SCRIPTURAL")}</span></div>`;
}
function tbl(head, rows, cls){
  return `<div style="overflow-x:auto"><table class="${cls||""}"><thead><tr>${head.map(h=>`<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
}
function quote(txt, src){ return `<blockquote>${txt}<span class="bq-src">— ${src}</span></blockquote>`; }
function term(txt, conceptId){ return `<a class="term" href="#/concept/${conceptId}" data-concept="${conceptId}">${txt}</a>`; }
function tag_ep(level){ return `<span class="ep-tag ep-${level}" title="${esc(t("epistemic"))}: ${esc(t("epi."+level))}">${esc(t("epi."+level))}</span>`; }

// ---- router ----
const ROUTES = {}; // "name" -> fn(params)
function parseHash(){
  const h = location.hash.replace(/^#\/?/, "");
  const parts = h.split("/").filter(Boolean);
  return { parts, raw: h };
}
function go(path){ location.hash = "#/" + path.replace(/^\/+/, ""); }
function render(){
  const { parts } = parseHash();
  const main = $("#main-content");
  window.scrollTo(0,0);
  closeSidebar();
  const name = parts[0] || "dashboard";
  const fn = ROUTES[name] || ROUTES.dashboard;
  fn(main, parts.slice(1));
  renderSidebar();
}
function renderSidebar(){
  const active = (parseHash().parts[0] || "dashboard");
  $$(".nav-item").forEach(el=>{
    el.classList.toggle("active", el.dataset.route === active);
  });
}
function closeSidebar(){ $("#sidebar").classList.remove("open"); }

// ---- navigation wiring ----
function navTo(route){ go(route); }
document.addEventListener("click", e=>{
  const n = e.target.closest("[data-nav]");
  if (n){ e.preventDefault(); go(n.dataset.nav); }
  const cm = e.target.closest("[data-concept]");
  if (cm && !e.target.closest("a.term")){ e.preventDefault(); go("concept/"+cm.dataset.concept); }
});
window.addEventListener("hashchange", render);

// ---- quiz engine helpers ----
function shuffleSeed(arr, seed){
  // deterministic shuffle so quiz options stay stable within a render
  let s = seed;
  const out = arr.slice();
  for (let i=out.length-1;i>0;i--){
    s = (s*9301+49297)%233280;
    const j = Math.floor(s/233280*(i+1));
    [out[i],out[j]]=[out[j],out[i]];
  }
  return out;
}
function norm(s){
  return String(s||"").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();
}
function saAccepts(answer, keys){
  const n = norm(answer);
  if (!n) return false;
  const hit = keys.filter(k=>n.includes(norm(k))).length;
  return hit >= Math.min(2, keys.length) || keys.some(k=>norm(k)===n);
}
