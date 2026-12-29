/* ============================================================
   views.js — reads Store + Engine, writes the DOM.
   One render() drives everything; sub-renders stay pure-ish.
   ============================================================ */
window.OS = window.OS || {};

(function () {
  const { $, qs, qsa, esc, el, toast, pomo, hours, ago } = OS.ui;
  const C = OS.CONFIG;
  const E = OS.Engine;
  const S = OS.Store;

  /* Small pomodoro counts in half steps, so a nearly-closed doubt reads
     "0.5p" rather than "0p". */
  const pfmt = v => v >= 10 ? String(Math.round(v)) : String(Math.max(0.5, Math.round(v * 2) / 2));

  /* ---------- view state (lives in the URL, not localStorage) ---------- */
  const V = {
    subject: 'All',
    cls: 'all',
    focus: null,        // status filter
    book: 'all',        // book filter
    query: '',
    sort: 'syllabus',   // syllabus = grouped by section and group
    hideUntaught: false,
    mode: 'marks',      // marks | estimates
    expanded: {}
  };
  OS.V = V;

  /* Folded groups in the topic sheet, remembered on this device. */
  OS.folded = new Set((() => { try { return JSON.parse(localStorage.getItem('gate-runner/folded') || '[]'); } catch (e) { return []; } })());
  OS.saveFolded = () => { try { localStorage.setItem('gate-runner/folded', JSON.stringify([...OS.folded])); } catch (e) {} };

  /* ---------- URL sync ---------- */
  function writeHash() {
    const p = new URLSearchParams();
    if (V.subject !== 'All') p.set('s', V.subject);
    if (V.cls !== 'all') p.set('c', V.cls);
    if (V.book !== 'all') p.set('b', V.book);
    if (V.focus) p.set('f', V.focus);
    if (V.query) p.set('q', V.query);
    if (V.sort !== 'syllabus') p.set('o', V.sort);
    if (V.hideUntaught) p.set('h', '1');
    /* Only a board keeps filters in the address. */
    if (!OS.ROUTE || OS.ROUTE.view !== 'board') return;
    const base = OS.pageHref(OS.BOARD.key);
    const want = base + (p.toString() ? '#' + p : '');
    if (location.pathname + location.search + location.hash !== want) history.replaceState(history.state, '', want);
  }
  function readHash() {
    const p = new URLSearchParams(location.hash.slice(1));
    V.subject = p.get('s') || 'All';
    V.subject = OS.OLD_SUBJECT[V.subject] || V.subject;      // links from before the syllabus layout
    if (!C.SUBJECT_ORDER.includes(V.subject)) V.subject = 'All';
    V.cls = p.get('c') || 'all';
    V.book = p.get('b') || 'all';
    V.focus = p.get('f') || null;
    V.query = (p.get('q') || '').toLowerCase();
    V.sort = p.get('o') || 'syllabus';
    V.hideUntaught = p.get('h') === '1';
    if (V.query && $('q')) $('q').value = V.query;
  }

  /* ---------- scoping ---------- */
  function activeBooks() {
    const live = OS.liveBooks(V.subject);
    if (V.book !== 'all' && live.includes(V.book)) return [V.book];
    if (V.book !== 'all') V.book = 'all';   // the pinned book was parked
    return live;
  }

  function inScope(ch) {
    if (V.subject !== 'All' && ch.subject !== V.subject) return false;
    if (V.cls !== 'all' && ch.cls !== +V.cls) return false;
    if (V.hideUntaught && !E.taught(ch)) return false;
    if (V.book !== 'all' && !ch.books[V.book]) return false;
    return true;
  }
  function scoped() { return S.live().filter(inScope); }
  function searched(list) {
    if (!V.query) return list;
    const q = V.query;
    return list.filter(ch => ch.name.toLowerCase().includes(q) || ch.subject.toLowerCase().includes(q)
      || (ch.group || '').toLowerCase().includes(q)
      || (OS.GROUP_COVERS[ch.subject + '|' + ch.group] || '').toLowerCase().includes(q));
  }

  /* ============================================================
     1. Countdown plate — days, debt, quota, verdict
     ============================================================ */
  function renderCountdown(rows, books) {
    const t = E.tally(rows, books);
    const p = E.pace(S, t.remaining);
    const streak = E.streak(S);
    OS.lastPace = p;              // the timer reads today's quota from here
    const host = $('countdown');

    const target = p.target;
    const daysTxt = p.days === null ? '—' : (p.days < 0 ? Math.abs(p.days) : p.days);
    const urgent = p.days !== null && p.days <= 45;

    const gauges = [
      {
        lbl: 'Study debt',
        fig: t.remaining.toLocaleString(),
        sub: hours(t.remaining, p.minutes) + ' of focus left',
        tone: ''
      },
      {
        lbl: 'Daily quota',
        fig: p.required === null ? '—' : p.required,
        sub: p.capacityGap === null
          ? (p.days === 0 ? 'exam day' : p.days !== null && p.days < 0 ? 'target has passed' : 'set a target date')
          : p.capacityGap > 0 ? '+' + p.capacityGap + ' over your ceiling'
          : Math.abs(p.capacityGap) + ' under your ceiling',
        tone: p.verdict === 'behind' ? 'bad' : p.verdict === 'tight' ? 'warn' : 'good'
      },
      {
        lbl: 'Today',
        fig: p.loggedToday + '/' + (p.required === null ? p.capacity : p.required),
        sub: p.todayLeft === null ? 'logged so far'
          : p.todayLeft === 0 ? 'quota met — anything more is banked'
          : p.todayLeft + ' to go',
        tone: p.todayLeft === 0 ? 'good' : ''
      },
      {
        lbl: 'Syllabus done',
        fig: t.pctDone + '%',
        sub: t.counts.Completed + ' of ' + t.cells + ' topic passes',
        tone: ''
      }
    ];

    const verdictText = (() => {
      if (!target) return ['tight', 'No exam date set. <b>Add one</b> and the quota becomes real.'];
      if (p.days === 0) return ['tight', `<b>${esc(target.label)}</b> is today. No new chapters: read your mistake notes, eat, and go in rested.`];
      if (p.days !== null && p.days < 0) return ['behind', `<b>${target.label}</b> was ${Math.abs(p.days)} days ago. Point this at your next paper.`];
      if (t.remaining === 0) return ['ahead', `Syllabus clear for this view. <b>${target.label}</b> in ${p.days} days — switch to revision passes.`];
      if (p.verdict === 'behind') return ['behind', `At <b>${p.capacity}/day</b> you finish ${p.slipDays > 0 ? p.slipDays + ' days late' : 'short'}. Either raise the ceiling to <b>${p.required}</b> or cut scope.`];
      if (p.verdict === 'tight') return ['tight', `<b>${p.required}/day</b> against a ${p.capacity}/day ceiling. Doable, with no slack for a bad week.`];
      return ['ahead', `<b>${p.required}/day</b> clears it with room. Bank the surplus on doubts.`];
    })();

    host.innerHTML = `
      <div class="cd-left">
        <div class="cd-target">
          <span class="dot ${urgent ? 'bad' : ''}"></span>
          <span>${target ? esc(target.label) : 'No target set'}</span>
        </div>
        <div class="cd-days ${urgent ? 'urgent' : ''}">${daysTxt}</div>
        <div class="cd-unit">${p.days !== null && p.days < 0 ? 'days ago' : 'days left'}${target ? ' · ' + E.fmtDate(target.date) : ''}</div>
      </div>
      <div class="cd-right">
        ${gauges.map(g => `
          <div class="gauge ${g.tone}">
            <span class="lbl">${g.lbl}</span>
            <span class="fig">${g.fig}</span>
            <span class="sub">${g.sub}</span>
          </div>`).join('')}
      </div>
      <div class="verdict ${verdictText[0]}">
        <span class="tag">${verdictText[0] === 'ahead' ? 'On track' : verdictText[0] === 'tight' ? 'Tight' : 'Behind'}</span>
        <span>${verdictText[1]}</span>
        <span style="margin-left:auto" class="hint">${streak > 0 ? streak + '-day streak' : 'no streak yet'} · 7-day avg ${p.avg7}/day</span>
      </div>`;

    return { t, p };
  }

  /* ============================================================
     2. Book cards
     ============================================================ */
  function renderBookCards(rows, books, minutes) {
    const host = $('cards');
    host.innerHTML = '';
    const t = E.tally(rows, books);

    books.forEach(bk => {
      const b = C.BOOK_BY_KEY[bk];
      const d = t.perBook[bk];
      const card = el('div', { class: 'card bookcard hoverable' });

      if (!d || !d.cells) {
        card.innerHTML = `<h2>${esc(bk)}</h2><div class="of">${esc(b.note)}</div>
          <p class="na">Nothing in this view.</p>`;
        host.appendChild(card); return;
      }

      const pct = d.estTotal ? Math.max(0, Math.round((1 - d.remaining / d.estTotal) * 100)) : 0;
      const segs = C.DISPLAY_ORDER.map(s =>
        `<div class="seg ${s.cls}" style="width:${(d.counts[s.key] / d.cells * 100).toFixed(2)}%"></div>`).join('');
      const list = C.DISPLAY_ORDER.map(s =>
        `<div class="row"><span class="b ${s.cls}"></span><span class="lbl">${s.label}</span><span class="val">${d.counts[s.key]}</span></div>`).join('');

      card.innerHTML = `
        <h2>${esc(bk)}</h2>
        <div class="of">${esc(b.note)} · ${d.cells} topics</div>
        <div class="headline"><span class="num">${pct}<span style="font-size:16px">%</span></span><span class="pct">closed out</span></div>
        <div class="debt"><b>${pomo(d.remaining)}</b> left · ${hours(d.remaining, minutes)}</div>
        <div class="scale"><div class="ticks"></div><div class="bar">${segs}</div></div>
        <div class="rows">${list}</div>`;
      host.appendChild(card);
    });
  }

  /* ============================================================
     3. Priority queues
     ============================================================ */
  function renderQueues(rows, books, minutes) {
    const L = E.lanes(rows, books);
    const defs = [
      { id: 'doubts', cls: 'doubt', title: 'Clear these doubts', why: 'An unresolved question costs more marks per hour than anything else on this page.', items: L.doubts, empty: 'No open doubts in this view.' },
      { id: 'open', cls: 'prog', title: 'Finish what is open', why: 'Half-worked topics go stale fastest. Closing one is cheaper than starting two.', items: L.open, empty: 'Nothing half-finished.' },
      { id: 'ready', cls: 'nys', title: 'Ready to start', why: 'The lecture is done on these, so Gorai and the PYQs will land on prepared ground.', items: L.ready, empty: 'Everything with a finished lecture has been started.' }
    ];

    const host = $('queues');
    host.innerHTML = '';
    defs.forEach(def => {
      const open = V.expanded[def.id];
      const shown = open ? def.items : def.items.slice(0, 6);
      const cost = Math.round(def.items.reduce((n, i) => n + i.cost, 0));

      const body = def.items.length ? `
        <ol>${shown.map((it, i) => `
          <li>
            <span class="rank">${String(i + 1).padStart(2, '0')}</span>
            <span class="body">${esc(it.ch.name)}
              <span class="bk">${esc(it.book)} · ${esc(it.ch.subject)} · ${esc(OS.clsShort(it.ch.cls))}</span>
            </span>
            <span class="cost">${pfmt(it.cost)}p</span>
            ${OS.Gates && OS.Gates.has(it.ch, it.book)
              ? `<button class="go" data-gate="${it.ch.id}" data-book="${esc(it.book)}" title="${it.book === 'Formula' ? 'Open the flash cards' : 'Start the timed quiz'}" aria-label="${it.book === 'Formula' ? 'Flash cards' : 'Quiz'} for ${esc(it.ch.name)}">▸</button>` : ''}
          </li>`).join('')}
        </ol>
        ${def.items.length > 6 ? `<button class="more" data-q="${def.id}">${open ? 'show fewer' : '+ ' + (def.items.length - 6) + ' more'}</button>` : ''}`
        : `<p class="none">${def.empty}</p>`;

      const node = el('div', { class: 'card queue' });
      node.innerHTML = `
        <h4><span class="b ${def.cls}"></span>${def.title}<span class="val">${def.items.length}</span></h4>
        <p class="why">${def.why}${def.items.length ? ` <b style="color:var(--ink)">${pomo(cost)}</b> · ${hours(cost, minutes)}.` : ''}</p>
        ${body}`;
      host.appendChild(node);
    });

    qsa('.more', host).forEach(b => b.onclick = () => {
      V.expanded[b.dataset.q] = !V.expanded[b.dataset.q];
      render();
    });
    qsa('.go', host).forEach(b => b.onclick = () => OS.Gates.open(b.dataset.gate, b.dataset.book));
  }

  /* ============================================================
     4. Subject balance
     ============================================================ */
  function renderBalance(rows, books, minutes) {
    const show = V.subject === 'All';
    $('balHead').classList.toggle('hidden', !show);
    $('balanceCard').classList.toggle('hidden', !show);
    if (!show) return;

    const host = $('balance');
    host.innerHTML = '';
    C.SUBJECT_ORDER.forEach(sub => {
      const list = rows.filter(r => r.subject === sub);
      if (!list.length) return;
      const t = E.tally(list, books);
      const pct = t.pctDone;
      host.appendChild(el('div', {
        class: 'bl',
        html: `<span class="nm">${esc(sub)}</span>
          <span class="track"><span class="fill" style="width:${pct}%"></span></span>
          <span class="fig">${pct}% · ${pomo(t.remaining)} left</span>`
      }));
    });
  }

  /* ============================================================
     4b. Mock tests — scores over time against the target
     ============================================================ */
  const fmtScore = m => {
    const sc = Number.isInteger(m.score) ? m.score : m.score.toFixed(2);
    return (m.of && m.of !== 100) ? `${sc}/${m.of}` : `${sc}`;
  };
  OS.fmtScore = fmtScore;

  function renderMocks() {
    const host = $('mocks');
    if (!host) return;
    const target = S.state.settings.targetScore || C.DEFAULT_TARGET_SCORE;
    const st = E.mockStats(S.state.mocks, target);
    const editing = S.unlocked;

    const tiles = st.n ? [
      { lbl: 'Latest', fig: st.lastPct, sub: esc(st.last.label) + (st.delta === null ? '' : ` · ${st.delta >= 0 ? '+' : ''}${st.delta} vs previous`), tone: st.lastPct >= target ? 'good' : '' },
      { lbl: 'Best', fig: st.bestPct, sub: esc(st.best.label), tone: '' },
      { lbl: 'Last 3 avg', fig: st.avg3, sub: st.gap > 0 ? st.gap + ' short of ' + target : 'at or above ' + target, tone: st.gap > 0 ? 'warn' : 'good' },
      { lbl: 'Mocks taken', fig: st.n, sub: 'target ' + target + ' marks', tone: '' }
    ] : [];

    const chart = st.n
      ? OS.mockChart([{ points: st.list.map(m => ({ date: m.date, pct: Math.round(m.score / (m.of || 100) * 1000) / 10, label: m.label })) }], target,
        { width: 560, height: 190, aria: `Mock scores: latest ${st.lastPct}, best ${st.bestPct}, target ${target}` })
      : '';

    const rows = st.list.slice().reverse().map(m => `
      <li>
        <span class="dt">${esc(E.fmtDate(m.date))}</span>
        <span class="nm">${esc(m.label)}</span>
        <span class="sc">${esc(fmtScore(m))}</span>
        ${editing ? `<button class="rm" type="button" data-mock-rm="${esc(m.id)}" aria-label="Remove ${esc(m.label)}">✕</button>` : ''}
      </li>`).join('');

    const today = OS.today();
    const form = editing ? `
      <div class="mockform">
        <input class="input" id="mDate" type="date" value="${today}" aria-label="Date of the mock">
        <input class="input" id="mLabel" maxlength="60" placeholder="PYQ 2025 full paper" aria-label="Which mock">
        <input class="input num" id="mScore" type="number" inputmode="decimal" step="0.33" placeholder="Score" aria-label="Marks scored">
        <input class="input num" id="mOf" type="number" inputmode="numeric" value="100" aria-label="Out of">
        <button class="btn sm" id="mAdd" type="button">Log mock</button>
        <label class="mtarget">Target <input class="input num" id="mTarget" type="number" inputmode="numeric" min="1" max="100" value="${target}" aria-label="Target score"></label>
      </div>` : '';

    /* A sync can re-render this card mid-typing. Carry half-typed form
       values and focus across the rebuild. */
    const keep = {};
    ['mDate', 'mLabel', 'mScore', 'mOf', 'mTarget'].forEach(id => {
      const n = qs('#' + id, host); if (n) keep[id] = n.value;
    });
    const act = document.activeElement;
    const focusId = act && host.contains(act) ? act.id : null;

    host.innerHTML = `
      ${st.n ? `<div class="mocktiles">${tiles.map(g => `
        <div class="gauge ${g.tone}"><span class="lbl">${g.lbl}</span><span class="fig">${g.fig}</span><span class="sub">${g.sub}</span></div>`).join('')}</div>` : ''}
      <div class="mockbody">
        <div class="mockplot">${chart || `<p class="none">No mocks logged yet. Full PYQ papers under exam conditions count —
          take one, then ${editing ? 'log the score below' : 'unlock editing and log the score'}.</p>`}</div>
        ${rows ? `<ol class="mocklist">${rows}</ol>` : ''}
      </div>
      ${form}`;

    Object.entries(keep).forEach(([id, v]) => {
      const n = qs('#' + id, host);
      if (n && id !== 'mTarget') n.value = v;
    });
    if (focusId) { const f = qs('#' + focusId, host); if (f) f.focus({ preventScroll: true }); }

    if (editing) {
      qs('#mAdd', host).onclick = () => {
        const score = qs('#mScore', host).value;
        if (score === '' || !isFinite(+score)) { toast('Enter the marks scored', 'bad'); return; }
        S.addMock({
          date: qs('#mDate', host).value || today,
          label: qs('#mLabel', host).value,
          score: +score,
          of: +qs('#mOf', host).value || 100
        });
        qs('#mLabel', host).value = ''; qs('#mScore', host).value = '';
        toast('Mock logged', 'good');
      };
      qs('#mTarget', host).onchange = e => {
        const v = Math.round(+e.target.value);
        if (v >= 1 && v <= 100) { S.set('targetScore', v); toast('Target set to ' + v, 'good'); }
      };
      qsa('[data-mock-rm]', host).forEach(b => b.onclick = () => {
        const m = S.state.mocks.find(x => x.id === b.dataset.mockRm);
        if (!m) return;
        OS.ask.confirm(`Remove “${m.label}” (${fmtScore(m)})?`, 'Remove mock', () => {
          S.removeMock(m.id); toast('Mock removed');
        });
      });
    }
  }

  /* ============================================================
     5. Activity — who has been doing what
     ============================================================ */
  const VERB = {
    Completed: 'finished', 'In Progress': 'started', Doubts: 'flagged a doubt on', NYS: 'reset'
  };

  function renderActivity() {
    const host = $('activityBody');
    const me = S.who();
    $('whoAmI').textContent = me ? 'you are ' + me : 'unlock to sign your work';

    const people = S.people().filter(p => p.name);
    const allFeed = E.activity(S);
    const feed = allFeed.slice(0, V.expanded.activity ? 40 : 9);

    const roster = people.length ? `
      <div class="roster">
        ${people.slice(0, 4).map(p => `
          <div class="person ${p.name === me ? 'me' : ''}">
            <span class="nm">${esc(p.name)}${p.name === me ? ' <span class="tag">you</span>' : ''}</span>
            <span class="stat">${p.name === OS.COACH_NAME ? 'mentor' : 'runner'}</span>
            <span class="seen">${esc(ago(p.last))}</span>
          </div>`).join('')}
      </div>` : '';

    if (!feed.length) {
      host.innerHTML = roster + `<p class="none">Nothing has happened on this board yet.
        Once anyone marks a topic, clears flash cards or takes a quiz, it shows up here.</p>`;
      return;
    }

    host.innerHTML = roster + `
      <ol class="feed">
        ${feed.map(it => {
          const stDot = it.status ? `<span class="b sm ${C.STATUS_BY_KEY[it.status].cls}"></span>` : '';
          let text;
          if (it.kind === 'mock' || it.kind === 'mockdel') {
            text = it.kind === 'mock'
              ? `logged <b>${esc(it.mock.label)}</b> · ${esc(fmtScore(it.mock))}`
              : `removed the mock <b>${esc(it.mock.label)}</b>`;
          } else if (it.kind === 'quiz') {
            text = `${it.pass ? 'passed' : 'took'} the revision quiz on <b>${esc(it.chapter ? it.chapter.name : 'a topic')}</b> · ${it.score}/${it.n}`;
          } else if (it.kind === 'flag') {
            text = `thinks the answer key of <b>GATE ${esc(String(it.qid || '').replace('-', ' Q.'))}</b> is wrong`;
          } else if (it.kind === 'cards') {
            text = `cleared the flash cards for <b>${esc(it.chapter ? it.chapter.name : 'a topic')}</b>${it.n ? ' · ' + it.n + ' cards' : ''}`;
          } else if (it.kind === 'del') {
            text = `deleted <b>${esc(it.chapter.name)}</b>`;
          } else if (it.kind === 'cover') {
            text = `marked <b>${esc(it.chapter.name)}</b> as ${esc(it.status.toLowerCase())} in ${esc(it.book)}`;
          } else {
            text = `${VERB[it.status] || 'changed'} <b>${esc(it.chapter.name)}</b> · ${esc(it.book)}`;
          }
          const mk = it.kind === 'quiz' ? (it.pass ? '✔' : '◔') : it.kind === 'cards' ? '❏' : it.kind === 'flag' ? '⚑' : it.kind === 'mock' ? '✎' : stDot;
          return `<li class="${it.kind === 'quiz' || it.kind === 'cards' ? 'pomo' : ''}">
            <span class="mk">${mk}</span>
            <span class="body"><b class="nm">${esc(it.who)}</b> ${text}</span>
            <span class="when">${esc(ago(it.when))}</span>
          </li>`;
        }).join('')}
      </ol>
      ${allFeed.length > 9
        ? `<button class="more" data-q="activity">${V.expanded.activity ? 'show fewer' : 'show more'}</button>`
        : ''}`;

    const more = qs('[data-q="activity"]', host);
    if (more) more.onclick = () => { V.expanded.activity = !V.expanded.activity; render(); };
  }

  /* ============================================================
     6. Chapter matrix
     ============================================================ */
  function renderMatrix(rows, books, minutes) {
    const editing = S.unlocked;
    const cols = books.slice();

    $('mhead').innerHTML =
      `<th class="ch">Topic</th>` +
      cols.map(c => `<th>${esc(OS.covLabel(c))}${C.BOOK_BY_KEY[c] ? `<span class="sub">${esc(C.BOOK_BY_KEY[c].note)}</span>` : `<span class="sub">${esc(C.COVERAGE_NOTE[c] || 'taught?')}</span>`}</th>`).join('') +
      `<th>Left</th>`;

    let list = rows.slice();
    if (V.sort === 'priority') {
      list.sort((a, b) => {
        const sa = books.reduce((n, bk) => n + E.priority(a, bk), 0);
        const sb = books.reduce((n, bk) => n + E.priority(b, bk), 0);
        return sb - sa || a.subject.localeCompare(b.subject) || a.cls - b.cls || a.seq - b.seq;
      });
    } else if (V.sort === 'debt') {
      const rem = ch => books.reduce((n, bk) => n + E.cellRemaining(ch.books[bk]), 0);
      list.sort((a, b) => rem(b) - rem(a));
    } else {
      const gi = ch => { const i = (OS.GROUP_ORDER[ch.subject] || []).indexOf(ch.group); return i < 0 ? 99 : i; };   // hand-added topics last
      list.sort((a, b) =>
        C.SUBJECT_ORDER.indexOf(a.subject) - C.SUBJECT_ORDER.indexOf(b.subject) ||
        gi(a) - gi(b) || a.seq - b.seq);
    }
    const grouped = V.sort === 'syllabus';

    const body = $('mbody');
    /* Re-rendering replaces every button, so note which cell had focus
       and put it back afterwards — otherwise a keyboard or screen-reader
       user is thrown to the top of the page after every mark. */
    const act = document.activeElement;
    const focusSel = act && body.contains(act)
      ? (act.dataset.ch ? `.cellbtn[data-ch="${act.dataset.ch}"][data-book="${CSS.escape(act.dataset.book)}"]`
        : act.dataset.cov ? `.cellbtn[data-cov="${act.dataset.cov}"][data-col="${act.dataset.col}"]`
        : act.dataset.est ? `.estinput[data-est="${act.dataset.est}"][data-book="${CSS.escape(act.dataset.book)}"]`
        : null)
      : null;
    body.innerHTML = '';

    if (!list.length) {
      body.innerHTML = `<tr class="noneRow"><td colspan="${cols.length + 2}">
        No topic matches these filters${V.query ? ` — nothing named “${esc(V.query)}”` : ''}.
        ${editing ? 'Add one with the button above, or clear a filter.' : 'Clear a filter to widen the view.'}
      </td></tr>`;
      return;
    }

    /* Grouped view: a fold-out header row before each group, with the
       group's own progress. Folded groups are remembered on this device. */
    const groupKey = ch => ch.subject + '|' + ch.group;
    const groupStats = {};
    if (grouped) list.forEach(ch => {
      const g = groupStats[groupKey(ch)] || (groupStats[groupKey(ch)] = { list: [] });
      g.list.push(ch);
    });
    let lastGroup = null;

    list.forEach(ch => {
      if (grouped && groupKey(ch) !== lastGroup) {
        lastGroup = groupKey(ch);
        const g = groupStats[lastGroup];
        const t = E.tally(g.list, books);
        const folded = !V.query && OS.folded.has(lastGroup);   // a search always shows its matches
        const hr = el('tr', { class: 'grouprow' + (folded ? ' folded' : '') });
        hr.innerHTML = `<td colspan="${cols.length + 2}">
          <button type="button" class="grouptoggle" data-group="${esc(lastGroup)}" aria-expanded="${!folded}">
            <span class="caret">▾</span>
            <span class="gname">${esc(ch.group)}</span>
            ${V.subject === 'All' ? `<span class="gsub">${esc(ch.subject)}</span>` : ''}
            <span class="gbar"><span class="gfill" style="width:${t.pctDone}%"></span></span>
            <span class="gfig">${t.pctDone}% · ${g.list.length} ${g.list.length === 1 ? 'topic' : 'topics'}${t.remaining ? ' · ' + t.remaining + 'p left' : ''}</span>
          </button></td>`;
        body.appendChild(hr);
        /* What the official syllabus lists here, so nothing is missed. */
        const covers = OS.GROUP_COVERS[lastGroup];
        if (covers && !folded && !V.query) {
          const cr = el('tr', { class: 'coversrow' });
          cr.innerHTML = `<td colspan="${cols.length + 2}"><span><b>Syllabus:</b> ${esc(covers)}</span></td>`;
          body.appendChild(cr);
        }
      }
      if (grouped && !V.query && OS.folded.has(groupKey(ch))) return;
      const tr = el('tr');
      const rem = books.reduce((n, bk) => n + E.cellRemaining(ch.books[bk]), 0);
      const hasDoubt = books.some(bk => ch.books[bk]?.s === 'Doubts');
      if (hasDoubt) tr.classList.add('hot');

      const tools = editing
        ? `<span class="rowtools"><button type="button" data-ren="${ch.id}" aria-label="Rename ${esc(ch.name)}">ren</button><button type="button" data-del="${ch.id}" aria-label="Delete ${esc(ch.name)}">del</button></span>`
        : '';

      let html = `<td class="ch"><span class="cls" title="${esc(OS.clsLabel(ch.cls))}">${esc(OS.clsShort(ch.cls))}</span>${esc(ch.name)}${tools}` +
        (V.subject === 'All' ? `<span class="subj">${esc(ch.subject)}</span>` : '') + `</td>`;

      cols.forEach(col => {
        const isBook = !!C.BOOK_BY_KEY[col];
        if (isBook) {
          const cell = ch.books[col];
          if (!cell) { html += `<td><span class="dash">—</span></td>`; return; }
          if (V.mode === 'estimates' && editing) {
            html += `<td><input class="estinput" type="number" min="0" max="99" step="0.5"
              value="${cell.e}" data-est="${ch.id}" data-book="${esc(col)}"
              aria-label="${esc(ch.name)} — ${esc(col)} estimate in pomodoros"></td>`;
            return;
          }
          const st = C.STATUS_BY_KEY[cell.s];
          const dim = (V.focus && V.focus !== cell.s) ? ' dim' : '';
          /* Formula and Revision open their flash cards / quiz instead of
             cycling, and stay clickable while locked so anyone can practise. */
          const gated = OS.Gates.has(ch, col);
          const gateTip = gated ? (col === 'Formula' ? ' — open the flash cards' : ' — take the timed quiz') : '';
          html += `<td><span class="cell${dim}">
            <button class="cellbtn${gated ? ' gated' : ''}" type="button" ${editing || gated ? '' : 'disabled tabindex="-1"'}
              data-ch="${ch.id}" data-book="${esc(col)}"
              title="${esc(col)}: ${st.label}${gateTip || (editing ? ' — click to advance; hold or right-click to choose' : '')}"
              aria-label="${esc(ch.name)} — ${esc(col)}: ${st.label}${gateTip}">
              <span class="b ${st.cls}"></span>${gated ? `<span class="gatemark" aria-hidden="true">${col === 'Formula' ? '❏' : '⏱'}</span>` : ''}
            </button></span></td>`;
        } else {
          const v = ch[col] || 'NYS';
          const st = C.STATUS_BY_KEY[v];
          html += `<td><span class="cell">
            <button class="cellbtn" type="button" ${editing ? '' : 'disabled tabindex="-1"'}
              data-cov="${ch.id}" data-col="${col}"
              title="${esc(OS.covLabel(col))}: ${st.label}${editing ? ' — click to advance; hold or right-click to choose' : ''}"
              aria-label="${esc(ch.name)} — ${esc(OS.covLabel(col))}: ${st.label}">
              <span class="b sm ${st.cls}"></span>
            </button></span></td>`;
        }
      });

      html += `<td class="pomo">${rem > 0 ? `<b>${pfmt(rem)}</b>p` : '<span class="dash">·</span>'}</td>`;
      tr.innerHTML = html;
      body.appendChild(tr);
    });

    if (focusSel) { const f = qs(focusSel, body); if (f) f.focus({ preventScroll: true }); }

    /* wiring — one delegated set of listeners on the table body.
       Click advances, shift-click steps back. Phones have no shift key,
       so holding a dot (or right-clicking on a computer) opens a picker
       with all four marks. */
    if (!body.dataset.wired) {
      body.dataset.wired = '1';
      let pressTimer = null, pressed = null, startXY = null, suppressClick = false, longFired = false;
      const cancelPress = () => { clearTimeout(pressTimer); pressTimer = null; pressed = null; };

      body.addEventListener('click', e => {
        const tog = e.target.closest('.grouptoggle');
        if (tog) {
          const k = tog.dataset.group;
          OS.folded.has(k) ? OS.folded.delete(k) : OS.folded.add(k);
          OS.saveFolded(); render(); return;
        }
        const btn = e.target.closest('.cellbtn');
        if (!btn) return;
        if (suppressClick) { suppressClick = false; return; }
        if (btn.classList.contains('gated')) { OS.Gates.open(btn.dataset.ch, btn.dataset.book); return; }
        if (!S.unlocked) return;
        if (btn.dataset.ch) {
          S.cycleStatus(btn.dataset.ch, btn.dataset.book, e.shiftKey);
        } else if (btn.dataset.cov) {
          /* Coverage buttons carry the chapter id in data-cov, not data-ch. */
          const ch = S.chapter(btn.dataset.cov);
          if (!ch) return;
          const keys = C.STATUS_KEYS;
          const i = keys.indexOf(ch[btn.dataset.col] || 'NYS');
          S.setCoverage(ch.id, btn.dataset.col, keys[(i + (e.shiftKey ? -1 : 1) + keys.length) % keys.length]);
        }
      });
      body.addEventListener('contextmenu', e => {
        const btn = e.target.closest('.cellbtn');
        if (!btn || !S.unlocked) return;
        e.preventDefault();
        cancelPress();
        openPickerFor(btn);
      });
      body.addEventListener('pointerdown', e => {
        const btn = e.target.closest('.cellbtn');
        if (!btn || !S.unlocked || e.pointerType === 'mouse') return;
        pressed = btn; startXY = [e.clientX, e.clientY];
        pressTimer = setTimeout(() => {
          if (!pressed) return;
          suppressClick = true;                 // the finger lifting must not also cycle it
          longFired = true;
          setTimeout(() => { suppressClick = false; longFired = false; }, 800);
          openPickerFor(pressed);
          cancelPress();
        }, 450);
      });
      body.addEventListener('pointermove', e => {
        if (pressed && startXY && Math.hypot(e.clientX - startXY[0], e.clientY - startXY[1]) > 10) cancelPress();
      });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => body.addEventListener(t, cancelPress));
      /* Stop the browser turning the lifted finger into mouse events,
         which would land on the picker's backdrop. */
      body.addEventListener('touchend', e => { if (longFired) { e.preventDefault(); longFired = false; } }, { passive: false });
    }
    qsa('.estinput', body).forEach(inp => {
      inp.onchange = () => S.setEstimate(inp.dataset.est, inp.dataset.book, +inp.value);
    });
    qsa('[data-ren]', body).forEach(b => b.onclick = () => {
      const ch = S.chapter(b.dataset.ren);
      OS.ask.text('Rename chapter', ch.name, name => {
        if (name && name.trim()) { S.renameChapter(ch.id, name); toast('Renamed', 'good'); }
      }, { maxlength: 120 });
    });
    qsa('[data-del]', body).forEach(b => b.onclick = () => {
      const ch = S.chapter(b.dataset.del);
      OS.ask.confirm(`Delete “${ch.name}” (${ch.subject} · ${ch.group})? Its marks go with it. Undo brings it back.`, 'Delete topic', () => {
        S.removeChapter(ch.id);
        toast('Topic deleted — Undo brings it back');
      });
    });
  }

  /* Open the four-mark picker for one matrix cell. */
  function openPickerFor(btn) {
    const isCov = !!btn.dataset.cov;
    const ch = S.chapter(isCov ? btn.dataset.cov : btn.dataset.ch);
    if (!ch) return;
    const key = isCov ? btn.dataset.col : btn.dataset.book;
    const current = isCov ? (ch[key] || 'NYS') : (ch.books[key] && ch.books[key].s);
    /* Formula and Revision are ticked by clearing the cards / passing the
       quiz. Only the coach can set them by hand. */
    const locked = !isCov && OS.Gates.has(ch, key) && OS.Sync.role !== 'coach';
    OS.Modals.openPicker({
      title: ch.name,
      sub: isCov ? OS.covLabel(key) + ' — ' + (C.COVERAGE_NOTE[key] || 'taught?')
        : key + (locked ? ' — clear the ' + (key === 'Formula' ? 'flash cards' : 'quiz') + ' to tick it' : ''),
      hide: locked ? ['Completed'] : [],
      current,
      onPick: status => {
        if (isCov) S.setCoverage(ch.id, key, status);
        else S.setStatus(ch.id, key, status);
        setTimeout(() => {
          const sel = isCov
            ? `.cellbtn[data-cov="${ch.id}"][data-col="${key}"]`
            : `.cellbtn[data-ch="${ch.id}"][data-book="${CSS.escape(key)}"]`;
          const again = qs(sel, $('mbody'));
          if (again) again.focus({ preventScroll: true });
        }, 60);
      }
    });
  }

  /* ============================================================
     6b. Pace chart — pomodoros per day against the quota
     ============================================================ */
  function renderPace() {
    const host = $('paceChart');
    if (!host) return;
    const n = C.PACE_WINDOW || 14;
    const days = E.history(S, n);
    const p = OS.lastPace || {};
    const quota = p.required || S.state.settings.capacity || C.DEFAULT_CAPACITY;
    const max = Math.max(quota, ...days.map(d => d.count), 1);
    const total = days.reduce((a, d) => a + d.count, 0);
    const met = days.filter(d => d.count >= quota).length;

    const W = 300, H = 92, top = 14, base = 70, slot = W / n, bw = Math.max(6, slot * 0.58);
    const y = v => base - (v / max) * (base - top);
    const bars = days.map((d, i) => {
      const x = i * slot + (slot - bw) / 2;
      const h = Math.max(d.count ? 2 : 0, base - y(d.count));
      const cls = d.count >= quota ? 'met' : d.count ? 'part' : 'zero';
      return `<g class="day${d.isToday ? ' today' : ''}">
        ${d.count ? `<rect class="${cls}" x="${x.toFixed(1)}" y="${(base - h).toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}"></rect>`
                  : `<rect class="zero" x="${x.toFixed(1)}" y="${base - 1}" width="${bw.toFixed(1)}" height="1"></rect>`}
        <text class="dn" x="${(x + bw / 2).toFixed(1)}" y="${base + 13}" text-anchor="middle">${d.dayNum}</text>
        ${d.isToday ? `<text class="tl" x="${(x + bw / 2).toFixed(1)}" y="${base + 22}" text-anchor="middle">today</text>` : ''}
      </g>`;
    }).join('');
    const qy = y(quota).toFixed(1);

    host.innerHTML = `
      <div class="pace-head">
        <span class="lbl">Last ${n} days</span>
        <span class="fig">${total} pom · ${met}/${n} days at quota</span>
      </div>
      <svg viewBox="0 0 ${W} ${H + 4}" role="img"
        aria-label="Pomodoros logged per day over the last ${n} days: ${total} in total, quota of ${quota} met on ${met} days. Today: ${days[n - 1].count}.">
        <line class="base" x1="0" x2="${W}" y1="${base + .5}" y2="${base + .5}"></line>
        ${bars}
        <line class="quota" x1="0" x2="${W}" y1="${qy}" y2="${qy}"></line>
        <text class="ql" x="${W}" y="${Math.max(9, qy - 4)}" text-anchor="end">quota ${quota}</text>
      </svg>`;
  }

  /* ============================================================
     7. Chrome: tabs, filters, legend, lock state
     ============================================================ */
  function renderChrome(rows, books, allScoped) {
    /* subject tabs */
    const tabs = $('tabs');
    if (!tabs.children.length) {
      ['All', ...C.SUBJECT_ORDER].forEach(s => {
        tabs.appendChild(el('button', {
          class: 'tab', type: 'button', role: 'tab', 'data-subject': s,
          html: `${C.SUBJECT_NO[s] ? `<span class="secno">${C.SUBJECT_NO[s]}</span>` : ''}<span>${esc(s)}</span><span class="n"></span>`,
          title: C.SUBJECT_NOTE && C.SUBJECT_NOTE[s] ? C.SUBJECT_NOTE[s] : null,
          onclick: () => { V.subject = s; if (V.book !== 'all' && !OS.bookApplies(V.book, s) && s !== 'All') V.book = 'all'; render(); }
        }));
      });
    }
    /* Phones get a dropdown: a strip of tabs hides the last sections. */
    const pick = $('secPick');
    if (!pick.options.length) {
      pick.innerHTML = ['All', ...C.SUBJECT_ORDER].map(s => `<option value="${esc(s)}">${s === 'All' ? 'All sections' : (C.SUBJECT_NO[s] ? C.SUBJECT_NO[s] + '. ' : '') + esc(s)}</option>`).join('');
      pick.onchange = () => { V.subject = pick.value; render(); };
    }
    pick.value = V.subject;
    qsa('.tab', tabs).forEach(t => {
      const s = t.dataset.subject;
      t.setAttribute('aria-selected', s === V.subject);
      const n = S.live().filter(ch =>
        (s === 'All' || ch.subject === s) && (V.cls === 'all' || ch.cls === +V.cls)).length;
      qs('.n', t).textContent = n;
    });

    /* book filter pills — built once, relabelled per subject */
    const bookHost = $('bookPills');
    if (!qs('[data-book]', bookHost)) {
      [{ key: 'all', label: 'All passes' }, ...C.BOOKS.map(b => ({ key: b.key, label: b.key }))].forEach(b => {
        bookHost.appendChild(el('button', {
          class: 'pill', type: 'button', 'data-book': b.key, text: b.label,
          onclick: () => { V.book = b.key; render(); }
        }));
      });
    }
    const live = OS.liveBooks(V.subject);
    qsa('[data-book]', bookHost).forEach(p => {
      p.setAttribute('aria-pressed', p.dataset.book === V.book);
      p.classList.toggle('hidden', !(p.dataset.book === 'all' || live.includes(p.dataset.book)));
    });

    qsa('[data-cls]').forEach(p => p.setAttribute('aria-pressed', p.dataset.cls === V.cls));
    qsa('[data-sort]').forEach(p => p.setAttribute('aria-pressed', p.dataset.sort === V.sort));
    $('hideUntaught').setAttribute('aria-pressed', V.hideUntaught);
    $('modeToggle').classList.toggle('hidden', !S.unlocked);
    qsa('[data-mode]').forEach(p => p.setAttribute('aria-pressed', p.dataset.mode === V.mode));

    /* legend doubles as a status filter, with live counts */
    const t = E.tally(rows, books);
    const legend = $('legend');
    if (!legend.children.length) {
      C.DISPLAY_ORDER.forEach(s => {
        legend.appendChild(el('button', {
          class: 'lg', type: 'button', 'data-st': s.key, 'aria-pressed': 'false',
          html: `<span class="b ${s.cls}"></span><span>${s.label}</span><span class="n"></span>`,
          onclick: () => { V.focus = V.focus === s.key ? null : s.key; render(); }
        }));
      });
    }
    qsa('.lg', legend).forEach(b => {
      b.setAttribute('aria-pressed', b.dataset.st === V.focus);
      qs('.n', b).textContent = t.counts[b.dataset.st];
    });

    /* counts + print line */
    $('scopeN').textContent =
      `${rows.length} of ${S.live().length} topics` +
      (V.query ? ` · ${rows.length} matching` : '') +
      ` · ${books.length} ${books.length === 1 ? 'pass' : 'passes'}`;

    $('printline').textContent = OS.BOARD.name + ' · GATE MN syllabus · ' + V.subject +
      (V.cls === 'all' ? '' : ' · ' + OS.clsLabel(+V.cls)) + ' · ' + new Date().toLocaleDateString();

    /* lock chip */
    const chip = $('lockBtn');
    chip.classList.toggle('on', S.unlocked);
    chip.innerHTML = `<span class="key">${S.unlocked ? '◈' : '◇'}</span><span>${S.unlocked ? 'Editing on' : 'Read only'}</span>`;
    chip.setAttribute('aria-pressed', S.unlocked);
    document.body.classList.toggle('is-unlocked', S.unlocked);
    $('addChapterBtn').classList.toggle('hidden', !S.unlocked);
    $('undoBtn').classList.toggle('hidden', !S.unlocked);
  }

  /* ============================================================
     master render
     ============================================================ */
  let raf = null;
  function render() {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = null;
      /* Only the board view draws from the board's store. */
      if (!OS.ROUTE || OS.ROUTE.view !== 'board' || !S.state) return;
      writeHash();
      const books = activeBooks();
      const all = scoped();
      const rows = searched(all);
      const minutes = S.state.settings.minutes || C.DEFAULT_MINUTES;

      renderChrome(rows, books, all);
      renderCountdown(rows, books);
      renderBookCards(rows, books, minutes);
      renderQueues(rows, books, minutes);
      renderPace();
      renderMocks();
      renderActivity();
      renderBalance(rows, books, minutes);
      renderMatrix(rows, books, minutes);
    });
  }

  OS.Views = { render, readHash, writeHash, activeBooks, scoped };
  OS.render = render;
})();
