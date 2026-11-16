/* ============================================================
   seed.js — the GATE 2027 Mining (MN) syllabus as study topics.

   Grouped by the syllabus sections (General Aptitude is folded in with
   Maths). Geomechanics and ground control are left out on purpose —
   only the Engineering Mechanics part of Section 3 is tracked. Split into two tiers by how often the topic has been
   asked in the 2022–2026 papers:

     1  High yield — asked in most recent papers; do these first.
     2  Lower yield — asked now and then, or new in the 2027 syllabus.

   Each entry is [name, weight]. Weight 1.0 is an average topic and
   drives the pomodoro estimate (see POMO_PLAN in config.js).

   Topic ids are numbered in seed order. Once boards are in use, add
   new topics at the END of a list (or with + Chapter in the app) —
   inserting in the middle renumbers everything after it.
   ============================================================ */
window.OS = window.OS || {};

OS.SEED = {
  'Maths & GA': {
    1: [
      ['GA — Verbal ability',                                        0.8],
      ['GA — Quantitative and analytical reasoning',                 1.2],
      ['GA — Spatial reasoning and data interpretation',             0.8],
      ['Linear algebra — rank, inverse, eigenvalues, linear systems', 1.0],
      ['Calculus — limits, maxima/minima, mean value, series',       1.2],
      ['Vector calculus — gradient, divergence, curl',               0.7],
      ['Differential equations — first order, higher order, Euler',  1.0],
      ['Probability — Bayes and the four distributions',             1.0],
      ['Statistics — descriptive, regression, correlation',          0.9],
      ['Numerical methods — roots, interpolation, Simpson, ODE steps', 0.9]
    ],
    2: [
      ['Fourier series',                                             0.4],
      ['Line, surface, volume integrals — Stokes, Gauss, Green',     0.5],
      ['Sampling theory and hypothesis testing',                     0.5]
    ]
  },

  'Dev & Survey': {
    1: [
      ['Minerals and rocks — classification, Mohs, metamorphism',    0.8],
      ['Explosives — types, strength, oxygen balance, initiation',   1.0],
      ['Blast design — pattern, powder factor, charge per delay',    1.0],
      ['Ground vibration — scaled distance, PPV',                    0.6],
      ['Underground drivages and development',                       0.7],
      ['Levelling and RL — curvature, refraction, reciprocal',       0.9],
      ['Theodolite and traversing — bearings, latitudes, closure',   1.0],
      ['Tacheometry',                                                0.7],
      ['Correlation and underground surveying',                      0.7],
      ['Curves and contouring',                                      0.6]
    ],
    2: [
      ['Ore genesis and types of deposits',                          0.6],
      ['Structural geology — faults, folds, sills, dykes, washouts',  0.6],
      ['Methods of access and shaft sinking',                        0.7],
      ['Drilling methods and machines',                              0.6],
      ['Triangulation, errors and adjustments',                      0.7],
      ['Photogrammetry and remote sensing',                          0.6],
      ['EDM, total station, GPS and astronomical survey',            0.6],
      ['Tape corrections — sag, pull, temperature, slope',           0.4]
    ]
  },

  'Eng Mechanics': {
    1: [
      ['Force systems and equilibrium',                              0.8],
      ['Trusses and frames',                                         0.7],
      ['Friction — blocks, inclines, belt friction',                 0.7],
      ['Kinematics and dynamics of particles',                       0.7]
    ],
    2: [
      ['Beam analysis — shear force and bending moment',             0.6]
    ]
  },

  'Methods & Machines': {
    1: [
      ['Surface mining — benches, stripping ratio, haul roads',      1.0],
      ['Surface equipment — shovel, dumper, dragline, surface miner', 1.0],
      ['Bord and pillar — development and depillaring',              1.0],
      ['Longwall — shearer, AFC, shields',                           1.0],
      ['Metal mining — open, supported and caving stopes',           1.1],
      ['Wire ropes and winding systems',                             0.9],
      ['Haulage, locomotives and conveyors',                         0.9],
      ['Face machinery — continuous miner, SDL, LHD, roadheader',    0.9],
      ['Mine pumps — head, power, specific speed, affinity laws',    0.8]
    ],
    2: [
      ['Thick seam mining methods',                                  0.5],
      ['Continuous surface systems and highwall mining',             0.5],
      ['Stope mechanisation and ore handling',                       0.6],
      ['Power — mechanical, hydraulic, compressed air, belts, gears', 0.8],
      ['Comminution — crushers and grinding mills',                  0.5],
      ['Rock–tool interaction and mechanical cutting',               0.4]
    ]
  },

  'Vent & Safety': {
    1: [
      ['Mine atmosphere and gases',                                  0.8],
      ['Heat, humidity and cooling — psychrometry, Kata',            0.8],
      ['Airflow — Atkinson, resistance, shock loss, equivalent orifice', 1.1],
      ['Natural ventilation pressure',                               0.5],
      ['Fans — characteristics, fan laws, evasee, boosters',         0.9],
      ['Ventilation networks and regulators',                        0.8],
      ['Firedamp, Coward diagram and methane drainage',              0.7],
      ['Fires, spontaneous heating and explosions',                  0.7],
      ['Rescue apparatus',                                           0.4],
      ['Safety management plan and accident statistics',             0.5],
      ['Mine legislation — CMR 2017, MMR, Mines Act',                0.8],
      ['Air pollution — AQI, dispersion, lapse rate, settling',      0.8],
      ['Water pollution — BOD, DO, hardness, treatment',             0.6]
    ],
    2: [
      ['Auxiliary ventilation and ventilation survey',               0.5],
      ['Dust and occupational diseases',                             0.5],
      ['Inundation and plug dams',                                   0.4],
      ['Illumination',                                               0.4],
      ['Noise pollution — combining levels, standards',              0.4],
      ['Soil pollution, land reclamation and EIA',                   0.4],
      ['Safety data analytics',                                      0.3]
    ]
  },

  'Planning & Systems': {
    1: [
      ['DCF — NPV, IRR, payback, real vs nominal rates',             1.0],
      ['Depreciation and future worth',                              0.5],
      ['Sampling and average grade',                                 0.6],
      ['Reserve estimation and geostatistics — variogram, kriging basics', 0.9],
      ['Cut-off grade, grade–tonnage, dilution and recovery',        0.8],
      ['Reliability — series, parallel, k-out-of-n, MTBF',           0.8],
      ['Linear programming',                                         0.6],
      ['Transportation and assignment problems',                     0.8],
      ['Network analysis — CPM, PERT, crashing',                     0.8],
      ['Queuing — M/M/1 and M/M/s',                                  0.7]
    ],
    2: [
      ['Mineral resource classification — UNFC',                     0.3],
      ['Mine valuation and mineral taxation — royalty, DMF',         0.5],
      ['Mine size and life, ultimate pit design',                    0.6],
      ['Equipment selection and facility location',                  0.5],
      ['Maintainability and availability',                           0.4],
      ['Inventory models',                                           0.4],
      ['Quality control charts',                                     0.3]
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
        const [name, w, bookCodes, coverCodes] = entry;
        const books = {};
        let slot = 0;
        C.BOOKS.forEach(b => {
          if (!OS.bookApplies(b.key, subject)) return;
          const code = bookCodes ? bookCodes[slot] : null;
          slot++;
          books[b.key] = {
            s: (code && C.CODE[code]) || 'NYS',
            e: OS.estimateFor({ subject, cls, name, w }, b.key),
            t: 0
          };
        });
        out.push({
          id: 'c' + (++n).toString(36).padStart(3, '0'),
          subject, cls, name, w,
          seq: i + 1,
          books,
          School: (coverCodes && C.CODE[coverCodes[0]]) || 'NYS',
          Coaching: (coverCodes && C.CODE[coverCodes[1]]) || 'NYS',
          t: 0, tS: 0, tC: 0, note: ''
        });
      });
    });
  });
  return out;
};
