# Gate Runner 2027

Study boards for three runners preparing for **GATE 2027 Mining Engineering (MN)**, plus a race
dashboard that puts them side by side. Built on
[Project Burning Sun](https://github.com/Binayak-Sahu/project-burning-sun).

Each board tracks every syllabus topic through four passes, prices what is left in 50-minute
pomodoros, logs mock-test scores against a target, and works out the daily quota that clears
it all before the exam. Anyone with the link can read; writing needs a PIN.

---

## The pages

| Page | Address on Netlify | Look |
|---|---|---|
| Rana's board | `/rana` | **Herbal** — night greenhouse, lime growth, a swaying seven-leaf frond |
| Saswata's board | `/saswata` | **Site office** — concrete grey, hazard tape, stencil headings, a hard hat |
| Count's board | `/count` | **Night city** — neon cyan and magenta, scanlines, a synthwave horizon |
| The dashboard | `/dashboard` | Neutral (day, dusk or burning sun) |

The long forms (`index.html?board=rana`, `dashboard.html`) work everywhere, including a plain
local file server. Each board still has the shared Daylight, Dusk and Burning Sun themes on
**T** or in Settings; the choice syncs.

### The dashboard

1. **The race**: one lane per runner, a marker at their percent of the syllabus closed out, a
   chequered finish line, and a dashed **ghost** where an even pace from 16 Nov to the exam
   puts them today.
2. **Coach's notes**: plain-language nudges, such as who hasn't logged anything in two days, who
   is behind the quota or the ghost, whose mocks are below target, streaks, and high-yield
   topics none of them has started yet.
3. **Leaderboard**, ranked by completion, mocks, this week or streak.
4. **Subject by subject**: a small race per section, with who leads.
5. **This week's sprint**: pomodoros per day per runner.
6. **Mock scores**: everyone's mocks on one chart against the target.
7. **Open doubts**: doubts shared by two or more runners first. That's the agenda for the weekly session.

It never writes and refreshes itself every 25 seconds.

---

## What a board tracks

**Topics.** 88 topics from the GATE 2027 MN syllabus in six tabs: Maths & GA, Dev & Survey, Eng
Mechanics, Methods & Machines, Vent & Safety, Planning & Systems. **Geomechanics and ground
control are left out on purpose**; only the Engineering Mechanics part of Section 3 is tracked.

**Yield tiers.** **HY** marks a topic asked in most 2022–2026 papers; **LY** marks one asked now
and then, or new in 2027. High-yield topics rank first in *Do these next*.

**Passes** (the columns): Theory (Gorai / notes) · PYQs (every year, timed) · Formulas (on the
sheet) · Revision (second pass). Park one in **Settings → Passes in play**; marks are never
deleted.

**Lecture / Mentor.** "Has this been taught" dots: a video or class, or the mentor's session.

**Mock tests.** Log date, name, score and out-of. Shows latest, best, last-three average, the gap
to the target (default 50) and a chart.

**The exam date** starts at **6 February 2027**, the first GATE day. Change it in Settings once
the paper-wise schedule or admit card gives the real date.

---

## Customising

Everything about the runners is at the top of `js/config.js`:

```js
OS.BOARDS = [
  { key: 'rana',    name: 'Rana',    theme: 'herbal', color: '#5FB33A', motto: [...] },
  { key: 'saswata', name: 'Saswata', theme: 'labour', color: '#E8590C', motto: [...] },
  { key: 'count',   name: 'Count',   theme: 'cyber',  color: '#E01FC0', motto: [...] }
];
```

- `key` names the stored board and the address. Leave it alone once boards are in use.
- `theme` picks a file in `styles/themes/`. Make a new look by copying one of them.
- `color` marks the runner on the dashboard.

`PLAN_START`, `DEFAULT_EXAM`, `DEFAULT_TARGET_SCORE`, the daily ceiling and the estimate model
are in the same file. The topic list is `js/seed.js`.

---

## PINs

In Netlify, **Site configuration → Environment variables**, then redeploy:

| Variable | Opens |
|---|---|
| `BURN_PIN_RANA`, `BURN_PIN_SASWATA`, `BURN_PIN_COUNT` | That runner's board only |
| `BURN_PIN` | Any board without its own PIN |
| `COACH_PIN` | Every board, always (the mentor) |

With nothing set, every board's PIN is `1234`. Set `COACH_PIN` and one PIN per runner before
sharing the links. PINs are checked on the server and never reach a browser.

---

## Deploy to Netlify

Import this repo in Netlify (**Add new site → Import an existing project**). `netlify.toml`
does the rest: no build command, publish `.`, functions in `netlify/functions`, and the short
addresses (`/rana`, `/dashboard`). Don't drag and drop. That skips the function, and the
boards fall back to this-browser-only storage.

Each board is its own blob (`board-rana`, …) in the Netlify Blobs store `gate-runner`.

```bash
netlify dev                    # locally, shared boards included
python3 -m http.server 8080    # front end only; use index.html?board=rana
```

---

## Files

```
index.html                   a runner's board (the same page for all three)
dashboard.html               the race dashboard
netlify/functions/state.mjs  shared storage: read, merge, write, one blob per board

js/config.js                 runners, themes, passes, tiers, estimate model. Start here.
js/seed.js                   the GATE MN topic list
js/store.js                  local storage, undo, mocks, import/export
js/merge.js                  conflict rules, shared with the function
js/sync.js                   pull/push to the server
js/engine.js                 debt, quota, pace, priority, mock stats
js/timer.js                  the 50-minute focus timer
js/charts.js                 the mock-score chart
js/views.js                  renders a board
js/modals.js                 settings, PIN pad, backup, add topic
js/app.js                    boot, themes, keyboard
js/dashboard.js              renders the dashboard

styles/tokens.css            shared palette and the three shared themes
styles/base.css, layout.css, components.css
styles/dashboard.css         the dashboard only
styles/themes/herbal.css     Rana
styles/themes/labour.css     Saswata
styles/themes/cyber.css      Count
assets/leaf.svg, leaf-faint.svg, hardhat.svg   theme artwork
```

## How the effort maths works

One pass of one topic is estimated as `POMO_PLAN[subject][pass] × weight × STRENGTH[subject]`,
rounded to half a pomodoro. Not started counts 100% of that, in progress 50%, doubts 30%,
completed 0%. The sum is the **study debt**. Divided by days to the exam, it gives the **daily
quota**. Against the daily ceiling, the plate says *on track*, *tight* or *behind*.

Set a subject's `STRENGTH` above 1 for a runner's weak area.
