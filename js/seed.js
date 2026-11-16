/* ============================================================
   seed.js — the GATE 2027 Mining (MN) syllabus as study topics.

   Grouped by the syllabus sections (General Aptitude is folded in with
   Maths). Geomechanics and ground control are left out on purpose —
   only the Engineering Mechanics part of Section 3 is tracked. Split into two tiers by how often the topic has been
   asked in the 2022–2026 papers:

     1  High yield — asked in most recent papers; do these first.
     2  Lower yield — asked now and then, or new in the 2027 syllabus.

   Each entry is [name, weight, group]. Weight 1.0 is an average topic
   and drives the pomodoro estimate (see POMO_PLAN in config.js). The
   group is the fold-out heading the topic sits under in the topic
   sheet; groups are listed in display order in OS.GROUP_ORDER below.

   Topic ids are numbered in seed order. Once boards are in use, add
   new topics at the END of a list (or with + Chapter in the app) —
   inserting in the middle renumbers everything after it.
   ============================================================ */
window.OS = window.OS || {};

OS.SEED = {
  'Maths & GA': {
    1: [
      ['GA — Verbal ability', 0.8, 'General Aptitude'],
      ['GA — Quantitative and analytical reasoning', 1.2, 'General Aptitude'],
      ['GA — Spatial reasoning and data interpretation', 0.8, 'General Aptitude'],
      ['Linear algebra — rank, inverse, eigenvalues, linear systems', 1.0, 'Algebra and calculus'],
      ['Calculus — limits, maxima/minima, mean value, series', 1.2, 'Algebra and calculus'],
      ['Vector calculus — gradient, divergence, curl', 0.7, 'Algebra and calculus'],
      ['Differential equations — first order, higher order, Euler', 1.0, 'Algebra and calculus'],
      ['Probability — Bayes and the four distributions', 1.0, 'Probability and statistics'],
      ['Statistics — descriptive, regression, correlation', 0.9, 'Probability and statistics'],
      ['Numerical methods — roots, interpolation, Simpson, ODE steps', 0.9, 'Numerical methods']
    ],
    2: [
      ['Fourier series', 0.4, 'Algebra and calculus'],
      ['Line, surface, volume integrals — Stokes, Gauss, Green', 0.5, 'Algebra and calculus'],
      ['Sampling theory and hypothesis testing', 0.5, 'Probability and statistics']
    ]
  },

  'Dev & Survey': {
    1: [
      ['Minerals and rocks — classification, Mohs, metamorphism', 0.8, 'Geology'],
      ['Explosives — types, strength, oxygen balance, initiation', 1.0, 'Development and blasting'],
      ['Blast design — pattern, powder factor, charge per delay', 1.0, 'Development and blasting'],
      ['Ground vibration — scaled distance, PPV', 0.6, 'Development and blasting'],
      ['Underground drivages and development', 0.7, 'Development and blasting'],
      ['Levelling and RL — curvature, refraction, reciprocal', 0.9, 'Surveying'],
      ['Theodolite and traversing — bearings, latitudes, closure', 1.0, 'Surveying'],
      ['Tacheometry', 0.7, 'Surveying'],
      ['Correlation and underground surveying', 0.7, 'Surveying'],
      ['Curves and contouring', 0.6, 'Surveying']
    ],
    2: [
      ['Ore genesis and types of deposits', 0.6, 'Geology'],
      ['Structural geology — faults, folds, sills, dykes, washouts', 0.6, 'Geology'],
      ['Methods of access and shaft sinking', 0.7, 'Development and blasting'],
      ['Drilling methods and machines', 0.6, 'Development and blasting'],
      ['Triangulation, errors and adjustments', 0.7, 'Surveying'],
      ['Photogrammetry and remote sensing', 0.6, 'Survey instruments and remote sensing'],
      ['EDM, total station, GPS and astronomical survey', 0.6, 'Survey instruments and remote sensing'],
      ['Tape corrections — sag, pull, temperature, slope', 0.4, 'Surveying']
    ]
  },

  'Eng Mechanics': {
    1: [
      ['Force systems and equilibrium', 0.8, 'Statics'],
      ['Trusses and frames', 0.7, 'Statics'],
      ['Friction — blocks, inclines, belt friction', 0.7, 'Statics'],
      ['Kinematics and dynamics of particles', 0.7, 'Dynamics']
    ],
    2: [
      ['Beam analysis — shear force and bending moment', 0.6, 'Statics']
    ]
  },

  'Methods & Machines': {
    1: [
      ['Surface mining — benches, stripping ratio, haul roads', 1.0, 'Surface mining'],
      ['Surface equipment — shovel, dumper, dragline, surface miner', 1.0, 'Surface mining'],
      ['Bord and pillar — development and depillaring', 1.0, 'Underground coal'],
      ['Longwall — shearer, AFC, shields', 1.0, 'Underground coal'],
      ['Metal mining — open, supported and caving stopes', 1.1, 'Metal mining'],
      ['Wire ropes and winding systems', 0.9, 'Machinery'],
      ['Haulage, locomotives and conveyors', 0.9, 'Machinery'],
      ['Face machinery — continuous miner, SDL, LHD, roadheader', 0.9, 'Machinery'],
      ['Mine pumps — head, power, specific speed, affinity laws', 0.8, 'Machinery']
    ],
    2: [
      ['Thick seam mining methods', 0.5, 'Underground coal'],
      ['Continuous surface systems and highwall mining', 0.5, 'Surface mining'],
      ['Stope mechanisation and ore handling', 0.6, 'Metal mining'],
      ['Power — mechanical, hydraulic, compressed air, belts, gears', 0.8, 'Machinery'],
      ['Comminution — crushers and grinding mills', 0.5, 'Machinery'],
      ['Rock–tool interaction and mechanical cutting', 0.4, 'Machinery']
    ]
  },

  'Vent & Safety': {
    1: [
      ['Mine atmosphere and gases', 0.8, 'Mine air and ventilation'],
      ['Heat, humidity and cooling — psychrometry, Kata', 0.8, 'Mine air and ventilation'],
      ['Airflow — Atkinson, resistance, shock loss, equivalent orifice', 1.1, 'Mine air and ventilation'],
      ['Natural ventilation pressure', 0.5, 'Mine air and ventilation'],
      ['Fans — characteristics, fan laws, evasee, boosters', 0.9, 'Mine air and ventilation'],
      ['Ventilation networks and regulators', 0.8, 'Mine air and ventilation'],
      ['Firedamp, Coward diagram and methane drainage', 0.7, 'Hazards and rescue'],
      ['Fires, spontaneous heating and explosions', 0.7, 'Hazards and rescue'],
      ['Rescue apparatus', 0.4, 'Hazards and rescue'],
      ['Safety management plan and accident statistics', 0.5, 'Safety and law'],
      ['Mine legislation — CMR 2017, MMR, Mines Act', 0.8, 'Safety and law'],
      ['Air pollution — AQI, dispersion, lapse rate, settling', 0.8, 'Environment'],
      ['Water pollution — BOD, DO, hardness, treatment', 0.6, 'Environment']
    ],
    2: [
      ['Auxiliary ventilation and ventilation survey', 0.5, 'Mine air and ventilation'],
      ['Dust and occupational diseases', 0.5, 'Hazards and rescue'],
      ['Inundation and plug dams', 0.4, 'Hazards and rescue'],
      ['Illumination', 0.4, 'Safety and law'],
      ['Noise pollution — combining levels, standards', 0.4, 'Environment'],
      ['Soil pollution, land reclamation and EIA', 0.4, 'Environment'],
      ['Safety data analytics', 0.3, 'Safety and law']
    ]
  },

  'Planning & Systems': {
    1: [
      ['DCF — NPV, IRR, payback, real vs nominal rates', 1.0, 'Economics'],
      ['Depreciation and future worth', 0.5, 'Economics'],
      ['Sampling and average grade', 0.6, 'Planning and geostatistics'],
      ['Reserve estimation and geostatistics — variogram, kriging basics', 0.9, 'Planning and geostatistics'],
      ['Cut-off grade, grade–tonnage, dilution and recovery', 0.8, 'Planning and geostatistics'],
      ['Reliability — series, parallel, k-out-of-n, MTBF', 0.8, 'Operations research'],
      ['Linear programming', 0.6, 'Operations research'],
      ['Transportation and assignment problems', 0.8, 'Operations research'],
      ['Network analysis — CPM, PERT, crashing', 0.8, 'Operations research'],
      ['Queuing — M/M/1 and M/M/s', 0.7, 'Operations research']
    ],
    2: [
      ['Mineral resource classification — UNFC', 0.3, 'Economics'],
      ['Mine valuation and mineral taxation — royalty, DMF', 0.5, 'Economics'],
      ['Mine size and life, ultimate pit design', 0.6, 'Planning and geostatistics'],
      ['Equipment selection and facility location', 0.5, 'Planning and geostatistics'],
      ['Maintainability and availability', 0.4, 'Operations research'],
      ['Inventory models', 0.4, 'Operations research'],
      ['Quality control charts', 0.3, 'Planning and geostatistics']
    ]
  }
};

/* Turn the terse seed tables into full topic records. */
OS.buildSeedChapters = function () {
  const C = OS.CONFIG;
  const out = [];
  let n = 0;

  C.SUBJECT_ORDER.forEach(subject => {
    C.CLASSES.forEach(({ v: cls }) => {
      (OS.SEED[subject]?.[cls] || []).forEach((entry, i) => {
        const [name, w, group] = entry;
        const books = {};
        let slot = 0;
        C.BOOKS.forEach(b => {
          if (!OS.bookApplies(b.key, subject)) return;
          slot++;
          books[b.key] = {
            s: 'NYS',
            e: OS.estimateFor({ subject, cls, name, w }, b.key),
            t: 0
          };
        });
        out.push({
          id: 'c' + (++n).toString(36).padStart(3, '0'),
          subject, cls, name, w, group,
          seq: i + 1,
          books,
          School: 'NYS', Coaching: 'NYS',
          t: 0, tS: 0, tC: 0, note: ''
        });
      });
    });
  });
  return out;
};

/* Groups in display order, per subject, and a name -> group lookup so
   boards made before groups existed pick them up on load. */
OS.GROUP_ORDER = {};
OS.GROUP_OF = {};
Object.entries(OS.SEED).forEach(([subject, tiers]) => {
  const order = [];
  Object.values(tiers).forEach(list => list.forEach(([name, , group]) => {
    if (!order.includes(group)) order.push(group);
    OS.GROUP_OF[name] = group;
  }));
  OS.GROUP_ORDER[subject] = order;
});
