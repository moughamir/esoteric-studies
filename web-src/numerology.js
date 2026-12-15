// ============ numerology.js — Abjad & Hebrew gematria calculators (pure) ============
// Historical scribal tools, presented as history — the UI labels any
// interpretation beyond the numeric value as SPECULATIVE (no invented
// supernatural meanings attached to matches).

// Abjad (standard ḥawūz order values)
const ABJAD = {
  "ا":1,"أ":1,"إ":1,"آ":1,"ء":1,  // alif family (hamza forms historically with alif)
  "ب":2,"ج":3,"د":4,"ه":5,"و":6,"ز":7,"ح":8,"ط":9,
  "ي":10,"ى":10,"ك":20,"ل":30,"م":40,"ن":50,"س":60,"ع":70,"ف":80,"ص":90,
  "ق":100,"ر":200,"ش":300,"ت":400,"ث":500,"خ":600,"ذ":700,"ض":800,"ظ":900,
  "غ":1000,"پ":2,"چ":3,"ژ":7,"گ":20, // Persian letters map to their base letters
};
const ABJAD_NAMES = { 1:"abjad", 2:"hawwaz", 3:"hutti", 4:"kaliman", 5:"sa'adis", 6:"qawmih", 7:"sab'ah" };
function abjadValue(text){
  let total = 0; const breakdown = [];
  for (const ch of text){
    const v = ABJAD[ch];
    if (v){ total += v; breakdown.push({ ch, v }); }
  }
  return { total, breakdown, ignored: [...text].filter(c=>!ABJAD[c] && !/\s/.test(c)) };
}

// Hebrew gematria (mispar hechrachi, standard values)
const HEBREW_GEMATRIA = {
  "א":1,"ב":2,"ג":3,"ד":4,"ה":5,"ו":6,"ז":7,"ח":8,"ט":9,
  "י":10,"כ":20,"ך":20,"ל":30,"מ":40,"ם":40,"נ":50,"ן":50,"ס":60,
  "ע":70,"פ":80,"ף":80,"צ":90,"ץ":90,"ק":100,"ר":200,"ש":300,"ת":400,
};
function gematriaValue(text){
  let total = 0; const breakdown = [];
  for (const ch of text){
    const v = HEBREW_GEMATRIA[ch];
    if (v){ total += v; breakdown.push({ ch, v }); }
  }
  return { total, breakdown, ignored: [...text].filter(c=>!HEBREW_GEMATRIA[c] && !/\s/.test(c)) };
}

// historical usage notes surfaced verbatim in the UI method panel
const ABJAD_METHOD = {
  source: "classical abjad ḥawūz order (standard Islamicate scribal values)",
  basis: "each Arabic letter carries its conventional abjad number",
  notes: [
    "Historically used for chronograms (dating events) and manuscript marks",
    "A shared total between two phrases is a numerological convention, NOT evidence of identity or hidden meaning",
    "Alif variants and final forms follow the standard conventions shown in the breakdown",
  ],
};
const GEMATRIA_METHOD = {
  source: "mispar hechrachi (standard Hebrew letter values)",
  basis: "each Hebrew letter carries its conventional value (final forms count as their base letter)",
  notes: [
    "Historically central to Kabbalistic exegesis (Sefer Yetzirah onward)",
    "'Equal totals imply related meaning' is the method's assumption, not a demonstrated result — matches are HISTORICAL curiosities, never proofs",
  ],
};
if (typeof module !== "undefined" && module.exports){
  module.exports = { abjadValue, gematriaValue, ABJAD, HEBREW_GEMATRIA, ABJAD_METHOD, GEMATRIA_METHOD };
}
