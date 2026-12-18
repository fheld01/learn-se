/* Kleiner BPMN-Zeichner im Stil der von Bächle abgehakten Lösung:
   kein Pool, Start mit „AE: …“, Aufgaben = Kästchen mit Schrittnummer UND Text,
   XOR-Rauten mit Frage und ja/nein, explizite Zusammenführung, beschriftete Endereignisse.
   Modell: { n: [[id, typ, spalte, zeile, text]], e: [[von, nach, beschriftung, weg]] }
   typ: s Start, e Ende, t Aufgabe, p Teilprozess (+), x XOR, a UND
   weg: 'h' erst waagrecht, 'v' erst senkrecht, oder Liste von Rasterpunkten [[spalte, zeile], …] */
(function (root) {
  'use strict';
  const CW = 210, RH = 84, MX = 30, MY = 40;
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const half = { t: [82, 26], p: [82, 26], x: [21, 21], a: [21, 21], s: [15, 15], e: [15, 15] };
  function wrap(txt, max) {
    const out = []; let line = '';
    String(txt).split(/\s+/).forEach((w) => { if ((line + ' ' + w).trim().length > max && line) { out.push(line); line = w; } else line = (line + ' ' + w).trim(); });
    if (line) out.push(line); return out;
  }
  function lines(arr, x, y, cls, anchor) {
    const h = 14, y0 = y - (arr.length - 1) * h / 2;
    return arr.map((l, i) => `<text class="${cls}" x="${x}" y="${y0 + i * h}" text-anchor="${anchor || 'middle'}" dominant-baseline="middle">${esc(l)}</text>`).join('');
  }
  function render(m) {
    const P = {}; let maxC = 0, maxR = 0;
    m.n.forEach(([id, t, c, r, txt]) => { P[id] = { t, x: MX + CW * c + CW / 2, y: MY + RH * r + RH / 2, txt }; maxC = Math.max(maxC, c); maxR = Math.max(maxR, r); });
    const W = MX * 2 + CW * (maxC + 1), H = MY + RH * (maxR + 1) + 40;
    const gx = (c) => MX + CW * c + CW / 2, gy = (r) => MY + RH * r + RH / 2;
    let body = '';
    /* Kanten */
    m.e.forEach(([a, b, lab, weg]) => {
      const s = P[a], t = P[b], [sw, sh] = half[s.t], [tw, th] = half[t.t];
      let pts;
      if (Array.isArray(weg)) {
        const mid = weg.map(([c, r]) => [gx(c), gy(r)]);
        const f = mid[0], l = mid[mid.length - 1];
        const start = f[0] === s.x ? [s.x, s.y + (f[1] > s.y ? sh : -sh)] : [s.x + (f[0] > s.x ? sw : -sw), s.y];
        const end = l[0] === t.x ? [t.x, t.y + (l[1] > t.y ? th : -th)] : [t.x + (l[0] > t.x ? tw : -tw), t.y];
        pts = [start, ...mid, end];
      } else if (s.x === t.x) pts = [[s.x, s.y + (t.y > s.y ? sh : -sh)], [t.x, t.y + (t.y > s.y ? -th : th)]];
      else if (s.y === t.y) pts = [[s.x + (t.x > s.x ? sw : -sw), s.y], [t.x + (t.x > s.x ? -tw : tw), t.y]];
      else if ((weg || (s.t === 'x' || s.t === 'a' ? 'h' : 'v')) === 'h') pts = [[s.x + (t.x > s.x ? sw : -sw), s.y], [t.x, s.y], [t.x, t.y + (t.y > s.y ? -th : th)]];
      else pts = [[s.x, s.y + (t.y > s.y ? sh : -sh)], [s.x, t.y], [t.x + (t.x > s.x ? -tw : tw), t.y]];
      body += `<polyline class="bl" marker-end="url(#pf)" points="${pts.map((p) => p.join(',')).join(' ')}"/>`;
      if (lab) {
        const [p0, p1] = pts, hor = p0[1] === p1[1];
        const lx = hor ? p0[0] + (p1[0] > p0[0] ? 10 : -10) : p0[0] + 7, ly = hor ? p0[1] + (p1[0] > p0[0] ? -8 : 16) : p0[1] + 14;
        body += `<text class="bk" x="${lx}" y="${ly}" text-anchor="${hor ? (p1[0] > p0[0] ? 'start' : 'end') : 'start'}">${esc(lab)}</text>`;
      }
    });
    /* Knoten */
    Object.values(P).forEach((p) => {
      const { x, y, t, txt } = p;
      if (t === 't' || t === 'p') {
        body += `<rect class="bf" x="${x - 82}" y="${y - 26}" width="164" height="52" rx="8"/>` + lines(wrap(txt, 23), x, y - (t === 'p' ? 5 : 0), 'bt');
        if (t === 'p') body += `<rect class="bf" x="${x - 6}" y="${y + 12}" width="12" height="12"/><path class="bl" d="M${x - 4} ${y + 18}h8M${x} ${y + 14}v8"/>`;
      } else if (t === 'x' || t === 'a') {
        body += `<path class="bf" d="M${x} ${y - 21}L${x + 21} ${y}L${x} ${y + 21}L${x - 21} ${y}Z"/>`;
        if (t === 'a') body += `<path class="bl" style="stroke-width:3" d="M${x - 9} ${y}h18M${x} ${y - 9}v18"/>`;
        if (txt && txt[0] === '^') body += lines(wrap(txt.slice(1), 30), x + 14, y - 28, 'bq', 'start');
        else if (txt) body += lines(wrap(txt, 18), x - 28, y - 18, 'bq', 'end');
      } else if (t === 's') {
        body += `<circle class="bf" cx="${x}" cy="${y}" r="15"/>`;
        if (txt) { const w = wrap(txt[0] === '!' ? txt.slice(1) : 'AE: ' + txt, 34); body += lines(w, x, y - 30 - (w.length - 1) * 7, 'bq'); }
      } else {
        body += `<circle class="bf" style="stroke-width:4.5" cx="${x}" cy="${y}" r="15"/>`;
        if (txt) body += lines(wrap(txt, 26), x, y + 30 + (wrap(txt, 26).length - 1) * 7, 'bq');
      }
    });
    return `<svg class="bpmn" viewBox="0 0 ${W} ${H}" width="${W}" role="img" aria-label="BPMN-Modell"><defs><marker id="pf" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0 0L10 5L0 10z" class="pfh"/></marker></defs>${body}</svg>`;
  }
  root.BPMN = { render };
})(window);
