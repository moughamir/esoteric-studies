// Lessons A: Foundations series (2 full chapters)
// Body = template string; tokens {{PG:id}} {{DIFF:id}} {{QUIZ}} are expanded by the player.
// All Tafsir references are paraphrases, clearly labelled; Quran translations are plain interpretive renderings.

const F1 = {
  id:"f1", seriesId:"foundations", num:1, status:"live", minutes:35,
  title:"The Five Disciplines: How Islamic Knowledge Is Organized",
  summary:"Before studying anything esoteric, you need to know how the Islamic tradition itself organizes knowledge — which discipline answers which question, and with what authority.",
  epistemic:["CLASSICAL","HISTORICAL"],
  concepts:["islamic-disciplines","zahir-batin","epistemic-classification"],
  objectives:[
    "Define Aqidah, Fiqh, Tafsir, Hadith and Tasawwuf and the question each discipline answers",
    "Place a claim into the correct discipline before evaluating it",
    "Draft your personal source-classification rubric as a working tool",
  ],
  resources:["tabari","ibn-kathir","riyad"],
  playgrounds:{
    rubric:{ label:"your-classifier.js — edit the entries, output updates as you type", code:
`// Your epistemic classification rubric, as a working tool.
// Re-arrange, rename, extend — then check the output panel.
const RUBRIC = [
  { level: "SCRIPTURAL",  what: "Quran, authentic Sunnah",        example: "Quran 17:85 on the Ruh" },
  { level: "CLASSICAL",   what: "Tafsir, Hadith commentary",      example: "Tabari on 17:85" },
  { level: "HISTORICAL",  what: "Primary documents, academic history", example: "al-Buni's Shams al-Ma'arif" },
  { level: "EMPIRICAL",   what: "Peer-reviewed experiment",      example: "Dream research (neuroscience)" },
  { level: "PHILOSOPHICAL", what: "Argument, interpretation",     example: "Neoplatonist emanation" },
  { level: "SPECULATIVE", what: "Unverified claim",              example: "'This number unlocks secrets'" },
];

for (const row of RUBRIC) {
  console.log(row.level.padEnd(13), "| answers:", row.what);
}
console.log("\\nLevels are INDEPENDENT: an item can move up or down",
  "only when its EVIDENCE changes, not its popularity.");` },
  },
  diffs:{},
  quiz:[
    { type:"mc", q:"Which discipline answers the question \"What must a Muslim believe about the unseen?\"",
      opts:["Fiqh","Aqidah","Tafsir","Tasawwuf"], a:1,
      expl:"Aqidah (creed) defines matters of belief, including what is affirmed of the unseen. Fiqh governs action; Tafsir explains the text; Tasawwuf cultivates practice." },
    { type:"mc", q:"Tafsir methodology primarily relies on…",
      opts:["Personal inspiration","Linguistic analysis and transmitted reports from the Prophet and his companions","Dreams","Majority internet opinion"], a:1,
      expl:"Classical Tafsir privileges the Quran itself, authentic Hadith, and reports from the Sahabah and Tabi'un, alongside Arabic linguistics." },
    { type:"tf", q:"Tasawwuf as classically taught replaces Fiqh obligations with spiritual shortcuts.", a:false,
      expl:"Classical Sufi scholarship (e.g. al-Qushayri) treats the Shariah as the frame within which spiritual stations are pursued, not a replacement for it." },
    { type:"sa", q:"Name the classification level for a claim found in a 13th-century occult manuscript with no scriptural basis, presented today as religious fact.",
      a:["speculative","historical"], expl:"As a document it is HISTORICAL evidence about what people believed; as a religious claim presented as fact it is SPECULATIVE. Level depends on the question you are asking." },
    { type:"match", q:"Match each discipline to the question it answers:",
      pairs:[ {l:"Aqidah", r:"What must be believed?"}, {l:"Fiqh", r:"What should be done?"}, {l:"Tafsir", r:"What does the verse mean?"}, {l:"Hadith", r:"What did the Prophet say and do?"} ] },
  ],
  body: () => `
${h2("why","Why methodology comes first")}
${p(`This curriculum will take you through Quranic metaphysics, Kabbalah, Hermeticism, psychology and machine intelligence. Every one of those fields makes claims on your belief. The single most protective skill you can build — before any content knowledge — is the ability to ask of every claim: <em>which discipline does this belong to, what kind of evidence supports it, and who has the authority to say it?</em> That is why Month 1 of the roadmap is methodology, and why this is the first chapter you should complete.`)}
${h2("five","The five disciplines")}
${p(`Classical Islamic scholarship divides knowledge into disciplines with distinct questions, methods and authorities. When you later read a claim — for example about the nature of the Ruh, or about letters carrying hidden powers — your first move is to ask which discipline the claim is being made in. Most confusion in popular esotericism comes from smuggling a claim from one discipline into another.`)}
${tbl(["Discipline","Core question","Method","Authority"],
[["Aqidah (creed)","What must be believed?","Quran, authentic Sunnah, consensus of early scholars","Revelation"],
["Fiqh (jurisprudence)","What is obligatory / permitted / prohibited in action?","Inference from sources (usul al-fiqh)","Scholarly reasoning on revelation"],
["Tafsir (exegesis)","What does this verse mean?","Language, context, transmitted reports","Quran, Sunnah, reports from early generations"],
["Hadith science","What did the Prophet reliably say and do?","Chain (isnad) and text (matn) criticism","Transmitter verification"],
["Tasawwuf (spirituality)","How is the heart purified and Ihsan attained?","Practice within the Shariah, classical Sufi scholarship","Inherited spiritual discipline under scholarly oversight"]], "tbl-disc")}
${p(`Two boundaries matter for this curriculum. First, ${term("Zahir","zahir-batin")} and ${term("Batin","zahir-batin")} — apparent and inward meaning — belong to the next chapter. Second, the historical occult sciences (letter magic, Jafr, talismans) are <em>not</em> a sixth discipline of Islam; they are historical practices that theologians evaluated and largely rejected. We will study them in Month 6 exactly as a historian studies them.`)}
${h2("sources","What counts as a source")}
${p(`For religious claims, the ladder of evidence is narrow: the Quran itself, then Hadith graded authentic (sahih) through chain criticism, then the understanding of the early generations, then — explicitly as interpretation, not as revelation — the work of later scholars. ${quote(`When a man says "the scholars of Islam affirm X", treat it exactly as you would treat a citation in an academic paper: ask <em>which</em> scholars, in <em>which</em> work, and whether the quotation survives checking. Unverifiable attribution is one of the defining failure modes of popular occult literature.`,"Study principle — this platform's research rules")}`)}
${p(`For empirical claims — dreams, perception, meditation effects — the ladder is different: peer-reviewed, replicated findings outrank single studies, which outrank expert opinion, which outranks anecdote. The two ladders never merge: a neuroscience paper cannot confirm a theological proposition, and a theological text cannot settle an experimental question.`)}
${h2("rubric","Build your own rubric")}
${p(`The Month-1 deliverable of the roadmap is a personal research methodology and source-classification system. The playground below is that system expressed as a small working tool. Edit it — this is your rubric, not mine — and the output re-renders as you type.`)}
{{PG:rubric}}
${h2("verify","Verify, then trust")}
${p(`A note on humility in both directions. Critical does not mean hostile: the fact that a claim is theological rather than empirical does not make it lesser — it makes it a different kind of claim, evaluated by its own discipline's standards. And traditional does not mean uncritical: classical scholars themselves practiced source criticism and rejected fabricated narrations. The method you are building is the method the tradition's best practitioners already used.`)}
{{QUIZ}}
`};

const F2 = {
  id:"f2", seriesId:"foundations", num:2, status:"live", minutes:30,
  title:"Zahir & Batin: Interpretation and Its Limits",
  summary:"The tradition distinguishes a text's apparent meaning from deeper engagement with it — but 'deeper' has a method, and the line between depth and invention is where most occult misreading begins.",
  epistemic:["SCRIPTURAL","CLASSICAL","THEOLOGICAL"],
  concepts:["zahir-batin","tafsir-methodology","epistemic-classification"],
  objectives:[
    "Define Zahir and Batin precisely and trace where the distinction is legitimate",
    "Distinguish Tadabbur (deep reflection) from uncontrolled ta'wil (reinterpreting away the apparent text)",
    "Recognize the 'coded instruction' reading pattern used by popular occultism",
  ],
  resources:["tabari","ibn-kathir","hanegraaff"],
  playgrounds:{},
  diffs:{
    reading:{ label:"Reading protocol: before vs after this chapter", before:
`// BEFORE: how popular occultism reads a verse
1. Pick a verse with vivid imagery
2. Assume it encodes a hidden operation
3. Find numeric patterns in letters
4. Treat intensity of feeling as confirmation
5. Conclude: the verse is "really" about the operation`,
    after:
`// AFTER: a disciplined reading protocol
1. Establish the apparent (zahir) meaning
   through language and context
2. Consult classical Tafsir reports
3. Read for reflection (tadabbur) that
   deepens the KNOWN meaning
4. Log any numeric observation as a question
   for historical study, not a discovery
5. Conclude: what the text says,
   plus what you do not yet know` },
  },
  quiz:[
    { type:"mc", q:"Tadabbur — deep reflection on the Quran — is best described as…",
      opts:["Searching for hidden numerical codes","Engaging deeply with the established meaning until it shapes conduct","Reinterpreting verses until they match a desired theory","Recitation without comprehension"], a:1,
      expl:"Tadabbur dwells on the text's established meaning and its consequences for the reader's life — it deepens, rather than replaces, the apparent sense." },
    { type:"tf", q:"The Zahir/Batin distinction itself appears in classical Islamic scholarship.", a:true,
      expl:"The vocabulary of apparent and inward meaning is classical; what varied — and what theologians debated — was whether a given 'inward' reading had any warrant, and who had authority to offer it." },
    { type:"mc", q:"A video claims Surah al-Falaq is 'really' a talisman formula whose power activates when written in a specific square. The most accurate classification is…",
      opts:["SCRIPTURAL — it cites a surah","CLASSICAL — squares appear in old books","HISTORICAL — the practice exists in manuscripts","SPECULATIVE — the claimed power is asserted, not evidenced"], a:3,
      expl:"Magic squares are historical artifacts (Month 6 material). The claim that a surah's power 'activates' through one is a speculative overlay — it borrows scriptural prestige for an unverified mechanism." },
    { type:"sa", q:"In one sentence: what guards a reader against turning reflection (tadabbur) into invention (unwarranted ta'wil)?",
      a:["established","zahir","apparent","meaning","tafsir","context","language"], expl:"Any inward reading must stay tethered to the established apparent meaning and the language of the text — depth extends the anchor; it does not cut the rope." },
  ],
  body: () => `
${h2("terms","Two words, carefully defined")}
${p(`${term("Zahir","zahir-batin")} is the apparent meaning of a text — what the Arabic language, the context of revelation and the understanding of the early generations yield to any competent reader. ${term("Batin","zahir-batin")} names the engagement of that meaning with the heart: conviction, tenderness, the fear and hope the text produces in the one reciting it. The Quran itself connects its signs to those who reflect (Tadabbur) — reflection that is invited, and rewarded.`)}
${p(`What batin is <em>not</em> is a second, secret text hidden under the first, accessible by numerical operations. That idea has a long history in several traditions — you will meet its Jewish cousin (gematria as proof-method) in Month 7 and its Renaissance cousin in Month 8 — and the historical study of it is genuinely fascinating. But the history of an interpretive practice is not evidence that the practice discovers truth.`)}
${h2("legit","Where depth is legitimate")}
${p(`Classical scholarship gives you permission for depth of a particular shape. The Quran repeatedly describes itself as a book of remembrance for those who think; the Prophet's practice included long recitation at night and weeping; the early generations asked what verses meant and lived by the answers. This is the legitimate batin: the text's known meaning arriving in the heart with force. It is an event in the reader, governed by the text.`)}
${p(`Tafsir also distinguishes what is transmitted (reports about a verse's occasion and meaning) from what is inferential (a scholar's reasoned interpretation, flagged as such). Ibn Kathir, for example, typically presents the transmitted material first and his synthesis second — a structure you can verify by reading any page of his work. When a modern author blurs that order and presents interpretation as revelation, the citation itself is the tell.`)}
${h2("coded","The 'coded instruction' pattern")}
${p(`Popular occultism across traditions — Islamicate letter magic, Christian Kabbalah, modern conspiracy readings — shares one rhetorical signature: it treats the apparent meaning as a wrapper for an operational secret, and it validates the secret by the reader's feeling of discovery. Both moves are checkable. If a method requires you to first disbelieve the plain text, it is not depth; it is replacement. If its confirmation is your own excitement, it fails the most basic evidential standard any tradition — religious or scientific — would accept.`)}
${p(`This is exactly the failure the roadmap's research rules warn about: treating dreams, coincidences or intense experiences as proof of hidden messages. Keep them as <em>data about experience</em> — psychology will have much to say in Month 9 — but not as evidence about the text.`)}
${h2("protocol","A disciplined reading protocol")}
${p(`The diff below contrasts the two reading protocols. Click it to animate from the before-version to the after-version; this contrast is the practical heart of the whole methodology series.`)}
{{DIFF:reading}}
${p(`From here on, every chapter in this platform carries an ${t("epistemic")} tag on each key claim. Watch for it: it is the rubric of Chapter 1, applied in real time.`)}
{{QUIZ}}
`};
