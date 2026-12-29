/* ============================================================
   gates.js — the two columns that have to be earned.

   Formula   — flash cards, NotebookLM style. The card asks; you think,
               tap to flip, then mark it Got it or Again. "Again" cards
               come back at the end of the pile, so the sitting ends
               only when every card is "Got it". Clearing the pile ticks
               Formula.
   Revision  — a timed quiz of real GATE questions on the topic (topped
               up from the same group or section when the topic has few). Pass it
               inside the time and Revision ticks. A failed attempt
               waits a few minutes and comes back with other questions.

   Anyone can practise while the board is locked; only an unlocked
   board saves the result. The coach's PIN can still set either column
   by hand from the mark picker.
   ============================================================ */
window.OS = window.OS || {};

(function () {
  const { qs, qsa, esc, toast } = OS.ui;
  const C = OS.CONFIG;
  const S = OS.Store;
  const Q = C.QUIZ;

  const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const fmtClock = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

  /* ---------- what each topic has ---------- */
  const cardsFor = ch => (OS.FORMULAS && OS.FORMULAS[ch.name]) || [];
  const ownQuestions = ch => (OS.PYQ || []).filter(q => q.topic === ch.name);

  /* The quiz pool: the topic's own questions first, then the rest of its
     group, so a topic with one or two PYQs still gets a fair quiz. */
  function quizPool(ch) {
    const own = ownQuestions(ch);
    if (own.length >= Q.size) return { own, extra: [] };
    const groupNames = new Set(S.live().filter(c => c.subject === ch.subject && c.group === ch.group && c.id !== ch.id).map(c => c.name));
    let extra = (OS.PYQ || []).filter(q => groupNames.has(q.topic));
    /* Small groups (Differential Equations is one topic) borrow from the
       rest of the section. */
    if (own.length + extra.length < Q.size) {
      const names = new Set(S.live().filter(c => c.subject === ch.subject && c.id !== ch.id).map(c => c.name));
      extra = (OS.PYQ || []).filter(q => names.has(q.topic));
    }
    return { own, extra };
  }

  function has(ch, book) {
    if (!ch) return false;
    if (book === 'Formula') return cardsFor(ch).length > 0;
    if (book === 'Revision') { const p = quizPool(ch); return p.own.length + p.extra.length > 0; }
    return false;
  }

  function open(id, book) {
    const ch = S.chapter(id);
    if (!ch) return;
    if (book === 'Formula') openCards(ch);
    else if (book === 'Revision') openQuiz(ch);
  }

  const canSave = () => S.unlocked;
  const saveNote = () => canSave() ? '' : `<p class="gate-note">Practice only — this board is locked. Unlock (<kbd>L</kbd>) to have it count.</p>`;

  /* ============================================================
     Flash cards
     ============================================================ */
  function openCards(ch) {
    const all = cardsFor(ch);
    if (!all.length) { toast('No flash cards for this topic yet'); return; }
    let queue = shuffle(all.map((c, i) => i));
    const cleared = new Set();
    let flipped = false, again = 0;

    OS.Modals.openModal({
      title: 'Flash cards · ' + ch.name,
      wide: true,
      body: `<div class="fc" id="fc"></div>`,
      onMount(modal, close) {
        const host = qs('#fc', modal);

        function paint() {
          if (!queue.length) return finish();
          const c = all[queue[0]];
          const done = cleared.size, total = all.length;
          host.innerHTML = `
            <div class="fc-progress"><span class="fc-bar"><span style="width:${done / total * 100}%"></span></span>
              <span class="fc-count">${done} of ${total} cleared${again ? ' · ' + again + ' again' : ''}</span></div>
            <button class="fc-card${flipped ? ' flipped' : ''}" type="button" id="fcCard" aria-live="polite">
              <span class="fc-q">${c.q}</span>
              ${flipped ? `<span class="fc-a">${c.a}</span>
                ${c.note ? `<span class="fc-note">${c.note}</span>` : ''}
                ${c.tip ? `<span class="fc-tip"><b>Remember:</b> ${c.tip}</span>` : ''}
                ${c.src === 'added' ? `<span class="fc-src">added card — not in the booklet</span>` : ''}`
                : `<span class="fc-hint">Say it or write it first, then tap to check</span>`}
            </button>
            <div class="fc-actions">
              ${flipped
                ? `<button class="btn ghost" type="button" id="fcAgain">Again <kbd>1</kbd></button>
                   <button class="btn" type="button" id="fcGot">Got it <kbd>2</kbd></button>`
                : `<button class="btn" type="button" id="fcFlip">Show the answer <kbd>Space</kbd></button>`}
            </div>
            ${saveNote()}`;
          qs('#fcCard', host).onclick = () => { if (!flipped) { flipped = true; paint(); } };
          const f = qs('#fcFlip', host); if (f) { f.onclick = () => { flipped = true; paint(); }; f.focus(); }
          const a = qs('#fcAgain', host); if (a) a.onclick = markAgain;
          const g = qs('#fcGot', host); if (g) { g.onclick = markGot; g.focus(); }
        }
        function markAgain() { again++; queue.push(queue.shift()); flipped = false; paint(); }
        function markGot() { cleared.add(queue.shift()); flipped = false; paint(); }

        function finish() {
          const already = ch.books.Formula && ch.books.Formula.s === 'Completed';
          if (canSave()) {
            S.logEvent({ kind: 'cards', chapterId: ch.id, book: 'Formula', n: all.length, again });
            S.setCellMeta(ch.id, 'Formula', { at: Date.now(), n: all.length, again });
            if (!already) S.setStatus(ch.id, 'Formula', 'Completed');
          }
          host.innerHTML = `
            <div class="gate-done good">
              <span class="big">✓</span>
              <h4>All ${all.length} cards cleared</h4>
              <p>${again ? again + (again === 1 ? ' card needed' : ' cards needed') + ' another go.' : 'Every card right first time.'}
                ${canSave() ? (already ? 'Formula was already ticked.' : '<b>Formula is ticked.</b>') : ''}</p>
              ${saveNote()}
              <div class="fc-actions"><button class="btn ghost" type="button" id="fcRedo">Go through again</button>
                <button class="btn" type="button" id="fcClose">Done</button></div>
            </div>`;
          qs('#fcRedo', host).onclick = () => { queue = shuffle(all.map((c, i) => i)); cleared.clear(); again = 0; flipped = false; paint(); };
          qs('#fcClose', host).onclick = close;
          qs('#fcClose', host).focus();
        }

        modal.addEventListener('keydown', e => {
          if (!queue.length) return;
          if (e.key === ' ' && !flipped) { e.preventDefault(); flipped = true; paint(); }
          else if (flipped && (e.key === '1' || e.key === 'ArrowLeft')) { e.preventDefault(); markAgain(); }
          else if (flipped && (e.key === '2' || e.key === 'ArrowRight')) { e.preventDefault(); markGot(); }
        });
        paint();
      }
    });
  }

  /* ============================================================
     Answer checking — shared by the quiz and practice
     ============================================================ */
  function correct(q, ans) {
    if (ans == null || ans === '') return false;
    if (q.t === 'NAT') {
      const v = parseFloat(String(ans).replace(/,/g, ''));
      if (!isFinite(v)) return false;
      return (q.r || []).some(([lo, hi]) => v >= lo - 1e-9 && v <= hi + 1e-9);
    }
    const want = (q.key || []).slice().sort().join('');
    const got = (Array.isArray(ans) ? ans : [ans]).slice().sort().join('');
    return want === got;
  }
  const keyText = q => q.t === 'NAT'
    ? q.r.map(([lo, hi]) => lo === hi ? String(lo) : lo + ' to ' + hi).join(' or ')
    : q.key.join(', ');

  function answerUI(q, ans, disabled) {
    if (q.t === 'NAT') {
      return `<div class="qz-nat"><input class="input" id="qzNat" type="text" inputmode="decimal" autocomplete="off"
        placeholder="Your answer" value="${esc(ans || '')}" ${disabled ? 'disabled' : ''} aria-label="Numerical answer"></div>`;
    }
    const picked = Array.isArray(ans) ? ans : (ans ? [ans] : []);
    return `<div class="qz-opts" role="group" aria-label="${q.t === 'MSQ' ? 'Choose one or more' : 'Choose one'}">
      ${['A', 'B', 'C', 'D'].map(o => `<button type="button" class="qz-opt" data-opt="${o}" aria-pressed="${picked.includes(o)}" ${disabled ? 'disabled' : ''}>${o}</button>`).join('')}
      ${q.t === 'MSQ' ? '<span class="qz-msq">one or more</span>' : ''}</div>`;
  }

  function qMeta(q) {
    return `<span class="qz-tag">GATE ${q.y} · Q.${q.n} · ${q.m} mark${q.m > 1 ? 's' : ''} · ${q.t}</span>`;
  }
  function qImage(q) {
    return `<div class="qz-img"><img src="${esc(q.img)}" width="${q.w}" height="${q.h}" alt="GATE ${q.y} question ${q.n}" loading="eager" decoding="async"></div>`;
  }

  /* ============================================================
     Timed revision quiz
     ============================================================ */
  function openQuiz(ch) {
    const pool = quizPool(ch);
    const cell = ch.books.Revision || {};
    const meta = cell.q || {};
    const coach = OS.Sync.role === 'coach';

    /* A failed attempt waits before the next one (the coach can skip it). */
    const waitMs = meta.failAt ? meta.failAt + Q.cooldownMin * 60000 - Date.now() : 0;

    OS.Modals.openModal({
      title: 'Revision quiz · ' + ch.name,
      wide: true,
      body: `<div class="qz" id="qz"></div>`,
      onMount(modal, close) {
        const host = qs('#qz', modal);
        let tick = null;
        const stop = () => { clearInterval(tick); tick = null; };
        const obs = new MutationObserver(() => { if (!modal.isConnected) { stop(); obs.disconnect(); } });
        obs.observe(document.body, { childList: true });

        function intro() {
          const total = pool.own.length + pool.extra.length;
          const n = Math.min(Q.size, total);
          const need = Math.ceil(n * Q.pass / Q.size);
          const done = cell.s === 'Completed';
          host.innerHTML = `
            <div class="qz-intro">
              <p><b>${n} GATE question${n === 1 ? '' : 's'}</b> on this topic${pool.own.length < n ? ' and its section' : ''}, against the clock:
                ${Q.minutes[1]} min for a 1-mark question, ${Q.minutes[2]} for a 2-mark one. Get <b>${need} of ${n}</b> right to tick Revision.</p>
              <p class="help">${pool.own.length} question${pool.own.length === 1 ? '' : 's'} from this topic in the 2022–2026 papers${pool.extra.length ? `, ${pool.extra.length} more from its section` : ''}.
                Answers are checked against the official IIT keys.${meta.at ? ` Last attempt: ${meta.score}/${meta.n}${meta.pass ? ', passed' : ''}.` : ''}</p>
              ${done ? '<p class="gate-note good">Revision is already ticked — this run is extra practice.</p>' : ''}
              ${waitMs > 0 && !coach ? `<p class="gate-note">Last attempt missed. Next try in <b>${Math.ceil(waitMs / 60000)} min</b> — use the time on the PYQs below.</p>` : ''}
              ${saveNote()}
              <div class="fc-actions">
                <button class="btn ghost" type="button" id="qzPractice">Practise every PYQ, untimed</button>
                <button class="btn" type="button" id="qzStart" ${waitMs > 0 && !coach ? 'disabled' : ''}>Start the timed quiz</button>
              </div>
            </div>`;
          qs('#qzPractice', host).onclick = practice;
          qs('#qzStart', host).onclick = start;
        }

        /* ---------- the timed run ---------- */
        function start() {
          const avoid = new Set(meta.ids || []);
          const pick = list => shuffle(list).sort((a, b) => avoid.has(a.id) - avoid.has(b.id));
          const qsList = pick(pool.own).concat(pick(pool.extra)).slice(0, Q.size);
          const n = qsList.length;
          const need = Math.ceil(n * Q.pass / Q.size);
          const limit = qsList.reduce((t, q) => t + (Q.minutes[q.m] || 3) * 60000, 0);
          const ends = Date.now() + limit;
          const ans = {};
          let i = 0;

          function paint() {
            const q = qsList[i];
            host.innerHTML = `
              <div class="qz-top">
                <span class="qz-dots">${qsList.map((x, k) => `<button type="button" class="qz-dot${k === i ? ' on' : ''}${ans[x.id] != null && ans[x.id] !== '' && !(Array.isArray(ans[x.id]) && !ans[x.id].length) ? ' done' : ''}" data-go="${k}" aria-label="Question ${k + 1}">${k + 1}</button>`).join('')}</span>
                <span class="qz-clock" id="qzClock">${fmtClock(ends - Date.now())}</span>
              </div>
              ${qMeta(q)}
              ${qImage(q)}
              ${answerUI(q, ans[q.id], false)}
              <div class="fc-actions">
                ${i > 0 ? '<button class="btn ghost" type="button" id="qzPrev">Back</button>' : ''}
                ${i < n - 1 ? '<button class="btn ghost" type="button" id="qzNext">Next</button>' : ''}
                <button class="btn" type="button" id="qzSubmit">Submit</button>
              </div>`;
            wireAnswer(q, ans, () => paintDots());
            qsa('[data-go]', host).forEach(b => b.onclick = () => { i = +b.dataset.go; paint(); });
            const p = qs('#qzPrev', host); if (p) p.onclick = () => { i--; paint(); };
            const nx = qs('#qzNext', host); if (nx) nx.onclick = () => { i++; paint(); };
            qs('#qzSubmit', host).onclick = () => submit(false);
          }
          function paintDots() {
            qsa('[data-go]', host).forEach(b => {
              const x = qsList[+b.dataset.go]; const a = ans[x.id];
              b.classList.toggle('done', a != null && a !== '' && !(Array.isArray(a) && !a.length));
            });
          }
          function submit(timedOut) {
            stop();
            const marks = qsList.map(q => correct(q, ans[q.id]));
            const score = marks.filter(Boolean).length;
            const pass = score >= need;
            const already = ch.books.Revision && ch.books.Revision.s === 'Completed';
            if (canSave()) {
              S.logEvent({ kind: 'quiz', chapterId: ch.id, book: 'Revision', score, n, pass });
              S.setCellMeta(ch.id, 'Revision', Object.assign(
                { at: Date.now(), score, n, pass, ids: qsList.map(q => q.id) },
                pass ? { failAt: 0 } : { failAt: Date.now() }));
              if (pass && !already) S.setStatus(ch.id, 'Revision', 'Completed');
            }
            host.innerHTML = `
              <div class="gate-done ${pass ? 'good' : 'bad'}">
                <span class="big">${pass ? '✓' : '✗'}</span>
                <h4>${score} of ${n} right${timedOut ? ' — time ran out' : ''}</h4>
                <p>${pass ? (canSave() ? (already ? 'Passed. Revision was already ticked.' : '<b>Passed — Revision is ticked.</b>') : 'Passed.')
                  : `You needed ${need}. ${canSave() ? `Try again in ${Q.cooldownMin} minutes; the next quiz picks other questions where it can.` : ''}`}</p>
                ${saveNote()}
              </div>
              <ol class="qz-review">${qsList.map((q, k) => `
                <li class="${marks[k] ? 'ok' : 'no'}">
                  ${qMeta(q)}
                  ${qImage(q)}
                  <p class="qz-verdict">${marks[k] ? '✓ Right' : '✗ Wrong'} · you answered <b>${esc(ans[q.id] == null || ans[q.id] === '' || (Array.isArray(ans[q.id]) && !ans[q.id].length) ? '—' : [].concat(ans[q.id]).join(', '))}</b>
                    · key <b>${esc(keyText(q))}</b>
                    <button class="more flagbtn" type="button" data-flag="${q.id}">key looks wrong?</button></p>
                </li>`).join('')}</ol>
              <div class="fc-actions"><button class="btn" type="button" id="qzClose">Done</button></div>`;
            qs('#qzClose', host).onclick = close;
            wireFlags();
          }

          tick = setInterval(() => {
            const left = ends - Date.now();
            const el = qs('#qzClock', host);
            if (el) { el.textContent = fmtClock(left); el.classList.toggle('low', left < 60000); }
            if (left <= 0) submit(true);
          }, 500);
          paint();
        }

        /* ---------- untimed practice: every question, check as you go ---------- */
        function practice() {
          const list = pool.own.concat(pool.extra);
          let i = 0; const ans = {}; const checked = {};
          function paint() {
            const q = list[i];
            const was = checked[q.id];
            host.innerHTML = `
              <div class="qz-top"><span class="qz-count">Question ${i + 1} of ${list.length}${pool.own.includes(q) ? '' : ' · from the same section'}</span></div>
              ${qMeta(q)}
              ${qImage(q)}
              ${answerUI(q, ans[q.id], !!was)}
              ${was ? `<p class="qz-verdict ${was.ok ? 'ok' : 'no'}">${was.ok ? '✓ Right' : '✗ Not quite'} · key <b>${esc(keyText(q))}</b>
                <button class="more flagbtn" type="button" data-flag="${q.id}">key looks wrong?</button></p>` : ''}
              <div class="fc-actions">
                ${i > 0 ? '<button class="btn ghost" type="button" id="prPrev">Back</button>' : ''}
                ${was ? '' : '<button class="btn ghost" type="button" id="prShow">Show the key</button><button class="btn" type="button" id="prCheck">Check</button>'}
                ${i < list.length - 1 ? '<button class="btn" type="button" id="prNext">Next</button>' : '<button class="btn" type="button" id="prDone">Done</button>'}
              </div>`;
            wireAnswer(q, ans, () => {});
            const ck = qs('#prCheck', host); if (ck) ck.onclick = () => { checked[q.id] = { ok: correct(q, ans[q.id]) }; paint(); };
            const sh = qs('#prShow', host); if (sh) sh.onclick = () => { checked[q.id] = { ok: correct(q, ans[q.id]) }; paint(); };
            const p = qs('#prPrev', host); if (p) p.onclick = () => { i--; paint(); };
            const nx = qs('#prNext', host); if (nx) nx.onclick = () => { i++; paint(); };
            const d = qs('#prDone', host); if (d) d.onclick = intro;
            wireFlags();
          }
          paint();
        }

        function wireAnswer(q, ans, changed) {
          if (q.t === 'NAT') {
            const inp = qs('#qzNat', host);
            if (inp) { inp.oninput = () => { ans[q.id] = inp.value.trim(); changed(); }; setTimeout(() => inp.focus(), 0); }
            return;
          }
          qsa('.qz-opt', host).forEach(b => b.onclick = () => {
            const o = b.dataset.opt;
            if (q.t === 'MSQ') {
              const cur = new Set(ans[q.id] || []);
              cur.has(o) ? cur.delete(o) : cur.add(o);
              ans[q.id] = [...cur];
            } else ans[q.id] = o;
            qsa('.qz-opt', host).forEach(x => x.setAttribute('aria-pressed',
              q.t === 'MSQ' ? (ans[q.id] || []).includes(x.dataset.opt) : x.dataset.opt === ans[q.id]));
            changed();
          });
        }

        /* A runner who thinks a key is wrong flags it for the coach. */
        function wireFlags() {
          qsa('[data-flag]', host).forEach(b => b.onclick = () => {
            if (!canSave()) { toast('Unlock the board to flag a key'); return; }
            S.logEvent({ kind: 'flag', chapterId: ch.id, book: 'Revision', qid: b.dataset.flag });
            b.textContent = 'flagged for the coach'; b.disabled = true;
          });
        }

        intro();
      }
    });
  }

  OS.Gates = { has, open, cardsFor, quizPool, correct };
})();
