/* Eigene, nachgezeichnete Grafiken zu den Folieninhalten (keine Folienkopien).
   Werden in Karten mit {fig:name} eingebunden. */
(function () {
  'use strict';
  const F = window.SE.FIGS;
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const txt = (x, y, s, o = {}) => {
    const l = String(s).split('\n'), fs = o.fs || 13, lh = fs * 1.2, y0 = y - (l.length - 1) * lh / 2;
    return l.map((z, i) => `<text x="${x}" y="${y0 + i * lh}" font-size="${fs}" text-anchor="${o.a || 'middle'}" dominant-baseline="middle" font-weight="${o.b ? 700 : 400}" style="fill:${o.c || 'var(--ink)'}">${esc(z)}</text>`).join('');
  };
  const box = (x, y, w, h, s, o = {}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.r == null ? 6 : o.r}" style="fill:${o.f || 'var(--card)'};stroke:${o.s || 'var(--ink)'}" stroke-width="1.4"${o.d ? ' stroke-dasharray="5 4"' : ''}/>` + (s ? txt(x + w / 2, y + h / 2, s, o) : '');
  const ell = (cx, cy, rx, ry, s, o = {}) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" style="fill:${o.f || 'var(--card)'};stroke:${o.s || 'var(--ink)'}" stroke-width="1.4"/>` + (s ? txt(cx, cy, s, o) : '');
  const ln = (pts, o = {}) => `<polyline points="${pts.map((p) => p.join(',')).join(' ')}" fill="none" style="stroke:${o.s || 'var(--ink)'}" stroke-width="1.4"${o.d ? ' stroke-dasharray="5 4"' : ''}${o.end === false ? '' : ' marker-end="url(#pf)"'}/>`;
  const svg = (w, h, inner, label) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}" style="max-width:${w}px;width:100%;height:auto"><defs><marker id="pf" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" style="fill:var(--ink)"/></marker></defs>${inner}</svg>`;
  const MARK = 'var(--mark)', YEL = 'var(--yel)';

  /* LE 2, S. 3: Magisches Dreieck */
  F.dreieck = svg(360, 230, `<polygon points="180,25 40,200 320,200" style="fill:${MARK};stroke:var(--ink)" stroke-width="1.6"/>`
    + txt(180, 12, 'Qualität', { b: 1, fs: 15 }) + txt(30, 218, 'Zeit', { b: 1, fs: 15 }) + txt(330, 218, 'Kosten', { b: 1, fs: 15 })
    + txt(180, 145, 'Verbessert man eine Ecke,\nleiden die anderen', { fs: 12 }), 'Magisches Dreieck aus Qualität, Zeit und Kosten');

  /* LE 2, S. 7: Teilaufgaben der Softwaretechnik */
  F.teilaufg = svg(520, 170, box(190, 10, 140, 40, 'Softwaretechnik', { b: 1 })
    + ln([[260, 50], [260, 70], [85, 70], [85, 100]], { end: true }) + ln([[260, 70], [260, 100]]) + ln([[260, 70], [435, 70], [435, 100]])
    + box(15, 100, 140, 44, 'Software-\nmanagement') + box(190, 100, 140, 44, 'Software-\nentwicklung', { f: MARK, b: 1 }) + box(365, 100, 140, 44, 'Software-QM')
    + txt(260, 160, 'Fokus der Vorlesung (hier gehört RE dazu)', { fs: 12, c: 'var(--soft)' }), 'Softwaretechnik mit den Teilaufgaben Softwaremanagement, Softwareentwicklung und Software-Qualitätsmanagement');

  /* LE 3, S. 8: Wasserfallmodell */
  F.wasserfall = svg(600, 300, ['System-\nanforderungen', 'Software-\nanforderungen', 'Analyse', 'Entwurf', 'Codierung', 'Test', 'Betrieb &\nWartung'].map((s, i) => {
    const x = 50 + i * 68, y = 10 + i * 40;
    return box(x, y, 120, 34, s, { b: 1, fs: 12 }) + (i < 6 ? ln([[x + 120, y + 17], [x + 140, y + 17], [x + 140, y + 40]]) + ln([[x + 68, y + 57], [x + 40, y + 57], [x + 40, y + 34]]) : '');
  }).join('') + txt(470, 40, 'Jede Phase endet mit\neinem Dokument (Ergebnis).\nRückpfeil = Korrektur nur\nzur Vorphase', { fs: 12, c: 'var(--soft)' }), 'Wasserfallmodell: sieben Phasen als Treppe mit Rückkopplung zur jeweils vorherigen Phase');

  /* LE 3, S. 12: klassisches V-Modell */
  {
    const L = ['Systemanalyse', 'Grobentwurf', 'Feinentwurf', 'Implementierung'], R = ['Abnahmetest', 'Systemtest', 'Integrationstest', 'Modultest'], T = ['Anwendungsszenarien', 'Testfälle', 'Testfälle', 'Testfälle'];
    let s = '';
    L.forEach((n, i) => {
      const y = 20 + i * 58, xl = 10 + i * 40, xr = 470 - i * 40;
      s += box(xl, y, 130, 34, n, { fs: 12, b: 1 }) + box(xr, y, 120, 34, R[i], { fs: 12, b: 1, f: MARK });
      s += ln([[xl + 130, y + 17], [xr, y + 17]], { d: 1 }) + txt((xl + 130 + xr) / 2, y + 9, T[i], { fs: 11, c: 'var(--bad)' });
      if (i < 3) s += ln([[xl + 65, y + 34], [xl + 65 + 40, y + 58]]) + ln([[xr + 60 - 40, y + 58], [xr + 60, y + 34]]);
    });
    s += ln([[175, 228], [425, 228]]) + txt(300, 244, 'Code', { fs: 11, c: 'var(--soft)' });
    s += `<line x1="610" y1="20" x2="610" y2="54" style="stroke:var(--blue)" stroke-width="3"/><line x1="610" y1="78" x2="610" y2="246" style="stroke:var(--blue)" stroke-width="3"/>`;
    s += txt(618, 37, 'Validation', { a: 'start', fs: 12, c: 'var(--blue)' }) + txt(618, 160, 'Verifikation', { a: 'start', fs: 12, c: 'var(--blue)' });
    F.vmodell = svg(700, 260, s, 'Klassisches V-Modell: links Systemanalyse bis Implementierung, rechts Modultest bis Abnahmetest, verbunden durch Testfälle; oben Validation, darunter Verifikation');
  }

  /* LE 3, S. 14–15: zwei Arten von QS-Maßnahmen */
  {
    const col = (x, head, sub, groups) => box(x, 10, 270, 46, head + '\n' + sub, { f: MARK, b: 1, fs: 13 }) + groups.map(([g, items], k) => {
      const gx = x + k * 140;
      return box(gx, 72, 130, 30, g, { b: 1, fs: 12, f: YEL }) + items.map((it, j) => box(gx, 110 + j * 30, 130, 26, it, { fs: 12, r: 3 })).join('');
    }).join('');
    F.qs = svg(580, 240, col(10, 'Analytische QS', 'misst nachträglich · v. a. Produkt', [['analysierend', ['Verifikation', 'Review', 'Walkthrough', 'Inspektion']], ['testend', ['Dynamischer Test', 'Simulation', 'Schreibtischtest']]])
      + col(300, 'Konstruktive QS', 'verhindert vorab · v. a. Prozess', [['technisch', ['Methoden', 'Sprachen', 'Werkzeuge']], ['organisatorisch', ['Richtlinien', 'Standards', 'Checklisten']]])
      + txt(145, 232, 'z. B. Sprint Review', { fs: 12, c: 'var(--blue)' }) + txt(435, 232, 'z. B. Sprint Retrospektive', { fs: 12, c: 'var(--blue)' }), 'Analytische QS mit analysierenden und testenden Maßnahmen; konstruktive QS mit technischen und organisatorischen Maßnahmen');
  }

  /* LE 3, S. 25 und 29: evolutionär vs. inkrementell (vereinfacht) */
  {
    const kette = (x, titel, a, modell, back, labelBack) => {
      const st = [a, modell, 'Entwerfen\nVersion X', 'Implementieren\nVersion X', 'Einsetzen\nVersion X'];
      let s = txt(x + 75, 12, titel, { b: 1, fs: 14 });
      st.forEach((n, i) => { const y = 28 + i * 54; s += i === 1 ? ell(x + 75, y + 18, 75, 19, n, { f: MARK, fs: 12, b: 1 }) : box(x, y, 150, 36, n, { fs: 12 }); if (i < 4) s += ln([[x + 75, y + (i === 1 ? 37 : 36)], [x + 75, y + 54]]); });
      s += ln([[x + 150, 262], [x + 185, 262], [x + 185, back], [x + 150, back]]) + txt(x + 192, 160, labelBack, { a: 'start', fs: 11, c: 'var(--soft)' });
      return s;
    };
    F.evoinkr = svg(620, 300, kette(10, 'Evolutionär', 'Definieren\nVersion X', 'Partielles\nModell', 46, 'Wünsche →\nnächste Version\nneu definieren')
      + kette(320, 'Inkrementell', 'Definieren\n(einmal, alles)', 'Vollständiges\nModell', 136, 'nächstes\nInkrement nur\nentwerfen und\nbauen'), 'Vergleich: Evolutionär wird jede Version neu definiert auf Basis eines partiellen Modells; inkrementell wird einmal vollständig modelliert und nur Entwurf bis Einsatz wiederholt');
  }

  /* LE 4, S. 16: Scrum-Prozessmodell */
  {
    const P = 'light-dark(#e3d6ff,#3a2c66)', O = 'light-dark(#ffd8b0,#5a3a12)';
    const st = [['Anforderungen\n(Product Backlog)', P], ['Auswahl von Anforderungen', O], ['Anforderungen für den Sprint\n(Sprint Backlog)', P], ['Realisierung im Sprint\n(laut Folie 30 Tage)', O], ['Ausführbares Inkrement\n(Release)', P], ['Sprint Review\nSprint Retrospektive', O]];
    let s = st.map(([n, f], i) => box(170, 10 + i * 56, 220, 40, n, { f, fs: 12 }) + (i < 5 ? ln([[280, 50 + i * 56], [280, 66 + i * 56]]) : '')).join('');
    s += box(10, 178, 130, 40, 'Daily Scrum\n(täglich, 15 min)', { f: O, fs: 12 }) + ln([[170, 192], [140, 192]]) + ln([[140, 204], [170, 204]]);
    s += txt(410, 50, 'Product Owner', { a: 'start', b: 1, fs: 12 }) + txt(410, 190, 'Scrum Master\nEntwicklungsteam', { a: 'start', b: 1, fs: 12 }) + txt(410, 330, 'alle + Stakeholder', { a: 'start', fs: 12, c: 'var(--soft)' });
    F.scrum = svg(560, 350, s, 'Scrum-Prozessmodell: Product Backlog, Auswahl, Sprint Backlog, Realisierung mit Daily Scrum, Inkrement, Sprint Review und Retrospektive');
  }

  /* LE 7, S. 19–21: UC-Diagramm mit extend, include und Extension Point */
  {
    const actor = (x, y, n) => `<circle cx="${x}" cy="${y}" r="8" style="fill:none;stroke:var(--ink)" stroke-width="1.4"/><path d="M${x} ${y + 8}v22M${x - 13} ${y + 16}h26M${x} ${y + 30}l-11 16M${x} ${y + 30}l11 16" style="fill:none;stroke:var(--ink)" stroke-width="1.4"/>` + txt(x, y + 60, n, { fs: 11 });
    let s = box(110, 10, 440, 300, '', { r: 4, f: 'transparent' }) + txt(330, 26, 'CRM-System (SuD)', { b: 1, fs: 12 });
    s += `<ellipse cx="330" cy="100" rx="120" ry="40" style="fill:var(--card);stroke:var(--ink)" stroke-width="1.4"/><line x1="214" y1="104" x2="446" y2="104" style="stroke:var(--ink)"/>` + txt(330, 85, 'UC #002 Kundenauftrag\nausführen', { b: 1, fs: 12 }) + txt(330, 120, 'Extension Point:\nKundendaten nicht aktuell', { fs: 10.5, c: 'var(--bad)' });
    s += ell(200, 240, 80, 28, 'UC #004 Kundendaten\naktualisieren', { fs: 11 }) + ell(460, 240, 80, 28, 'UC #020 Rechnung\nerstellen', { fs: 11 });
    s += ln([[220, 212], [280, 138]], { d: 1 }) + txt(222, 172, '«extend»', { fs: 11, c: 'var(--blue)' });
    s += ln([[380, 138], [440, 212]], { d: 1 }) + txt(440, 172, '«include»', { fs: 11, c: 'var(--blue)' });
    s += actor(50, 70, 'Kunden-\nsachbearbeiter') + ln([[62, 92], [210, 100]], { end: false }) + actor(610, 70, 'Buchhaltung') + ln([[598, 92], [450, 100]], { end: false });
    s += txt(330, 300, 'extend: Pfeil zeigt zum Basis-UC · include: Pfeil zeigt vom Basis-UC weg', { fs: 11, c: 'var(--soft)' });
    F.ucdia = svg(660, 320, s, 'UC-Diagramm: Systemgrenze CRM-System, Akteure außen, UC 004 erweitert UC 002 mit Extension Point, UC 002 inkludiert UC 020');
  }

  /* LE 7, S. 6: Abgrenzung Business Use Case und Product Use Case */
  {
    let s = `<ellipse cx="330" cy="120" rx="200" ry="90" style="fill:${MARK};stroke:var(--ink)" stroke-width="1.4"/>` + txt(330, 14, 'Business Use Case = ganze Arbeit (Geschäftsprozess)', { b: 1, fs: 12 });
    s += `<ellipse cx="370" cy="120" rx="110" ry="55" style="fill:var(--card);stroke:var(--ink)" stroke-width="1.4" stroke-dasharray="5 4"/>` + txt(370, 85, 'Teil, den das Produkt\nübernimmt', { fs: 11, c: 'var(--soft)' }) + txt(370, 128, 'Product Use Case', { b: 1, fs: 13 });
    s += box(10, 85, 90, 44, 'Nachbar-\nsystem', { fs: 12 }) + ln([[100, 107], [180, 112]]) + txt(55, 150, 'Geschäfts-\nereignis', { fs: 11, c: 'var(--soft)' });
    s += box(250, 230, 240, 60, '', { f: YEL, r: 4 }) + ell(370, 260, 80, 20, 'Product Use Case', { fs: 12 }) + txt(540, 255, 'Produktgrenze\n(System, SuD)', { a: 'start', fs: 11 });
    s += ln([[370, 175], [370, 228]], { d: 1 }) + `<circle cx="120" cy="245" r="8" style="fill:none;stroke:var(--ink)" stroke-width="1.4"/><path d="M120 253v20M107 260h26M120 273l-10 14M120 273l10 14" style="fill:none;stroke:var(--ink)" stroke-width="1.4"/>` + txt(120, 300, 'Akteur', { fs: 12 }) + ln([[290, 260], [140, 262]]);
    F.bucpuc = svg(650, 310, s, 'Business Use Case umfasst die ganze Arbeit nach einem Geschäftsereignis; der Product Use Case ist der Teil davon, den das System übernimmt; Akteure stehen außerhalb der Produktgrenze');
  }

  /* LE 9, S. 10: Aufbau einer Entscheidungstabelle */
  {
    const rows = [['ET #001', 'R1', 'R2', '…', 'Rn'], ['B1: Bedingung?', 'J', 'J', '', 'N'], ['B2: Bedingung?', 'J', 'N', '', '-'], ['A1: Aktion', 'X', '', '', ''], ['A2: Aktion', '', 'X', '', 'X']];
    let s = rows.map((r, i) => r.map((c, j) => box(j ? 170 + (j - 1) * 46 : 10, 10 + i * 30, j ? 46 : 160, 30, c, { r: 0, fs: 12, b: i === 0 || j === 0 ? 1 : 0, f: i === 0 ? MARK : i < 3 ? 'var(--card)' : YEL, a: j ? 'middle' : 'middle' })).join('')).join('');
    s += txt(370, 70, '← Bedingungsteil (J / N / -)', { a: 'start', fs: 12 }) + txt(370, 130, '← Aktionsteil (X)', { a: 'start', fs: 12 }) + txt(260, 172, '↑ Regelteil: jede Spalte = eine Regel', { fs: 12 });
    F.et = svg(560, 185, s, 'Aufbau einer Entscheidungstabelle: Kopf mit Regeln R1 bis Rn, oben Bedingungsteil mit J, N, Strich, unten Aktionsteil mit X');
  }
})();
