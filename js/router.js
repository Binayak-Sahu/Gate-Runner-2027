/* ============================================================
   router.js — one page, three kinds of view, switched in place.

   The dashboard (home), the formula sheet and each runner's board all
   live in index.html. Moving between them swaps the visible <main>,
   the masthead and the theme without a page load, and crossfades the
   change with the View Transitions API where the browser has it (a
   short opacity fade otherwise). The address follows along, so Back
   works and any view can be bookmarked or shared.
   ============================================================ */
window.OS = window.OS || {};

(function () {
  const { $, qs, qsa, esc } = OS.ui;
  const S = OS.Store;

  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let loadedBoard = null;          // key of the board the store currently holds

  const MAST = {
    dashboard: {
      motto: ['Three runners,', 'one finish line.'], by: 'The race to a complete syllabus',
      lede: 'Who has closed out the most of the syllabus, who is on pace, who is clearing their flash cards and quizzes, and who is scoring in the mocks. Read only — each runner works on their own board. Refreshes every half minute.'
    },
    formulas: {
      motto: ['Every formula,', 'one page.'], by: 'The formula sheet',
      lede: 'The whole formula booklet as one searchable sheet, by subject and group. Every line here is also a flash card on the boards: clear a topic\'s cards to tick its Formula column.'
    },
    board: {
      lede: 'Every GATE MN topic through five columns — lecture, Gorai, PYQs, formula cards, timed revision — priced in 50-minute units. The countdown does the arithmetic you keep avoiding: how much finished work you owe each day to clear it before the paper.'
    }
  };

  /* ---------- the navigation row ---------- */
  function paintNav() {
    const nav = $('boardNav');
    if (!nav.dataset.built) {
      nav.dataset.built = '1';
      nav.innerHTML =
        `<a class="bn squad" data-nav="dashboard" href="${OS.pageHref('dashboard')}">Dashboard</a>` +
        `<a class="bn sheet" data-nav="formulas" href="${OS.pageHref('formulas')}">Formula sheet</a>` +
        OS.BOARDS.map(b => `<a class="bn" data-nav="${esc(b.key)}" href="${OS.pageHref(b.key)}">
          <span class="swatch" style="background:${b.color || 'var(--ink)'}"></span>${esc(b.name)}</a>`).join('');
    }
    const r = OS.ROUTE;
    const on = r.view === 'board' ? r.key : r.view;
    qsa('[data-nav]', nav).forEach(a => {
      const yes = a.dataset.nav === on;
      a.classList.toggle('on', yes);
      if (yes) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }

  function paintMast() {
    const r = OS.ROUTE;
    const m = r.view === 'board'
      ? { motto: OS.BOARD.motto || ['', ''], by: OS.BOARD.mottoBy || OS.BOARD.name, lede: MAST.board.lede }
      : MAST[r.view];
    $('motto').innerHTML = `${esc(m.motto[0])}<br><span class="u">${esc(m.motto[1])}</span>`;
    $('mottoBy').textContent = m.by;
    $('lede').textContent = m.lede;
    document.title = (r.view === 'board' ? OS.BOARD.name : r.view === 'formulas' ? 'Formula sheet' : 'Dashboard') + ' · Gate Runner 2027';
    const nm = $('boardName');
    if (nm) nm.textContent = r.view === 'board' ? OS.BOARD.name + "'s board" : r.view === 'formulas' ? 'formula sheet' : 'dashboard';
  }

  /* ---------- switching ---------- */
  function apply(route) {
    const prev = OS.ROUTE;
    OS.ROUTE = route;

    if (prev && prev.view === 'dashboard' && route.view !== 'dashboard') OS.Dash.stop();
    if (prev && prev.view === 'board' && route.view !== 'board') OS.Sync.stop();

    if (route.view === 'board') {
      const b = OS.boardByKey(route.key);
      if (loadedBoard !== b.key) {
        OS.Sync.stop();
        OS.BOARD = b;
        S.reload();
        OS.Sync.reset();
        /* This tab already unlocked this board earlier: stay unlocked. */
        if (OS.Sync.recallPin()) {
          S.unlocked = true;
          OS.Sync.recallRole();
          S.setWho(OS.Sync.role === 'coach' ? OS.COACH_NAME : OS.BOARD.name);
        }
        loadedBoard = b.key;
        if (S.fresh) setTimeout(() => OS.toast(b.name + "'s board is ready. Exam date is 6 Feb — change it in Settings once the admit card is out."), 600);
      }
      OS.Sync.start();
    }
    if (route.view === 'dashboard') OS.Dash.start();
    if (route.view === 'formulas') OS.Sheet.render();

    $('viewBoard').hidden = route.view !== 'board';
    $('viewDash').hidden = route.view !== 'dashboard';
    $('viewSheet').hidden = route.view !== 'formulas';
    document.body.dataset.view = route.view;

    paintNav();
    paintMast();
    OS.applyTheme();
    if (route.view === 'board') { OS.Views.readHash(); OS.render(); }
  }

  function urlFor(route) {
    if (route.view === 'board') return OS.pageHref(route.key);
    return OS.pageHref(route.view);
  }

  const Router = {
    async go(route, opts) {
      const o = opts || {};
      const cur = OS.ROUTE;
      if (!o.force && cur && cur.view === route.view && cur.key === route.key && OS.ready) return;
      /* Anything unsaved on the board we are leaving goes up first. */
      if (cur && cur.view === 'board') { try { await OS.Sync.flush(); } catch (e) {} }

      const run = () => { apply(route); if (!o.keepScroll) window.scrollTo(0, 0); };
      if (o.push !== false) history.pushState({ gr: 1 }, '', urlFor(route));

      if (!OS.ready || reduceMotion) { run(); return; }
      if (document.startViewTransition) { document.startViewTransition(run); return; }
      /* Fallback: a quick fade out and back in. */
      const wrap = qs('.wrap');
      wrap.classList.add('fading');
      setTimeout(() => { run(); requestAnimationFrame(() => wrap.classList.remove('fading')); }, 140);
    }
  };

  /* Internal links switch views in place instead of loading a page. */
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || a.target || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    let url;
    try { url = new URL(a.href, location.href); } catch (err) { return; }
    if (url.origin !== location.origin) return;
    const keys = OS.BOARDS.map(b => b.key).join('|');
    const appPath = new RegExp('(^/$)|(index\\.html$)|(^/(dashboard|formulas|' + keys + ')/?$)').test(url.pathname);
    if (!appPath) return;
    e.preventDefault();
    Router.go(OS.readRoute(url));
  });

  window.addEventListener('popstate', () => Router.go(OS.readRoute(location), { push: false }));

  OS.Router = Router;
})();
