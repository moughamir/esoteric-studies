// Lessons C: Ghayb-Unseen (1 full chapter) + Tasawwuf (1 full chapter) + CHAPTERS array.

const G1 = {
  id:"g1", seriesId:"ghayb-unseen", num:1, status:"live", minutes:40,
  title:"Al-Ghayb: Five Verses That Draw the Boundary",
  summary:"The unseen — Ghayb — is a Quranic category with defined members: Allah, the Last Day, the angels, the Jinn, the Ruh, the Hour. This chapter reads the five anchor passages and builds the discipline of staying inside the text's own list.",
  epistemic:["SCRIPTURAL","CLASSICAL","THEOLOGICAL"],
  concepts:["al-ghayb","al-jinn","ruqyah"],
  objectives:[
    "Recite the key Ghayb passages including 2:3 and the framework of al-Baqarah 255",
    "Enumerate what the Quran itself places in the category of Ghayb",
    "Apply the Ghayb discipline to classify claims about spirits and protection",
  ],
  resources:["tabari","ibn-kathir","ibn-taymiyyah-jinn"],
  playgrounds:{
    ghaybmap:{ label:"ghayb-map.js — the category as a typed list", code:
`// What the QURAN ITSELF names as unseen (ghayb).
// Rule: membership is by TEXT, not by tradition or feeling.
const ghaybNamed = [
  { member: "Allah Himself",              ref: "2:3 (believers believe in the unseen = Him first)" },
  { member: "The Last Day / Hour",        ref: "6:59; 7:187 (its time is with Him)" },
  { member: "The Mala'ika (angels)",      ref: "2:285 commanded belief in them" },
  { member: "The Jinn",                   ref: "72:1 (revealed to me that jinn listened)" },
  { member: "The Ruh",                    ref: "17:85 (of God's command, little knowledge)" },
  { member: "Wombs and what they contain",ref: "13:8 (He knows what every womb…)" },
];
console.log("QURAN-NAMED MEMBERS OF THE GHAYB:");
ghaybNamed.forEach(m =>
  console.log(\` • \${m.member}\`.padEnd(42), "←", m.ref));

// Your classifier — try adding a claim, watch the output
const claim = {
  text: "This amulet binds a jinn servant to you",
  asksBeliefAbout: "a specific jinn's service",
  inQuranicList: false,
  hasVerifiedReport: false,
};
console.log("\\nCLAIM:", claim.text);
console.log("  asks belief about:", claim.asksBeliefAbout);
console.log("  in Quran's own Ghayb list? ", claim.inQuranicList);
console.log("  verifiable transmitted report? ", claim.hasVerifiedReport);
console.log(
  claim.inQuranicList || claim.hasVerifiedReport
    ? "  → classify: THEOLOGICAL (needs scholar review)"
    : "  → classify: SPECULATIVE (belongs to Month-6 history)"
);` },
  },
  diffs:{
    ruqyah:{ label:"Ruqyah vs occult protection — before/after classification", before:
`// Claim: "this protection works"
source     : a website sells it
mechanism  : "ancient secret names"
validation : buyer testimonials
cost       : money changes hands
        ↓ judged as
RELIGIOUS PRACTICE (by its own marketing)`,
    after:
`// Same claim, run through the rubric
source     : no verse, no sahih hadith
mechanism  : asserted, not evidenced
validation : testimonial only = anecdote
cost       : commercial
        ↓ judged as
COMMERCIAL SPECULATIVE
(distinguish from Ruqyah: Quran + established
supplication, no payment, no claims of guarantee)` },
  },
  quiz:[
    { type:"mc", q:"Believers are described in al-Baqarah 2:3 as those who believe in…",
      opts:["The scholars of the unseen","The Ghayb — and establish prayer and spend of provision","Dream interpreters","Secret letter values"], a:1,
      expl:"2:3: 'who believe in the unseen (al-ghayb), and establish prayer, and spend of what We provided' — iman in the Ghayb is the first listed quality, followed by action." },
    { type:"tf", q:"The Quran commands belief in the Ghayb as a category whose specific members it names — but it does not authorize belief in everything anyone claims is hidden.", a:true,
      expl:"The text names its unseen members (Allah, Last Day, angels, Jinn, Ruh…). Claims adding new members — specific spirits bound to amulets, for example — are not covered by the command, and are evaluated by the evidential rubric instead." },
    { type:"mc", q:"Authentic Ruqyah, per the established religious practice, is characterized by…",
      opts:["Guaranteed results for payment","Quranic recitation and established supplications, without payment or guaranteed-outcome claims","A specially computed square","Secrecy from the scholar"], a:1,
      expl:"The authenticated form: recitation of the Quran and established du'a, no commercial guarantee. Guaranteed-cure claims mark the commercial variant the platform classifies as SPECULATIVE." },
    { type:"sa", q:"Name one member of the Ghayb that the Quran itself lists, with a verse reference.",
      a:["jinn","angels","mala'ika","ruh","hour","last day","2:3","72:1","17:85","6:59"], expl:"Any of: Allah (2:3), the Last Day (6:59), the angels (2:285), the Jinn (72:1), the Ruh (17:85), what is in wombs (13:8)." },
  ],
  body: () => `
${h2("baqarah","The opening definition")}
${ayah("الَّذِينَ يُؤْمِنُونَ بِالْغَيْبِ وَيُقِيمُونَ الصَّلَاةَ وَمِمَّا رَزَقْنَاهُمْ يُنفِقُونَ","Who believe in the unseen, and establish prayer, and spend of what We have provided them.","Al-Baqarah 2:3")}
${p(`${tag_ep("SCRIPTURAL")} Al-Ghayb is the first listed quality of the believers in al-Baqarah: belief in what is beyond perception. But the Quran is not vague about what belongs to this category. Across its passages it names the members: Allah Himself, the Hour, the ${term("Mala'ika","ghayb-members")}, the ${term("Jinn","al-jinn")}, the ${term("Ruh","al-ruh")}, and the hidden facts of creation such as what wombs carry (13:8) and where rain falls. The discipline this chapter trains is simple and strict: <em>membership in the Ghayb is established by the text, not by assertion.</em>`)}
${h2("kursi","The throne verse")}
${ayah("اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ","Allah — there is no god except Him, the Ever-Living, the Sustainer. Neither drowsiness overtakes Him nor sleep.","Al-Baqarah 2:255 (opening)")}
${p(`${tag_ep("CLASSICAL")} Ayat al-Kursi is the most-memorized verse of the Quran after al-Fatiha, and the classical collections describe its recitation morning and evening as protection — that is a transmitted devotional practice, categorically different from the talisman economy this series exists to fence off. Tabari's treatment centers the verse's declaration of Allah's total sustaining knowledge — 'He knows what is before them and what is behind them, and they encompass nothing of His knowledge except what He wills' — the epistemic hierarchy of the entire Ghayb map in one sentence.`)}
${h2("jinn","The Jinn surah")}
${p(`Surah al-Jinn (72) opens the category from the other side: it <em>reports</em> on the Jinn rather than licensing speculation about them. The Jinn are a creation that heard revelation and responded; among them are believers and disbelievers; and 'persons among mankind used to seek refuge with persons among the Jinn' — a practice the surah frames as folly that increased the jinn in arrogance (72:6). ${tag_ep("SCRIPTURAL")} Note the direction: seeking protection <em>from</em> creation is criticized in the very surah about the unseen; refuge belongs to Allah — the Mu'awwidhatayn (113–114) make that explicit.`)}
${p(`Ibn Taymiyyah's essay on the Jinn — in your library as a primary theological source — represents the later systematic treatment: the Jinn are real, created, accountable; interaction claims require scrutiny; and much popular practice is condemned as shirk or delusion. ${tag_ep("THEOLOGICAL")} Historically influential, but read it as one scholar's synthesis, with the Quran's own restraint as the anchor.`)}
${h2("ruqyah","Ruqyah and the commercial boundary")}
${p(`The established religious practice of Ruqyah — reciting the Quran and established supplications over the sick — is authenticated in the Hadith literature. The roadmap asks you to keep it distinct from the commercial market: guaranteed cures, paid 'spirit services', and claims of bound spirits. The diff below runs one such claim through the rubric — watch each criterion fail in turn:`)}
{{DIFF:ruqyah}}
${h2("map","The category as data")}
${p(`Type the Ghayb list as data. It becomes the reference table for classifying every unseen-claim you meet in Months 6–8, and a node family in your Month-11 knowledge graph.`)}
{{PG:ghaybmap}}
{{QUIZ}}
`};

const T1 = {
  id:"t1", seriesId:"tasawwuf-path", num:1, status:"live", minutes:35,
  title:"The Purification Path: Ihsan, Tazkiyah and the Maqamat Framework",
  summary:"Classical Tasawwuf is a pedagogy of the heart taught through stations (maqamat) and states (ahwal). This chapter reads al-Qushayri's framework and turns it into a practical, sustainable personal practice design.",
  epistemic:["SCRIPTURAL","CLASSICAL"],
  concepts:["ihsan","tazkiyah","maqamat"],
  objectives:[
    "Define Ihsan from the Hadith of Jibril and its two Quranic anchors",
    "Outline the classical Maqamat sequence as presented in al-Qushayri's Risala",
    "Design a sustainable personal practice — and state what the path excludes",
  ],
  resources:["qushayri","ghazali-ihya","riyad"],
  playgrounds:{
    practice:{ label:"practice-design.js — your sustainable week", code:
`// Design YOUR week. Rules that keep it sustainable:
//  1. Anchor on the five daily prayers (already obligatory)
//  2. Small + daily beats large + rare
//  3. Track observation, not perfection
const myWeek = [
  { day: "every day",  anchor: "Fajr",  practice: "10 min Quran tadabbur", minutes: 10 },
  { day: "every day",  anchor: "evening", practice: "muhasabah — 3 lines: gratitude, slip, repair", minutes: 5 },
  { day: "workdays",   anchor: "commute", practice: "dhikr — la ilaha illa Allah", minutes: 5 },
  { day: "Friday",     anchor: "before Jumuah", practice: "surah al-Kahf recitation", minutes: 20 },
  { day: "Sunday",     anchor: "morning", practice: "tafakkur walk + weekly review", minutes: 30 },
];
const totalDaily = myWeek
  .filter(p => p.day === "every day")
  .reduce((sum, p) => sum + p.minutes, 0);
console.log("WEEK PLAN");
myWeek.forEach(p =>
  console.log(\`  \${p.day.padEnd(10)} @\${p.anchor.padEnd(16)} \${p.practice} (\${p.minutes}m)\`));
console.log(\`\\nDaily core: \${totalDaily} min/day — sustainable if < 30\`);
console.log("Non-goal: experiences. Goal: consistency.");` },
  },
  diffs:{},
  quiz:[
    { type:"mc", q:"In the Hadith of Jibril, Ihsan is defined as…",
      opts:["To perform forty days of seclusion","To worship Allah as though you see Him, for though you do not see Him, He sees you","To master letter symbolism","To abandon worldly work entirely"], a:1,
      expl:"The famous definition: 'an ta'budAllaha ka-annaka tarahu…' — excellence as permanent awareness of being seen. The Quran anchors it at 16:90 (Allah commands justice and ihsan) and 29:69 (those who strive for Us — We guide them to Our paths)." },
    { type:"tf", q:"The Maqamat (stations) are earned through practice while the Ahwal (states) are gifts that arrive — classical scholarship treats the two differently.", a:true,
      expl:"Al-Qushayri's Risala organizes exactly this distinction: stations like sabr (patience) and tawakkul (trust) are cultivated; states like mahabbah and khashyah are bestowed. The distinction guards against manufacturing feelings." },
    { type:"match", q:"Match the classical term to its meaning:",
      pairs:[ {l:"Tazkiyah", r:"Purification of the self"}, {l:"Muhasabah", r:"Self-accounting review"}, {l:"Muraqabah", r:"Continuous awareness of Allah"}, {l:"Tadabbur", r:"Deep reflection on the Quran"} ] },
    { type:"sa", q:"Which two-word phrase from the Hadith of Jibril defines Ihsan?",
      a:["see him","see","as though","he sees"], expl:"'Worship Allah as though you see Him; and if you do not see Him, He sees you.' — the definition of Ihsan." },
  ],
  body: () => `
${h2("ihsan","The summit: Ihsan")}
${p(`In the Hadith of Jibril — recorded in Sahih Muslim — the angel asks the Prophet about Ihsan and receives the curriculum's most compact definition: <em>to worship Allah as though you see Him, for though you do not see Him, He sees you.</em> ${tag_ep("SCRIPTURAL")} Ihsan is not an esoteric rank; it is excellence in ordinary worship, produced by unbroken attention. The Quran pairs it with justice as what Allah commands (16:90), and ties the striving for it to being guided further: 'those who strive for Us — We will guide them to Our paths' (29:69).`)}
${h2("tazkiyah","Purification as the method")}
${p(`${tag_ep("CLASSICAL")} Chapter q2 established the axis from Surah al-Shams: success belongs to the one who purifies the self. Classical Tasawwuf is simply the pedagogy of that purification — ${term("Tazkiyat al-Nafs","tazkiyah")} — organized so it can actually be practiced. Al-Ghazali's Ihya arranges it around the heart's virtues and diseases; al-Qushayri's Risala arranges it around the stations; both insist the Shariah is the frame and that claimed states which contradict it are disqualifying. That last clause is the tradition's own quality-control, and this curriculum adopts it as a rule.`)}
${h2("maqamat","Stations and states")}
${p(`Al-Qushayri's structure distinguishes ${term("Maqamat","maqamat")} — stations attained through sustained practice: repentance (tawbah), patience (sabr), trust (tawakkul), contentment (rida) — from ${term("Ahwal","maqamat")} — states that arrive as gifts: love (mahabbah), awe (khashyah), intimacy (uns). The distinction matters to your journal design: you can schedule and track a station; you can only record a state. Any program that promises to induce states on demand is selling something the classical tradition itself says cannot be manufactured.`)}
${p(`The practical core of Month 5's deliverable — a sustainable personal practice journal — follows directly: anchor on the five prayers, add small consistent practices, track observation rather than performance. The playground below is a designable weekly template:`)}
{{PG:practice}}
${h2("boundary","What the path excludes")}
${p(`Keep the boundary statement from the roadmap visible in your journal: no Jinn invocation, no talismans, no rituals promising powers, no treating dreams as proof of hidden messages. The classical scholars you are reading — al-Qushayri, al-Ghazali, al-Muhasibi — are emphatically <em>not</em> teaching occult technique; they are teaching heart-quality within worship. Reading them for 'secrets' misreads the entire genre. When you meet letter-mysticism and talisman literature in Month 6, you will read it as a historian with this chapter's contrast already in place.`)}
{{QUIZ}}
`};

// ---- master chapter list ----
const CHAPTERS = [F1, F2, Q1, Q2, G1, T1];
const CHAPTERS_BY_ID = Object.fromEntries(CHAPTERS.map(c=>[c.id,c]));
// draft/planned series: represent explicitly so the UI marks them as planned chapters
const PLANNED_CHAPTERS = {
  "islamic-occult-history": [
    { num:1, title:"Ilm al-Huruf and the Abjad System", minutes:30 },
    { num:2, title:"Jafr: Divinatory Claims and Their Critics", minutes:30 },
    { num:3, title:"al-Buni and the Shams al-Ma'arif Corpus", minutes:35 },
    { num:4, title:"Magic Squares and Talismans: Reading the Artifacts", minutes:30 },
  ],
  "kabbalah-origins": [
    { num:1, title:"Merkabah Mysticism and the Heikhalot Literature", minutes:30 },
    { num:2, title:"Sefer Yetzirah: Letters as Building Blocks", minutes:35 },
    { num:3, title:"The Bahir and the Emergence of the Sefirot", minutes:30 },
    { num:4, title:"The Zohar: The Book of Splendor", minutes:40 },
    { num:5, title:"Ein Sof, Sefirot and the Tree Diagram", minutes:35 },
    { num:6, title:"Gematria: Method and Its Limits", minutes:30 },
    { num:7, title:"Lurianic Kabbalah: Tzimtzum and Shevirah", minutes:35 },
  ],
  "hermetic-gnostic": [
    { num:1, title:"The Corpus Hermeticum and Its Renaissance Discovery", minutes:35 },
    { num:2, title:"Gnosticism: Nag Hammadi and the Demiurge", minutes:35 },
    { num:3, title:"Neoplatonism: Emanation and the Great Chain", minutes:30 },
    { num:4, title:"Alchemy: Stages, Symbols, and Chemistry", minutes:30 },
    { num:5, title:"Ficino, Pico and Renaissance Magic", minutes:30 },
    { num:6, title:"Modern Esotericism: Rejecting Enlightenment?", minutes:30 },
  ],
  "jung-depth": [
    { num:1, title:"Cognitive Foundations: Memory, Perception, Bias", minutes:35 },
    { num:2, title:"Freud and the Unconscious", minutes:30 },
    { num:3, title:"Jung: Archetypes and the Collective Unconscious", minutes:35 },
    { num:4, title:"Dreams: Comparison and Contrast with Islamic Dream Literature", minutes:40 },
    { num:5, title:"Individuation and the Self", minutes:30 },
    { num:6, title:"Analyzing Religious Experience Without Metaphysics", minutes:35 },
  ],
  "neuro-consciousness": [
    { num:1, title:"Neurons, Networks, and Brain Systems", minutes:35 },
    { num:2, title:"Theories of Consciousness: GWT and IIT", minutes:40 },
    { num:3, title:"Sleep, Dreams, and the Night Brain", minutes:35 },
    { num:4, title:"Attention and Meditation Research", minutes:35 },
    { num:5, title:"Correlates vs. Experience: The Explanatory Gap", minutes:30 },
  ],
  "info-intelligence": [
    { num:1, title:"Shannon: Information as Reduced Uncertainty", minutes:35 },
    { num:2, title:"Entropy Across Domains: Thermodynamic, Informational, Symbolic", minutes:35 },
    { num:3, title:"Cybernetics: Feedback and Self-Regulation", minutes:30 },
    { num:4, title:"Emergence in Complex Systems", minutes:30 },
    { num:5, title:"Neural Networks: From Perceptron to LLMs", minutes:40 },
    { num:6, title:"Knowledge Graphs: Building Yours", minutes:45 },
  ],
  "synthesis-capstone": [
    { num:1, title:"Comparative Method: How to Compare Without Equating", minutes:30 },
    { num:2, title:"Ruh vs. Consciousness: A Controlled Comparison", minutes:35 },
    { num:3, title:"Qalb vs. Cognition; Sefirot vs. Asma wa Sifat", minutes:35 },
    { num:4, title:"Ritual and Behavior: Psychology's Contribution", minutes:30 },
    { num:5, title:"Your Original Research Paper: Design and Defense", minutes:45 },
  ],
};
