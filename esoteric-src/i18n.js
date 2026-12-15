// i18n: EN/AR dictionaries + FR-ready. Keys are flat; params via {name}.
const I18N = {
  en: {
    appName: "Esoteric Studies", appTag: "Research Platform",
    nav_learn: "Learning", nav_research: "Research", nav_system: "System",
    dashboard: "Dashboard", myLearning: "My Learning", exploreDomains: "Explore Domains",
    curriculum: "Curriculum", library: "Research Library", graph: "Knowledge Graph", vaultIntegration: "Vault (Obsidian / OK)", observatory: "Observatory", calendarLab: "Calendar Lab",
    notes: "My Notes", journal: "Journal", flashcards: "Flashcards",
    assessments: "Assessments", progress: "Progress & Analytics", settings: "Settings",
    search: "Search", searchPh: "Search lessons, notes, resources, concepts…",
    cmdPalette: "Command palette", theme: "Theme", light: "Light", dim: "Dim",
    language: "Language", continue: "Continue learning", start: "Start",
    resume: "Resume", review: "Review", open: "Open",
    overview: "Overview", chapters: "Chapters", prerequisites: "Prerequisites",
    hour: "h", hours: "h", min: "min", week: "week", weeks: "weeks",
    completed: "Completed", inProgress: "In progress", planned: "Planned",
    draft: "Draft", notStarted: "Not started",
    markComplete: "Mark as complete", completedTag: "Completed",
    prevLesson: "Previous", nextLesson: "Next",
    featuredSeries: "Featured series", newThisWeek: "New chapters this week",
    seriesLibrary: "Series Library", allDomains: "All domains",
    progressPct: "Progress", viewSeries: "View series",
    keyConcepts: "Key concepts", objectives: "Learning objectives",
    reviewQuestions: "Review questions", sources: "Sources & further reading",
    yourNotes: "Your notes", addNote: "Add note…", save: "Save", cancel: "Cancel",
    bookmark: "Bookmark", bookmarked: "Bookmarked",
    discussion: "Discussion", postComment: "Post comment", commentPh: "Share a question or reflection…",
    playground: "Playground", output: "Output", reset: "Reset",
    before: "Before", after: "After", playAnim: "Animate",
    checkAnswers: "Check answers", score: "Score", tryAgain: "Try again",
    correct: "Correct", incorrect: "Incorrect",
    epistemic: "Epistemic status", epi: {
      SCRIPTURAL: "Scriptural", CLASSICAL: "Classical scholarship", HISTORICAL: "Historical",
      EMPIRICAL: "Empirical", PHILOSOPHICAL: "Philosophical", THEOLOGICAL: "Theological",
      SPECULATIVE: "Speculative"
    },
    celebrateMsg: "Chapter complete", streakNow: "chapters",
    monthLabel: "Month", phaseLabel: "Phase", deliverable: "Deliverable",
    monthRoadmap: "12-Month Roadmap",
    focusMonths: "Focus months", courses: "courses",
    lesson: "lesson", lessons: "lessons",
    addResource: "Add resource", resTitle: "Title", resAuthor: "Author", resType: "Type",
    resDomain: "Domain", resUrl: "Source URL", resDesc: "Description",
    readingStatus: "Reading status", rate: "Your rating",
    statusUnread: "Unread", statusReading: "Reading", statusDone: "Done",
    addNoteBtn: "New note", noteTitle: "Title", noteBody: "Content",
    newEntry: "New entry", entryDate: "Date", entryTags: "Tags (comma separated)",
    noResults: "No results found", emptyLib: "Your library is empty. Add your first research resource.",
    flipHint: "Click card to flip", again: "Again", good: "Good", easy: "Easy",
    known: "Known", dueCount: "cards due", studied: "Studied",
    quizzesTaken: "Quizzes taken", avgScore: "Avg score",
    lessonsDone: "Lessons completed", timeStudied: "Time invested",
    studyStreak: "Study streak", days: "days", milestones: "Milestones",
    recentNotes: "Recent notes", bookmarksT: "Bookmarks",
    weeklyActivity: "Weekly study activity", currentCourse: "Current course",
    jumpTo: "Jump to…", to: "to",
    domain: "Domain", domains: "Domains",
    addEdge: "Add relationship", fromConcept: "From", toConcept: "To",
    relType: "Relationship type", relSource: "Source (citation)",
    legend: "Legend", filterDomain: "Filter by domain", filterRel: "Relationship type",
    conceptDetail: "Concept detail", backlinks: "Backlinks",
    settingsIntro: "Preferences are stored locally in your browser.",
    rtlNote: "Arabic switches the interface to right-to-left.",
    resetAll: "Reset all progress", resetWarn: "This permanently erases progress, notes, journal, comments and bookmarks.",
    confirmReset: "Are you sure? This cannot be undone.",
    exportData: "Export data (JSON)", importData: "Import data",
    saved: "Saved", error: "Error", required: "Required field",
    noProgress: "No activity yet — start a chapter!",
    chapterCompletion: "chapters completed", readOn: "Read on",
  },
  ar: {
    appName: "الدراسات الباطنية", appTag: "منصة بحثية",
    nav_learn: "التعلّم", nav_research: "البحث", nav_system: "النظام",
    dashboard: "لوحة التحكم", myLearning: "تعلّمي", exploreDomains: "استكشاف المجالات",
    curriculum: "المنهج", library: "مكتبة البحوث", graph: "خريطة المعرفة", vaultIntegration: "التكامل مع الخزانة", observatory: "المرصد", calendarLab: "مختبر التقويم",
    notes: "ملاحظاتي", journal: "المفكرة", flashcards: "البطاقات التعليمية",
    assessments: "الاختبارات", progress: "التقدّم والتحليلات", settings: "الإعدادات",
    search: "بحث", searchPh: "ابحث في الدروس والملاحظات والمصادر والمفاهيم…",
    cmdPalette: "لوحة الأوامر", theme: "المظهر", light: "فاتح", dim: "مظلم",
    language: "اللغة", continue: "متابعة التعلّم", start: "ابدأ",
    resume: "استئناف", review: "مراجعة", open: "فتح",
    overview: "نظرة عامة", chapters: "الفصول", prerequisites: "المتطلبات السابقة",
    hour: "س", hours: "س", min: "د", week: "أسبوع", weeks: "أسابيع",
    completed: "مكتمل", inProgress: "قيد التقدّم", planned: "مخطط",
    draft: "مسودة", notStarted: "لم يبدأ",
    markComplete: "وضع علامة مكتمل", completedTag: "مكتمل",
    prevLesson: "السابق", nextLesson: "التالي",
    featuredSeries: "سلسلة مميزة", newThisWeek: "فصول جديدة هذا الأسبوع",
    seriesLibrary: "مكتبة السلاسل", allDomains: "كل المجالات",
    progressPct: "التقدّم", viewSeries: "عرض السلسلة",
    keyConcepts: "المفاهيم الأساسية", objectives: "أهداف التعلّم",
    reviewQuestions: "أسئلة المراجعة", sources: "المصادر والقراءات الإضافية",
    yourNotes: "ملاحظاتك", addNote: "أضف ملاحظة…", save: "حفظ", cancel: "إلغاء",
    bookmark: "علامة مرجعية", bookmarked: "معلّم",
    discussion: "نقاش", postComment: "نشر تعليق", commentPh: "شارك سؤالًا أو تأملًا…",
    playground: "ساحة التجريب", output: "المخرجات", reset: "إعادة تعيين",
    before: "قبل", after: "بعد", playAnim: "تشغيل الحركة",
    checkAnswers: "تحقق من الإجابات", score: "النتيجة", tryAgain: "حاول مجددًا",
    correct: "صحيح", incorrect: "خطأ",
    epistemic: "التصنيف المعرفي", epi: {
      SCRIPTURAL: "نصّي", CLASSICAL: "تراث علمي", HISTORICAL: "تاريخي",
      EMPIRICAL: "تجريبي", PHILOSOPHICAL: "فلسفي", THEOLOGICAL: "لاهوتي",
      SPECULATIVE: "تخميني"
    },
    celebrateMsg: "اكتمل الفصل", streakNow: "فصول",
    monthLabel: "الشهر", phaseLabel: "المرحلة", deliverable: "المخرج",
    monthRoadmap: "خارطة ١٢ شهرًا",
    focusMonths: "أشهر التركيز", courses: "مقررات",
    lesson: "درس", lessons: "دروس",
    addResource: "إضافة مصدر", resTitle: "العنوان", resAuthor: "المؤلف", resType: "النوع",
    resDomain: "المجال", resUrl: "رابط المصدر", resDesc: "الوصف",
    readingStatus: "حالة القراءة", rate: "تقييمك",
    statusUnread: "غير مقروء", statusReading: "قيد القراءة", statusDone: "تم",
    addNoteBtn: "ملاحظة جديدة", noteTitle: "العنوان", noteBody: "المحتوى",
    newEntry: "مدخل جديد", entryDate: "التاريخ", entryTags: "الوسوم (مفصولة بفواصل)",
    noResults: "لا نتائج", emptyLib: "مكتبتك فارغة. أضف أول مصدر بحثي لك.",
    flipHint: "انقر البطاقة لقلبها", again: "مرة أخرى", good: "جيد", easy: "سهل",
    known: "معروف", dueCount: "بطاقة مستحقة", studied: "مذاكرة",
    quizzesTaken: "اختبارات", avgScore: "متوسط النتيجة",
    lessonsDone: "دروس مكتملة", timeStudied: "وقت الدراسة",
    studyStreak: "سلسلة المذاكرة", days: "أيام", milestones: "معالم",
    recentNotes: "أحدث الملاحظات", bookmarksT: "علامات مرجعية",
    weeklyActivity: "نشاط الأسبوع", currentCourse: "المقرر الحالي",
    jumpTo: "انتقل إلى…", to: "إلى",
    domain: "المجال", domains: "المجالات",
    addEdge: "إضافة علاقة", fromConcept: "من", toConcept: "إلى",
    relType: "نوع العلاقة", relSource: "المصدر (استشهاد)",
    legend: "المفتاح", filterDomain: "تصفية بالمجال", filterRel: "نوع العلاقة",
    conceptDetail: "تفاصيل المفهوم", backlinks: "روابط راجعة",
    settingsIntro: "تُحفظ التفضيلات محليًا في متصفحك.",
    rtlNote: "العربية تحوّل الواجهة إلى اتجاه من اليمين إلى اليسار.",
    resetAll: "إعادة تعيين كل التقدّم", resetWarn: "سيؤدي هذا إلى محو التقدّم والملاحظات والمفكرة والتعليقات والعلامات المرجعية نهائيًا.",
    confirmReset: "هل أنت متأكد؟ لا يمكن التراجع عن هذا.",
    exportData: "تصدير البيانات (JSON)", importData: "استيراد البيانات",
    saved: "تم الحفظ", error: "خطأ", required: "حقل مطلوب",
    noProgress: "لا نشاط بعد — ابدأ فصلًا!",
    chapterCompletion: "فصول مكتملة", readOn: "تابع القراءة",
  },
  // fr: {} — placeholder; add French dictionary later (same key set)
};
let LANG = "en";
function t(key){
  const d = I18N[LANG] || I18N.en;
  let v = d[key];
  if (v === undefined) v = I18N.en[key];
  if (v === undefined && key.startsWith("epi.")) { // nested epistemic labels: {epi:{SCRIPTURAL:...}}
    const sub = key.slice(4);
    v = (d.epi && d.epi[sub]) || (I18N.en.epi && I18N.en.epi[sub]) || sub;
  }
  return v !== undefined ? v : key;
}
function setLang(l){
  LANG = I18N[l]?l:"en";
  document.documentElement.lang = LANG==="ar"?"ar":"en";
  document.documentElement.dir = LANG==="ar"?"rtl":"ltr";
  localStorage.setItem("es_lang", LANG);
  // after boot, re-render chrome + current view for the new language
  if (typeof retranslate === "function" && typeof ROUTES !== "undefined" && Object.keys(ROUTES).length) retranslate();
}
function esc(s){ return String(s??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
function fmtDate(iso){ try{ return new Date(iso).toLocaleDateString(LANG==="ar"?"ar":"en-GB",{day:"numeric",month:"short",year:"numeric"}); }catch(e){ return iso; } }
function nfmt(n){ return LANG==="ar"? String(n).replace(/\d/g,d=>"٠١٢٣٤٥٦٧٨٩"[d]) : String(n); }
