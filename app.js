/* Oberfläche des SE-Lerntools. Karteikarten-Logik übernommen aus der SQL-Werkbank (konzepte.js).
   Lernstand liegt nur im Browser unter „se:v1“. */
(function () {
  'use strict';
  const { TOPICS, CARDS, FIGS } = window.SE;
  const TASKS = (window.SE_TASKS || []);
  const $ = (s) => document.querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const TN = Object.fromEntries(TOPICS), TI = Object.fromEntries(TOPICS.map((t, i) => [t[0], i])), C = Object.fromEntries(CARDS.map((c) => [c[0], c]));
  const KEY = 'se:v1', STACK = { b: 'BSDS-Fragen (Pflicht)', w: 'Weitere Fragen' };
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  /* ---------- Lernstand ---------- */
  const leer = () => ({ c: {}, t: {}, e: {}, x: {}, n: {}, k: {}, set: { stack: 'b', mix: false }, });
  let S = leer();
  try { const x = JSON.parse(localStorage.getItem(KEY)); if (x && x.c) S = { ...leer(), ...x, set: { ...leer().set, ...x.set } }; } catch (e) { /* leerer Stand */ }
  /* n = eigene Karten: { id: { s, t, q, a, at } } */
  const eigen = (id, v) => { if (C[id] || !v || !v.q || !TN[v.t]) return; const c = [id, v.s === 'b' ? 'b' : 'w', v.t, v.q, v.a, '', 'Eigene Karte', '']; CARDS.push(c); C[id] = c; };
  /* k = eigene Kategorien: { id: name }, stehen hinter LE 10 */
  const kat = (id, name) => { if (TN[id] || !name) return; TOPICS.push([id, name]); TN[id] = name; TI[id] = TOPICS.length - 1; };
  Object.entries(S.k || {}).forEach(([i, v]) => kat(i, v));
  Object.entries(S.n || {}).forEach(([i, v]) => eigen(i, v));
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* privat */ } };
  /* e = bearbeitete Karten, x = gelöschte Karten; das Original in karten.js bleibt unverändert */
  const weg = (i) => !!(S.x[i] && S.x[i].del), geaendert = (i) => !!(S.e[i] && S.e[i].q);
  const karte = (i) => { const c = C[i], e = S.e[i] || {}; if (!c) return c; const k = geaendert(i) ? [c[0], c[1], c[2], e.q, e.a, e.z, c[6], c[7]] : [...c]; k[8] = e.n || ''; return k; };
  const deck = () => CARDS.filter((c) => !weg(c[0]));
  const misch = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* ---------- Textauszeichnung ---------- */
  const inl = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<mark>$1</mark>');
  function fmt(s) {
    let out = '', ul = false;
    String(s).split('\n').forEach((z) => {
      const f = z.match(/^\{fig:(\w+)\}$/);
      if (f) { if (ul) { out += '</ul>'; ul = false; } out += FIGS[f[1]] ? `<div class="fig">${typeof FIGS[f[1]] === 'string' ? FIGS[f[1]] : window.BPMN.render(FIGS[f[1]])}</div>` : ''; return; }
      if (/^- /.test(z)) { if (!ul) { out += '<ul>'; ul = true; } out += `<li>${inl(z.slice(2))}</li>`; return; }
      if (ul) { out += '</ul>'; ul = false; }
      if (z.trim()) out += `<p>${inl(z)}</p>`;
    });
    return out + (ul ? '</ul>' : '');
  }

  /* ---------- Navigation ---------- */
  let view = 'karten';
  function geh(v, keep) {
    view = ['karten', 'aufgaben', 'stand'].includes(v) ? v : 'karten';
    if (view !== 'stand') { ueb = null; uedit = ''; such = ''; }
    ['karten', 'aufgaben', 'stand'].forEach((x) => { $('#' + x).hidden = x !== view; });
    $$('[data-go]').forEach((b) => (b.dataset.go === view ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')));
    ({ karten: zeigKarte, aufgaben: zeigAufg, stand: zeigStand })[view]();
    if (!keep) { try { history.replaceState(null, '', '#' + view); } catch (e) { /* egal */ } window.scrollTo(0, 0); }
  }
  $$('[data-go]').forEach((b) => b.addEventListener('click', () => geh(b.dataset.go)));

  /* ---------- Karten ---------- */
  let thema = '', q = [], cur = '', auf = false, last = null, frei = false, edit = false;
  const st = (i) => (S.c[i] ? S.c[i].r : '');
  const stapel = () => deck().filter((c) => c[1] === S.set.stack);
  const pool = () => stapel().filter((c) => !thema || c[2] === thema).map((c) => c[0]);

  /* Wiederholung: „Gewusst“ nimmt eine Karte nur für eine Weile raus. Nichts wird nach dem Klausurmorgen geplant.
     l = wie oft in Folge gewusst, f = wie oft „Nicht gewusst“, due = ab wann sie wiederkommt */
  const STD = 36e5, KLAUSUR = '2026-12-21', tagStr = (t) => new Date(t).toLocaleDateString('sv');
  const sechs = (t, n) => { const d = new Date(t); d.setDate(d.getDate() + n); d.setHours(6, 0, 0, 0); return d.getTime(); };
  const KLMORGEN = new Date(KLAUSUR + 'T06:00:00').getTime();
  function dueOf(i) {
    const x = S.c[i], t = Date.now(); if (!x) return 0;
    if (tagStr(t) === KLAUSUR && x.at < new Date(t).setHours(0, 0, 0, 0)) return 0; /* am Klausurtag alles noch einmal */
    return x.due || 0;
  }
  const faellig = (i) => dueOf(i) <= Date.now();
  function plan(i, r) {
    const t = Date.now(), x = S.c[i] || {}, l0 = x.l || 0, f = x.f || 0;
    const in_ = (h, l, f2) => { const d = t + h * STD, H = new Date(d).getHours(), nacht = H >= 23 || H < 6, due = nacht ? sechs(d, H >= 23 ? 1 : 0) : d; return { l, f: f2, due, txt: nacht ? (tagStr(due) === tagStr(t) ? 'kommt um 6 Uhr' : 'kommt morgen früh') : `kommt in ${h} ${h === 1 ? 'Stunde' : 'Stunden'}` }; };
    const tage = (n, l) => { const due = Math.min(sechs(t, n), t < KLMORGEN ? KLMORGEN : sechs(t, n)); return { l, f: 0, due, txt: due === KLMORGEN ? 'kommt am Klausurmorgen' : n === 1 ? 'kommt morgen früh' : `kommt in ${n} Tagen` }; };
    if (r === 'b') return { l: 0, f: f + 1, due: t, pos: 3, txt: 'kommt gleich wieder' };
    if (r === 'o') return x.r !== 'o' ? { l: Math.min(l0, 1), f, due: t, pos: 8, txt: 'kommt gleich noch mal' } : in_(1, Math.min(l0, 1), f);
    if (tagStr(t) === KLAUSUR) return { l: l0 + 1, f: 0, due: sechs(t, 1), txt: 'sitzt für die Klausur' };
    if (x.r === 'g' && dueOf(i) > t) return l0 > 1 ? { l: l0, f, due: x.due, txt: 'bleibt wie geplant' } : in_(f >= 3 ? 1 : 3, l0, f);
    if (!l0) return in_(f >= 3 ? 1 : f ? 2 : 3, 1, f);
    if (f >= 3) return in_(3, 1, 0);
    if (l0 === 1) return tage(1, 2);
    return tage(l0 === 2 ? 2 : 4, l0 + 1);
  }
  function baue(alle) {
    frei = !!alle; auf = false;
    let l = pool().filter((i) => alle || faellig(i));
    if (S.set.mix) { misch(l); const W = { b: 0, o: 1 }; l.sort((a, b) => (W[st(a)] ?? 2) - (W[st(b)] ?? 2)); }
    else l.sort((a, b) => TI[C[a][2]] - TI[C[b][2]] || CARDS.indexOf(C[a]) - CARDS.indexOf(C[b]));
    q = l; cur = q.shift() || '';
  }
  function bewerte(r) {
    if (!cur || !auf) return; last = { id: cur, alt: S.c[cur] || null, q: [...q] };
    const { pos, txt, ...neu } = plan(cur, r);
    S.c[cur] = { r, n: (S.c[cur] ? S.c[cur].n : 0) + 1, at: Date.now(), ...neu };
    if (pos) q.splice(Math.min(pos, q.length), 0, cur);
    const ord = (i) => TI[C[i][2]] * 1e4 + CARDS.indexOf(C[i]);
    if (!frei) pool().forEach((i) => {
      if (!S.c[i] || i === last.id || q.includes(i) || !faellig(i)) return;
      if (S.set.mix) return q.splice(Math.min(2, q.length), 0, i);
      const j = q.findIndex((x) => ord(x) > ord(i)); q.splice(j < 0 ? q.length : j, 0, i); /* nach Thema einsortieren */
    });
    cur = q.shift() || ''; auf = false; save(); zeigKarte();
  }
  function rueck() {
    if (!last) return; edit = false;
    if (last.del) { S.x[last.id] = { at: Date.now() }; q = last.q; cur = last.id; auf = last.auf; last = null; save(); zeigKarte(); return; }
    if (last.alt) S.c[last.id] = last.alt; else delete S.c[last.id];
    q = last.q; cur = last.id; auf = true; last = null; save(); zeigKarte();
  }
  function wann(t) {
    const d = new Date(t), u = d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }), h = tagStr(Date.now());
    return tagStr(t) === h ? `um ${u} Uhr` : tagStr(t) === tagStr(sechs(Date.now(), 1)) ? `morgen ab ${u} Uhr` : `am ${d.toLocaleDateString('de-DE', { day: 'numeric', month: 'numeric' })}`;
  }
  setInterval(() => { if (view === 'karten' && !cur && !edit && pool().some(faellig)) { baue(); zeigKarte(); } }, 30000);
  const FLAG = { L: '<span class="tag luecke" title="Nicht in Folien oder RE-Tutor-Paket. Mit WBT abgleichen.">Lücke</span>', A: '<span class="tag">Altklausur</span>', '': '' };
  function zeigKarte() {
    const p = pool(), z = p.filter((i) => st(i) === 'g').length, sl = $('.tabs') ? $('.tabs').scrollLeft : 0, c = karte(cur);
    const themen = TOPICS.filter(([i]) => stapel().some((k) => k[2] === i));
    let k;
    const nx = p.map(dueOf).filter((t) => t > Date.now()).sort((a, b) => a - b), jetzt = p.filter((i) => S.c[i] && faellig(i)).length;
    if (!c) k = `<div class="karte"><h2>${frei ? 'Runde geschafft.' : 'Gerade ist nichts dran.'}</h2>${nx.length ? `<p>Die nächste Karte kommt ${wann(nx[0])}.</p>` : ''}</div><div class="knopf"><button class="main" id="nochmal" type="button">Trotzdem alle durchgehen</button></div>`;
    else if (edit) k = `<form class="karte ed" id="edf"><div class="oben"><span>Karte bearbeiten</span><span>${esc(TN[c[2]])}</span></div><label>Frage<textarea id="eq" rows="3">${esc(c[3])}</textarea></label><label>Antwort<textarea id="ea" rows="9">${esc(c[4])}</textarea></label><label>Rand-Info / Zusatz (gelbes Feld, freiwillig)<textarea id="ez" rows="2">${esc(c[5])}</textarea></label><label>Eselsbrücke (rosa Feld, freiwillig)<textarea id="ee" rows="2">${esc(c[8])}</textarea></label><p class="soft">**Wort** markiert etwas farbig. Eine Zeile mit „- “ am Anfang wird ein Aufzählungspunkt.</p><p id="emsg" role="alert"></p></form><div class="knopf drei"><button class="main" id="esave" type="button">Speichern</button><button id="eab" type="button">Abbrechen</button><button id="eorig" type="button" ${geaendert(cur) ? '' : 'disabled'}>Original<small>zurückholen</small></button></div>`;
    else k = `<article class="karte ${auf ? 'auf' : ''}"><div class="oben"><span>${esc(TN[c[2]])}${FLAG[c[7]] || ''}${geaendert(cur) ? '<span class="tag">bearbeitet</span>' : ''}</span><span>${{ b: 'zuletzt nicht gewusst', o: 'zuletzt teilweise', g: 'zuletzt gewusst', '': 'neu' }[st(cur)]} · noch ${q.length + 1}</span></div><div class="frage">${fmt(c[3])}</div>${auf ? `<div class="ans">${fmt(c[4])}${c[5] ? `<p class="extra">${inl(c[5])}</p>` : ''}${c[8] ? `<p class="esel"><b>Eselsbrücke:</b> ${inl(c[8])}</p>` : '<p><button type="button" id="kesel" class="klein">+ Eselsbrücke</button></p>'}<span class="src">Quelle: ${esc(c[6])}</span></div>` : ''}</article>` +
      (auf ? '<div class="knopf drei"><button class="b" data-r="b" type="button">Nicht gewusst<small>' + plan(cur, 'b').txt + '</small></button><button class="o" data-r="o" type="button">Teilweise<small>' + plan(cur, 'o').txt + '</small></button><button class="g" data-r="g" type="button">Gewusst<small>' + plan(cur, 'g').txt + '</small></button></div>' : '<div class="knopf"><button class="main" id="dreh" type="button">Antwort zeigen</button></div>');
    $('#karten').innerHTML = `<div class="chips stapel" role="group" aria-label="Stapel wählen">${Object.entries(STACK).map(([i, n]) => `<button type="button" data-s="${i}" aria-pressed="${S.set.stack === i}">${n} <span class="soft">${deck().filter((c) => c[1] === i).length}</span></button>`).join('')}</div>
      <p><b>${z} von ${p.length} Karten gewusst${jetzt ? `, ${jetzt} zum Wiederholen dran` : ''}.</b> Antwort erst im Kopf oder auf Papier, dann umdrehen.</p>
      <div><div class="tabs" role="group" aria-label="Thema wählen">${[['', 'Alle'], ...themen].map(([i, n]) => `<button type="button" data-t="${i}" aria-pressed="${thema === i}">${esc(n)}</button>`).join('')}</div><div class="kasten">${k}</div></div>
      <div class="row sp"><div class="row"><label class="sw"><input type="checkbox" id="mix" ${S.set.mix ? 'checked' : ''}>Mischen (sonst nach Thema)</label><button id="kneu" type="button">+ Neue Karte</button></div><div class="row">${c && !edit ? '<button id="kedit" type="button">Bearbeiten</button><button id="kdel" type="button">Löschen</button>' : ''}<button id="undo" type="button" ${last ? '' : 'disabled'} title="Cmd+Z / Strg+Z">${last && last.del ? 'Löschen rückgängig' : 'Rückgängig'} <span class="soft">⌘Z</span></button></div></div>${last && last.del ? '<p class="soft" role="status">Karte gelöscht. Wiederherstellen geht mit ⌘Z oder unter „Lernstand“.</p>' : ''}`;
    $('.tabs').scrollLeft = sl; bindKarte();
    $$('[data-s]').forEach((b) => b.addEventListener('click', () => { S.set.stack = b.dataset.s; thema = ''; edit = false; last = null; save(); baue(); zeigKarte(); }));
    $$('[data-t]').forEach((b) => b.addEventListener('click', () => { thema = b.dataset.t; edit = false; last = null; baue(); zeigKarte(); }));
    $$('[data-r]').forEach((b) => b.addEventListener('click', () => bewerte(b.dataset.r)));
    const dreh = () => { auf = true; zeigKarte(); const g = $('[data-r=g]'); if (g) g.focus({ preventScroll: true }); };
    if ($('#dreh')) { $('#dreh').addEventListener('click', dreh); $('.karte').addEventListener('click', dreh); $('.karte').style.cursor = 'pointer'; }
    if ($('#nochmal')) $('#nochmal').addEventListener('click', () => { baue(true); zeigKarte(); });
    $('#mix').addEventListener('change', (e) => { S.set.mix = e.target.checked; save(); edit = false; last = null; baue(); zeigKarte(); });
    $('#undo').addEventListener('click', rueck);
  }
  function bindKarte() {
    $('#kneu').addEventListener('click', () => { geh('stand'); neuForm(S.set.stack + '|' + thema, 1); });
    if ($('#kedit')) $('#kedit').addEventListener('click', () => { edit = true; zeigKarte(); $('#eq').focus(); });
    if ($('#kesel')) $('#kesel').addEventListener('click', (e) => { e.stopPropagation(); edit = true; zeigKarte(); $('#ee').focus(); });
    if ($('#kdel')) $('#kdel').addEventListener('click', () => { last = { id: cur, del: true, q: [...q], auf }; S.x[cur] = { del: 1, at: Date.now() }; cur = q.shift() || ''; auf = false; save(); zeigKarte(); });
    if (!edit) return;
    const zu = () => { edit = false; zeigKarte(); };
    $('#edf').addEventListener('submit', (e) => e.preventDefault());
    $('#eab').addEventListener('click', zu);
    $('#eorig').addEventListener('click', () => { const n = (S.e[cur] || {}).n; S.e[cur] = n ? { n, at: Date.now() } : { at: Date.now() }; save(); zu(); });
    $('#esave').addEventListener('click', () => {
      const [a, b, z, n] = ['#eq', '#ea', '#ez', '#ee'].map((x) => $(x).value.trim());
      if (!a || !b) { $('#emsg').textContent = 'Frage und Antwort dürfen nicht leer sein.'; return; }
      speichere(cur, a, b, z, n); zu();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (edit || view !== 'karten' || /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    if ((e.metaKey || e.ctrlKey) && !e.shiftKey && e.key.toLowerCase() === 'z') { if (last) { e.preventDefault(); rueck(); } return; }
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const r = { 1: 'b', 2: 'o', 3: 'g' }[e.key];
    if (r && auf) { e.preventDefault(); bewerte(r); } else if ((e.key === ' ' || e.key === 'Enter') && !auf && cur && e.target === document.body) { e.preventDefault(); auf = true; zeigKarte(); }
  });

  /* ---------- Aufgaben (UC, BPMN, ET) ---------- */
  const ART = { uc: 'Use Case aus Text', uf: 'UC-Fehler finden', bp: 'BPMN aus Text', et: 'Entscheidungstabelle' };
  let art = 'uc', aid = '';
  const T = Object.fromEntries(TASKS.map((t) => [t.id, t]));
  const ok = (id) => ((S.t[id] || {}).c || {});
  function zeigAufg() {
    const el = $('#aufgaben');
    const arts = Object.keys(ART).filter((a) => TASKS.some((t) => t.a === a));
    if (!arts.length) { el.innerHTML = '<div class="panel"><h2>Aufgaben-Trainer</h2><p>Use-Case-, BPMN- und Entscheidungstabellen-Aufgaben kommen in den nächsten Ständen.</p></div>'; return; }
    if (!arts.includes(art)) art = arts[0];
    const t = T[aid];
    if (!t) {
      el.innerHTML = `<div class="chips" role="group" aria-label="Aufgabenart">${arts.map((a) => `<button type="button" data-a="${a}" aria-pressed="${art === a}">${ART[a]}</button>`).join('')}</div>
        <div class="liste">${TASKS.filter((x) => x.a === art).map((x) => { const n = Object.values(ok(x.id)).filter(Boolean).length, m = x.check.length; return `<button type="button" data-id="${x.id}"><span><b>${esc(x.t)}</b><br><span class="soft">${esc(x.k || '')}</span></span><span>${S.t[x.id] ? `${n}/${m} ✓` : 'neu'}</span></button>`; }).join('')}</div>`;
      $$('[data-a]').forEach((b) => b.addEventListener('click', () => { art = b.dataset.a; zeigAufg(); }));
      $$('[data-id]').forEach((b) => b.addEventListener('click', () => { aid = b.dataset.id; S.t[aid] = S.t[aid] || { c: {}, open: false }; save(); zeigAufg(); window.scrollTo(0, 0); }));
      return;
    }
    const s = S.t[aid], c = s.c || {};
    el.innerHTML = `<div class="row"><button id="zur" type="button">← Alle Aufgaben</button><span class="soft">${ART[t.a]}</span></div>
      <article class="panel aufg"><h2>${esc(t.t)}</h2><div class="q">${fmt(t.q)}</div>
      <p class="soft">Erst auf Papier lösen (wie in der Klausur). Dann Musterlösung aufdecken und mit der Checkliste selbst korrigieren.</p>
      ${s.open ? `<div class="step"><h3>Musterlösung</h3>${t.sol}</div>${t.hint ? `<p class="extra">${inl(t.hint)}</p>` : ''}
      <div class="step"><h3>Selbstkorrektur nach Bächles Regeln</h3><div class="check">${t.check.map((x, i) => `<label class="sw"><input type="checkbox" data-c="${i}" ${c[i] ? 'checked' : ''}><span>${inl(x)}</span></label>`).join('')}</div>
      <p><b>${Object.values(c).filter(Boolean).length} von ${t.check.length}</b> Punkten erfüllt.</p></div>` : '<button class="main" id="zeig" type="button">Musterlösung zeigen</button>'}</article>`;
    $('#zur').addEventListener('click', () => { aid = ''; zeigAufg(); });
    if ($('#zeig')) $('#zeig').addEventListener('click', () => { s.open = true; s.at = Date.now(); save(); zeigAufg(); });
    $$('[data-c]').forEach((b) => b.addEventListener('change', () => { c[b.dataset.c] = b.checked; s.c = c; s.at = Date.now(); save(); zeigAufg(); }));
  }

  /* ---------- Lernstand ---------- */
  const enc = (o) => btoa(unescape(encodeURIComponent(JSON.stringify(o))));
  const dec = (s) => JSON.parse(decodeURIComponent(escape(atob(s.trim()))));
  /* ---------- Kartenübersicht (aus dem Lernstand) ---------- */
  let ueb = null, uedit = '';
  function speichere(id, a, b, z, n) {
    const o = C[id]; S.e[id] = a === o[3] && b === o[4] && z === o[5] ? { at: Date.now() } : { q: a, a: b, z, at: Date.now() };
    if (n) S.e[id].n = n; save();
  }
  let such = '';
  const norm = (x) => String(x || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\*\*/g, '');
  function zeigUeb() {
    const [s, t] = ueb, alle = s === '*';
    $('#stand').innerHTML = `<div class="row sp"><button type="button" id="uzur">‹ Zurück zum Lernstand</button></div>
      <div class="row sp"><h2>${alle ? 'Karten suchen' : esc(STACK[s]) + (t ? ' · ' + esc(TN[t]) : '')}</h2><button type="button" class="main" data-neu="${alle ? 'w' : s}|${t || ''}">+ Neue Karte</button></div>
      <input type="search" id="such" class="such" placeholder="${alle ? 'In allen Karten suchen (Frage, Antwort, Zusatz, Eselsbrücke)' : 'In diesen Karten suchen'}" aria-label="Karten durchsuchen" value="${esc(such)}" autocomplete="off">
      <div id="ul"></div>`;
    $('#uzur').addEventListener('click', () => { ueb = null; uedit = ''; such = ''; zeigStand(); window.scrollTo(0, 0); });
    $('#such').addEventListener('input', (e) => { such = e.target.value; uedit = ''; liste(); });
    $$('[data-neu]').forEach((b) => b.addEventListener('click', () => neuForm(b.dataset.neu)));
    liste();
  }
  function liste() {
    const [s, t] = ueb, alle = s === '*', w = norm(such).split(/\s+/).filter(Boolean);
    const passt = (c) => { const k = karte(c[0]), h = norm([k[3], k[4], k[5], k[8]].join(' ')); return w.every((x) => h.includes(x)); };
    const L = deck().filter((c) => (alle || c[1] === s) && (!t || c[2] === t) && passt(c)).sort((x, y) => TI[x[2]] - TI[y[2]] || (x[1] === y[1] ? 0 : x[1] === 'b' ? -1 : 1) || CARDS.indexOf(x) - CARDS.indexOf(y));
    const ST = { b: ['b', 'nicht gewusst'], o: ['o', 'teilweise'], g: ['g', 'gewusst'], '': ['', 'neu'] };
    const item = (id) => {
      const c = karte(id), [k, txt] = ST[st(id)];
      if (uedit === id) return `<form class="karte ed" data-f="${id}"><div class="oben"><span>Karte bearbeiten</span><span>${esc(TN[c[2]])}</span></div><label>Frage<textarea name="q" rows="3">${esc(c[3])}</textarea></label><label>Antwort<textarea name="a" rows="8">${esc(c[4])}</textarea></label><label>Rand-Info / Zusatz (gelbes Feld, freiwillig)<textarea name="z" rows="2">${esc(c[5])}</textarea></label><label>Eselsbrücke (rosa Feld, freiwillig)<textarea name="n" rows="2">${esc(c[8])}</textarea></label><p class="soft">**Wort** markiert etwas farbig. Eine Zeile mit „- “ am Anfang wird ein Aufzählungspunkt.</p><p class="emsg" role="alert"></p><div class="row"><button class="main" type="button" data-us="${id}">Speichern</button><button type="button" data-ua>Abbrechen</button>${geaendert(id) ? `<button type="button" data-uo="${id}">Original zurückholen</button>` : ''}</div></form>`;
      return `<details class="uk"><summary><span class="dot ${k}" title="${txt}"></span><span class="uq">${inl(c[3].split('\n')[0])}${alle ? `<span class="tag${c[1] === 'b' ? '' : ' w-t'}">${c[1] === 'b' ? 'BSDS' : 'Weitere'}</span>` : ''}${FLAG[c[7]] || ''}${geaendert(id) ? '<span class="tag">bearbeitet</span>' : ''}${c[8] ? '<span class="tag esel-t">Eselsbrücke</span>' : ''}</span></summary><div class="ans">${c[3].includes('\n') ? `<div class="frage">${fmt(c[3])}</div>` : ''}${fmt(c[4])}${c[5] ? `<p class="extra">${inl(c[5])}</p>` : ''}${c[8] ? `<p class="esel"><b>Eselsbrücke:</b> ${inl(c[8])}</p>` : ''}<span class="src">${esc(TN[c[2]])} · ${txt} · Quelle: ${esc(c[6])}</span><div class="row"><button type="button" data-ub="${id}">Bearbeiten</button><button type="button" data-ud="${id}">Löschen</button></div></div></details>`;
    };
    const leerS = alle && !w.length;
    const info = leerS ? 'Tippe einen Begriff ein, z. B. „Extension Point“ oder „Wasserfall“. Gesucht wird in beiden Stapeln.' : `${L.length} ${L.length === 1 ? 'Karte' : 'Karten'}${w.length ? ' gefunden' : ''}. Antippen zeigt die Antwort. Gelöschte Karten holst du unten im Lernstand zurück.`;
    $('#ul').innerHTML = `<p class="soft" role="status">${info}</p>` + (leerS ? '' : `<div class="uliste">${L.map((c, n) => (!t && (n === 0 || L[n - 1][2] !== c[2]) ? `<h3 class="uthema">${esc(TN[c[2]])} <span class="soft">${L.filter((x) => x[2] === c[2]).length}</span></h3>` : '') + item(c[0])).join('') || (w.length ? '<p>Nichts gefunden.</p>' : '<p>Keine Karten.</p>')}</div>`);
    if (w.length && L.length <= 3) $$('#ul details').forEach((d) => { d.open = true; });
    $$('[data-ub]').forEach((b) => b.addEventListener('click', () => { uedit = b.dataset.ub; liste(); const f = $(`[data-f="${uedit}"]`); if (f) { f.scrollIntoView({ block: 'center' }); f.querySelector('textarea').focus(); } }));
    $$('[data-ud]').forEach((b) => b.addEventListener('click', () => { const id = b.dataset.ud; S.x[id] = { del: 1, at: Date.now() }; last = null; if (cur === id) cur = ''; save(); baue(); liste(); }));
    $$('[data-ua]').forEach((b) => b.addEventListener('click', () => { uedit = ''; liste(); }));
    $$('[data-uo]').forEach((b) => b.addEventListener('click', () => { const id = b.dataset.uo, n = (S.e[id] || {}).n; S.e[id] = n ? { n, at: Date.now() } : { at: Date.now() }; save(); uedit = ''; liste(); }));
    $$('[data-us]').forEach((b) => b.addEventListener('click', () => {
      const id = b.dataset.us, f = $(`[data-f="${id}"]`), v = (k) => f.elements[k].value.trim();
      if (!v('q') || !v('a')) { f.querySelector('.emsg').textContent = 'Frage und Antwort dürfen nicht leer sein.'; return; }
      speichere(id, v('q'), v('a'), v('z'), v('n')); uedit = ''; liste();
    }));
    $$('#ul form').forEach((f) => f.addEventListener('submit', (e) => e.preventDefault()));
  }

  function neuForm(v, von) {
    const [s0, t0] = v.split('|'), zur = ueb;
    $('#stand').innerHTML = `<div class="row sp"><button type="button" id="nzur">‹ Zurück</button></div>
      <form class="karte ed" id="nf"><div class="oben"><span>Neue Karte</span></div>
      <label>Stapel<select name="s">${Object.entries(STACK).map(([i, n]) => `<option value="${i}" ${i === s0 ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label>
      <label>Thema / Kategorie<select name="t">${TOPICS.map(([i, n]) => `<option value="${i}" ${i === t0 ? 'selected' : ''}>${esc(n)}</option>`).join('')}<option value="+">+ Neue Kategorie …</option></select></label>
      <label id="nkl" hidden>Name der neuen Kategorie<input name="k" type="text" class="such" placeholder="z. B. Meine Begriffe"></label>
      <label>Frage<textarea name="q" rows="3"></textarea></label><label>Antwort<textarea name="a" rows="8"></textarea></label>
      <label>Rand-Info / Zusatz (gelbes Feld, freiwillig)<textarea name="z" rows="2"></textarea></label><label>Eselsbrücke (rosa Feld, freiwillig)<textarea name="n" rows="2"></textarea></label>
      <p class="soft">**Wort** markiert etwas farbig. Eine Zeile mit „- “ am Anfang wird ein Aufzählungspunkt. Die Karte kommt als „neu“ in den gewählten Stapel.</p><p class="emsg" role="alert"></p>
      <div class="row"><button class="main" type="submit">Karte speichern</button><button type="button" id="nab">Abbrechen</button></div></form>`;
    const back = () => { if (von) return geh('karten'); ueb = zur; uedit = ''; zeigStand(); window.scrollTo(0, 0); };
    $('#nzur').addEventListener('click', back); $('#nab').addEventListener('click', back);
    const f = $('#nf'); f.elements.q.focus();
    f.elements.t.addEventListener('change', () => { $('#nkl').hidden = f.elements.t.value !== '+'; if (f.elements.t.value === '+') f.elements.k.focus(); });
    f.addEventListener('submit', (e) => {
      e.preventDefault(); const g = (k) => f.elements[k].value.trim();
      if (!g('q') || !g('a')) { f.querySelector('.emsg').textContent = 'Frage und Antwort dürfen nicht leer sein.'; return; }
      let t = g('t');
      if (t === '+') {
        const nm = g('k'); if (!nm) { f.querySelector('.emsg').textContent = 'Bitte einen Namen für die neue Kategorie eingeben.'; return; }
        const da = TOPICS.find(([, n]) => n.toLowerCase() === nm.toLowerCase());
        if (da) t = da[0]; else { t = 'k' + Date.now().toString(36); S.k[t] = nm; kat(t, nm); }
      }
      const id = 'e' + Date.now().toString(36); S.n[id] = { s: g('s'), t, q: g('q'), a: g('a'), at: Date.now() }; eigen(id, S.n[id]);
      if (g('z') || g('n')) { S.e[id] = { at: Date.now() }; if (g('z')) Object.assign(S.e[id], { q: g('q'), a: g('a'), z: g('z') }); if (g('n')) S.e[id].n = g('n'); }
      save(); baue(); if (von) { geh('karten'); return; } ueb = [g('s'), t]; such = ''; uedit = ''; zeigUeb(); window.scrollTo(0, 0);
      const m = document.createElement('p'); m.className = 'ok-msg'; m.setAttribute('role', 'status'); m.textContent = 'Karte gespeichert. Sie steht unten im Thema.'; $('#ul').prepend(m);
    });
  }

  function zeigStand() {
    if (ueb) return zeigUeb();
    const D = deck(), W2 = CARDS.filter((c) => weg(c[0]));
    const z = (l, r) => l.filter((c) => st(c[0]) === r).length;
    const reihe = (n, l, k) => `<button type="button" class="th" data-ue="${k}" title="Karten ansehen"><span>${esc(n)} <span class="soft">›</span></span><div class="bar">${['g', 'o', 'b'].map((r) => `<span class="${r}" style="width:${z(l, r) / (l.length || 1) * 100}%"></span>`).join('')}</div><span class="soft">${z(l, 'g')} von ${l.length}</span></button>`;
    const tage = Math.max(0, Math.ceil((KLMORGEN - Date.now()) / 864e5));
    $('#stand').innerHTML = `<div><p class="gross num">${z(D, 'g')} von ${D.length} Karten gewusst</p><p class="soft">Klausur am 21.12.2026, ca. 15 Uhr${tage ? ` · noch ${tage} ${tage === 1 ? 'Tag' : 'Tage'}` : ''}. Grün = gewusst, gelb = teilweise, rot = nicht gewusst.</p></div>
      <div class="row such-row"><input type="search" id="such0" class="such" placeholder="Karten suchen (Frage, Antwort, Zusatz, Eselsbrücke)" aria-label="Karten suchen" autocomplete="off"><button type="button" class="main" data-neu="w|">+ Neue Karte</button></div>
      <p class="soft">Tippe auf ein Thema, um alle Karten darin zu sehen, zu bearbeiten oder zu löschen.</p>
      ${Object.entries(STACK).map(([s, n]) => `<div><div class="row sp"><h2>${n}</h2><button type="button" data-ue="${s}|">Alle ${D.filter((c) => c[1] === s).length} Karten ansehen</button></div>${TOPICS.filter(([i]) => D.some((c) => c[1] === s && c[2] === i)).map(([i, tn]) => reihe(tn, D.filter((c) => c[1] === s && c[2] === i), s + '|' + i)).join('')}</div>`).join('')}
      <div class="panel"><h2>Auf ein anderes Gerät mitnehmen</h2><p>Der Lernstand liegt nur in diesem Browser. Code hier kopieren und auf dem anderen Gerät einfügen. Pro Karte zählt der neuere Stand. Bearbeitete und gelöschte Karten und Eselsbrücken kommen mit.</p><textarea id="code" rows="3" aria-label="Code für den Lernstand" placeholder="Code hier einfügen"></textarea><div class="row"><button class="main" id="copy" type="button">Meinen Code kopieren</button><button id="paste" type="button" style="background:var(--bg)">Eingefügten Code übernehmen</button></div><p class="soft" id="cmsg" role="status"></p></div>
      ${W2.length ? `<div><h2>Gelöschte Karten</h2><div class="liste">${W2.map((c) => `<button type="button" data-w="${c[0]}"><span>${esc(karte(c[0])[3])}</span><span>Wiederherstellen</span></button>`).join('')}</div></div>` : ''}
      <div class="row"><button id="reset" type="button">Lernstand zurücksetzen</button><span class="soft">Bearbeitete und gelöschte Karten bleiben, wie sie sind.</span></div>`;
    $$('[data-w]').forEach((b) => b.addEventListener('click', () => { S.x[b.dataset.w] = { at: Date.now() }; last = null; save(); baue(); zeigStand(); }));
    $$('[data-ue]').forEach((b) => b.addEventListener('click', () => { ueb = b.dataset.ue.split('|'); uedit = ''; such = ''; zeigUeb(); window.scrollTo(0, 0); }));
    $$('[data-neu]').forEach((b) => b.addEventListener('click', () => neuForm(b.dataset.neu)));
    $('#such0').addEventListener('input', (e) => { such = e.target.value; ueb = ['*', '']; uedit = ''; zeigUeb(); const i = $('#such'); i.focus(); i.setSelectionRange(such.length, such.length); });
    const msg = (t) => { $('#cmsg').textContent = t; };
    $('#copy').addEventListener('click', async () => { const c = enc({ c: S.c, t: S.t, e: S.e, x: S.x, n: S.n, k: S.k }); $('#code').value = c; $('#code').select(); try { await navigator.clipboard.writeText(c); msg('Kopiert.'); } catch (e) { msg('Der Code steht im Feld. Bitte von Hand kopieren.'); } });
    $('#paste').addEventListener('click', () => {
      try {
        const x = dec($('#code').value); if (!x.c) throw 0; let n = 0;
        Object.entries(x.k || {}).forEach(([i, v]) => { if (v && !S.k[i]) { S.k[i] = v; kat(i, v); } });
        Object.entries(x.n || {}).forEach(([i, v]) => { if (v && !S.n[i]) { S.n[i] = v; eigen(i, v); n++; } });
        ['c', 't', 'e', 'x'].forEach((k) => Object.entries(x[k] || {}).forEach(([i, v]) => { if (v && (+v.at || 0) > ((S[k][i] || {}).at || 0) && (k === 't' ? T[i] : C[i])) { S[k][i] = v; n++; } }));
        last = null; edit = false; save(); baue(); zeigStand(); msg(`Übernommen: ${n} neuere Einträge.`);
      } catch (e) { msg('Das ist kein gültiger Code. Bitte noch mal vollständig kopieren.'); }
    });
    $('#reset').addEventListener('click', (e) => { const b = e.currentTarget; if (!b.dataset.s) { b.dataset.s = 1; b.textContent = 'Wirklich zurücksetzen?'; b.className = 'b'; return; } S = { ...leer(), e: S.e, x: S.x, set: S.set }; last = null; save(); baue(); zeigStand(); });
  }

  baue(); geh(location.hash.slice(1), true);
})();
