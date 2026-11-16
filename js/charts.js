/* ============================================================
   charts.js — small SVG charts shared by a board and the squad page.
   Pure string builders: data in, markup out.
   ============================================================ */
window.OS = window.OS || {};

(function () {
  const { esc } = OS.ui;

  /* Line chart of mock percentages with the target as a dashed rule.
     Shared with the squad page, which passes several series. */
  OS.mockChart = function (series, target, opts) {
    const o = opts || {};
    const W = o.width || 300, H = o.height || 120, padL = 22, padR = 8, top = 10, base = H - 18;
    const all = series.flatMap(sr => sr.points);
    if (!all.length) return '';
    const dates = [...new Set(all.map(p => p.date))].sort();
    const xi = d => dates.indexOf(d);
    const span = Math.max(1, dates.length - 1);
    const x = i => padL + (dates.length === 1 ? (W - padL - padR) / 2 : i / span * (W - padL - padR));
    const vals = all.map(p => p.pct).concat(target ? [target] : []);
    const lo = Math.max(0, Math.floor(Math.min(...vals) / 10) * 10 - 10);
    const hi = Math.min(100, Math.ceil(Math.max(...vals) / 10) * 10 + 10);
    const y = v => base - (v - lo) / Math.max(1, hi - lo) * (base - top);
    const grid = [lo, Math.round((lo + hi) / 2), hi].map(v =>
      `<line class="grid" x1="${padL}" x2="${W - padR}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}"></line>
       <text class="ax" x="${padL - 4}" y="${(y(v) + 3).toFixed(1)}" text-anchor="end">${v}</text>`).join('');
    const lines = series.map((sr, k) => {
      const pts = sr.points.map(p => [x(xi(p.date)), y(p.pct)]);
      const path = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
      const col = sr.color ? ` style="stroke:${sr.color}"` : '';
      return `<g class="series s${k}"${sr.color ? ` style="--c:${sr.color}"` : ''}>
        ${pts.length > 1 ? `<path d="${path}"${col}></path>` : ''}
        ${pts.map((p, i) => `<circle${col} cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3"><title>${esc(sr.name ? sr.name + ' · ' : '')}${esc(sr.points[i].label)} · ${sr.points[i].pct}%</title></circle>`).join('')}
      </g>`;
    }).join('');
    const ty = target ? y(target).toFixed(1) : null;
    const first = dates[0], last = dates[dates.length - 1];
    const dlabel = d => new Date(d + 'T00:00:00').toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
    return `<svg class="mockchart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria || 'Mock scores over time')}">
      ${grid}
      ${target ? `<line class="target" x1="${padL}" x2="${W - padR}" y1="${ty}" y2="${ty}"></line>
        <text class="tl" x="${W - padR}" y="${Math.max(9, ty - 4)}" text-anchor="end">target ${target}</text>` : ''}
      ${lines}
      <text class="ax" x="${padL}" y="${H - 4}">${esc(dlabel(first))}</text>
      ${last !== first ? `<text class="ax" x="${W - padR}" y="${H - 4}" text-anchor="end">${esc(dlabel(last))}</text>` : ''}
    </svg>`;
  };
})();
