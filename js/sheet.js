/* ============================================================
   sheet.js — the formula sheet view: every flash card as one
   printable sheet, by subject, group and topic, with search.
   ============================================================ */
window.OS = window.OS || {};

(function () {
  const { $, qsa, esc } = OS.ui;
  const C = OS.CONFIG;

  const state = { subject: 'All', query: '' };
  const strip = h => String(h).replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;/g, ' ').toLowerCase();

  /* Topic records from the seed, so the sheet follows syllabus order
     even before any board is opened. */
  function topics() {
    if (!topics.cache) topics.cache = OS.buildSeedChapters();
    return topics.cache;
  }

  function render() {
    const host = $('sheetBody');
    if (!host) return;
    const q = state.query;
    const pills = $('fSubjects');
    if (!pills.dataset.built) {
      pills.dataset.built = '1';
      pills.innerHTML = '<span class="cap">Subject</span>' + ['All', ...C.SUBJECT_ORDER].map(s =>
        `<button class="pill" type="button" data-fsub="${esc(s)}">${esc(s)}</button>`).join('');
      qsa('[data-fsub]', pills).forEach(b => b.onclick = () => { state.subject = b.dataset.fsub; render(); });
      $('fq').oninput = e => { state.query = e.target.value.trim().toLowerCase(); render(); };
    }
    qsa('[data-fsub]', pills).forEach(b => b.setAttribute('aria-pressed', b.dataset.fsub === state.subject));

    let shown = 0, html = '';
    C.SUBJECT_ORDER.forEach(sub => {
      if (state.subject !== 'All' && state.subject !== sub) return;
      let subHtml = '';
      (OS.GROUP_ORDER[sub] || []).forEach(group => {
        let grpHtml = '';
        topics().filter(t => t.subject === sub && t.group === group).forEach(t => {
          const cards = (OS.FORMULAS[t.name] || []).filter(c =>
            !q || strip(c.q + ' ' + c.a + ' ' + (c.note || '') + ' ' + (c.tip || '') + ' ' + t.name + ' ' + group + ' ' + sub).includes(q));
          if (!cards.length) return;
          shown += cards.length;
          grpHtml += `<section class="ftopic">
            <h5>${esc(t.name)}${t.cls === 1 ? ' <span class="cls">HY</span>' : ''}</h5>
            <dl>${cards.map(c => `
              <div class="frow${c.src === 'added' ? ' added' : ''}">
                <dt>${c.q}</dt>
                <dd><span class="fa">${c.a}</span>
                  ${c.note ? `<span class="fnote">${c.note}</span>` : ''}
                  ${c.tip ? `<span class="ftip">${c.tip}</span>` : ''}</dd>
              </div>`).join('')}</dl>
          </section>`;
        });
        if (grpHtml) subHtml += `<h4 class="fgroup">${esc(group)}</h4>` + grpHtml;
      });
      if (subHtml) html += `<div class="fsubject card"><h3>${C.SUBJECT_NO[sub] ? C.SUBJECT_NO[sub] + '. ' : ''}${esc(sub)}</h3>${subHtml}</div>`;
    });
    $('fCount').textContent = shown + (shown === 1 ? ' formula' : ' formulas');
    host.innerHTML = html || `<p class="squadnote">Nothing matches “${esc(q)}”.</p>`;
  }

  OS.Sheet = { render };
})();
