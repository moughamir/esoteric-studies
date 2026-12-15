// Lessons B: Quranic Metaphysics series (2 full chapters)
// Quranic Arabic is quoted with translation + reference. Tafsir views are paraphrased and labelled.

const Q1 = {
  id:"q1", seriesId:"quranic-metaphysics", num:1, status:"live", minutes:40,
  title:"Al-Ruh: The Spirit About Which You Have Little Knowledge",
  summary:"The Quran answers the question of the Ruh directly — with a boundary rather than a mechanism. This chapter reads 17:85 with its classical context and builds your first concept-dictionary entry.",
  epistemic:["SCRIPTURAL","CLASSICAL"],
  concepts:["al-ruh","al-nafs","al-ghayb"],
  objectives:[
    "Recite and understand Quran 17:85 in Arabic and translation",
    "Summarize what the verse affirms and — crucially — withholds about the Ruh",
    "Draft a concept-dictionary entry in the platform's standard format",
  ],
  resources:["tabari","ibn-kathir","quran-mustansir"],
  playgrounds:{
    ruhdic:{ label:"concept-dictionary.js — build your first entry", code:
`// The Month-2 deliverable is a Quranic concept
// dictionary. Here is the entry schema — fill it in
// for a second concept (try: al-Qalb, from Q 22:46).
const entry = {
  term: "الروح (al-Ruh)",
  verses: [
    { ref: "17:85", text: "They ask you about the Ruh. Say: the Ruh is of the command of my Lord, and you have been given of knowledge only a little." },
    { ref: "15:29", text: "…and I breathed into him of My Ruh." },
    { ref: "32:9", text: "Then He made him and breathed into him of His Ruh…" }
  ],
  affirms: [
    "The Ruh is real and of God's command (amr)",
    "Human knowledge of its nature is deliberately limited",
    "It is associated with the origin of the human being"
  ],
  withholds: [ "its mechanism", "its substance", "its relation to matter" ],
  tafsir_note:
    "Classical commentators (Tabari; Ibn Kathir) take the verse " +
    "as a boundary statement: the Ruh belongs to God's command, " +
    "and questioning beyond the text yields 'little knowledge'.",
  // your turn: clone this object for al-Qalb
};
console.log("TERM:", entry.term);
entry.verses.forEach(v =>
  console.log("  Q", v.ref, "—", v.text));
console.log("\\nAFFIRMS:");
entry.affirms.forEach(a => console.log("  +", a));
console.log("WITHHOLDS:");
entry.withholds.forEach(w => console.log("  -", w));
console.log("\\nTAFSIR:", entry.tafsir_note);` },
  },
  diffs:{},
  quiz:[
    { type:"mc", q:"Quran 17:85 answers the question about the Ruh by…",
      opts:["Describing its mechanism in detail","Stating it belongs to God's command and that human knowledge of it is little","Identifying it with the soul that sins","Saying it is identical to breath"], a:1,
      expl:"'The Ruh is of the command (amr) of my Lord, and you have been given of knowledge only a little' — an ontological placement plus an epistemic boundary, not a mechanism." },
    { type:"tf", q:"Because the Quran says knowledge of the Ruh is 'little', theories identifying the Ruh with electromagnetic fields or pure information are Quranically confirmed.", a:false,
      expl:"The verse withholds mechanism. Identifying the Ruh with a physical substrate is a speculative overlay — it claims the 'little' the verse already denied you, just in modern vocabulary." },
    { type:"match", q:"Match each Quranic term to its closest gloss:",
      pairs:[ {l:"Al-Ruh", r:"The spirit — of God's command"}, {l:"Al-Nafs", r:"The self/soul, incl. to its desires"}, {l:"Al-Qalb", r:"The heart — seat of understanding"}, {l:"Al-Aql", r:"Intellect/reasoning"} ] },
    { type:"sa", q:"What feature of 17:85 makes it a 'boundary verse' rather than a definition?",
      a:["command","amr","little","knowledge","boundary","withholds"], expl:"It locates the Ruh in God's command and caps human knowledge at 'a little' — it places the concept ontologically while withholding definition." },
  ],
  body: () => `
${h2("verse","The verse")}
${ayah("وَيَسْأَلُونَكَ عَنِ الرُّوحِ ۖ قُلِ الرُّوحُ مِنْ أَمْرِ رَبِّي وَمَا أُوتِيتُم مِّنَ الْعِلْمِ إِلَّا قَلِيلًا","They ask you about the Ruh. Say: the Ruh is of the command of my Lord — and you have been given of knowledge only a little.","Al-Isra 17:85")}
${p(`The occasion, as reported in the classical literature, is a challenge question — the askers wanted a mechanism, an account of what the Ruh <em>is</em>. The answer redirects: the Ruh belongs to the ${term("amr","al-ruh")} — the command, the affairs — of God. And the final clause does something unusual: it states the epistemic limit of the audience explicitly. ${tag_ep("SCRIPTURAL")} ${quote(`This verse functions as the tradition's own 'no-go' sign for exactly the questions speculative systems claim to answer. Later chapters on Jung and on consciousness will keep returning to it as the reference point: the Quran defines the Ruh by its origin and its limit, not by its mechanism.`,"Why this verse anchors the curriculum")}`)}
${h2("tafsir","What the commentators do with it")}
${p(`${tag_ep("CLASSICAL")} Tabari's treatment of 17:85, in paraphrase, is characteristic: he transmits the wording and the occasion, then addresses the theological point that the Ruh is not something whose essential nature humans can grasp — God's statement caps the inquiry. Ibn Kathir follows the same line, citing the verse's own final clause as the operative lesson. Neither commentary speculates about substance, motion or subtle anatomy — and that restraint, from the tradition's most-cited exegetes, is itself instructive. Where the classical tradition is silent, later systems that fill the silence are adding, not transmitting.`)}
${h2("boundary","Why a boundary is a gift")}
${p(`A boundary statement protects on two fronts. Against reductive science: nothing in 17:85 conflicts with a neuroscientist saying 'we have no complete theory of consciousness' — both are humility claims. Against expansive occultism: any system claiming detailed knowledge of the spirit's mechanics — its colors, numbers, gates — is contradicted by the verse before the argument even starts. ${tag_ep("THEOLOGICAL")} Your concept dictionary should record both protections as the entry's 'function' field.`)}
${h2("entry","Your first dictionary entry")}
${p(`The Month-2 deliverable is a Quranic concept dictionary. Build it programmatically so entries stay uniform and comparable — the schema below is the standard format every concept takes in your vault. Fill in the al-Qalb entry yourself using Q 22:46.`)}
{{PG:ruhdic}}
${h2("next","Looking ahead")}
${p(`The next chapter takes the ${term("Al-Nafs","al-nafs")} — a term the Quran uses far more often, and very differently: the Nafs appears in the first person, entangled with desire, capable of being commanded, exhorted and purified. The contrast with the Ruh's absolute reserve is the single most productive tension in Islamic psychology, and it structures Month 3.`)}
{{QUIZ}}
`};

const Q2 = {
  id:"q2", seriesId:"quranic-metaphysics", num:2, status:"live", minutes:45,
  title:"Al-Nafs: The Self That Commands, Blames, and Rests",
  summary:"The Quran speaks of the Nafs in three stations — commanding evil, self-reproaching, finally at rest. This chapter maps the verses, reads Surah al-Shams, and sets up the comparison the whole curriculum is building toward.",
  epistemic:["SCRIPTURAL","CLASSICAL"],
  concepts:["al-nafs","nafs-stations","al-qalb"],
  objectives:[
    "Cite the principal verses for the three stations of the Nafs",
    "Read Surah al-Shams 91 with attention to its purification oath",
    "Explain why the Nafs — unlike the Ruh — is described as changeable",
  ],
  resources:["tabari","ibn-kathir","quran-mustansir","qushayri"],
  playgrounds:{
    stations:{ label:"nafs-stations.js — the map as data", code:
`// The three Quranic stations of the Nafs.
// Verse refs to verify yourself in your Mushaf.
const stations = [
  {
    name: "Nafs al-Ammarah",
    verse: "12:53",
    gloss: "the self that commands to evil",
    direction: "pulls toward desire",
  },
  {
    name: "Nafs al-Lawwamah",
    verse: "75:2",
    gloss: "the self-reproaching self",
    direction: "conscience activated",
  },
  {
    name: "Nafs al-Mutma'innah",
    verse: "89:27-30",
    gloss: "the self at rest",
    direction: "called back to its Lord",
  },
];
// Q 91 oath structure: purification is the goal
const shams = {
  surah: "al-Shams (91)",
  oath: "the sun and its brightness…",
  pivot: "91:9-10",
  pivot_text:
    "Successful is the one who purifies it, " +
    "and ruined is the one who corrupts it.",
};
console.log("STATIONS OF THE NAFS");
stations.forEach((s, i) => {
  console.log(\`\${i+1}. \${s.name} (Q \${s.verse})\`);
  console.log(\`     \${s.gloss} — \${s.direction}\`);
});
console.log("\\nPIVOT:", shams.surah, shams.pivot);
console.log("  ", shams.pivot_text);` },
  },
  diffs:{
    ruh_vs_nafs:{ label:"Ruh vs Nafs — the working contrast", before:
`// The Ruh (Q 17:85)
nature   : of God's command
knowledge: capped — "only a little"
verbs    : breathed, given
tone     : absolute reserve

// ...one term, treated as mystery`,
    after:
`// The Nafs (12:53, 75:2, 89:27)
nature   : the accountable self
knowledge: described richly
verbs    : commands, blames, rests
tone     : addressed, trainable

// ...a different term, a different
//   epistemic register — never merge them` },
  },
  quiz:[
    { type:"mc", q:"The three stations of the Nafs — Ammarah, Lawwamah, Mutma'innah — correspond to verses…",
      opts:["12:53, 75:2, 89:27–30","17:85, 2:255, 112:1","91:1–4 only","3:190 and 41:53"], a:0,
      expl:"Yusuf 12:53 (the self that commands evil), al-Qiyamah 75:2 (the reproaching self), al-Fajr 89:27–30 (the self at rest, called back to its Lord)." },
    { type:"tf", q:"Surah al-Shams (91) frames purification of the self as central to its oath sequence.", a:true,
      expl:"After the oath chain, 91:9–10 declares success for the one who purifies the self (zakah/zakka root) and ruin for the one who corrupts it." },
    { type:"mc", q:"Why does this curriculum refuse to translate the Nafs as simply 'consciousness'?",
      opts:["The words are too long","The Nafs is defined by moral accountability and changeability — consciousness is a descriptive, non-moral term","Arabic has no word for self","Consciousness was discovered in the 20th century"], a:1,
      expl:"The Nafs is the morally-entangled, trainable self. 'Consciousness' names a different question (awareness itself). The terms can illuminate each other but are not equivalents — this is the comparison discipline Month 12 grades." },
    { type:"sa", q:"Which Quranic phrase names the third station of the Nafs, and in which surah range?",
      a:["mutma'innah","89","fajr","rest","soul at rest"], expl:"Nafs al-Mutma'innah — al-Fajr 89:27–30: 'O tranquil soul, return to your Lord, pleased and pleasing.'" },
    { type:"match", q:"Match the station to its verse:",
      pairs:[ {l:"Ammarah", r:"12:53"}, {l:"Lawwamah", r:"75:2"}, {l:"Mutma'innah", r:"89:27"} ] },
  ],
  body: () => `
${h2("three","Three verses, three stations")}
${p(`The Quran describes the ${term("Nafs","al-nafs")} in developmental language. Three passages anchor three stations:`)}
${ayah("إِنَّ النَّفْسَ لَأَمَّارَةٌ بِالسُّوءِ","Indeed, the self is ever inclined to command evil — except those upon whom my Lord has mercy.","Yusuf 12:53")}
${ayah("وَلَا أُقْسِمُ بِالنَّفْسِ اللَّوَّامَةِ","And I swear by the self-reproaching self…","Al-Qiyamah 75:2")}
${ayah("يَا أَيَّتُهَا النَّفْسُ الْمُطْمَئِنَّةُ ارْجِعِي إِلَىٰ رَبِّكِ رَاضِيَةً مَّرْضِيَّةً","O tranquil soul, return to your Lord — well-pleased and well-pleasing. Enter among My servants, and enter My Paradise.","Al-Fajr 89:27–30")}
${p(`Notice what kind of language this is. The Nafs is <em>addressed</em> — commanded, sworn about, invited. It has a biography: it can start tyrannical, acquire conscience, and arrive at rest. ${tag_ep("SCRIPTURAL")} No other Quranic concept is described with this much interior detail, and this is precisely why Islamic psychology (Month 3) builds on the Nafs rather than the Ruh.`)}
${h2("shams","The oath that pivots on purification")}
${ayah("قَدْ أَفْلَحَ مَن زَكَّاهَا وَقَدْ خَابَ مَن دَسَّاهَا","Successful is the one who purifies it, and ruined is the one who buries/corrupts it.","Al-Shams 91:9–10")}
${p(`Surah al-Shams swears by a cascade of paired signs — sun and moon, day and night — then lands on the self: purification (the zakka root — the same root as zakah) is the criterion of success. ${tag_ep("CLASSICAL")} The classical reading ties this to Tazkiyat al-Nafs, the purification discipline you will study in the Tasawwuf series (Month 5). The roadmap's practical-spiritual track grows directly out of this oath: purification is not a fringe mystical idea but the surah's stated axis of falah (success).`)}
${h2("contrast","The productive contrast with the Ruh")}
${p(`Set the two concepts side by side and the design of the vocabulary becomes visible:`)}
{{DIFF:ruh_vs_nafs}}
${p(`This contrast is why forced equivalences fail — the roadmap explicitly bans merging Ruh with 'consciousness' and Qalb with 'brain structures'. The Ruh is described by its origin and limit; the Nafs by its moral trajectory. A concept defined by a boundary cannot ground a theory of mechanisms, and a concept defined by a trajectory cannot be frozen into anatomy. Comparison is still possible — but as ${tag_ep("PHILOSOPHICAL")} structured contrast, not identification.`)}
${h2("map","The map as data")}
${p(`Keep the station map as structured data — you will reuse it when you build the knowledge graph in Month 11, and again when Jung's model of the psyche arrives in Month 9 for disciplined comparison.`)}
{{PG:stations}}
{{QUIZ}}
`};
