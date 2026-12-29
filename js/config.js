/* ============================================================
   config.js — every tunable constant lives here.
   Loaded first. Attaches to window.OS.

   Gate Runner 2027 is one page with three kinds of view: the dashboard
   (the home page), the formula sheet, and one board per runner. The
   address says which: /, /dashboard, /formulas, /rana … or the long
   forms ?view=dashboard, ?view=formulas, ?board=rana for plain file
   servers. Switching views happens in place, without a page load.
   ============================================================ */
window.OS = window.OS || {};

/* ---------- the squad ----------
   One entry per runner. `key` is permanent (it names the stored board
   on the server and the address, /rana) — lowercase letters, digits
   and dashes only. `name` is just the label. `theme` is the board's
   own look, a file in styles/themes/. `color` marks the runner on the
   dashboard. `motto` sits under the title.
   Add a fourth runner by adding a fourth line. */
OS.BOARDS = [
  { key: 'rana',    name: 'Rana',    theme: 'herbal', color: '#5FB33A',
    motto: ['Slow growth,', 'deep roots.'], mottoBy: 'Rana · the herbal board' },
  { key: 'saswata', name: 'Saswata', theme: 'labour', color: '#E8590C',
    motto: ['Hard hat on,', 'shift starts now.'], mottoBy: 'Saswata · the site office' },
  { key: 'count',   name: 'Count',   theme: 'cyber',  color: '#E01FC0',
    motto: ['Jack in.', 'Run the syllabus.'], mottoBy: 'Count · night city terminal' }
];

/* The theme each board can cycle through with T: its own first, then
   the three shared ones. */
OS.SHARED_THEMES = ['day', 'dusk', 'sun'];

OS.boardByKey = key => OS.BOARDS.find(b => b.key === key) || null;

/* Which view an address asks for: { view: 'dashboard' | 'formulas' | 'board', key }. */
OS.readRoute = function (loc) {
  const l = loc || location;
  const keys = OS.BOARDS.map(b => b.key);
  let q = null, v = null;
  try { const p = new URLSearchParams(l.search); q = p.get('board'); v = p.get('view'); } catch (e) {}
  if (keys.includes(q)) return { view: 'board', key: q };
  const seg = (l.pathname.split('/').filter(Boolean).pop() || '').replace(/\.html$/, '').toLowerCase();
  if (keys.includes(seg)) return { view: 'board', key: seg };
  if (v === 'formulas' || seg === 'formulas') return { view: 'formulas' };
  return { view: 'dashboard' };       // the home page
};

/* The runner whose board is (or was last) open. Views that are not a
   board leave it as it was, so the board's store stays warm. */
OS.ROUTE = OS.readRoute();
OS.BOARD = OS.ROUTE.view === 'board' ? OS.boardByKey(OS.ROUTE.key) : OS.BOARDS[0];

/* Addresses. On Netlify the short forms (/rana, /formulas) work; opened
   from a plain file server they would not, so use the long forms there. */
OS.pretty = /netlify\.app$/.test(location.hostname) || (location.protocol.startsWith('http') && !/^(localhost|127\.|\[::1\])/.test(location.hostname) && location.port === '');
OS.pageHref = function (key) {
  const base = location.pathname.replace(/[^/]*$/, '');
  if (key === 'dashboard') return OS.pretty ? '/' : base + 'index.html';
  if (key === 'formulas') return OS.pretty ? '/formulas' : base + 'index.html?view=formulas';
  return OS.pretty ? '/' + encodeURIComponent(key) : base + 'index.html?board=' + encodeURIComponent(key);
};

/* Storage and server addresses follow whichever board is open. */
OS.storeKey = () => 'gate-runner/v2/' + OS.BOARD.key;
OS.apiFor = key => '/.netlify/functions/state?board=' + encodeURIComponent(key);

/* The mentor: what the activity feed calls whoever unlocks with COACH_PIN. */
OS.COACH_NAME = 'Bink';

OS.CONFIG = {
  get STORE_KEY() { return OS.storeKey(); },
  SCHEMA: 6,
  APP_NAME: 'Gate Runner 2027',

  /* Shared server copy, one per board. Relative, so it works on any
     Netlify site without configuration. */
  get API() { return OS.apiFor(OS.BOARD.key); },
  SYNC_SECONDS: 25,

  /* The five columns, in the order the work is done. A "book" here is
     a pass over the topic, not a printed book.
       gate: 'cards'  — Formula can only be ticked by clearing the topic's
                        flash cards (when it has any).
       gate: 'quiz'   — Revision can only be ticked by passing a timed
                        quiz of real GATE questions on the topic.
     The coach's PIN can set either by hand. `on` is only the default;
     Settings → Columns in play is the live answer. */
  BOOKS: [
    { key: 'Lecture',  note: 'video or class',      mult: 1.0, on: true },
    { key: 'Gorai',    note: 'A. K. Gorai / notes',  mult: 1.0, on: true },
    { key: 'PYQ',      note: 'every year, timed',   mult: 1.0, on: true },
    { key: 'Formula',  note: 'clear the flash cards', mult: 0.3, on: true, gate: 'cards' },
    { key: 'Revision', note: 'pass the timed quiz', mult: 0.4, on: true, gate: 'quiz' }
  ],

  /* The revision quiz: how many questions, how many must be right, the
     time allowed per question by marks, and the wait before a retry. */
  QUIZ: { size: 3, pass: 2, minutes: { 1: 2, 2: 3.5 }, cooldownMin: 10 },

  /* Coverage columns — not passes, just "has someone taught this yet".
     The stored keys stay School/Coaching so the merge rules and old
     backups keep working; these are the names people see. */
  COVERAGE: [],       // the old Lecture/Mentor dots; Lecture is a full column now
  COVERAGE_LABEL: { School: 'Lecture', Coaching: 'Mentor' },
  COVERAGE_NOTE: { School: 'video or class?', Coaching: 'covered by mentor?' },

  /* The "class" field, reused as a PYQ-yield tier. */
  CLASSES: [
    { v: 1, short: 'HY', label: 'High yield' },
    { v: 2, short: 'LY', label: 'Lower yield' }
  ],

  /* The four marks. Order drives the click-cycle and the legend. */
  STATUSES: [
    { key: 'NYS',         cls: 'nys',   label: 'Not yet started', short: 'NYS',  left: 1.00 },
    { key: 'In Progress', cls: 'prog',  label: 'In progress',     short: 'WIP',  left: 0.50 },
    { key: 'Doubts',      cls: 'doubt', label: 'Doubts',          short: 'DBT',  left: 0.30 },
    { key: 'Completed',   cls: 'done',  label: 'Completed',       short: 'DONE', left: 0.00 }
  ],

  /* Single-letter codes used by the seed tables and the sheet importer. */
  CODE: { C: 'Completed', P: 'In Progress', D: 'Doubts', N: 'NYS' },

  /* Effort currency */
  POMO_BASE: 2,          // legacy flat model, kept only to recognise old estimates
  POMO_MIN: 0.5,         // estimates move in half-pomodoro steps

  /* Pomodoros for one pass of an average topic (weight 1.0), per
     subject. Topic estimate = POMO_PLAN[subject][pass] x weight x
     STRENGTH[subject], rounded, minimum 1. Sized so the whole syllabus
     fits about 80 days at 5 pomodoros a day with room left for mocks.
     Judgement calls — override any cell from the Estimates view. */
  POMO_PLAN: {
    'General Aptitude': { Lecture: 1, Gorai: 1.5, PYQ: 1.5, Formula: 0.5, Revision: 0.5 },
    'Engineering Mathematics': { Lecture: 1, Gorai: 1.5, PYQ: 1.5, Formula: 0.5, Revision: 0.5 },
    'Geology, Development & Surveying': { Lecture: 1, Gorai: 1,   PYQ: 1.5, Formula: 0.5, Revision: 0.5 },
    'Engineering Mechanics': { Lecture: 1, Gorai: 1,   PYQ: 1.5, Formula: 0.5, Revision: 0.5 },
    'Mining Methods & Machinery': { Lecture: 1, Gorai: 1,   PYQ: 1.5, Formula: 0.5, Revision: 0.5 },
    'Environment, Ventilation & Hazards': { Lecture: 1, Gorai: 1,   PYQ: 1.2, Formula: 0.5, Revision: 0.5 },
    'Economics, Planning & Systems': { Lecture: 1, Gorai: 1,   PYQ: 1.5, Formula: 0.5, Revision: 0.5 },
  },

  /* How fast this student moves through each subject: below 1 is a
     strength, above 1 a weak area that needs more time per problem. */
  STRENGTH: {
    'General Aptitude': 1.0,
    'Engineering Mathematics': 1.0,
    'Geology, Development & Surveying': 1.0,
    'Engineering Mechanics': 1.0,
    'Mining Methods & Machinery': 1.0,
    'Environment, Ventilation & Hazards': 1.0,
    'Economics, Planning & Systems': 1.0,
  },

  DEFAULT_MINUTES: 50,   // one unit of effort
  DEFAULT_BREAK: 10,
  DEFAULT_CAPACITY: 4,   // pomodoro-equivalents of finished work a day (4 h of study)
  DEFAULT_TARGET_SCORE: 50,
  DEFAULT_EXAM: { label: 'GATE 2027 — Mining (MN)', date: '2027-02-06' },
  /* When the race started. The dashboard's pace ghost assumes even
     progress from here to the exam date. */
  PLAN_START: '2026-11-16',

  /* Priority scoring for the action queue */
  WEIGHT: { doubt: 100, wip: 40, taught: 12, untaught: 1 },
  YIELD_BONUS: 10,       // a high-yield topic outranks a low-yield one at the same mark

  PACE_WINDOW: 14,       // days shown in the pace chart
  /* The syllabus sections, in paper order. Must match js/seed.js. */
  SUBJECT_ORDER: ['General Aptitude', 'Engineering Mathematics', 'Geology, Development & Surveying', 'Engineering Mechanics', 'Mining Methods & Machinery', 'Environment, Ventilation & Hazards', 'Economics, Planning & Systems'],

  /* What the syllabus sections are called in the official paper, for
     the tooltip on each tab. */
  SUBJECT_NO: { 'Engineering Mathematics': '1', 'Geology, Development & Surveying': '2', 'Engineering Mechanics': '3', 'Mining Methods & Machinery': '4', 'Environment, Ventilation & Hazards': '5', 'Economics, Planning & Systems': '6' },
  SUBJECT_NOTE: {
    'General Aptitude': 'General Aptitude — 15 marks, common to every GATE paper',
    'Engineering Mathematics': 'Section 1 — Engineering Mathematics',
    'Geology, Development & Surveying': 'Section 2 — Mining Geology, Mine Development and Surveying',
    'Engineering Mechanics': 'Section 3 — Engineering Mechanics only (geomechanics and ground control left out on purpose)',
    'Mining Methods & Machinery': 'Section 4 — Mining Methods and Machinery',
    'Environment, Ventilation & Hazards': 'Section 5 — Surface Environment, Mine Ventilation and Underground Hazards',
    'Economics, Planning & Systems': 'Section 6 — Mineral Economics, Mine Planning, Systems Engineering'
  }
};

/* Convenience lookups */
OS.CONFIG.BOOK_KEYS = OS.CONFIG.BOOKS.map(b => b.key);
OS.CONFIG.CLASS_BY_V = Object.fromEntries(OS.CONFIG.CLASSES.map(c => [c.v, c]));
OS.clsShort = v => (OS.CONFIG.CLASS_BY_V[v] || {}).short || String(v);
OS.clsLabel = v => (OS.CONFIG.CLASS_BY_V[v] || {}).label || String(v);
OS.covLabel = k => OS.CONFIG.COVERAGE_LABEL[k] || k;

/* Which strength area a topic belongs to. */
OS.areaOf = function (ch) { return ch.subject; };

/* Pomodoros for a full pass of one topic in one pass. */
OS.estimateFor = function (ch, bookKey) {
  const C = OS.CONFIG;
  const base = (C.POMO_PLAN[ch.subject] || {})[bookKey];
  const b = C.BOOK_BY_KEY[bookKey];
  const per = base != null ? base : C.POMO_BASE * (b ? b.mult : 1);   // unknown pairs fall back
  const k = C.STRENGTH[OS.areaOf(ch)] || 1;
  return OS.halfStep(per * (ch.w || 1) * k);
};

/* Round to the nearest half pomodoro, never below POMO_MIN. */
OS.halfStep = v => Math.max(OS.CONFIG.POMO_MIN, Math.round((+v || 0) * 2) / 2);

/* The estimate the flat model would give. Kept so migrate() can tell a
   hand-set estimate from an untouched one. */
OS.legacyEstimateFor = function (ch, bookKey) {
  const C = OS.CONFIG;
  const b = C.BOOK_BY_KEY[bookKey];
  return OS.halfStep(C.POMO_BASE * (ch.w || 1) * (b ? b.mult : 1));
};
OS.CONFIG.BOOK_BY_KEY = Object.fromEntries(OS.CONFIG.BOOKS.map(b => [b.key, b]));
OS.CONFIG.STATUS_BY_KEY = Object.fromEntries(OS.CONFIG.STATUSES.map(s => [s.key, s]));
OS.CONFIG.STATUS_KEYS = OS.CONFIG.STATUSES.map(s => s.key);

/* Cycle order runs NYS -> WIP -> Doubts -> Completed because that is how work
   actually moves. Reading order is the reverse journey, so it gets its own list. */
OS.CONFIG.DISPLAY_ORDER = ['Completed', 'In Progress', 'Doubts', 'NYS']
  .map(k => OS.CONFIG.STATUS_BY_KEY[k]);

/* Is this pass switched on right now? Falls back to the shipped
   default before the store has loaded. */
OS.bookOn = function (bookKey, settings) {
  const chosen = settings ? settings.books : (OS.Store && OS.Store.state && OS.Store.state.settings.books);
  if (chosen && bookKey in chosen) return !!chosen[bookKey];
  const b = OS.CONFIG.BOOK_BY_KEY[bookKey];
  return !!(b && b.on);
};

/* Passes that are both switched on and relevant to this subject.
   Pass 'All' (or nothing) for every subject. */
OS.liveBooks = function (subject, settings) {
  return OS.CONFIG.BOOK_KEYS.filter(k =>
    OS.bookOn(k, settings) && (!subject || subject === 'All' || OS.bookApplies(k, subject)));
};

/* Does this pass apply to this subject? */
OS.bookApplies = function (bookKey, subject) {
  const b = OS.CONFIG.BOOK_BY_KEY[bookKey];
  if (!b) return false;
  return !b.only || b.only.includes(subject);
};

/* Loose text -> canonical status. Used by the seed and the sheet importer. */
OS.readStatus = function (raw) {
  const n = String(raw == null ? '' : raw).toLowerCase().replace(/[^a-z]/g, '');
  if (!n) return null;
  if (n === 'c' || n.indexOf('complete') === 0 || n === 'done') return 'Completed';
  if (n === 'p' || n.indexOf('inprogress') === 0 || n === 'ip' || n.indexOf('ongoing') === 0) return 'In Progress';
  if (n === 'd' || n.indexOf('doubt') === 0) return 'Doubts';
  if (n === 'n' || n === 'nys' || n.indexOf('notstarted') === 0 || n.indexOf('notyet') === 0) return 'NYS';
  return null;
};
