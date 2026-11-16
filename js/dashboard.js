/* ============================================================
   dashboard.js — the race, on one read-only page.

   Reads every runner's board from the server (and this browser's own
   copy, merged in, so unsynced work on this device still shows). It
   never writes: the coach watches, the runners edit their own boards.
   ============================================================ */
(function () {
  const { $, qs, qsa, esc, toast, ago } = OS.ui;
  const C = OS.CONFIG;
  const E = OS.Engine;

  const DAY = 86400000;
  const todayKey = () => new Date().toLocaleDateString('en-CA');
  const api = key => '/.netlify/functions/state?board=' + encodeURIComponent(key);
  const colorOf = b => b.color || 'var(--ink)';

  /* ---------- theme: the dashboard keeps its own, on this device ---------- */
  const THEMES = ['day', 'dusk', 'sun'];
  const GLYPH = { day: '☀', dusk: '☾', sun: '✷' };
  const COLOR = { day: '#FAF9F4', dusk: '#0E1720', sun: '#17090A' };
  const THEME_KEY = 'gate-runner/dashboard-theme';
  const prefersDark = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : { matches: false };
  function theme() {
    let t = null;
    try { t = localStorage.getItem(THEME_KEY); } catch (e) {}
    return THEMES.includes(t) ? t : (prefersDark.matches ? 'dusk' : 'day');
  }
  function applyTheme() {
    const t = theme();
    document.documentElement.setAttribute('data-theme', t);
    const m = qs('meta[name="theme-color"]'); if (m) m.setAttribute('content', COLOR[t]);
    $('themeBtn').textContent = GLYPH[t];
  }
  function nextTheme() {
    const t = THEMES[(THEMES.indexOf(theme()) + 1) % THEMES.length];
    try { localStorage.setItem(THEME_KEY, t); } catch (e) {}
    applyTheme();
  }

  /* ---------- loading ---------- */
  let rows = [];
  let sortBy = 'syllabus';

  async function fetchBoard(key) {
    try {
      const res = await fetch(api(key), { headers: { Accept: 'application/json' }, cache: 'no-store' });
      const data = await res.json();          // HTML (no function deployed) throws here
      if (!res.ok || !('doc' in data)) return { ok: false };
      return { ok: true, doc: data.doc };
    } catch (e) {
      return { ok: false };
    }
  }
  function localBoard(key) {
    try {
      const raw = localStorage.getItem('gate-runner/v1/' + key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  async function load() {
    paintNet('busy', 'Loading…');
    const results = await Promise.all(OS.BOARDS.map(async b => {
      const remote = await fetchBoard(b.key);
      const local = localBoard(b.key);
      let doc = null;
      if (remote.ok && remote.doc && local) doc = OS.Merge.merge(local, remote.doc);
      else if (remote.ok && remote.doc) doc = remote.doc;
      else doc = local;
      return { board: b, doc, remote: remote.ok };
    }));
    const anyRemote = results.some(r => r.remote);
    rows = results.map(r => summarise(r.board, r.doc));
    render();
    paintNet(anyRemote ? '' : 'bad', anyRemote
      ? 'Live · refreshed ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      : 'No shared boards here — showing this browser\'s copies');
  }

  function paintNet(cls, text) {
    $('netState').innerHTML = `<span class="dot ${cls}"></span><span>${esc(text)}</span>`;
  }

  /* Where an even pace from PLAN_START would put a runner today, in %. */
  function ghostPct(examDate) {
    const start = new Date(C.PLAN_START + 'T00:00:00').getTime();
    const end = new Date(examDate + 'T00:00:00').getTime();
    const now = new Date(); now.setHours(0, 0, 0, 0);
    if (!(end > start)) return null;
    return Math.max(0, Math.min(100, Math.round((now - start) / (end - start) * 1000) / 10));
  }

  /* ---------- one board, boiled down ---------- */
  function summarise(board, doc) {
    if (!doc || !Array.isArray(doc.chapters)) {
      return { board, empty: true, mocks: { n: 0, list: [] }, doubts: [], perSub: {}, hist: [], week: 0, streak: 0, last: 0 };
    }
    const settings = Object.assign({ books: {}, targets: [], capacity: C.DEFAULT_CAPACITY, minutes: C.DEFAULT_MINUTES }, doc.settings || {});
    doc.log = doc.log || {};
    const chapters = doc.chapters.filter(c => !c.del);
    const books = OS.liveBooks('All', settings);
    const t = E.tally(chapters, books);

    /* Just enough of a Store for the engine's pace and history maths. */
    const mini = {
      state: { settings, log: doc.log },
      activeTarget() {
        return settings.targets.find(x => x.id === settings.activeTarget) || settings.targets[0] || null;
      },
      loggedToday() { return doc.log[todayKey()] || 0; }
    };
    const p = E.pace(mini, t.remaining);
    const hist = E.history(mini, C.PACE_WINDOW || 14);
    const week = hist.slice(-7).reduce((a, d) => a + d.count, 0);
    const streak = E.streak(mini);
    const target = settings.targetScore || C.DEFAULT_TARGET_SCORE;
    const mocks = E.mockStats(doc.mocks, target);
    const exam = (p.target && p.target.date) || C.DEFAULT_EXAM.date;
    const ghost = ghostPct(exam);

    const perSub = {};
    C.SUBJECT_ORDER.forEach(sub => {
      const ts = E.tally(chapters.filter(c => c.subject === sub), books);
      perSub[sub] = { pct: ts.pctDone, remaining: ts.remaining, cells: ts.cells };
    });

    const doubts = [];
    const untouchedHY = [];
    chapters.forEach(ch => {
      books.forEach(bk => {
        if (ch.books[bk] && ch.books[bk].s === 'Doubts') doubts.push({ ch, book: bk, at: ch.books[bk].t || 0 });
      });
      if (ch.cls === 1 && books.every(bk => !ch.books[bk] || ch.books[bk].s === 'NYS')) untouchedHY.push(ch);
    });

    let last = 0;
    chapters.forEach(ch => {
      Object.values(ch.books || {}).forEach(c => { if (c.t > last) last = c.t; });
      if (ch.tS > last) last = ch.tS; if (ch.tC > last) last = ch.tC;
    });
    (doc.sessions || []).forEach(s => { const w = s.ms || Date.parse(s.at); if (w > last) last = w; });
    (doc.mocks || []).forEach(m => { if (m.t > last) last = m.t; });

    return { board, t, p, hist, week, streak, mocks, target, perSub, doubts, untouchedHY, last, settings, ghost };
  }

  /* ---------- render ---------- */
  function render() {
    renderPlate();
    renderTrack();
    renderNotes();
    renderBoard();
    renderSubjects();
    renderSprint();
    renderMockCard();
    renderDoubts();
    qsa('[data-sort]').forEach(b => b.setAttribute('aria-pressed', b.dataset.sort === sortBy));
  }

  const live = () => rows.filter(r => !r.empty);
  const byCompletion = () => live().slice().sort((a, b) => b.t.pctDone - a.t.pctDone || b.week - a.week);
  const ordinal = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' })[n % 10] || 'th');

  function renderPlate() {
    const L = live();
    const anyTarget = L.map(r => r.p && r.p.target).find(Boolean);
    const exam = anyTarget || { label: C.DEFAULT_EXAM.label, date: C.DEFAULT_EXAM.date };
    const days = E.daysUntil(exam.date);
    const avgDone = L.length ? Math.round(L.reduce((a, r) => a + r.t.pctDone, 0) / L.length) : 0;
    const weekAll = L.reduce((a, r) => a + r.week, 0);
    const todayAll = L.reduce((a, r) => a + (r.p ? r.p.loggedToday : 0), 0);
    const mocksAll = L.reduce((a, r) => a + r.mocks.n, 0);
    const doubtsAll = L.reduce((a, r) => a + r.doubts.length, 0);
    const minutes = (L[0] && L[0].settings.minutes) || C.DEFAULT_MINUTES;
    const leader = byCompletion()[0];
    const behind = L.filter(r => r.p && r.p.verdict === 'behind').map(r => r.board.name);

    const gauges = [
      { lbl: 'Leading', fig: leader ? esc(leader.board.name) : '—', sub: leader ? leader.t.pctDone + '% of the syllabus' : 'nobody has started' },
      { lbl: 'Squad average', fig: avgDone + '%', sub: 'closed out' },
      { lbl: 'This week', fig: weekAll, sub: Math.round(weekAll * minutes / 60) + 'h of focus · ' + todayAll + ' today' },
      { lbl: 'Mocks · doubts', fig: mocksAll + ' · ' + doubtsAll, sub: 'mocks taken · doubts open' }
    ];
    const verdict = !L.length
      ? ['tight', 'No board has been opened yet. Each runner opens their own link once and the race fills in.']
      : behind.length
        ? ['behind', `<b>${behind.map(esc).join(', ')}</b> ${behind.length === 1 ? 'is' : 'are'} behind the daily quota. Check in this week.`]
        : ['ahead', 'Everyone is inside their daily quota. Keep the mocks coming.'];

    $('squadPlate').innerHTML = `
      <div class="cd-left">
        <div class="cd-target"><span class="dot ${days !== null && days <= 45 ? 'bad' : ''}"></span><span>${esc(exam.label)}</span></div>
        <div class="cd-days ${days !== null && days <= 45 ? 'urgent' : ''}">${days === null ? '—' : Math.max(0, days)}</div>
        <div class="cd-unit">days left · ${E.fmtDate(exam.date)}</div>
      </div>
      <div class="cd-right">
        ${gauges.map(g => `<div class="gauge"><span class="lbl">${g.lbl}</span><span class="fig">${g.fig}</span><span class="sub">${g.sub}</span></div>`).join('')}
      </div>
      <div class="verdict ${verdict[0]}">
        <span class="tag">${verdict[0] === 'ahead' ? 'On track' : verdict[0] === 'tight' ? 'Waiting' : 'Check in'}</span>
        <span>${verdict[1]}</span>
      </div>`;
  }

  /* The running track: one lane per runner, the finish line at 100%. */
  function renderTrack() {
    const order = byCompletion();
    const rank = new Map(order.map((r, i) => [r.board.key, i + 1]));
    const lanes = rows.map((r, i) => {
      const b = r.board;
      if (r.empty) {
        return `<div class="lane" style="--c:${colorOf(b)}">
          <div class="lane-name"><span class="lane-no">${i + 1}</span><a href="${OS.pageHref(b.key)}">${esc(b.name)}</a><span class="lane-pos">not started</span></div>
          <div class="lane-run"><span class="runner" style="left:0%"><span class="dotp"></span></span></div>
        </div>`;
      }
      const pct = Math.max(0, Math.min(100, r.t.pctDone));
      const ghost = r.ghost;
      const diff = ghost === null ? null : Math.round((pct - ghost) * 10) / 10;
      const pos = rank.get(b.key);
      return `<div class="lane" style="--c:${colorOf(b)}">
        <div class="lane-name">
          <span class="lane-no">${i + 1}</span>
          <a href="${OS.pageHref(b.key)}">${esc(b.name)}</a>
          <span class="lane-pos ${pos === 1 ? 'first' : ''}">${ordinal(pos)}</span>
          <span class="lane-fig">${pct}%</span>
          <span class="lane-diff ${diff === null ? '' : diff >= 0 ? 'good' : 'bad'}">${diff === null ? '' : (diff >= 0 ? '+' : '') + diff + ' vs pace'}</span>
        </div>
        <div class="lane-run" role="img" aria-label="${esc(b.name)}: ${pct}% done${ghost === null ? '' : ', pace says ' + ghost + '%'}">
          ${ghost === null ? '' : `<span class="ghost" style="left:${ghost}%" title="On pace today: ${ghost}%"></span>`}
          <span class="trail" style="width:${pct}%"></span>
          <span class="runner" style="left:${pct}%"><span class="dotp"></span></span>
        </div>
      </div>`;
    }).join('');
    $('track').innerHTML = `
      <div class="track-scale"><span>Start</span><span>25%</span><span>50%</span><span>75%</span><span>Finish</span></div>
      <div class="lanes">${lanes}</div>
      <p class="track-key"><span class="ghost-key"></span> where an even pace from ${esc(E.fmtDate(C.PLAN_START))} puts you today</p>`;
  }

  /* Plain-language nudges for the coach. */
  function renderNotes() {
    const L = live();
    const notes = [];
    const now = Date.now();
    rows.filter(r => r.empty).forEach(r =>
      notes.push(['bad', `<b>${esc(r.board.name)}</b> hasn't opened their board yet. Send them the link: <code>${esc(OS.pageHref(r.board.key))}</code>.`]));
    L.forEach(r => {
      const n = esc(r.board.name);
      if (!r.last || now - r.last > 2 * DAY) notes.push(['bad', `<b>${n}</b> hasn't logged anything ${r.last ? 'since ' + esc(ago(r.last)) : 'yet'}.`]);
      if (r.p.verdict === 'behind') notes.push(['bad', `<b>${n}</b> needs ${r.p.required} pomodoros a day against a ceiling of ${r.p.capacity}. Raise the ceiling or park the lower-yield topics.`]);
      else if (r.ghost !== null && r.t.pctDone < r.ghost - 5) notes.push(['warn', `<b>${n}</b> is ${Math.round((r.ghost - r.t.pctDone) * 10) / 10} points behind an even pace.`]);
      if (r.mocks.n && r.mocks.gap > 0) notes.push(['warn', `<b>${n}</b>'s last three mocks average ${r.mocks.avg3}, ${r.mocks.gap} below the target of ${r.target}.`]);
      if (!r.mocks.n) notes.push(['', `<b>${n}</b> hasn't logged a mock yet. One timed PYQ paper a week is a good start.`]);
      if (r.streak >= 5) notes.push(['good', `<b>${n}</b> is on a ${r.streak}-day streak.`]);
    });
    /* High-yield topics none of the runners has touched. */
    if (L.length) {
      const counts = new Map();
      L.forEach(r => r.untouchedHY.forEach(ch => {
        const k = ch.subject + '|' + ch.name;
        const e = counts.get(k) || { ch, n: 0 }; e.n++; counts.set(k, e);
      }));
      const nobody = [...counts.values()].filter(e => e.n === L.length).map(e => e.ch);
      if (nobody.length) {
        notes.push(['', `<b>${nobody.length}</b> high-yield ${nobody.length === 1 ? 'topic' : 'topics'} nobody has started yet, including ${nobody.slice(0, 3).map(c => '<i>' + esc(c.name) + '</i>').join(', ')}. A mentor session on one of these helps all ${L.length} at once.`]);
      }
    }
    $('notes').innerHTML = notes.length
      ? `<ul class="notes">${notes.map(([tone, html]) => `<li class="${tone}"><span class="nd"></span><span>${html}</span></li>`).join('')}</ul>`
      : '<p class="squadnote">Nothing needs a nudge right now.</p>';
  }

  const sorters = {
    mocks: (a, b) => (b.mocks.n ? b.mocks.avg3 : -1) - (a.mocks.n ? a.mocks.avg3 : -1) || b.t.pctDone - a.t.pctDone,
    syllabus: (a, b) => b.t.pctDone - a.t.pctDone || b.week - a.week,
    week: (a, b) => b.week - a.week || b.streak - a.streak,
    streak: (a, b) => b.streak - a.streak || b.week - a.week
  };

  function spark(hist, quota, color) {
    const max = Math.max(quota || 1, ...hist.map(d => d.count), 1);
    return `<span class="spark" aria-hidden="true">${hist.map(d =>
      `<i style="height:${Math.max(2, Math.round(d.count / max * 22))}px;${d.count ? 'background:' + color + ';opacity:' + (d.count >= quota ? 1 : .55) : ''}" title="${d.key}: ${d.count}"></i>`).join('')}</span>`;
  }

  function renderBoard() {
    const L = live().sort(sorters[sortBy] || sorters.syllabus);
    const empty = rows.filter(r => r.empty);

    $('board').innerHTML = L.map((r, i) => {
      const p = r.p;
      const vcls = p.verdict === 'behind' ? 'bad' : p.verdict === 'tight' ? 'warn' : 'good';
      const quota = p.required === null ? '—' : p.required;
      const m = r.mocks;
      const mockCell = m.n
        ? `<span class="fig ${m.avg3 >= r.target ? 'good' : 'warn'}">${m.avg3}</span>
           <span class="sub">latest ${m.lastPct}${m.delta === null ? '' : ` (${m.delta >= 0 ? '+' : ''}${m.delta})`} · target ${r.target}</span>`
        : '<span class="sub">none yet</span>';
      return `<tr>
        <td class="nm"><span class="rank">${String(i + 1).padStart(2, '0')}</span><span class="swatch" style="background:${colorOf(r.board)}"></span><a href="${OS.pageHref(r.board.key)}">${esc(r.board.name)}</a></td>
        <td><span class="fig">${r.t.pctDone}%</span><span class="sub">${Math.round(r.t.remaining)} pom left</span></td>
        <td><span class="fig ${vcls}">${quota}/${p.capacity}</span><span class="sub">${p.verdict === 'behind' ? 'behind' : p.verdict === 'tight' ? 'tight' : p.verdict === 'done' ? 'done' : 'on track'}</span></td>
        <td><span class="fig">${p.loggedToday}</span></td>
        <td>${spark(r.hist, p.required || p.capacity, colorOf(r.board))}<span class="sub">${r.week} this week · avg ${p.avg7}/day</span></td>
        <td><span class="fig">${r.streak}</span><span class="sub">${r.streak === 1 ? 'day' : 'days'}</span></td>
        <td>${mockCell}</td>
        <td><span class="fig ${r.doubts.length ? 'bad' : ''}">${r.doubts.length}</span></td>
        <td><span class="sub">${r.last ? esc(ago(r.last)) : 'never'}</span></td>
      </tr>`;
    }).join('') + empty.map(r => `<tr>
        <td class="nm"><span class="rank">··</span><span class="swatch" style="background:${colorOf(r.board)}"></span><a href="${OS.pageHref(r.board.key)}">${esc(r.board.name)}</a></td>
        <td colspan="8" style="text-align:left"><span class="sub">No board yet. Open the link once to start it.</span></td>
      </tr>`).join('');
  }

  /* One small race per section of the paper. */
  function renderSubjects() {
    const L = live();
    $('subjects').innerHTML = C.SUBJECT_ORDER.map(sub => {
      const list = L.map(r => ({ r, v: r.perSub[sub] || { pct: 0, remaining: 0 } }))
        .sort((a, b) => b.v.pct - a.v.pct);
      const lead = list[0] && list[0].v.pct > 0 && (!list[1] || list[0].v.pct > list[1].v.pct) ? list[0].r.board.name : null;
      return `<div class="card subrace">
        <h4>${esc(sub)}</h4>
        <p class="of">${lead ? esc(lead) + ' leads' : list.length && list[0].v.pct > 0 ? 'Level at the front' : 'Nobody has started'}</p>
        ${list.map(({ r, v }) => `
          <div class="sr-row" style="--c:${colorOf(r.board)}">
            <span class="sr-nm">${esc(r.board.name)}</span>
            <span class="sr-track"><span class="sr-fill" style="width:${Math.max(0, Math.min(100, v.pct))}%"></span></span>
            <span class="sr-fig">${v.pct}%</span>
          </div>`).join('')}
      </div>`;
    }).join('');
  }

  /* Grouped bars: last 7 days, one bar per runner per day. */
  function renderSprint() {
    const L = live();
    if (!L.length) { $('sprint').innerHTML = '<p class="squadnote">Nothing logged yet.</p>'; return; }
    const days = L[0].hist.slice(-7);
    const small = window.innerWidth < 600;
    const W = small ? 360 : 1000, H = small ? 170 : 220, base = H - 30, top = 14, padL = 20;
    const max = Math.max(1, ...L.flatMap(r => r.hist.slice(-7).map(d => d.count)));
    const slot = (W - padL) / 7, gw = slot * 0.74, bw = gw / L.length;
    const y = v => base - v / max * (base - top);
    const bars = days.map((d, i) => {
      const x0 = padL + i * slot + (slot - gw) / 2;
      const group = L.map((r, k) => {
        const c = r.hist.slice(-7)[i].count;
        const h = base - y(c);
        return `<rect x="${(x0 + k * bw).toFixed(1)}" y="${(base - Math.max(h, c ? 2 : 1)).toFixed(1)}" width="${(bw - 2).toFixed(1)}" height="${Math.max(h, c ? 2 : 1).toFixed(1)}"
          fill="${colorOf(r.board)}" opacity="${c ? 1 : .25}"><title>${esc(r.board.name)} · ${d.key}: ${c}</title></rect>`;
      }).join('');
      return `${group}<text class="ax" x="${(x0 + gw / 2).toFixed(1)}" y="${base + 14}" text-anchor="middle">${esc(d.date.toLocaleDateString(undefined, { weekday: 'short' }))}${d.isToday ? ' ·' : ''}</text>`;
    }).join('');
    const totals = L.slice().sort((a, b) => b.week - a.week);
    $('sprint').innerHTML = `
      <svg class="sprintchart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Pomodoros per day for each runner over the last 7 days">
        <line class="base" x1="${padL}" x2="${W}" y1="${base + .5}" y2="${base + .5}"></line>
        <text class="ax" x="${padL - 4}" y="${top + 4}" text-anchor="end">${max}</text>
        ${bars}
      </svg>
      <div class="legendrow">${totals.map((r, i) => `<span><span class="sw" style="background:${colorOf(r.board)};height:8px;width:8px"></span>${esc(r.board.name)} · ${r.week}${i === 0 && r.week > 0 ? ' · sprint leader' : ''}</span>`).join('')}</div>`;
  }

  function renderMockCard() {
    const L = live();
    const withMocks = L.filter(r => r.mocks.n);
    const targets = L.map(r => r.target);
    const target = targets.length ? Math.round(targets.reduce((a, b) => a + b, 0) / targets.length) : C.DEFAULT_TARGET_SCORE;
    if (!withMocks.length) {
      $('mockCard').innerHTML = `<p class="squadnote">No mocks logged yet. Each runner logs their own from
        the Mock tests section of their board. A full PYQ paper, timed, counts.</p>`;
      return;
    }
    const small = window.innerWidth < 600;
    const series = L.map(r => ({
      name: r.board.name, color: colorOf(r.board),
      points: r.mocks.list.map(m => ({ date: m.date, pct: Math.round(m.score / (m.of || 100) * 1000) / 10, label: m.label }))
    }));
    $('mockCard').innerHTML = OS.mockChart(series, target, { width: small ? 340 : 1000, height: small ? 170 : 260, aria: 'Mock scores for every runner' }) +
      `<div class="legendrow">${series.map(sr => `<span><span class="sw" style="background:${sr.color}"></span>${esc(sr.name)}</span>`).join('')}
        <span><span class="sw" style="background:none;border-top:1px dashed var(--accent);height:0"></span>target ${target}</span></div>`;
  }

  function renderDoubts() {
    const byTopic = new Map();
    live().forEach(r => r.doubts.forEach(d => {
      const k = d.ch.subject + '|' + d.ch.name;
      const e = byTopic.get(k) || { ch: d.ch, who: new Set(), passes: new Set(), at: 0 };
      e.who.add(r.board.name); e.passes.add(d.book); e.at = Math.max(e.at, d.at);
      byTopic.set(k, e);
    }));
    const list = [...byTopic.values()].sort((a, b) =>
      b.who.size - a.who.size || (b.ch.cls === 1) - (a.ch.cls === 1) || b.at - a.at);
    $('doubtCard').innerHTML = list.length
      ? `<ol class="doubtlist">${list.map(e => `<li>
          <span><b>${esc(e.ch.name)}</b> <span class="bk">${esc(e.ch.subject)} · ${esc([...e.passes].join(', '))}</span><br>
          <span class="who">${esc([...e.who].join(' · '))}</span></span>
          <span class="n">${e.who.size > 1 ? e.who.size + ' of you' : ''}</span></li>`).join('')}</ol>`
      : '<p class="squadnote">No open doubts on any board.</p>';
  }

  /* ---------- wiring ---------- */
  $('boardNav').innerHTML = `<a class="bn squad on" href="${OS.pageHref('dashboard')}" aria-current="page">Dashboard</a>` +
    OS.BOARDS.map(b => `<a class="bn" href="${OS.pageHref(b.key)}"><span class="swatch" style="background:${colorOf(b)}"></span>${esc(b.name)}</a>`).join('');
  qsa('[data-sort]').forEach(b => b.onclick = () => { sortBy = b.dataset.sort; render(); });
  $('themeBtn').onclick = nextTheme;
  $('refreshBtn').onclick = () => { load(); toast('Refreshed'); };
  $('printBtn').onclick = () => window.print();
  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if (k === 't') nextTheme();
    if (k === 'r') load();
  });
  if (prefersDark.addEventListener) prefersDark.addEventListener('change', applyTheme);

  applyTheme();
  load();
  setInterval(() => { if (!document.hidden) load(); }, (C.SYNC_SECONDS || 25) * 1000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) load(); });
})();
