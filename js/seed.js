/* ============================================================
   seed.js — the GATE 2027 Mining (MN) syllabus as study topics.

   Laid out exactly like the official IIT Madras syllabus: its sections
   are the tabs, its sub-headings are the fold-out groups, and topics run
   in the order the syllabus lists them. Two differences: General
   Aptitude has its own tab, and Geomechanics / Ground Control (part of
   Section 3) are left out on purpose.

   Each topic is [id, name, tier, weight].
     id      permanent. Saved ticks hang off it: never change or reuse one.
             A new topic takes the next free number; it can go anywhere.
     name    also the key for data/formulas.js and data/pyq.js. To rename
             a topic, change it in those files too and add the old name
             to OS.RENAMED below.
     tier    1 high yield (asked in most 2022–2026 papers), 2 lower yield
     weight  1.0 is an average topic; drives the estimate (POMO_PLAN)
   ============================================================ */
window.OS = window.OS || {};

OS.SYLLABUS = [
  { subject: "General Aptitude", no: "GA", note: "General Aptitude — 15 marks, common to every GATE paper", groups: [
    { name: "General Aptitude",
      covers: "Verbal, quantitative, analytical and spatial aptitude. Not in the MN syllabus PDF, but 15 of the 100 marks.",
      topics: [
        ["c001", "GA — Verbal ability", 1, 0.8],
        ["c002", "GA — Quantitative and analytical reasoning", 1, 1.2],
        ["c003", "GA — Spatial reasoning and data interpretation", 1, 0.8]
      ] },
  ] },
  { subject: "Engineering Mathematics", no: "1", note: "Section 1 — Engineering Mathematics", groups: [
    { name: "Linear Algebra",
      covers: "Matrices and determinants; inverse and rank; systems of linear equations; eigenvalues and eigenvectors.",
      topics: [
        ["c004", "Linear algebra — determinants, rank, inverse, linear systems, eigenvalues", 1, 1.0]
      ] },
    { name: "Calculus",
      covers: "Limit, continuity, differentiability; partial derivatives; mean value theorems; indeterminate forms and L’Hospital’s rule; maxima and minima; Taylor’s theorem; sequences and series; Fourier series.",
      topics: [
        ["c005", "Calculus — limits, L’Hospital, partial derivatives, mean value, maxima/minima, Taylor, series", 1, 1.2],
        ["c00b", "Fourier series", 2, 0.4]
      ] },
    { name: "Vector Calculus",
      covers: "Gradient, divergence and curl; line, surface and volume integrals; Stokes, Gauss and Green’s theorems.",
      topics: [
        ["c006", "Vector calculus — gradient, divergence, curl", 1, 0.7],
        ["c00c", "Line, surface, volume integrals — Stokes, Gauss, Green", 2, 0.5]
      ] },
    { name: "Differential Equations",
      covers: "Linear and non-linear first-order ODEs; higher-order linear ODEs with constant coefficients; Cauchy’s and Euler’s equations.",
      topics: [
        ["c007", "Differential equations — first order, higher order, Cauchy and Euler", 1, 1.0]
      ] },
    { name: "Probability and Statistics",
      covers: "Joint and conditional probability, Bayes; descriptive statistics; sampling theory and hypothesis testing; binomial, Poisson, exponential and normal distributions; Pearson correlation and linear regression.",
      topics: [
        ["c008", "Probability — joint, conditional, Bayes and the four distributions", 1, 1.0],
        ["c009", "Statistics — descriptive, Pearson correlation, linear regression", 1, 0.9],
        ["c00d", "Sampling theory and hypothesis testing", 2, 0.5]
      ] },
    { name: "Numerical Methods",
      covers: "Linear algebraic equations; interpolation; trapezoidal and Simpson’s rule; single and multi-step methods for differential equations.",
      topics: [
        ["c00a", "Numerical methods — linear equations, interpolation, trapezoidal/Simpson, ODE steps", 1, 0.9]
      ] },
  ] },
  { subject: "Geology, Development & Surveying", no: "2", note: "Section 2 — Mining Geology, Mine Development and Surveying", groups: [
    { name: "Mining Geology",
      covers: "Minerals, rocks and their origin, classification; ore genesis; structural geology.",
      topics: [
        ["c00e", "Minerals and rocks — classification, Mohs, metamorphism", 1, 0.8],
        ["c00o", "Ore genesis and types of deposits", 2, 0.6],
        ["c00p", "Structural geology — faults, folds, sills, dykes, washouts", 2, 0.6]
      ] },
    { name: "Mine Development",
      covers: "Methods of access; underground drivages; drilling methods and machines; explosives and initiation, blasting tools, blast design; ground vibration.",
      topics: [
        ["c00q", "Methods of access and shaft sinking", 2, 0.7],
        ["c00i", "Underground drivages and development", 1, 0.7],
        ["c00r", "Drilling methods and machines", 2, 0.6],
        ["c00f", "Explosives — types, strength, oxygen balance, initiation", 1, 1.0],
        ["c00g", "Blast design — pattern, powder factor, charge per delay", 1, 1.0],
        ["c00h", "Ground vibration — scaled distance, PPV", 1, 0.6]
      ] },
    { name: "Mine Surveying",
      covers: "Levelling, tacheometry, triangulation; errors and adjustments; correlation; underground surveying; curves and contouring; photogrammetry; theodolite, EDM, total station, GPS, remote sensing and astronomical survey.",
      topics: [
        ["c00j", "Levelling and RL — curvature, refraction, reciprocal", 1, 0.9],
        ["c00l", "Tacheometry", 1, 0.7],
        ["c00s", "Triangulation, errors and adjustments", 2, 0.7],
        ["c00v", "Tape corrections — sag, pull, temperature, slope", 2, 0.4],
        ["c00m", "Correlation and underground surveying", 1, 0.7],
        ["c00n", "Curves and contouring", 1, 0.6],
        ["c00t", "Photogrammetry and remote sensing", 2, 0.6],
        ["c00k", "Theodolite and traversing — bearings, latitudes, closure", 1, 1.0],
        ["c00u", "EDM, total station, GPS and astronomical survey", 2, 0.6]
      ] },
  ] },
  { subject: "Engineering Mechanics", no: "3", note: "Section 3 — Engineering Mechanics only (geomechanics and ground control left out on purpose)", groups: [
    { name: "Engineering Mechanics",
      covers: "Equivalent force systems; equilibrium; two-dimensional frames and trusses; friction; particle kinematics and dynamics; beam analysis.",
      topics: [
        ["c00w", "Force systems and equilibrium", 1, 0.8],
        ["c00x", "Trusses and frames", 1, 0.7],
        ["c00y", "Friction — blocks, inclines, belt friction", 1, 0.7],
        ["c00z", "Kinematics and dynamics of particles", 1, 0.7],
        ["c010", "Beam analysis — shear force and bending moment", 2, 0.6]
      ] },
  ] },
  { subject: "Mining Methods & Machinery", no: "4", note: "Section 4 — Mining Methods and Machinery", groups: [
    { name: "Mining Methods",
      covers: "Surface: layout and haul roads, loading, transport, continuous systems, highwall. Underground coal: bord and pillar, longwall, thick seams. Underground metal: open, supported and caving stopes, stope mechanisation, ore handling.",
      topics: [
        ["c011", "Surface mining — benches, stripping ratio, haul roads", 1, 1.0],
        ["c012", "Surface equipment — shovel, dumper, dragline, surface miner", 1, 1.0],
        ["c01b", "Continuous surface systems and highwall mining", 2, 0.5],
        ["c013", "Bord and pillar — development and depillaring", 1, 1.0],
        ["c014", "Longwall — shearer, AFC, shields", 1, 1.0],
        ["c01a", "Thick seam mining methods", 2, 0.5],
        ["c015", "Metal mining — open, supported and caving stopes", 1, 1.1],
        ["c01c", "Stope mechanisation and ore handling", 2, 0.6]
      ] },
    { name: "Mining Machinery",
      covers: "Mechanical, hydraulic and pneumatic power; wire ropes, haulages, conveyors, face and development machinery, hoisting, pumps; comminution; rock–tool interaction and mechanical cutting.",
      topics: [
        ["c01d", "Power — mechanical, hydraulic, compressed air, belts, gears", 2, 0.8],
        ["c016", "Wire ropes and winding systems", 1, 0.9],
        ["c017", "Haulage, locomotives and conveyors", 1, 0.9],
        ["c018", "Face machinery — continuous miner, SDL, LHD, roadheader", 1, 0.9],
        ["c019", "Mine pumps — head, power, specific speed, affinity laws", 1, 0.8],
        ["c01e", "Comminution — crushers and grinding mills", 2, 0.5],
        ["c01f", "Rock–tool interaction and mechanical cutting", 2, 0.4]
      ] },
  ] },
  { subject: "Environment, Ventilation & Hazards", no: "5", note: "Section 5 — Surface Environment, Mine Ventilation and Underground Hazards", groups: [
    { name: "Surface Environment",
      covers: "Air, water and soil pollution: standards, causes, dispersion, control; noise pollution; land reclamation; EIA.",
      topics: [
        ["c01r", "Air pollution — AQI, dispersion, lapse rate, settling", 1, 0.8],
        ["c01s", "Water pollution — BOD, DO, hardness, treatment", 1, 0.6],
        ["c01x", "Noise pollution — combining levels, standards", 2, 0.4],
        ["c01y", "Soil pollution, land reclamation and EIA", 2, 0.4]
      ] },
    { name: "Mine Ventilation",
      covers: "Underground atmosphere; heat load and air cooling; mechanics of airflow, natural and mechanical ventilation; fans; auxiliary ventilation; survey and planning; networks.",
      topics: [
        ["c01g", "Mine atmosphere and gases", 1, 0.8],
        ["c01h", "Heat, humidity and cooling — psychrometry, Kata", 1, 0.8],
        ["c01i", "Airflow — Atkinson, resistance, shock loss, equivalent orifice", 1, 1.1],
        ["c01j", "Natural ventilation pressure", 1, 0.5],
        ["c01k", "Fans — characteristics, fan laws, evasee, boosters", 1, 0.9],
        ["c01t", "Auxiliary ventilation and ventilation survey", 2, 0.5],
        ["c01l", "Ventilation networks and regulators", 1, 0.8]
      ] },
    { name: "Underground Hazards",
      covers: "Gases and methane drainage; fires, explosions, dust and inundation; rescue; safety management plan; safety data analytics; illumination; legislation; occupational health and safety.",
      topics: [
        ["c01m", "Firedamp, Coward diagram and methane drainage", 1, 0.7],
        ["c01n", "Fires, spontaneous heating and explosions", 1, 0.7],
        ["c01u", "Dust and occupational diseases", 2, 0.5],
        ["c01v", "Inundation and plug dams", 2, 0.4],
        ["c01o", "Rescue apparatus", 1, 0.4],
        ["c01p", "Safety management plan and accident statistics", 1, 0.5],
        ["c01z", "Safety data analytics", 2, 0.3],
        ["c01w", "Illumination", 2, 0.4],
        ["c01q", "Mine legislation — CMR 2017, MMR, Mines Act", 1, 0.8]
      ] },
  ] },
  { subject: "Economics, Planning & Systems", no: "6", note: "Section 6 — Mineral Economics, Mine Planning, Systems Engineering", groups: [
    { name: "Mineral Economics",
      covers: "Mineral resource classification; discounted cash flow analysis; mine valuation; mineral taxation.",
      topics: [
        ["c02a", "Mineral resource classification — UNFC", 2, 0.3],
        ["c020", "DCF — NPV, IRR, payback, real vs nominal rates", 1, 1.0],
        ["c021", "Depreciation and future worth", 1, 0.5],
        ["c02b", "Mine valuation and mineral taxation — royalty, DMF", 2, 0.5]
      ] },
    { name: "Mine Planning",
      covers: "Sampling; reserve estimation, geostatistics and quality control; facility location; planning components, mine size and life; ultimate pit; grade–tonnage, dilution, recovery, cut-off grade; equipment selection.",
      topics: [
        ["c022", "Sampling and average grade", 1, 0.6],
        ["c023", "Reserve estimation and geostatistics — variogram, kriging basics", 1, 0.9],
        ["c02g", "Quality control in sampling and estimation — control charts", 2, 0.3],
        ["c02c", "Mine planning components, mine size and life, ultimate pit design", 2, 0.6],
        ["c024", "Cut-off grade, grade–tonnage, dilution and recovery", 1, 0.8],
        ["c02d", "Equipment selection and facility location", 2, 0.5]
      ] },
    { name: "Systems Engineering",
      covers: "Reliability of simple systems; maintainability and availability; linear programming, transportation and assignment; network analysis; inventory models; queuing theory.",
      topics: [
        ["c025", "Reliability — series, parallel, k-out-of-n, MTBF", 1, 0.8],
        ["c02e", "Maintainability and availability", 2, 0.4],
        ["c026", "Linear programming", 1, 0.6],
        ["c027", "Transportation and assignment problems", 1, 0.8],
        ["c028", "Network analysis — CPM, PERT, crashing", 1, 0.8],
        ["c02f", "Inventory models", 2, 0.4],
        ["c029", "Queuing — M/M/1 and M/M/s", 1, 0.7]
      ] },
  ] },
];

/* Earlier names, so boards saved under them follow along. */
OS.RENAMED = {
  "Linear algebra — rank, inverse, eigenvalues, linear systems": "Linear algebra — determinants, rank, inverse, linear systems, eigenvalues",
  "Calculus — limits, maxima/minima, mean value, series": "Calculus — limits, L’Hospital, partial derivatives, mean value, maxima/minima, Taylor, series",
  "Differential equations — first order, higher order, Euler": "Differential equations — first order, higher order, Cauchy and Euler",
  "Probability — Bayes and the four distributions": "Probability — joint, conditional, Bayes and the four distributions",
  "Statistics — descriptive, regression, correlation": "Statistics — descriptive, Pearson correlation, linear regression",
  "Numerical methods — roots, interpolation, Simpson, ODE steps": "Numerical methods — linear equations, interpolation, trapezoidal/Simpson, ODE steps",
  "Mine size and life, ultimate pit design": "Mine planning components, mine size and life, ultimate pit design",
  "Quality control charts": "Quality control in sampling and estimation — control charts"
};
OS.OLD_SUBJECT = {
  "Maths & GA": "Engineering Mathematics",
  "Dev & Survey": "Geology, Development & Surveying",
  "Eng Mechanics": "Engineering Mechanics",
  "Methods & Machines": "Mining Methods & Machinery",
  "Vent & Safety": "Environment, Ventilation & Hazards",
  "Planning & Systems": "Economics, Planning & Systems"
};

/* Lookups built from the syllabus: groups in order, what each covers,
   and where every topic sits. */
OS.GROUP_ORDER = {};
OS.GROUP_COVERS = {};
OS.TOPIC_PLACE = {};
(function () {
  let pos = 0;
  OS.SYLLABUS.forEach(sec => {
    OS.GROUP_ORDER[sec.subject] = sec.groups.map(g => g.name);
    sec.groups.forEach(g => {
      OS.GROUP_COVERS[sec.subject + '|' + g.name] = g.covers;
      g.topics.forEach(([id]) => { OS.TOPIC_PLACE[id] = { subject: sec.subject, group: g.name, seq: ++pos }; });
    });
  });
})();

/* Put a saved topic where the syllabus has it now. Its id, marks and
   stamps are untouched, so this is safe to run on every load. */
OS.placeTopic = function (ch) {
  const p = OS.TOPIC_PLACE[ch.id];
  if (p) {
    ch.subject = p.subject; ch.group = p.group; ch.seq = p.seq;
    if (OS.RENAMED[ch.name]) ch.name = OS.RENAMED[ch.name];
  } else {
    /* A topic someone added by hand. */
    if (OS.OLD_SUBJECT[ch.subject]) ch.subject = OS.OLD_SUBJECT[ch.subject];
    if (!(OS.GROUP_ORDER[ch.subject] || []).includes(ch.group)) ch.group = 'Other topics';
  }
  return ch;
};

/* Turn the syllabus into full topic records. */
OS.buildSeedChapters = function () {
  const C = OS.CONFIG;
  const out = [];
  OS.SYLLABUS.forEach(({ subject, groups }) => groups.forEach(g => g.topics.forEach(([id, name, cls, w]) => {
    const books = {};
    C.BOOKS.forEach(b => {
      if (!OS.bookApplies(b.key, subject)) return;
      books[b.key] = { s: 'NYS', e: OS.estimateFor({ subject, cls, name, w }, b.key), t: 0 };
    });
    out.push({
      id, subject, cls, name, w, group: g.name, seq: OS.TOPIC_PLACE[id].seq, books,
      School: 'NYS', Coaching: 'NYS', t: 0, tS: 0, tC: 0, note: ''
    });
  })));
  return out;
};
