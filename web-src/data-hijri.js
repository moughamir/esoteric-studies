// ============ data-hijri.js — al-Khuza'i book metadata + evidence registry ============
// Primary research source: Muhammad Jawad al-Khuza'i, "التقويم الإلهي الهجري
// في العقود السبعة الأولى" (The Divine Hijri Calendar in the First Seven
// Decades), 11th updated edition, 496 pages. The book's page 2 states the
// attribution condition: quoting and publishing rights are open ON CONDITION
// OF CITING THIS SOURCE — preserved here in the metadata, and the full PDF is
// NOT redistributed by this application beyond the user's own private copy.
//
// The "124+ pieces of evidence" is the AUTHOR'S CLAIM about his own argument.
// Items below are a research registry SAMPLE (chapter 18's numbered evidence
// sequence with its printed page refs) — statuses are set to "unreviewed" or
// "under-investigation" and NOT counted as validated proofs.

const HIJRI_BOOK = {
  id: "hijri-al-khuza-11ed",
  titleAr: "التقويم الإلهي الهجري في العقود السبعة الأولى",
  subtitleAr: "متى توقف تقّويم التقويم الهجري بالشهر الكبيس؟",
  titleEn: "The Divine Hijri Calendar in the First Seven Decades",
  subtitleEn: "When did intercalation of the Hijri calendar stop?",
  author: "محمد جواد الخزعلي — Muhammad Jawad al-Khuza'i",
  edition: "11th updated edition (496 pages)",
  published: "Rabi' al-Awwal 1405 AH / Shawwal 1448 AH / March 2026 CE (title page)",
  language: "Arabic",
  pages: 496,
  attributionCondition: "حقوق الاقتباس والنشر مفتوحة بشرط الإشارة لهذا المصدر — quoting and publication rights are open on condition of citing this source (book page 2).",
  license: "Author's attribution condition (page 2). This application stores the user's private copy for research; it does not republish the full text.",
  advertisedEvidenceCount: "124+ (author's claim; not independently validated by this platform)",
  hypothesisSummary: {
    claims: [
      "The pre-Islamic and early-Islamic Hijri calendar was lunisolar, not purely lunar",
      "An intercalary month named 'Safar al-Awwal' was inserted between Muharram and Safar",
      "Intercalation followed a 19-year (Metonic) frame with seven intercalations per cycle",
      "A 111-lunar-month (tritos) sub-cycle is discussed as an alternative intercalation structure",
      "The switch to the purely lunar calendar happened decades after the Hijra, not at it",
      "Correspondences with the signs of Laylat al-Qadr are presented as supporting evidence",
    ],
    status: "under-investigation — a testable historical hypothesis; neither accepted nor dismissed by this platform",
    rulesPages: "pp. 41–51 (Metonic cycle, intercalation intervals, 111-month cycle, cycle start points)",
  },
};

// Chapter map — from the book's own table of contents (TOC pp. 3–7 of the PDF).
// printedPage = the book's printed page number; pdfPage = PDF sheet number
// (they differ: printed page 9 = PDF page 9; offsets recorded per chapter).
const HIJRI_TOC = [
  { n: 0, titleAr:"المقدمة", titleEn:"Introduction", printedPage: 9, pdfPage: 9, evidence: 0 },
  { n: 1, titleAr:"تقويم العرب قبل الإسلام وعلاقته بالفلك", titleEn:"1. The Arabian calendar before Islam and its astronomy", printedPage: 14, pdfPage: 14,
    subs:[ {titleEn:"1.1 Moon mansions", printedPage:26}, {titleEn:"1.2 Sirius", printedPage:34}, {titleEn:"1.3 Canopus", printedPage:35}, {titleEn:"1.4 Venus", printedPage:37}, {titleEn:"1.5 Uranus", printedPage:39}, {titleEn:"1.6 Metonic cycle", printedPage:41}, {titleEn:"1.7 First day of the first 19-year cycle", printedPage:45}, {titleEn:"1.8 Table of 19-year cycles", printedPage:48}, {titleEn:"1.9 First day of the 111-month (tritos) cycle", printedPage:49}, {titleEn:"1.10 Table of 111-month cycles", printedPage:51} ] },
  { n: 2, titleAr:"القرآن والتقويم الهجري", titleEn:"2. The Quran and the Hijri calendar", printedPage: 53, pdfPage: 53,
    subs:[ {titleEn:"2.1 Is Surah al-Qadr related to the calendar?", printedPage:53}, {titleEn:"2.2 Why is Laylat al-Qadr better than a thousand months?", printedPage:56}, {titleEn:"2.3 The number nineteen and seven-year cycles vs Laylat al-Qadr", printedPage:58}, {titleEn:"2.4 Is Surah al-Dukhan related to the calendar?", printedPage:62}, {titleEn:"2.5 'We revealed it on a blessed night'", printedPage:63}, {titleEn:"2.6 The year of the People of the Cave", printedPage:65} ] },
  { n: 3, titleAr:"معاني أسماء الشهور العربية", titleEn:"3. Meanings of the Arabic month names", printedPage: 67, pdfPage: 67,
    subs:[ {titleEn:"3.1 Muharram — Asabb — al-Mu'tamir — Mu'jam", printedPage:69}, {titleEn:"3.2 Safar — Najir", printedPage:73}, {titleEn:"3.3 Rabi' al-Awwal — Khawan", printedPage:76}, {titleEn:"3.4 Rabi' al-Akhir — Bassan", printedPage:78}, {titleEn:"3.5 Jumada al-Ula — Rubba", printedPage:79}, {titleEn:"3.6 Jumada al-Akhira — Hanin", printedPage:81}, {titleEn:"3.7 Rajab — al-Asamm", printedPage:82}, {titleEn:"3.8 Sha'ban — A'adhil", printedPage:85}, {titleEn:"3.9 Ramadan — Natiq", printedPage:88}, {titleEn:"3.10 Shawwal — Wa'il", printedPage:91}, {titleEn:"3.11 Dhu al-Qi'dah — Warina", printedPage:93}, {titleEn:"3.12 Dhu al-Hijjah — Barik — Mursal", printedPage:95} ] },
  { n: 4, titleAr:"ما هو النسيء؟", titleEn:"4. What is al-Nasi' (intercalation)?", printedPage: 97, pdfPage: 97,
    subs:[ {titleEn:"4.1 The Day of the Great Hajj", printedPage:101}, {titleEn:"4.2 Sacred months and their seasonal placement", printedPage:104} ] },
  { n: 5, titleAr:"ما موضع الأشهر الحرم بمواقيت السنة الهجرية؟", titleEn:"5. Where do the sacred months fall in the Hijri year?", printedPage: 104, pdfPage: 104,
    subs:[ {titleEn:"5.1 Which is 'the sacred month'?", printedPage:109}, {titleEn:"5.2 The benefit of rotating the sacred months", printedPage:113} ] },
  { n: 6, titleAr:"هل حجّ العرب قبل الإسلام؟ وما شهور الحج؟ وهل تغيّر بعد الإسلام؟", titleEn:"6. Did the Arabs perform Hajj before Islam? Which months? Did it change after Islam?", printedPage: 115, pdfPage: 115 },
  { n: 7, titleAr:"أسواق العرب قبل الإسلام: متى أقامت؟ ومتى توقفت؟", titleEn:"7. The pre-Islamic Arab markets: when held, when ended", printedPage: 117, pdfPage: 117,
    subs:[ {titleEn:"7.1 The markets' seasons show that Safar al-Awwal — not Muharram — was month one", printedPage:118}, {titleEn:"7.2 Seasons, climate and the corrected Hijri calendar", printedPage:119} ] },
  { n: 8, titleAr:"يوم الحج الأكبر", titleEn:"8. The Day of the Great Hajj", printedPage: 120, pdfPage: 120,
    subs:[ {titleEn:"8.1 Meanings of 'day', 'hajj', 'akbar' in the language", printedPage:120}, {titleEn:"8.2 The original Hijri calendar is an idolatrous calendar (author's argument)", printedPage:124} ] },
  { n: 9, titleAr:"ما معنى استدارة الزمان بخطبة الوداع يوم خلق الله السماوات والأرض؟", titleEn:"9. 'Time has come full circle' — the Farewell Sermon", printedPage: 125, pdfPage: 125,
    subs:[ {titleEn:"9.1 Is the 54-year nodal cycle the intended 'rotation of time'?", printedPage:127}, {titleEn:"9.2 Can the fixed seasons calendar claim be pre-scientific knowledge?", printedPage:130}, {titleEn:"9.3 Is the end of the 19-year cycle the intended rotation?", printedPage:133} ] },
  { n: 10, titleAr:"عدة الشهور عند الله اثنا عشر شهرا", titleEn:"10. The number of months with God is twelve", printedPage: 135, pdfPage: 135,
    subs:[ {titleEn:"10.1 'Idda vs 'adad vs 'hisab' of the year", printedPage:136}, {titleEn:"10.2 Quranic usage of 'idda al-shuhur' defines its meaning", printedPage:139}, {titleEn:"10.3 What the tafsirs say about 'twelve months'", printedPage:141}, {titleEn:"10.4 Was there any calendar with fewer than 12 months?", printedPage:143}, {titleEn:"10.5 'Sanna' vs 'am' vs 'hawl'", printedPage:146} ] },
  { n: 11, titleAr:"هل الأشهر المعلومات للحج والصيام بتقويم إلهي أم بتقويم وضعه البشر؟", titleEn:"11. Are the months for Hajj and fasting by a divine calendar or a man-made one?", printedPage: 151, pdfPage: 151,
    subs:[ {titleEn:"11.1 Celestial positions of Earth, Moon and Sun", printedPage:152}, {titleEn:"11.2 Earth's position in antiquity: the month of Ramadan in the corrected calendar", printedPage:152}, {titleEn:"11.3 The Moon's position among the mansions on Laylat al-Qadr and its signs", printedPage:157}, {titleEn:"11.4 Earth's position at the winter solstice: the month of Dhu al-Hijjah", printedPage:169}, {titleEn:"11.5 The Great Year", printedPage:174}, {titleEn:"11.6 Lunar mansion positions of Ramadan and Dhu al-Hijjah moons before 14 centuries", printedPage:179}, {titleEn:"11.7 Was the 'Book revealed in a blessed night' about Laylat al-Qadr?", printedPage:193} ] },
  { n: 12, titleAr:"هل حدد الله تعالى وقت فصول السنة؟", titleEn:"12. Has God fixed the time of the seasons?", printedPage: 195, pdfPage: 195 },
  { n: 13, titleAr:"هل حدد الله تعالى وقت يوم الجمعة، أم الأحرار حديدته؟", titleEn:"13. Did God fix the time of Friday, or was it humanly determined?", printedPage: 199, pdfPage: 199,
    subs:[ {titleEn:"13.1 Names of weekdays before Islam", printedPage:200}, {titleEn:"13.2 Quranic descriptions of Friday's night and day", printedPage:202}, {titleEn:"13.3 The International Date Line", printedPage:205} ] },
  { n: 14, titleAr:"الخط الزمني", titleEn:"14. The timeline", printedPage: 208, pdfPage: 208 },
  { n: 15, titleAr:"أي تقويم استخدمه النبي في وفاته؟", titleEn:"15. Which calendar was the Prophet using at his death?", printedPage: 209, pdfPage: 209 },
  { n: 16, titleAr:"التقويم الهجري الأصح ليس تقويما هجريا", titleEn:"16. The correct original calendar is not a 'Hijri' calendar (author's claim about the epoch)", printedPage: 210, pdfPage: 210 },
  { n: 17, titleAr:"إعادة تقويم التقويم الهجري للقرن الأول", titleEn:"17. Reconstructing the calendar of the first century", printedPage: 211, pdfPage: 211 },
  { n: 18, titleAr:"أدلة متى تم إلغاء تقويم التقويم الهجري ومن ألغى الشهر الكبيس؟", titleEn:"18. Evidence for when intercalation was abolished, and by whom", printedPage: 263, pdfPage: 263, evidence: 48,
    subs:[ {titleEn:"18.1 First evidence — the eclipse", printedPage:265}, {titleEn:"18.13 Third evidence — lunar eclipse 4 AH", printedPage:266}, {titleEn:"18.14 Fourth — solar eclipse 6 AH", printedPage:268}, {titleEn:"18.15 Fifth — solar eclipse and death of Ibrahim (Prophet's son) 10 AH", printedPage:269}, {titleEn:"18.16 Sixth — solar eclipse and death of the Prophet 11 AH", printedPage:272}, {titleEn:"18.17+ — events 9–6 AH", printedPage:285}, {titleEn:"18.21 — Battle of Mu'ta / Aqaba 13 AH", printedPage:289}, {titleEn:"18.22 — Ajnadayn 13 AH, Yarmuk 15 AH", printedPage:291}, {titleEn:"18.23 — death of Heraclius, Alexandria 19/20 AH", printedPage:299}, {titleEn:"18.24 — papyri collection 22 AH", printedPage:305}, {titleEn:"18.25 — deaths of Umar and Uthman 23/24 AH", printedPage:306}, {titleEn:"18.26 — conquest of Egypt 27/28 AH", printedPage:310}, 
      {titleEn:"18.27 — Rhodes 32/33 AH", printedPage:313}, {titleEn:"18.28 — Battle of the Masts 34 AH", printedPage:315}, {titleEn:"18.29 — death of Uthman, Battle of the Camel 35 AH", printedPage:318}, {titleEn:"18.30 — earthquake of al-Sham, Siffin 36/37 AH", printedPage:322}, {titleEn:"18.33 — lunar eclipse night of Siffin 37 AH", printedPage:331}, {titleEn:"18.34 — texts indicating an added intercalary month in 37 AH", printedPage:334}, {titleEn:"18.35 — martyrdom of Imam Ali 40 AH", printedPage:337}, {titleEn:"18.36 — Jarrada inscription 42 AH", printedPage:341}, {titleEn:"18.37 — solar eclipse during Mu'awiya's pulpit transfer 50 AH", printedPage:343}, {titleEn:"18.38 — Khaybar expedition 54 AH", printedPage:347}, {titleEn:"18.39 — killing of Yazid ibn Shajara 55 or 58 AH", printedPage:350}, {titleEn:"18.40 — Samarqand expedition 56 AH", printedPage:352}, 
      {titleEn:"18.41 — Mu'awiya–Rome treaty, Rhodes evacuation 58/59 AH", printedPage:354}, {titleEn:"18.42 — death of Mu'awiya 59/60 AH", printedPage:356}, 
      {titleEn:"18.43 — martyrdom of Imam Husayn 60 AH", printedPage:360}, {titleEn:"18.44 — solar eclipse during Karbala", printedPage:365}, {titleEn:"18.45 — Battle of al-Harra, death of Yazid 64 AH", printedPage:368}, {titleEn:"18.46 — solar eclipse after Azariqa 68 AH", printedPage:371}, {titleEn:"18.47 — Battle of Ardabil 73 AH", printedPage:372}, {titleEn:"18.48 — earthquake of al-Sham — Antakiya 94 AH", printedPage:374} ] },
  { n: 19, titleAr:"من ألغى تقويم التقويم الهجري بالشهر الكبيس؟", titleEn:"19. Who abolished the intercalated Hijri calendar?", printedPage: 376, pdfPage: 376,
    subs:[ {titleEn:"19.1 Did Caliph Umar start it from the year of the Prophet's mission — who benefits?", printedPage:377}, {titleEn:"19.2 Is it plausible that Mu'awiya inherited the Prophet's calendar?", printedPage:381}, {titleEn:"19.3 The date of the change", printedPage:385}, {titleEn:"19.3.1 Jarrada inscription 42 AH", printedPage:385}, {titleEn:"19.3.2 Papyrus 57 AH", printedPage:386}, {titleEn:"19.3.3 Nessana papyri 55 AH and contracts 54–57 AH", printedPage:387}, {titleEn:"19.3.4 'The people did not perform Hajj for six years' (author's reading)", printedPage:388} ] },
  { n: 20, titleAr:"ما موقف أئمة آل البيت ع من أُصول تقويم التقويم الهجري؟", titleEn:"20. The position of the Imams of Ahl al-Bayt on the calendar's principles", printedPage: 393, pdfPage: 393,
    subs:[ {titleEn:"20.1 Fatima al-Zahra (s) — dates of her life", printedPage:395}, {titleEn:"20.2 'People fast the end of the time against their will' (attributed report)", printedPage:398}, {titleEn:"20.3 Surah al-Qadr's mana among Ahl al-Bayt", printedPage:399}, {titleEn:"20.10–20.11 Imam al-Hadi, Imam al-Askari (dates)", printedPage:440}, {titleEn:"20.12 Imam al-Qa'im — his birth", printedPage:447} ] },
  { n: 21, titleAr:"أدلة استمرار التقويم الهجري المقوَّم القرون الهجرية الأولى", titleEn:"21. Evidence the corrected calendar continued through the first Islamic centuries", printedPage: 449, pdfPage: 449,
    subs:[ {titleEn:"21.1–21.10 dated attestations 80–379 AH", printedPage:449} ] },
];

// Evidence registry — chapter 18's numbered evidence sequence (extracted from
// the TOC pp. 5–6 with printed page refs). Status vocabulary per spec §9G.
// These are the AUTHOR'S arguments; the registry records what he claims and
// what would independently corroborate or contradict it. NOT validations.
const RESEARCH_STATUSES = [
  "unreviewed","under-investigation","partially-corroborated","contradicted-by-evidence",
  "independently-reproduced","peer-reviewed","unresolved",
];
const EVIDENCE_CATEGORIES = [
  "primary-historical-document","papyri","inscription","coin","historical-chronicle",
  "hadith-report","quranic-interpretation","astronomical-event","numerical-symbolism",
  "theological-argument","modern-speculative",
];

const EVIDENCE_REGISTRY = [
  // astronomy-testable items first (they can be recalculated by this platform)
  { id:"EV-18.13", ch:18, printedPage:266, cat:"astronomical-event", status:"under-investigation",
    claimAr:"خسوف القمر سنة 4 هـ", claimEn:"Lunar eclipse in year 4 AH",
    authorUse:"Dating anchor for the calendar state in 4 AH",
    independentCheck:"Recompute lunar eclipse(s) visible from Medina near candidate 4 AH dates; compare local circumstances with the historical report",
    reproducible: true, testable: true },
  { id:"EV-18.14", ch:18, printedPage:268, cat:"astronomical-event", status:"under-investigation",
    claimAr:"كسوف الشمس سنة 6 هـ", claimEn:"Solar eclipse in year 6 AH",
    authorUse:"Second astronomical dating anchor",
    independentCheck:"Solar eclipse catalog over the Hijaz; require geographic visibility for the reported day/period",
    reproducible: true, testable: true },
  { id:"EV-18.15", ch:18, printedPage:269, cat:"astronomical-event", status:"under-investigation",
    claimAr:"كسوف الشمس ووفاة إبراهيم ابن النبي سنة 10 هـ", claimEn:"Solar eclipse coinciding with the death of Ibrahim (the Prophet's son), 10 AH",
    authorUse:"A widely reported double event; the author uses its calendar placement",
    independentCheck:"Independent reports date Ibrahim's death; the eclipse claim itself is assessed in classical sources — recompute eclipse visibility for candidate dates",
    reproducible: true, testable: true,
    note:"Classical historians note that eclipses do not occur on a prophet's death by divine law; the report's reliability is itself a research question" },
  { id:"EV-18.16", ch:18, printedPage:272, cat:"astronomical-event", status:"under-investigation",
    claimAr:"كسوف الشمس ووفاة النبي سنة 11 هـ", claimEn:"Solar eclipse and the Prophet's death, 11 AH",
    authorUse:"Calendrical anchor for 11 AH",
    independentCheck:"Recompute eclipses near the conventional death date (May/June 632 CE); a visible Hijaz solar eclipse matching the report would need to fit",
    reproducible: true, testable: true,
    note:"Mainstream chronology places no visible Hijaz solar eclipse at the Prophet's death — flagged for careful, unbiased testing" },
  { id:"EV-18.33", ch:18, printedPage:331, cat:"astronomical-event", status:"under-investigation",
    claimAr:"خسوف القمر ليلة معركة صفين سنة 37 هـ", claimEn:"Lunar eclipse on the night of Siffin, 37 AH",
    authorUse:"Anchor for the intercalary month of 37 AH",
    independentCheck:"Lunar eclipses in summer 657 CE; Siffin dating in early sources spans several candidates — check which are visible",
    reproducible: true, testable: true },
  { id:"EV-18.37", ch:18, printedPage:343, cat:"astronomical-event", status:"under-investigation",
    claimAr:"كسوف الشمس عند محاولة معاوية نقل منبر رسول الله من المدينة سنة 50 هـ", claimEn:"Solar eclipse during Mu'awiya's attempt to move the Prophet's pulpit, 50 AH",
    authorUse:"Anchor for 50 AH calendar state",
    independentCheck:"Solar eclipses visible from Medina in 670/671 CE; the pulpit-transfer report is in Tabari (attribution to be verified)",
    reproducible: true, testable: true },
  { id:"EV-18.44", ch:18, printedPage:365, cat:"astronomical-event", status:"unreviewed",
    claimAr:"كسوف الشمس زمن فاجعة كربلاء", claimEn:"Solar eclipse at the time of Karbala",
    authorUse:"Seasonal anchor for Muharram 61 AH",
    independentCheck:"Solar eclipses Oct 680 CE; a visible eclipse over the Hijaz/Kufa on the model's predicted day would be a strong test — none is recorded in standard catalogs",
    reproducible: true, testable: true,
    note:"Mainstream sources report no solar eclipse at Karbala; treat the report's existence as the primary research question" },
  { id:"EV-18.46", ch:18, printedPage:371, cat:"astronomical-event", status:"unreviewed",
    claimAr:"كسوف الشمس بعد انتهاء واقعة الأزارقة الخوارج سنة 68 هـ", claimEn:"Solar eclipse after the Azariqa affair, 68 AH",
    authorUse:"Anchor for 68 AH",
    independentCheck:"Solar eclipses visible in the region in 687/688 CE",
    reproducible: true, testable: true },
  // documentary evidence items
  { id:"EV-18.24", ch:18, printedPage:305, cat:"papyri", status:"under-investigation",
    claimAr:"مجموعة أوراق بردية سنة 22 هـ", claimEn:"A collection of papyri from 22 AH",
    authorUse:"Earliest-layer documentary evidence for the calendar's form",
    independentCheck:"Published editions of early Arabic papyri (PERF 558 = 22 AH is the famous one) — check its month name and day",
    reproducible: true, testable: true,
    note:"PERF 558 (22 AH) is genuinely the earliest dated Arabic papyrus — but it uses a month of the local calendar; what it proves about the Hijri calendar's structure is exactly the research question" },
  { id:"EV-18.36", ch:18, printedPage:341, cat:"inscription", status:"under-investigation",
    claimAr:"نقش جدارا (الجرف) سنة 42 هـ", claimEn:"The Jarrada (Ghurab?) dam inscription, 42 AH",
    authorUse:"Author argues the 42 AH inscription implies the calendar was still intercalated",
    independentCheck:"Publication of the dam inscription (commonly dated 58 AH in scholarship — the author's reading of 42 is the contested point)",
    reproducible: false, testable: true,
    note:"The famous dam inscription near Ta'if is usually read as 58 AH; the author's different reading is a core research claim to verify letter by letter" },
  { id:"EV-19.3.2", ch:19, printedPage:386, cat:"papyri", status:"under-investigation",
    claimAr:"بردية سنة 57 هـ", claimEn:"Papyrus dated 57 AH",
    authorUse:"Evidence for when the purely lunar calendar was in force",
    independentCheck:"Published papyri dated 54–57 AH (Nessana, PERF) and their month/season consistency",
    reproducible: true, testable: true },
  { id:"EV-19.3.3", ch:19, printedPage:387, cat:"papyri", status:"under-investigation",
    claimAr:"برديات نسانا وخاصة P.Ness. 3.62 — سنوات 54–57 هـ", claimEn:"Nessana papyri, especially P.Ness. 3.62 — years 54–57 AH",
    authorUse:"Dated bilingual documents to test calendar seasonality",
    independentCheck:"P.Ness. 3.62's published edition pairs a regnal and an indiction dating; recompute the implied month alignment",
    reproducible: true, testable: true },
  { id:"EV-18.34", ch:18, printedPage:334, cat:"historical-chronicle", status:"under-investigation",
    claimAr:"نصوص تدل على إضافة شهر كبيس في سنة 37 هـ (مراسلات أم المؤمنين عائشة، مدة صفين، اجتماع الحكمين، إيقاف القتال بالشهر الحرام)", claimEn:"Texts indicating an intercalary month in 37 AH (Aisha's correspondence, Siffin's duration, the arbitration, halting combat in the sacred month)",
    authorUse:"Argument that a 13th month appeared between 36 and 37 AH",
    independentCheck:"Compare the month counts between the events as reported in Tabari/al-Baladhuri against both calendar hypotheses",
    reproducible: true, testable: true },
  { id:"EV-19.3.4", ch:19, printedPage:388, cat:"hadith-report", status:"unreviewed",
    claimAr:"معنى: فحجّ الناس حجة واحدة ولم يحجّوا سني أحدى وستّ", claimEn:"'The people performed Hajj once and did not perform Hajj for six years' (attributed report)",
    authorUse:"Reading: six missed Hajj seasons implies calendar dislocation before Umar's reform",
    independentCheck:"Locate the report's primary source and isnad; check its classical authentication status (it is not among standard canonical collections as phrased)",
    reproducible: false, testable: false },
  { id:"EV-20.2", ch:20, printedPage:398, cat:"hadith-report", status:"unreviewed",
    claimAr:"الناس يصومون آخر الزمان غير مضمانّهم (منسوب لأهل البيت)", claimEn:"'People fast out of step with its time' (attributed to Ahl al-Bayt)",
    authorUse:"Argument that the Imams indicated calendar drift",
    independentCheck:"Source-critical review: which collection, which isnad, which grading — contested attributions must be presented with their authentication differences",
    reproducible: false, testable: false },
  { id:"EV-2.1", ch:2, printedPage:53, cat:"quranic-interpretation", status:"under-investigation",
    claimAr:"هل لسورة القدر علاقة بالتقويم الهجري — علامات ليلة القدر", claimEn:"Surah al-Qadr's signs as calendar markers (author's central numerical correspondences)",
    authorUse:"The '124+ evidences' headline: correspondences between the surah's numbers and calendar cycles",
    independentCheck:"Each correspondence is a numerical-symbolism item — check the arithmetic, then ask the historical question of whether any documented pre-Islamic system encodes it",
    reproducible: true, testable: true,
    note:"Numerical correspondence, even when arithmetically correct, is not independent historical evidence — the platform classifies these as numerical-symbolism, never as proof" },
  { id:"EV-1.6", ch:1, printedPage:41, cat:"numerical-symbolism", status:"under-investigation",
    claimAr:"دورة ميتونية وتوقيت الكبس في 19 سنة", claimEn:"Metonic cycle and intercalation timing within 19 years",
    authorUse:"The frame of the author's reconstructed calendar",
    independentCheck:"The Metonic cycle is real astronomy; the historical claim that the Arabs used it this way needs documentary evidence",
    reproducible: true, testable: true },
  { id:"EV-1.9", ch:1, printedPage:49, cat:"numerical-symbolism", status:"unreviewed",
    claimAr:"دورة الـ111 شهر قمري (TRITOS)", claimEn:"The 111-lunar-month (tritos) cycle",
    authorUse:"Alternative intercalation sub-structure in the author's model",
    independentCheck:"111 lunations ≈ 9.01 years — the tritos is an eclipse-cycle relative; its calendrical use in pre-Islamic Arabia needs attestation",
    reproducible: true, testable: true },
];

// Research questions seeded from the book's own investigation agenda (spec §9D)
const HIJRI_RESEARCH_QUESTIONS = [
  "Was pre-Islamic Arabian intercalation (nasi') systematic (Metonic) or ad hoc, as most academic treatments conclude?",
  "What exactly was the Qalamis / Nasa'ah institution, and is Abu Thumama Junada ibn Awf's role attested outside later sources?",
  "Is 'Safar al-Awwal' attested as a month name in any pre-Islamic or early Islamic documentary source?",
  "Do the Nessana papyri (P.Ness. 3.62 and the 54–57 AH contracts) align better with a purely lunar or an intercalated calendar?",
  "Does the Jarrada dam inscription read 42 AH (author) or 58 AH (scholarly consensus)? A letter-by-letter review is required.",
  "Can any of the reported 4, 6, 10, 11 AH eclipses be confirmed astronomically AND matched to the author's predicted dates without circular parameter fitting?",
  "If intercalation ended decades after the Hijra (not at it), what would the Umar-era reform reports (al-Bukhari's three reports) actually describe?",
  "Are the Laylat al-Qadr sign correspondences (chapter 2 and throughout) arithmetically correct, and do they have any documented historical antecedent?",
];

if (typeof module !== "undefined" && module.exports){
  module.exports = { HIJRI_BOOK, HIJRI_TOC, EVIDENCE_REGISTRY, RESEARCH_STATUSES, EVIDENCE_CATEGORIES, HIJRI_RESEARCH_QUESTIONS };
}
