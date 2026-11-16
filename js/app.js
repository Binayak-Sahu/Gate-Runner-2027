/* ============================================================
   app.js — boots the page, owns themes, the lock and the keyboard.
   ============================================================ */
(function () {
  const { $, qsa, toast } = OS.ui;
  const S = OS.Store;
  const V = OS.V;

  /* ---------- themes ----------
     A board uses its runner's own theme (stored with the board, so it
     follows them to every device). The dashboard and the formula sheet
     share a neutral theme kept on this device. */
  const prefersDark = window.matchMedia
    ? window.matchMedia('(prefers-color-scheme: dark)')
    : { matches: false, addEventListener() {} };
  const SHARED = ['day', 'dusk', 'sun'];
  const PAGE_THEME_KEY = 'gate-runner/page-theme';

  OS.THEME_LABEL = { day: 'Daylight', dusk: 'Dusk', sun: 'Burning Sun', herbal: 'Herbal', labour: 'Site office', cyber: 'Night city' };
  OS.THEME_GLYPH = { day: '☀', dusk: '☾', sun: '✷', herbal: '❦', labour: '⚒', cyber: '◬' };
  OS.THEME_COLOR = { day: '#FAF9F4', dusk: '#0E1720', sun: '#17090A', herbal: '#0D1710', labour: '#E7E4DC', cyber: '#07060F' };

  const onBoard = () => OS.ROUTE && OS.ROUTE.view === 'board' && S.state;
  const boardThemes = () => [OS.BOARD.theme, ...SHARED].filter((t, i, a) => t && a.indexOf(t) === i);
  OS.boardThemes = boardThemes;

  function pageTheme() {
    let t = null;
    try { t = localStorage.getItem(PAGE_THEME_KEY); } catch (e) {}
    return SHARED.includes(t) ? t : (prefersDark.matches ? 'dusk' : 'day');
  }

  OS.resolvedTheme = function () {
    if (!onBoard()) return pageTheme();
    const t = S.state.settings.theme;
    if (boardThemes().includes(t)) return t;
    return prefersDark.matches ? 'dusk' : 'day';   // auto
  };

  OS.applyTheme = function () {
    const t = OS.resolvedTheme();
    document.documentElement.setAttribute('data-theme', t);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', OS.THEME_COLOR[t]);
    const btn = $('themeBtn');
    if (btn) {
      btn.textContent = OS.THEME_GLYPH[t];
      btn.title = OS.THEME_LABEL[t] + ' — press T for the next one';
    }
  };

  OS.toggleTheme = function () {
    if (onBoard()) {
      const list = boardThemes();
      const i = list.indexOf(OS.resolvedTheme());
      S.set('theme', list[(i + 1) % list.length]);
    } else {
      const i = SHARED.indexOf(pageTheme());
      try { localStorage.setItem(PAGE_THEME_KEY, SHARED[(i + 1) % SHARED.length]); } catch (e) {}
    }
    OS.applyTheme();
  };

  if (prefersDark.addEventListener) prefersDark.addEventListener('change', () => OS.applyTheme());

  /* ---------- lock ----------
     The PIN says who is editing: the board's own runner, or the coach.
     Every change is signed with that name — no need to type one. */
  function toggleLock() {
    if (!onBoard()) return;
    if (S.unlocked) {
      S.unlocked = false;
      OS.Sync.forgetPin();
      if (V.mode === 'estimates') V.mode = 'marks';
      OS.render();
      toast('Locked — read only');
      return;
    }
    OS.Modals.openPin((pin, role) => {
      S.unlocked = true;
      OS.Sync.rememberPin(String(pin));
      OS.Sync.rememberRole(role);
      S.setWho(OS.Sync.role === 'coach' ? OS.COACH_NAME : OS.BOARD.name);
      OS.render();
      toast(OS.Sync.role === 'coach'
        ? 'Editing as ' + OS.COACH_NAME + ' (coach)'
        : 'Editing as ' + OS.BOARD.name, 'good');
      Promise.resolve(OS.Sync.pull()).then(() => { if (S.unlocked) OS.Sync.schedulePush(); });
    });
  }

  /* ---------- boot ---------- */
  S.on(() => OS.render());

  /* "Today" moves at midnight even if nobody touches the page. */
  (function scheduleMidnight() {
    const n = new Date();
    const next = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1, 0, 0, 5);
    setTimeout(() => { OS.render(); OS.Dash && OS.Dash.render(); scheduleMidnight(); }, next - n);
  })();

  /* Any local change on a board queues a push. Store.adopt() also
     emits, so the flag stops a pull echoing straight back out. */
  let adopting = false;
  const _adopt = S.adopt.bind(S);
  S.adopt = doc => { adopting = true; try { _adopt(doc); } finally { adopting = false; } };
  S.on(() => { if (!adopting && S.unlocked) OS.Sync.schedulePush(); });

  /* First view: whatever the address asks for, the dashboard by default. */
  const first = OS.ROUTE;
  OS.ROUTE = null;
  OS.Router.go(first, { push: false, force: true });
  history.replaceState({ gr: 1 }, '', location.href);
  OS.ready = true;

  if (OS.storageBlocked) setTimeout(() => toast('This browser blocks storage — nothing will be saved', 'bad'), 900);

  /* ---------- chrome wiring ---------- */
  $('lockBtn').onclick = toggleLock;
  $('settingsBtn').onclick = () => onBoard() && OS.Modals.openSettings();
  $('backupBtn').onclick = () => onBoard() && OS.Modals.openBackup();
  $('refreshBtn').onclick = () => { OS.Dash.refresh(); toast('Refreshed'); };
  $('helpBtn').onclick = () => OS.Modals.openShortcuts();
  $('addChapterBtn').onclick = () => OS.Modals.openAddChapter();
  $('undoBtn').onclick = () => { S.undo() ? toast('Undone') : toast('Nothing to undo'); };
  $('printBtn').onclick = () => window.print();
  $('themeBtn').onclick = () => OS.toggleTheme();
  $('noteBackup').onclick = () => OS.Modals.openBackup();

  qsa('[data-cls]').forEach(p => p.onclick = () => { V.cls = p.dataset.cls; OS.render(); });
  qsa('[data-sort]').forEach(p => p.onclick = () => { V.sort = p.dataset.sort; OS.render(); });
  qsa('[data-mode]').forEach(p => p.onclick = () => { V.mode = p.dataset.mode; OS.render(); });
  $('hideUntaught').onclick = () => { V.hideUntaught = !V.hideUntaught; OS.render(); };
  $('q').oninput = e => { V.query = e.target.value.trim().toLowerCase(); OS.render(); };

  /* sticky command bar shadow */
  const bar = $('commandbar');
  const sentinel = $('barSentinel');
  if ('IntersectionObserver' in window && sentinel) {
    new IntersectionObserver(([e]) => bar.classList.toggle('stuck', !e.isIntersecting),
      { rootMargin: '0px' }).observe(sentinel);
  }

  window.addEventListener('hashchange', () => { if (onBoard()) { OS.Views.readHash(); OS.render(); } });
  let resizeT = null;
  window.addEventListener('resize', () => { clearTimeout(resizeT); resizeT = setTimeout(() => OS.Dash.render(), 200); });

  /* ---------- keyboard ---------- */
  document.addEventListener('keydown', e => {
    const tag = (document.activeElement?.tagName || '').toLowerCase();
    const typing = tag === 'input' || tag === 'textarea' || tag === 'select';

    if (e.key === 'Escape' && document.activeElement === $('q')) {
      $('q').value = ''; V.query = ''; OS.render(); $('q').blur(); return;
    }
    if (typing || OS.Modals.isOpen) {
      if (onBoard() && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !typing) {
        e.preventDefault(); e.shiftKey ? S.redo() : S.undo();
      }
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) {
      if (onBoard() && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) { S.redo() ? toast('Redone') : toast('Nothing to redo'); }
        else { S.undo() ? toast('Undone') : toast('Nothing to undo'); }
      }
      return;
    }

    const k = e.key.toLowerCase();
    if (e.key === '?') { e.preventDefault(); OS.Modals.openShortcuts(); return; }
    if (k === 't') { e.preventDefault(); OS.toggleTheme(); return; }
    if (k === 'd') { e.preventDefault(); OS.Router.go({ view: 'dashboard' }); return; }
    if (k === 'f') { e.preventDefault(); OS.Router.go({ view: 'formulas' }); return; }
    if (!onBoard()) {
      if (k === 'r' && OS.ROUTE.view === 'dashboard') { e.preventDefault(); OS.Dash.refresh(); }
      if (e.key === '/' && OS.ROUTE.view === 'formulas') { e.preventDefault(); $('fq').focus(); }
      return;
    }
    if (e.key === '/') { e.preventDefault(); $('q').focus(); return; }
    if (k === 'l') { e.preventDefault(); toggleLock(); return; }
    if (k === 's') { e.preventDefault(); OS.Modals.openSettings(); return; }
    if (k === 'b') { e.preventDefault(); OS.Modals.openBackup(); return; }
    if (k === 'a' && S.unlocked) { e.preventDefault(); OS.Modals.openAddChapter(); return; }
    if (k === 'e' && S.unlocked) { e.preventDefault(); V.mode = V.mode === 'marks' ? 'estimates' : 'marks'; OS.render(); return; }
    if (/^[1-9]$/.test(e.key) && +e.key <= OS.CONFIG.SUBJECT_ORDER.length + 1) {
      e.preventDefault();
      const tabs = ['All', ...OS.CONFIG.SUBJECT_ORDER];
      V.subject = tabs[+e.key - 1] || 'All';
      OS.render();
    }
  });

  /* ---------- service worker ---------- */
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    window.addEventListener('load', () => {
      /* When a new version takes over, reload once so the page and its
         scripts are from the same release. */
      let reloaded = false;
      const hadController = !!navigator.serviceWorker.controller;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (!hadController || reloaded) return;
        reloaded = true; location.reload();
      });
      navigator.serviceWorker.register('/sw.js').then(reg => {
        reg.update().catch(() => {});
        reg.addEventListener('updatefound', () => {
          const w = reg.installing;
          if (!w) return;
          w.addEventListener('statechange', () => {
            if (w.state === 'installed' && navigator.serviceWorker.controller) {
              toast('A new version is ready — reload to use it', 'good');
            }
          });
        });
      }).catch(() => { /* fine without it */ });
    });
  }
})();
