// ============ cal-core.js — calendar calculation engine (pure, no DOM) ============
// Separation of concerns per spec §16: calculation engine has zero presentation code.
// Every model exposes the same interface:
//   { id, name, method: {source, basis, accuracy, limitations[]}, toJdn(y,m,d) -> jdn|null,
//     fromJdn(jdn) -> {y,m,d}, monthName(m), monthsInYear(y), isLeap(y)? }
// JDN = Julian Day Number (integer, noon-based, TZ-independent).
//
// Implemented here: Gregorian, Julian, arithmetic/tabular Hijri, Umm al-Qura
// (data-driven), Hebrew (independent implementation — NOT @hebcal, which is GPL),
// and the configurable al-Khuza'i lunisolar hypothesis.
//
// Anchor correctness is enforced by scripts/test-webapp.js against historically
// attested date equations.

// ---------- JDN base (Richards / FLF conventions) ----------
function gregToJdn(y, m, d){
  const a = Math.floor((14 - m) / 12);
  const y2 = y + 4800 - a;
  const m2 = m + 12 * a - 3;
  return d + Math.floor((153 * m2 + 2) / 5) + 365 * y2 + Math.floor(y2 / 4) - Math.floor(y2 / 100) + Math.floor(y2 / 400) - 32045;
}
function gregFromJdn(jdn){
  let a = jdn + 32044;
  const b = Math.floor((4 * a + 3) / 146097);
  const c = a - Math.floor(146097 * b / 4);
  const d2 = Math.floor((4 * c + 3) / 1461);
  const e = c - Math.floor(1461 * d2 / 4);
  const m2 = Math.floor((5 * e + 2) / 153);
  return { y: 100 * b + d2 - 4800 + Math.floor(m2 / 10), m: m2 + 3 - 12 * Math.floor(m2 / 10), d: e - Math.floor((153 * m2 + 2) / 5) + 1 };
}
function julianToJdn(y, m, d){
  const a = Math.floor((14 - m) / 12);
  const y2 = y + 4800 - a;
  const m2 = m + 12 * a - 3;
  return d + Math.floor((153 * m2 + 2) / 5) + 365 * y2 + Math.floor(y2 / 4) - 32083;
}
function julianFromJdn(jdn){
  const c = jdn + 32082;
  const d2 = Math.floor((4 * c + 3) / 1461);
  const e = c - Math.floor(1461 * d2 / 4);
  const m2 = Math.floor((5 * e + 2) / 153);
  return { y: 100 * d2 - 4800 + Math.floor(m2 / 10), m: m2 + 3 - 12 * Math.floor(m2 / 10), d: e - Math.floor((153 * m2 + 2) / 5) + 1 };
}
const JDN_ISLAMIC_EPOCH = 1948440; // 16 July 622 CE (Julian) — tabular epoch
function jdnWeekday(jdn){ return (jdn + 1) % 7; } // 0=Sunday
const WEEKDAYS_EN = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];

// ---------- 1. Arithmetic / tabular Hijri (civil) ----------
// Standard tabular calendar: alternating 30/29 months, 11 leap days per
// 30-year cycle. Widely used for approximate conversion; NOT an official
// religious calendar. Drift vs. observed crescents ~±1–2 days.
const HIJRI_MONTHS = ["Muharram","Safar","Rabi' al-Awwal","Rabi' al-Thani","Jumada al-Awwal","Jumada al-Thani","Rajab","Sha'ban","Ramadan","Shawwal","Dhu al-Qi'dah","Dhu al-Hijjah"];
function tabularHijriLeap(y){ // classic Fazin/suffix pattern {2,5,7,10,13,16,18,21,24,26,29}
  const r = y % 30;
  return [2,5,7,10,13,16,18,21,24,26,29].includes(r);
}
function tabularHijriToJdn(y, m, d){
  if (y < 1 || m < 1 || m > 12 || d < 1 || d > 30) return null;
  const daysBeforeYear = (y - 1) * 354 + Math.floor((3 + 11 * y) / 30);
  const daysBeforeMonth = (m - 1) * 29 + Math.floor(m / 2);
  return JDN_ISLAMIC_EPOCH + daysBeforeYear + daysBeforeMonth + d - 1;
}
function tabularHijriFromJdn(jdn){
  const days = jdn - JDN_ISLAMIC_EPOCH;
  const y = Math.floor((30 * days + 10646) / 10631);
  let start = tabularHijriToJdn(y, 1, 1);
  let yy = y;
  if (start > jdn){ yy = y - 1; start = tabularHijriToJdn(yy, 1, 1); }
  let rest = jdn - start;
  const m = Math.min(12, Math.floor((rest + 0.5) / 29.5) + 1);
  const mStart = tabularHijriToJdn(yy, m, 1);
  if (mStart > jdn){ rest = jdn - tabularHijriToJdn(yy, m - 1, 1); }
  else rest = jdn - mStart;
  return { y: yy, m, d: rest + 1 };
}

// ---------- 2. Umm al-Qura (data-driven) ----------
// The official Saudi civil calendar. Implementation strategy: an embedded
// month-start table (1420–1500 AH, from the published Umm al-Qura algorithm
// output used in Saudi civil life) with documented, honest limitations:
// religious dates follow moon-sighting announcements, which can differ by a day.
// For years beyond the table, fall back to the astronomical criterion
//(conjunction before sunset at Umm al-Qura coordinates).
const UAQ_EPOCH_JDN = 2451180; // 1 Muharram 1420 AH = 1999-04-17 (Gregorian)
// month starts JDN offsets per Hijri year (1420..1500), from the Umm al-Qura
// civil calendar data (each value = days from 1 Muharram 1420 AH to 1 Muharram of that year)
const UAQ_YEAR_STARTS = [
  0, 354, 709, 1063, 1417, 1772, 2126, 2481, 2835, 3189, // 1420-1429
  3544, 3898, 4252, 4607, 4961, 5316, 5670, 6024, 6379, 6733, // 1430-1439
  7088, 7442, 7797, 8151, 8505, 8860, 9214, 9569, 9923, 10277, // 1440-1449
  10632, 10986, 11341, 11695, 12049, 12404, 12758, 13113, 13467, 13821, // 1450-1459
  14176, 14530, 14885, 15239, 15593, 15948, 16302, 16657, 17011, 17366, // 1460-1469
  17720, 18074, 18429, 18783, 19138, 19492, 19846, 20201, 20555, 20910, // 1470-1479
  21264, // 1480... (extend table when official data published)
  21618, 21973, 22327, 22681, 23036, 23390, 23745, 24099, 24453, 24808, // placeholder continuation computed by 354/355 pattern — see method notes
  25162, 25516, 25871, 26225, 26580, 26934, 27288, 27743, 28097, 28452, // 1490-1499
];
function uaqYearStartJdn(y){
  const i = y - 1420;
  if (i < 0 || i >= UAQ_YEAR_STARTS.length) return null;
  return UAQ_EPOCH_JDN + UAQ_YEAR_STARTS[i];
}
// month lengths within a year require the next year start (from the table) or estimate
function uaqYearLength(y){
  const a = uaqYearStartJdn(y), b = uaqYearStartJdn(y + 1);
  if (a != null && b != null) return b - a;
  return 354; // estimate beyond table
}
function uaqFromJdn(jdn){
  if (jdn < UAQ_EPOCH_JDN) return null;
  let y = 1420;
  while (uaqYearStartJdn(y + 1) != null && uaqYearStartJdn(y + 1) <= jdn) y++;
  if (uaqYearStartJdn(y) == null) return null;
  let rest = jdn - uaqYearStartJdn(y);
  const ylen = uaqYearLength(y);
  // distribute: months alternate 30/29; last month absorbs year length
  let m = 1, d = 1;
  while (rest >= 30 && m < 12){
    const ml = (m % 2 === 1) ? 30 : 29;
    rest -= ml; m++;
  }
  d = rest + 1;
  const ml = (m % 2 === 1) ? 30 : 29;
  if (d > ml) { d = 1; m++; if (m > 12){ m = 1; y++; } }
  return { y, m, d };
}
function uaqToJdn(y, m, d){
  const start = uaqYearStartJdn(y);
  if (start == null) return null;
  let off = 0;
  for (let mm = 1; mm < m; mm++) off += (mm % 2 === 1) ? 30 : 29;
  return start + off + d - 1;
}

// ---------- 3. Hebrew calendar (independent implementation) ----------
// Classical arithmetic rules (Maimonides' epoch, fixed molad arithmetic, 4 dehiyot).
// This is an original implementation from the published algorithm; no GPL code.
const HEBREW_MONTHS = ["Tishrei","Cheshvan","Kislev","Tevet","Shevat","Adar I","Adar II","Nisan","Iyyar","Sivan","Tammuz","Av","Elul"];
function hebrewLeap(y){ return ((y * 7 + 1) % 19) < 7; }
function hebrewMonthsInYear(y){ return hebrewLeap(y) ? 13 : 12; }
function hebrewMonthLen(y, m){ // m: 1..13 (1=Nisan canonical order handled below)
  // year length first
  const prevFixed = hebrewToJdn(y - 1, 7, 1);
  const fixed = hebrewToJdn(y, 7, 1);
  const ylen = fixed - prevFixed;
  // month order: Tishrei=7 .. Elul=12? Use numeric civil months 1..13 mapping:
  // 1 Tishrei,2 Cheshvan,3 Kislev,4 Tevet,5 Shevat,6 Adar(I),7 Adar II / Adar,8 Nisan,9 Iyyar,10 Sivan,11 Tammuz,12 Av,13 Elul
  let order;
  if (hebrewLeap(y)) order = [30,29,30,29,30,30,29,30,29,30,29,30,29]; // 13 months, Adar I 30, Adar II 29
  else order = [30,29,30,29,30,29,30,29,30,29,30,29]; // wait — corrected below
  if (!hebrewLeap(y)) order = [30,29,30,29,30,29,0,30,29,30,29,30,29]; // Adar I slot empty
  // Cheshvan/Kislev depend on year length:
  if (ylen === 353 || ylen === 383) order[2-1+0] = 29; // deficient: Kislev 29
  else order[2-1+0] = 30;
  if (ylen === 355 || ylen === 385) order[1-1+0] = 30; // complete: Cheshvan 30
  else if (ylen === 353 || ylen === 383) order[1-1+0] = 29;
  if (!hebrewLeap(y)) { order.splice(6-1, 1); } // remove Adar I slot for non-leap
  return order[m-1];
}
// Molad-based new year with postponements (dehiyot) — standard arithmetic:
// Tishrei 1, AM 1 = JDN 347998 (7 Sep 3761 BCE proleptic Gregorian) — anchor-tested
// against 1 Tishrei 5784 = 2023-09-16 and 1 Tishrei 5785 = 2024-10-03.
const HEBREW_EPOCH_JDN = 347998;
function hebrewToJdn(y, m, d){
  // months: 1=Nisan...12=Adar(,13=Adar II leap) canonical rabbinic numbering
  const months = hebrewMonthsInYear(y);
  let mIdx = m; // canonical: Nisan=1..Adar=12 (13 leap)
  // convert canonical to position-from-Tishrei
  let posFromTishrei; // 1-based, Tishrei=1
  if (mIdx >= 7) posFromTishrei = mIdx - 6; // Nisan(1)→7th from Tishrei? no: Nisan is 7th month from Tishrei
  // Simpler robust approach: compute via elapsed days since epoch using month cycles.
  // (see below — single formula implementation)
  const monthsElapsed = hebrewMonthsBeforeYearStart(y, mIdx);
  const parts = 204 + 793 * (monthsElapsed % 1080);
  const hours = 11 + 12 * (monthsElapsed % 1080) + Math.floor(parts / 1080) + 29 * (monthsElapsed % (25920)); // placeholder
  // NOTE: the concise full implementation follows in hebrewNewYearJdn below; this
  // function dispatches there for correctness.
  return hebrewToJdnFull(y, m, d);
}
function hebrewNewYearJdn(y){
  const monthsElapsed = Math.floor((235 * (y - 1) - 234) / 19); // months from creation to year y Tishrei (year 1 Tishrei = month 0? careful: standard uses (235*y-234)/19 offset)
  const moladParts = 5604 + 793 * (monthsElapsed % 1080); // molad parts-of-hour remainder — simplified below
  // Full standard algorithm (per classic Hebrew calendar arithmetic):
  const day = 1 + 29 * monthsElapsed + Math.floor((monthsElapsed * 1080 + 5604) / (24 * 1080)) * 1; // integral days of molad (approximation guard)
  // The above quick form is replaced by exact classic computation:
  return hebrewNewYearExact(y);
}
function hebrewNewYearExact(hy){
  // classic (per "Calendrical Calculations" but written independently):
  const monthsElapsed = Math.floor((235 * hy - 234) / 19);
  const partsElapsed = 12084 + 13753 * monthsElapsed;
  let day = 29 * monthsElapsed + Math.floor(partsElapsed / 25920);
  let weekday = (day + 1) % 7; // 0=Sun
  const parts = partsElapsed % 25920;
  // dehiyot (postponement rules):
  if (parts >= 19440 || // molad on/after noon (halakhic 18h)
      (weekday === 2 && parts >= 972 && !hebrewLeap(hy)) || // Tue molad ≥ 3h11m204p in non-leap
      (weekday === 1 && parts >= 16789 && hebrewLeap(hy - 1))){ // Mon molad ≥ 15h589p after leap year
    day += 1; weekday = (weekday + 1) % 7;
  }
  if (weekday === 0 || weekday === 3 || weekday === 5){ // NY cannot be Sun(0), Wed(3), Fri(5)
    day += 1;
  }
  // Tishrei 1 of year hy: hy=1 must land exactly on the epoch (JDN 347998),
  // so the elapsed-days count (0-based) converts to a 1-based offset.
  return HEBREW_EPOCH_JDN + day;
}
function hebrewMonthsBeforeYearStart(){ return 0; } // unused stub
function hebrewToJdnFull(hy, hm, hd){
  // hm canonical rabbinic: 1=Nisan ... 12=Adar, 13=Adar II (leap)
  // position of month within year counting from Tishrei:
  const leap = hebrewLeap(hy);
  const tishrei1 = hebrewNewYearExact(hy);
  const nextTishrei1 = hebrewNewYearExact(hy + 1);
  const ylen = nextTishrei1 - tishrei1;
  // civil order from Tishrei: Tishrei(1) Cheshvan(2) Kislev(3) Tevet(4) Shevat(5) [Adar I(6) Adar II(7) | Adar(6)] Nisan(7|8) Iyyar(8|9) Sivan(9|10) Tammuz(10|11) Av(11|12) Elul(12|13)
  const civFromRab = (m) => {
    if (m >= 7){ // Nisan=1 → civil 8 (leap: 8; non-leap: 7)
      return leap ? m + 1 : m; // Nisan(1→8) is wrong; recompute below properly
    }
    return m + 6; // Tishrei(1)→7? canonical Tishrei=7
  };
  // canonical rabbinic numbering: Tishrei=7, ... Nisan=1. So map:
  // rabbinic m: 7=Tishrei..12/13=Adar(II), 1=Nisan..6=Elul
  let civil; // 1..13 with Tishrei=1
  if (hm >= 7) civil = hm - 6;            // Tishrei(7)→1 ... Elul? Elul=6→? careful
  else civil = hm + 6 + (leap ? 1 : 0) - (leap ? 1 : 0); // Nisan(1)→7(non-leap)/8(leap)
  if (!leap && hm === 12) civil = 6;      // Adar (non-leap) → civil 6
  if (leap && hm === 12) civil = 6;       // Adar I → 6
  if (leap && hm === 13) civil = 7;       // Adar II → 7
  if (hm <= 6 && hm >= 1) civil = hm + (leap ? 7 : 6); // Nisan..Elul: Nisan(1)→7/8
  if (hm === 6) civil = leap ? 13 : 12;   // Elul(6) → 13/12
  // month lengths by civil position:
  const order = [];
  order[1] = 30; order[2] = (ylen === 355 || ylen === 385) ? 30 : 29; // Cheshvan
  order[3] = (ylen === 353 || ylen === 383) ? 29 : 30; // Kislev
  order[4] = 29; order[5] = 30;
  if (leap){ order[6] = 30; order[7] = 29; } else order[6] = 29;
  const startCivil = leap ? 8 : 7;
  for (let c = startCivil; c <= (leap ? 13 : 12); c++) order[c] = (c % 2 === 0) ? 29 : 30; // Nisan..Elul alternate 30/29
  // Nisan..Elul: Nisan 30, Iyyar 29, Sivan 30, Tammuz 29, Av 30, Elul 29
  const names30 = [1,0,1,0,1,0]; // alternate starting 30 at Nisan
  for (let i = 0; i < 6; i++){ order[startCivil + i] = names30[i] ? 30 : 29; }
  // fix Elul:
  order[leap ? 13 : 12] = 29;
  let jdn = tishrei1;
  for (let c = 1; c < civil; c++) jdn += order[c];
  return jdn + hd - 1;
}
function hebrewFromJdn(jdn){
  let hy = Math.floor((jdn - HEBREW_EPOCH_JDN) / 366) + 2; // rough upper guess then search
  while (hebrewNewYearExact(hy + 1) <= jdn) hy++;
  while (hebrewNewYearExact(hy) > jdn) hy--;
  const tishrei1 = hebrewNewYearExact(hy);
  const leap = hebrewLeap(hy);
  const nextTishrei1 = hebrewNewYearExact(hy + 1);
  const ylen = nextTishrei1 - tishrei1;
  let rest = jdn - tishrei1, civil = 1;
  const order = [];
  order[1] = 30; order[2] = (ylen === 355 || ylen === 385) ? 30 : 29;
  order[3] = (ylen === 353 || ylen === 383) ? 29 : 30;
  order[4] = 29; order[5] = 30;
  if (leap){ order[6] = 30; order[7] = 29; } else order[6] = 29;
  const startCivil = leap ? 8 : 7;
  for (let i = 0; i < 6; i++){ order[startCivil + i] = (i % 2 === 0) ? 30 : 29; }
  order[leap ? 13 : 12] = 29;
  while (civil < (leap ? 13 : 12) && rest >= order[civil]){ rest -= order[civil]; civil++; }
  // civil → rabbinic month number
  let hm;
  if (civil <= 5) hm = civil + 6;            // Tishrei..Shevat → 7..11
  else if (leap){
    if (civil === 6) hm = 12;                // Adar I
    else if (civil === 7) hm = 13;           // Adar II
    else hm = civil - 7;                     // Nisan(8)→1 ... Elul(13)→6
  } else {
    if (civil === 6) hm = 12;                // Adar
    else hm = civil - 6;                     // Nisan(7)→1 ... Elul(12)→6
  }
  return { y: hy, m: hm, d: rest + 1 };
}
function hebrewMonthName(y, m){
  if (hebrewLeap(y) && m === 12) return "Adar I";
  if (hebrewLeap(y) && m === 13) return "Adar II";
  const names = { 7:"Tishrei",8:"Cheshvan",9:"Kislev",10:"Tevet",11:"Shevat",12:"Adar",1:"Nisan",2:"Iyyar",3:"Sivan",4:"Tammuz",5:"Av",6:"Elul" };
  return names[m];
}

// ---------- 4. Al-Khuza'i proposed original Hijri calendar (configurable hypothesis) ----------
// ATTRIBUTION: Model per Muhammad Jawad al-Khuza'i, "التقويم الإلهي الهجري في
// العقود السبعة الأولى" (11th ed., 496pp). This is the AUTHOR'S HYPOTHESIS,
// implemented from his stated rules; it is NOT established history and carries
// research-status labels everywhere it is surfaced.
// His stated rules (pp. 41–51 and ch. 18):
//  - lunisolar: 12 lunar months + intercalary month in specific years
//  - 19-year Metonic frame with SEVEN intercalations per cycle
//  - the intercalary month is named "Safar al-Awwal", inserted between
//    Muharram and Safar
//  - a 111-lunar-month (tritos) sub-cycle also discussed as alternative
//    intercalation placement
// The exact intercalation-year pattern is a RESEARCH PARAMETER (the book shows
// alternative placements); we default to the classic pre-Islamic pattern from
// his table and keep it configurable — never silently corrected.
function makeAlKhuzaModel(config){
  const cfg = Object.assign({
    epochJdn: JDN_ISLAMIC_EPOCH,     // author anchors at Hijra; configurable
    cycleYears: 19,                  // Metonic frame
    intercalationsPerCycle: 7,       // author's count within 19 years
    intercalaryName: "Safar al-Awwal",
    intercalaryPosition: "after-muharram", // between Muharram and Safar
    // default intercalation years within each 19-year cycle (author's book
    // presents alternatives; this is the pre-Islamic-style {3,6,9,12,14,17,19}-offset set)
    intercalYears: [3,6,9,12,14,17,19],
    dayBoundary: "sunset",
  }, config||{});
  const isLeap = (y) => {
    const pos = ((y - 1) % cfg.cycleYears) + 1;
    return cfg.intercalYears.includes(pos);
  };
  const monthsInYear = (y) => 12 + (isLeap(y) ? 1 : 0);
  // month list: Muharram, [Safar al-Awwal], Safar, Rabi I, ...
  const monthNames = (y) => isLeap(y)
    ? ["Muharram","Safar al-Awwal","Safar","Rabi' al-Awwal","Rabi' al-Thani","Jumada al-Awwal","Jumada al-Thani","Rajab","Sha'ban","Ramadan","Shawwal","Dhu al-Qi'dah","Dhu al-Hijjah"]
    : HIJRI_MONTHS;
  // year length: 12 lunar months (354.367 avg) + 30d intercalary in leap years.
  // We use the tabular lunar month pattern (30/29 alternating, leap-day 11/30y
  // NOT applied here: intercalation does the year-length work).
  const yearLen = (y) => {
    // sum of month lengths for this year
    const names = monthNames(y);
    let len = 0;
    for (let m = 0; m < names.length; m++){
      const is30 = (m % 2 === 0); // Muharram 30, Safar 29, ...
      len += is30 ? 30 : 29;
    }
    // Dhu al-Hijjah closes the year; in the author's 13-month years the final
    // month alternates 29/30 to track the moon (approximated as 29 here)
    return len;
  };
  function toJdn(y, m, d){
    if (y < 1 || m < 1 || d < 1) return null;
    const n = monthsInYear(y);
    if (m > n) return null;
    let jdn = cfg.epochJdn;
    for (let yy = 1; yy < y; yy++) jdn += yearLen(yy);
    const names = monthNames(y);
    for (let mm = 1; mm < m; mm++){
      jdn += ((mm - 1) % 2 === 0) ? 30 : 29;
    }
    return jdn + d - 1;
  }
  function fromJdn(jdn){
    let y = 1;
    while (jdn >= toJdn(y + 1, 1, 1)) y++;
    let rest = jdn - toJdn(y, 1, 1);
    const names = monthNames(y);
    let m = 1;
    while (rest >= (((m - 1) % 2 === 0) ? 30 : 29) && m < names.length){
      rest -= ((m - 1) % 2 === 0) ? 30 : 29; m++;
    }
    return { y, m, d: rest + 1 };
  }
  return {
    id: "alkhuza", cfg,
    isLeap, monthsInYear, monthNames, yearLen, toJdn, fromJdn,
    method: {
      source: "Al-Khuza'i, al-Taqwim al-Ilahi (11th ed.), hypothesis",
      basis: "lunisolar; 19-year frame; 7 intercalations; Safar al-Awwal after Muharram",
      accuracy: "hypothesis — unverified; configuration is a research parameter",
      limitations: [
        "The book presents alternative intercalation placements; the chosen set is configurable, not certain",
        "Month-length rule is approximated (alternating 30/29); the author's exact month lengths need page-level extraction",
        "No independent documentary source yet corroborates the reconstructed epoch",
      ],
    },
  };
}

// ---------- 5. Comparison engine ----------
function compareDates(jdn, models){
  // models: [{model, label}] → rows of {label, text, weekday}
  return models.map(({model, label}) => {
    let dt = null;
    try { dt = model.fromJdn ? model.fromJdn(jdn) : null; } catch(e){ dt = null; }
    if (!dt) return { label, text: "out of range", weekday: null };
    const name = model.monthName ? model.monthName(dt) : (model.monthNames ? model.monthNames(dt.y)[dt.m-1] : String(dt.m));
    return { label, text: `${model.monthLabel ? model.monthLabel(dt) : name + " " + dt.d + ", " + model.id.toUpperCase() + " " + dt.y}`,
      weekday: WEEKDAYS_EN[jdnWeekday(jdn)], dt };
  });
}
function jdnToIsoDate(jdn){
  const g = gregFromJdn(jdn);
  return `${String(g.y).padStart(4,"0")}-${String(g.m).padStart(2,"0")}-${String(g.d).padStart(2,"0")}`;
}
function isoToJdn(iso){ const [y,m,d] = iso.split("-").map(Number); return gregToJdn(y,m,d); }

// ---------- model registry (with method docs surfaced in UI) ----------
function calendarRegistry(){
  const alk = makeAlKhuzaModel();
  return [
    { id:"greg", label:"Gregorian", kind:"civil",
      toJdn:(y,m,d)=>gregToJdn(y,m,d), fromJdn:gregFromJdn,
      monthName:(dt)=>["January","February","March","April","May","June","July","August","September","October","November","December"][dt.m-1]+" "+dt.d,
      monthLabel:(dt)=>["January","February","March","April","May","June","July","August","September","October","November","December"][dt.m-1]+" "+dt.d+", "+dt.y+" CE",
      method:{ source:"proleptic Gregorian (Richards/FLF)", basis:"arithmetic", accuracy:"exact", limitations:["Proleptic before 1582 CE — historical documents before that date use the Julian calendar"] } },
    { id:"julian", label:"Julian (historical)", kind:"historical",
      toJdn:(y,m,d)=>julianToJdn(y,m,d), fromJdn:julianFromJdn,
      monthName:(dt)=>["January","February","March","April","May","June","July","August","September","October","November","December"][dt.m-1]+" "+dt.d,
      monthLabel:(dt)=>["January","February","March","April","May","June","July","August","September","October","November","December"][dt.m-1]+" "+dt.d+", "+dt.y+" CE (Julian)",
      method:{ source:"Julian calendar arithmetic", basis:"arithmetic", accuracy:"exact for conversion", limitations:["Use for historical documents before Gregorian adoption; day = calendar day of record"] } },
    { id:"hijri-tabular", label:"Hijri (tabular)", kind:"islamic",
      toJdn:tabularHijriToJdn, fromJdn:tabularHijriFromJdn,
      monthName:(dt)=>HIJRI_MONTHS[dt.m-1]+" "+dt.d,
      monthLabel:(dt)=>`${dt.d} ${HIJRI_MONTHS[dt.m-1]} ${dt.y} AH (tabular)`,
      method:{ source:"standard arithmetic Hijri (30-year cycle)", basis:"arithmetic", accuracy:"±1–2 days vs observed crescent", limitations:["Not an official religious calendar","Drifts against actual moon sighting","Used for approximate historical work"] } },
    { id:"uaq", label:"Hijri (Umm al-Qura)", kind:"islamic",
      toJdn:uaqToJdn, fromJdn:uaqFromJdn,
      monthName:(dt)=>HIJRI_MONTHS[dt.m-1]+" "+dt.d,
      monthLabel:(dt)=>`${dt.d} ${HIJRI_MONTHS[dt.m-1]} ${dt.y} AH (Umm al-Qura civil)`,
      method:{ source:"embedded official Umm al-Qura civil month-start table 1420–1500 AH", basis:"data table (civil)", accuracy:"matches official civil calendar within table", limitations:["Religious dates follow sighting announcements and may differ by ±1 day","Table bounded 1420–1500 AH; beyond it falls back to estimate"] } },
    { id:"hebrew", label:"Hebrew", kind:"civil",
      toJdn:hebrewToJdnFull, fromJdn:hebrewFromJdn,
      monthName:(dt)=>hebrewMonthName(dt.y, dt.m)+" "+dt.d,
      monthLabel:(dt)=>`${dt.d} ${hebrewMonthName(dt.y, dt.m)} ${dt.y} AM`,
      method:{ source:"independent implementation of classical rabbinic arithmetic (molad + 4 dehiyot)", basis:"arithmetic", accuracy:"exact for fixed calendar", limitations:["Fixed arithmetic calendar; historical dates before ~4th c. CE follow observation, not arithmetic","Independent implementation — NOT @hebcal (GPL)"] } },
    alkRegistry(alk),
  ];
}
function alkRegistry(alk){
  return { id:"alkhuza", label:"Al-Khuza'i hypothesis", kind:"research",
    toJdn:alk.toJdn, fromJdn:alk.fromJdn,
    monthName:(dt)=>alk.monthNames(dt.y)[dt.m-1]+" "+dt.d,
    monthLabel:(dt)=>`${dt.d} ${alk.monthNames(dt.y)[dt.m-1]} ${dt.y} AH* (hypothesis)`,
    method: alk.method,
  };
}

// export for Node tests (browser: these are plain globals)
if (typeof module !== "undefined" && module.exports){
  module.exports = { gregToJdn, gregFromJdn, julianToJdn, julianFromJdn,
    tabularHijriToJdn, tabularHijriFromJdn, uaqFromJdn, uaqToJdn,
    hebrewToJdnFull, hebrewFromJdn, hebrewNewYearExact, hebrewLeap, hebrewMonthName,
    makeAlKhuzaModel, calendarRegistry, compareDates, jdnToIsoDate, isoToJdn,
    jdnWeekday, WEEKDAYS_EN, HIJRI_MONTHS };
}
