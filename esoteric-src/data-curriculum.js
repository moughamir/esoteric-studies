// Curriculum data — editable content layer, fully separate from app code.
// Domains (6) → Series → Chapters (lessons). 12-month program maps months to series.
const DOMAINS = [
  { id:"occultism", num:"01", ico:"⚗", name:"Occultism & Western Esotericism",
    desc:"The history of Western esoteric currents — Hermeticism, Gnosticism, Neoplatonism, alchemy, astrology and Renaissance occult philosophy — studied as intellectual history, not as practice.",
    topics:["History of Western esotericism","Hermetic philosophy","Gnosticism","Neoplatonism","Alchemy","Astrology as intellectual tradition","Symbolism & ritual studies","Renaissance occult philosophy","Modern esoteric movements"] },
  { id:"kabbalah", num:"02", ico:"✡", name:"Kabbalah & Jewish Mysticism",
    desc:"Historical development of Jewish mysticism from Sefer Yetzirah through the Zohar to Lurianic Kabbalah, with careful attention to primary texts and academic scholarship.",
    topics:["Introduction to Jewish mysticism","Historical development of Kabbalah","Sefer Yetzirah","Sefer ha-Bahir","Zohar","Ein Sof","Sefirot & the Tree of Life","Hebrew letters & gematria","Lurianic Kabbalah & Tzimtzum","Comparative symbolic systems"] },
  { id:"quran", num:"03", ico:"☾", name:"Quran, Islamic Studies & Metaphysics",
    desc:"Quranic sciences, Tafsir methodology, Arabic morphology, Aqidah, Hadith methodology, and the metaphysical vocabulary of the Quran: Ruh, Nafs, Qalb, Aql, Ghayb, Jinn and Mala'ika.",
    topics:["Quranic sciences & Tafsir methodology","Arabic morphology & Quranic vocabulary","Aqidah & Tawhid","Sunnah & Hadith methodology","Al-Ruh","Al-Nafs","Al-Qalb","Al-Aql","Al-Fitrah","Al-Ghayb","Jinn & Mala'ika","Sihr in Islamic theology","Islamic cosmology & classical philosophy"] },
  { id:"rouhaniyat", num:"04", ico:"✧", name:"Tasawwuf, Rouhaniyat & Spiritual Development",
    desc:"Established Islamic spirituality — Ihsan, Tazkiyat al-Nafs, Dhikr, Muraqabah, the Maqamat — kept strictly distinct from historical occult sciences (Ilm al-Huruf, Jafr, talismans), which are studied academically only.",
    topics:["History of Tasawwuf","Ihsan","Tazkiyat al-Nafs","Dhikr","Dua","Tafakkur & Tadabbur","Muraqabah","Muhasabah","Maqamat & Ahwal","Classical Sufi scholarship","Islamic spiritual ethics","Ruqyah: authenticated foundations","Historical esoteric sciences (academic)"] },
  { id:"psych", num:"05", ico:"◍", name:"Psychology, Neuroscience & Consciousness",
    desc:"Cognitive psychology, Jungian analytical psychology, dream and perception research, neuropsychology and the neuroscience of consciousness — the empirical lens for investigating human experience.",
    topics:["History of psychology","Cognitive psychology","Analytical psychology & Jung","Conscious & unconscious processes","Archetypes & symbolic interpretation","Dreams & dream research","Perception & memory","Attention & cognition","Religious & mystical experiences","Neuropsychology","Brain anatomy & neural networks","Neuroscience of consciousness","Meditation & attention research","Cognitive biases & scientific reasoning"] },
  { id:"tech", num:"06", ico:"⌘", name:"Technology, Intelligence & Information Theory",
    desc:"Information theory, cybernetics, complex systems, machine intelligence and knowledge representation — computational instruments for organizing and interrogating your research.",
    topics:["Information theory","Entropy & information","Cybernetics","Systems thinking","Complex systems & emergence","Artificial intelligence","Machine learning","Neural networks","Computational cognition","NLP","Semantic networks & knowledge graphs","Human–machine intelligence","AI-assisted textual research"] },
];

// 12-month program (from the master roadmap, upload file §II)
const PROGRAM = [
  { month:1,  phase:"Phase 1 · Foundations", domain:"quran", title:"Research methodology & Islamic foundations",
    objectives:["Distinguish Aqidah, Fiqh, Tafsir, Hadith and Tasawwuf as disciplines","Build a personal source-classification system","Understand Zahir/Batin and the boundaries of interpretation"],
    deliverable:"Your personal research methodology and source classification system.", seriesId:"foundations" },
  { month:2,  phase:"Phase 1 · Foundations", domain:"quran", title:"Quranic studies & Quranic cosmology",
    objectives:["Learn Tafsir methodology through al-Tabari and Ibn Kathir","Map Quranic vocabulary: Ruh, Nafs, Qalb, Ghayb, Fitrah","Study Ayat al-Kursi, Surah al-Jinn, al-Shams and the Mu'awwidhatayn"],
    deliverable:"A Quranic concept dictionary with Arabic terms, verses, interpretations and references.", seriesId:"quranic-metaphysics" },
  { month:3,  phase:"Phase 1 · Foundations", domain:"quran", title:"Islamic psychology & metaphysics",
    objectives:["Relate Ruh, Nafs, Qalb and Aql precisely","Study the three stations of the Nafs","Distinguish scriptural teaching from philosophical interpretation"],
    deliverable:"An Islamic conceptual model of the human person.", seriesId:"quranic-metaphysics" },
  { month:4,  phase:"Phase 2 · Islamic spiritual & esoteric traditions", domain:"quran", title:"Al-Ghayb, Jinn and the unseen",
    objectives:["Study Quranic descriptions of Jinn and Mala'ika","Understand revelation and the limits of human knowledge","Treat Sihr theologically; separate Ruqyah from occult claims"],
    deliverable:"An evidence-based Islamic reference on the unseen.", seriesId:"ghayb-unseen" },
  { month:5,  phase:"Phase 2 · Islamic spiritual & esoteric traditions", domain:"rouhaniyat", title:"Tasawwuf and Rouhaniyat",
    objectives:["Study Tazkiyat al-Nafs, Ihsan, Dhikr, Muraqabah","Read al-Ghazali, al-Qushayri and al-Muhasibi critically","Build a sustainable personal practice"],
    deliverable:"A personal, sustainable spiritual practice journal.", seriesId:"tasawwuf-path" },
  { month:6,  phase:"Phase 2 · Islamic spiritual & esoteric traditions", domain:"rouhaniyat", title:"Islamic esoteric sciences: historical investigation",
    objectives:["Study Ilm al-Huruf, Abjad, Jafr academically","Map magic squares, talismans and al-Buni's Shams al-Ma'arif as history","Maintain the line between documentation and religious authorization"],
    deliverable:"A historical map of Islamic occult sciences.", seriesId:"islamic-occult-history" },
  { month:7,  phase:"Phase 3 · Comparative esotericism", domain:"kabbalah", title:"Kabbalah and Jewish mysticism",
    objectives:["Trace Kabbalah's historical development","Read Sefer Yetzirah, Sefer ha-Bahir and the Zohar with scholarship","Learn the Sefirot, Ein Sof, gematria and Lurianic Tzimtzum"],
    deliverable:"A structured Kabbalistic glossary and historical timeline.", seriesId:"kabbalah-origins" },
  { month:8,  phase:"Phase 3 · Comparative esotericism", domain:"occultism", title:"Hermeticism, Gnosticism & Western occultism",
    objectives:["Read the Corpus Hermeticum and Neoplatonic sources","Study Gnosticism, alchemy and Renaissance occult philosophy","Compare traditions without forcing equivalences"],
    deliverable:"A comparative tradition map.", seriesId:"hermetic-gnostic" },
  { month:9,  phase:"Phase 4 · Scientific & technological investigation", domain:"psych", title:"Psychology and Jungian analytical psychology",
    objectives:["Ground cognitive psychology and biases","Study Jung: archetypes, projection, individuation","Analyze religious experience psychologically without metaphysical assumptions"],
    deliverable:"A psychological framework for studying symbolic experience.", seriesId:"jung-depth" },
  { month:10, phase:"Phase 4 · Scientific & technological investigation", domain:"psych", title:"Neuroscience and consciousness",
    objectives:["Learn brain anatomy and consciousness theories","Study sleep, dreams, attention and meditation research","Separate subjective experience from measurable correlates"],
    deliverable:"A research paper on consciousness, perception and altered states.", seriesId:"neuro-consciousness" },
  { month:11, phase:"Phase 4 · Scientific & technological investigation", domain:"tech", title:"Technology, AI and information theory",
    objectives:["Master information theory, entropy and cybernetics","Study neural networks and knowledge graphs hands-on","Build a computational knowledge graph of your research"],
    deliverable:"A computational knowledge graph connecting your concepts and sources.", seriesId:"info-intelligence" },
  { month:12, phase:"Phase 5 · Synthesis", domain:"quran", title:"Comparative synthesis and original research",
    objectives:["Compare traditions with methodological discipline","Test the limits of symbolic comparisons","Write an original, referenced analytical paper"],
    deliverable:"An interdisciplinary research portfolio.", seriesId:"synthesis-capstone" },
];

// Series (tutorial series). Chapters carry real lesson content (in lessons-*.js).
// status: "live" | "draft" | "planned" — unfinished content is explicitly marked.
const SERIES = [
  { id:"foundations", domain:"quran", ico:"✦", status:"live", featured:true,
    title:"Foundations: Methodology & the Islamic Knowledge Tradition",
    tagline:"How knowledge is classified, transmitted and verified before you study anything esoteric.",
    months:[1],
    desc:"A methodology-first opening to the entire curriculum. You will learn how the Islamic knowledge tradition divides its disciplines, what counts as a source, and how to build a personal epistemic classification system that will govern everything you study afterwards.",
    outcomes:["Define Aqidah, Fiqh, Tafsir, Hadith and Tasawwuf and their distinct authorities","Build a source-classification rubric (scriptural → speculative)","Understand Zahir and Batin and why the distinction protects both faith and scholarship"],
    prereqIds:[] },
  { id:"quranic-metaphysics", domain:"quran", ico:"☾", status:"live", featured:true,
    title:"Quranic Metaphysics: Ruh, Nafs, Qalb & the Seen/Unseen",
    tagline:"The Quran's own vocabulary for the human soul and the unseen — read through Tafsir.",
    months:[2,3],
    desc:"An exact study of the Quran's metaphysical vocabulary. Every concept is anchored to specific verses and classical Tafsir, so that later comparisons with Kabbalah or psychology start from what the text actually says rather than from popular interpretation.",
    outcomes:["Read key verses on Ruh, Nafs, Qalb and Ghayb with their Tafsir","Build a Quranic concept dictionary entry format","Confidently separate Quranic teaching from later philosophical elaboration"],
    prereqIds:["foundations"] },
  { id:"ghayb-unseen", domain:"quran", ico:" ✧", status:"live",
    title:"Al-Ghayb: Jinn, Mala'ika & the Limits of Knowledge",
    tagline:"What the Quran actually says about the unseen — and where human knowledge stops.",
    months:[4],
    desc:"Surah al-Jinn, Ayat al-Kursi, the Mu'awwidhatayn and the theology of Sihr, studied with the same source discipline as the rest of the curriculum. The unit closes the Islamic-metaphysics phase and prepares the historical study of occult claims in Month 6.",
    outcomes:["Cite the principal verses on Jinn, Mala'ika and Ghayb","Explain Islamic theology's position on Sihr and Ruqyah","Distinguish revealed doctrine from folklore and later legend"],
    prereqIds:["quranic-metaphysics"] },
  { id:"tasawwuf-path", domain:"rouhaniyat", ico:"❖", status:"live",
    title:"Tasawwuf & Rouhaniyat: The Purification Path",
    tagline:"Ihsan, Tazkiyah, Dhikr, Muraqabah — the authenticated spiritual curriculum.",
    months:[5],
    desc:"The practical-spiritual core of the curriculum, built strictly on established Islamic worship. You will study the Maqamat framework of classical Sufi scholarship and design a personal, sustainable practice — while keeping historical occult practices firmly outside the devotional frame.",
    outcomes:["Outline the Maqamat and Ahwal framework from al-Qushayri's Risala","Design a personal practice journal (Dhikr, Tafakkur, Muhasabah)","State the boundary between Islamic spirituality and occult practice"],
    prereqIds:["ghayb-unseen"] },
  { id:"islamic-occult-history", domain:"rouhaniyat", ico:"⌗", status:"draft",
    title:"Historical Islamic Esoteric Sciences",
    tagline:"Ilm al-Huruf, Abjad, Jafr and Shams al-Ma'arif — as history, never as instruction.",
    months:[6],
    desc:"A historical-critical survey of the occult sciences that grew in Islamicate civilization: letter magic, Abjad numerology, divinatory Jafr, talismans and magic squares, and the reception of Ahmad al-Buni's corpus. The unit is explicitly academic.",
    outcomes:["Timeline the development of Ilm al-Huruf and related sciences","Explain the Abjad system and read a magic square historically","Document theological positions on these practices"],
    prereqIds:["ghayb-unseen"] },
  { id:"kabbalah-origins", domain:"kabbalah", ico:"✡", status:"draft",
    title:"Kabbalah: Origins, Texts & the Tree of Life",
    tagline:"From Sefer Yetzirah to Lurianic Tzimtzum — a scholarly entry into Jewish mysticism.",
    months:[7],
    desc:"The comparative-esotericism phase opens with Jewish mysticism: Merkabah and Heikhalot backgrounds, Sefer Yetzirah's letter-mysticism, the Bahir, the Zohar, the Sefirot and Ein Sof, gematria, and Luria's Tzimtzum — taught from academic scholarship (Scholem, Dan, Idel).",
    outcomes:["Reconstruct Kabbalah's historical timeline","Explain the Sefirot and Ein Sof accurately","Recognize Hebrew letters and compute basic gematria"],
    prereqIds:["foundations"] },
  { id:"hermetic-gnostic", domain:"occultism", ico:"⚗", status:"draft",
    title:"Hermeticism, Gnosticism & the Western Current",
    tagline:"Corpus Hermeticum, Neoplatonism, alchemy and the Renaissance magus.",
    months:[8],
    desc:"The Western esoteric current from late antiquity to the Renaissance: the Corpus Hermeticum, Gnostic movements, Neoplatonism, alchemy's historical development, Ficino, Pico and Agrippa, and how modern esotericism emerged from rejection as much as continuity.",
    outcomes:["Read Hermetic texts with critical apparatus","Map Gnostic mythologies historically","Explain Renaissance magic's intellectual context"],
    prereqIds:["kabbalah-origins"] },
  { id:"jung-depth", domain:"psych", ico:"◍", status:"draft",
    title:"Jung & Depth Psychology",
    tagline:"Archetypes, the unconscious and symbolic experience — an investigative instrument.",
    months:[9],
    desc:"Psychology enters the curriculum as a method, not a metaphysics. Cognitive foundations first, then Jung's analytical psychology: archetypes, the collective unconscious, projection, individuation — and how to study religious and symbolic experience without assuming its cause.",
    outcomes:["Apply core cognitive-psychology concepts","Explain Jungian theory and its criticisms","Analyze symbolic experience without metaphysical reduction"],
    prereqIds:["quranic-metaphysics"] },
  { id:"neuro-consciousness", domain:"psych", ico:"◐", status:"planned",
    title:"Neuroscience & the Study of Consciousness",
    tagline:"What is measurable, what is experienced, and the difference between the two.",
    months:[10],
    desc:"Brain anatomy, major consciousness theories (Global Workspace, IIT), sleep and dream research, attention and meditation studies. The unit insists on the distinction between subjective experience and its neural correlates.",
    outcomes:["Compare major theories of consciousness","Evaluate meditation research critically","Write a consciousness research paper"],
    prereqIds:["jung-depth"] },
  { id:"info-intelligence", domain:"tech", ico:"⌘", status:"planned",
    title:"Information, Systems & Machine Intelligence",
    tagline:"Entropy, feedback, emergence and the computational study of mind and text.",
    months:[11],
    desc:"The technological lens: Shannon entropy, cybernetic feedback, complexity and emergence, neural networks, and how knowledge graphs represent meaning. Includes hands-on computational exercises applied to your own research corpus.",
    outcomes:["Compute entropy and information measures","Explain feedback and emergence in complex systems","Build a knowledge graph from your research notes"],
    prereqIds:["jung-depth"] },
  { id:"synthesis-capstone", domain:"quran", ico:"✧", status:"planned",
    title:"Comparative Synthesis & Original Research",
    tagline:"Where all six domains meet — under strict methodological control.",
    months:[12],
    desc:"The capstone: comparative tables across traditions, the limits of symbolic comparison (Ruh vs. consciousness, Qalb vs. cognition, Sefirot vs. Asma wa Sifat — and why equivalences fail), and an original, referenced analytical paper.",
    outcomes:["Produce a comparative matrix with source discipline","Defend methodological limits of comparison","Complete an original research paper"],
    prereqIds:["kabbalah-origins","hermetic-gnostic","neuro-consciousness","info-intelligence"] },
];

// Utilities over curriculum data
const SERIES_BY_ID = Object.fromEntries(SERIES.map(s=>[s.id,s]));
const DOMAINS_BY_ID = Object.fromEntries(DOMAINS.map(d=>[d.id,d]));
function seriesChapters(sid){ return CHAPTERS.filter(c=>c.seriesId===sid); }
function seriesPct(sid){
  const ch = seriesChapters(sid); if(!ch.length) return 0;
  const done = ch.filter(c=>STORE.progress[c.id]).length;
  return Math.round(100*done/ch.length);
}
function domainPct(did){
  const ss = SERIES.filter(s=>s.domain===did); let n=0,d=0;
  ss.forEach(s=>{ const ch=seriesChapters(s.id); n+=ch.length; d+=ch.filter(c=>STORE.progress[c.id]).length; });
  return n?Math.round(100*d/n):0;
}
function overallPct(){
  const n=CHAPTERS.length, d=CHAPTERS.filter(c=>STORE.progress[c.id]).length;
  return n?Math.round(100*d/n):0;
}
