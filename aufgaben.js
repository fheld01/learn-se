/* Aufgaben-Trainer: Use Case aus Text (uc), UC-Fehler finden (uf), BPMN aus Text (bp), Entscheidungstabelle (et).
   Aufgabe: { id, a, t (Titel), k (Kurzinfo), q (Aufgabentext, Auszeichnung wie Karten), sol (HTML), hint, check: [] }
   UC-Schablone in der Folienfassung (Nachbedingung Erfolg/Fehlschlag, Beschreibung), Regeln aus dem RE-Tutor-Paket. */
(function (root) {
  'use strict';
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const ende = (s) => esc(s).replace('und der UC wird beendet.', '<mark>und der UC wird beendet.</mark>');

  /* UC in Bächles Schablone darstellen */
  function uc(u) {
    const liste = (l) => (l && l.length ? l.map((z) => `<div class="ein">${ende(z)}</div>`).join('') : '<div class="ein">Keine.</div>');
    return `<div class="uc">
      <div><b>1. Use Case:</b> ${esc(u.name)}</div>
      <div><b>2. Ziel:</b> ${esc(u.ziel)}</div>
      <div><b>3. Vorbedingung:</b> ${esc(u.vor)}</div>
      <div><b>4. Nachbedingung Erfolg:</b> ${esc(u.erf)}</div>
      <div><b>5. Nachbedingung Fehlschlag:</b> ${esc(u.fehl)}</div>
      <div><b>6. Akteure:</b> ${esc(u.akt)}</div>
      <div><b>7. Auslösendes Ereignis:</b> ${esc(u.ae)}</div>
      <div><b>8. Beschreibung:</b></div>${u.ab.map((z, i) => `<div class="ein">${i + 1} ${ende(z)}</div>`).join('')}
      <div><b>Erweiterungen:</b></div>${liste(u.erw)}
      <div><b>Alternativen:</b></div>${liste(u.alt)}</div>`;
  }
  const bp = (m) => `<div class="fig">${root.BPMN.render(m)}</div>`;
  const ul = (l) => `<ul>${l.map((x) => `<li>${x}</li>`).join('')}</ul>`;

  /* Allgemeine Selbstkorrektur nach Bächles Regeln */
  const UC_CHECK = [
    'Alle Felder in der Reihenfolge der Folie: Use Case, Ziel, Vorbedingung, Nachbedingung Erfolg, Nachbedingung Fehlschlag, Akteure, Auslösendes Ereignis, Beschreibung, Erweiterungen, Alternativen',
    'Name hat **2–3 Wörter** und sagt, **was getan wird** (Objekt + Verb)',
    '**Vorbedingung ist ein Zustand**, keine Handlung (oder „–“, wenn der Text keine hergibt)',
    'Nachbedingung Erfolg und Fehlschlag als **erreichter Zustand im Passiv** („… wurde angelegt“), kein „keiner“',
    '**SuD ist kein Akteur**; Akteure mit **primär:** / **sekundär:** angegeben',
    '**Auslösendes Ereignis** ist ein Geschehen **vor** Schritt 1 und **nicht identisch** mit Schritt 1',
    'Jeder Schritt: **wer handelt** ist klar (Subjekt–Verb–Objekt), aus Sicht des Akteurs, **signifikanter Zwischenschritt**, keine Bedien-Mikroschritte, keine UI- oder Technikdetails',
    '**Validieren statt prüfen**; **kein Wenn/Ansonsten** in der Beschreibung (Hauptablauf)',
    '**Keine technischen Fehler** modelliert (Server, Netz, Drucker defekt), nur fachliche',
    '**Erweiterungen ergänzen**, **Alternativen ersetzen** die referenzierte Aktivität; beide Rubriken getrennt',
    'Nummerierung **1a, 1b, 2a …** (keine 2.1), Verweise zeigen auf **vorhandene** Schritte',
    'Jede Variante: **Bedingung, Doppelpunkt, Aktivität**',
    'Beendet eine Variante den UC, endet der Satz exakt mit „**und der UC wird beendet.**“; sonst ist die Fortsetzung klar'
  ];
  const BP_CHECK = [
    'Startereignis (dünner Kreis), beschriftet mit **„AE: …“**',
    'Jede Aufgabe = ein Schritt des UC, **Schrittnummer UND Text im Kästchen** (Bächles Anmerkung)',
    '**Kein Pool / keine Swimlanes**, wenn nicht verlangt',
    'Nach einem validierenden Schritt eine **XOR-Raute mit Frage**, Ausgänge **ja/nein** beschriftet',
    '**Erweiterung**: Zweig mit Zusatzaufgabe und **zusammenführende XOR-Raute** zurück in den Hauptpfad',
    '**Alternative**, die den UC beendet: eigenes **Endereignis** (dicker Kreis), **beschriftet mit dem erreichten Zustand**',
    'Jeder Pfad endet in einem Endereignis, keine losen Pfeile; Schleifen münden in eine **XOR-Zusammenführung**',
    'Parallel mögliche Schritte mit **UND-Gateway** (aufteilen und synchronisieren); referenzierte UCs als **Teilprozess mit +**'
  ];

  const TASKS = [];

  /* ================= Use Case aus Text ================= */
  const U_TICKET = {
    name: 'PUC #001 Ticket im First-Level-Support bearbeiten',
    ziel: 'Das Problem des Kunden ist im First-Level-Support gelöst.',
    vor: 'Ein Ticket mit niedriger Priorität wurde vom Kunden im Ticketsystem angelegt.',
    erf: 'Das Problem des Kunden wurde gelöst und das Ticket wurde geschlossen.',
    fehl: 'Das Ticket wurde an den Second-Level-Support weitergeleitet.',
    akt: 'primär: Mitarbeiter (First-Level-Support); sekundär: Kunde, Wissensdatenbank',
    ae: 'Das Ticketsystem hat das Ticket automatisch dem Mitarbeiter zugewiesen.',
    ab: ['Der Mitarbeiter ruft das Ticket im Ticketsystem auf und analysiert das vom Kunden beschriebene Problem.',
      'Der Mitarbeiter sucht in der Wissensdatenbank nach gleichen oder ähnlichen Problemen und findet einen Lösungsvorschlag.',
      'Der Mitarbeiter kontaktiert den Kunden und teilt ihm den gefundenen Lösungsvorschlag mit.',
      'Der Kunde testet den Lösungsvorschlag und bestätigt, dass das Problem gelöst ist.',
      'Der Mitarbeiter schließt das Ticket im Ticketsystem.'],
    erw: [],
    alt: ['3a In der Wissensdatenbank ist keine Lösung dokumentiert: Der Mitarbeiter leitet das Ticket an den Second-Level-Support weiter und der UC wird beendet.',
      '5a Das Problem wurde mit dem Lösungsvorschlag nicht gelöst: Der Mitarbeiter leitet das Ticket an den Second-Level-Support weiter und der UC wird beendet.']
  };
  const TXT_TICKET = 'Die All-for-You AG (ERP-Outsourcing als SaaS) führt für den Support ein neues **Ticketsystem** ein. Aus einem Gespräch zum **PUC #001 Ticket im First-Level-Support bearbeiten**:\n„Damit ein Mitarbeiter ein Ticket im First-Level-Support bearbeiten kann, muss durch den Kunden im Ticketsystem ein Ticket mit niedriger Priorität angelegt und anschließend automatisch durch das Ticketsystem einem Mitarbeiter zugewiesen worden sein.\nIst das passiert, sieht die Ticketbearbeitung wie folgt aus: Der Mitarbeiter schaut sich das Ticket im Ticketsystem erst einmal an und informiert sich über das vom Kunden beschriebene Problem. Dann sucht der Mitarbeiter nach gleichen/ähnlichen Problemen in der Wissensdatenbank der All-for-You AG. Wenn keine Lösung in der Wissensdatenbank dokumentiert ist, dann schiebt der Mitarbeiter das Ticket zum Second-Level-Support weiter. Damit wäre dann der Fall für ihn erledigt. Hat er aber Erfolg und findet in der Wissensdatenbank einen Lösungsvorschlag, dann nimmt er Kontakt mit dem Kunden auf, um ihm den Lösungsvorschlag mitzuteilen. Der Kunde testet den Lösungsvorschlag und wenn alles klappt, schließt der Mitarbeiter das Ticket. Sollte das Problem beim Kunden mit dem Lösungsvorschlag nicht gelöst werden können, dann schiebt der Mitarbeiter das Ticket zum Second-Level-Support.“';
  TASKS.push({ id: 'U1', a: 'uc', t: 'Ticket im First-Level-Support bearbeiten', k: 'Altklausur WDSx23 (2024), 15 Punkte', q: TXT_TICKET + '\n**Erstellen Sie den Product Use Case mit der UC-Schablone aus der Vorlesung.**',
    sol: uc(U_TICKET), hint: 'Knackpunkt: Der Text nennt Vorbedingung und Auslöser in einem Satz. Zustand „Ticket angelegt“ = Vorbedingung, Geschehen „Ticket zugewiesen“ = Auslösendes Ereignis. Beide „schiebt weiter“-Fälle **ersetzen** einen Schritt → Alternativen, nicht Erweiterungen. Nummer = Schritt, der **ersetzt** wird (wie in Bächles abgehaktem BPMN): keine Lösung nach Suche (2) → statt „mitteilen“ (3) → **3a**; nicht gelöst nach Test (4) → statt „schließen“ (5) → **5a**. Jeder Schritt nennt sein **Ergebnis** (findet …, bestätigt …), der Happy Path nimmt immer den Erfolgsfall an.',
    check: [...UC_CHECK, 'Vorbedingung = Ticket angelegt; Auslöser = Ticket zugewiesen (nicht doppelt)', 'Kein Lösungsvorschlag → **Alternative 3a** mit Weiterleitung und „und der UC wird beendet.“', 'Problem nicht gelöst → **Alternative 5a** mit Weiterleitung und „und der UC wird beendet.“'] });

  const U_REPA = {
    name: 'Reparatur anmelden',
    ziel: 'Für das Fahrzeug des Kunden ist ein Reparaturauftrag mit Termin angelegt.',
    vor: '– (Text nennt keine; mögliche Annahme: Der Serviceberater ist im Werkstattsystem angemeldet.)',
    erf: 'Der Reparaturauftrag wurde angelegt, ein Termin wurde zugewiesen und die Auftragsbestätigung wurde dem Kunden ausgehändigt.',
    fehl: 'Es wurde kein Reparaturauftrag angelegt.',
    akt: 'primär: Serviceberater; sekundär: Netzwerkdrucker',
    ae: 'Ein Kunde ist mit Fahrzeugschein und Fahrzeug am Service-Schalter erschienen.',
    ab: ['Der Serviceberater validiert die Identität und die Stammdaten des Kunden im Werkstattsystem.',
      'Der Serviceberater erfasst das Fahrzeug per Kennzeichen oder FIN.',
      'Das Werkstattsystem validiert die Annahmefähigkeit für den gewünschten Zeitraum anhand der verfügbaren Kapazitäten, Ressourcen und Annahmefenster.',
      'Das Werkstattsystem legt den Reparaturauftrag an und weist einen Termin zu.',
      'Das Werkstattsystem erzeugt die Auftragsbestätigung und sendet sie an den Netzwerkdrucker.',
      'Der Serviceberater händigt dem Kunden die ausgedruckte Auftragsbestätigung aus.'],
    erw: ['3a Pflichtangaben (z. B. Kontakt, Fahrzeugtyp, Fehlerbeschreibung) fehlen: Der Serviceberater erfasst die fehlenden Pflichtangaben nach, danach wird die Validierung fortgesetzt.'],
    alt: ['2a Der Kunde kann nicht identifiziert werden: Der Serviceberater teilt dem Kunden mit, dass keine Anmeldung möglich ist, und der UC wird beendet.',
      '2b Barcode bzw. FIN ist nicht lesbar: Der Serviceberater gibt die Fahrzeugdaten manuell ein.',
      '4a Im gewünschten Zeitraum ist keine Kapazität verfügbar: Der Serviceberater teilt dem Kunden mit, dass keine Anmeldung möglich ist, und der UC wird beendet.',
      '4b Das Fahrzeug liegt außerhalb des Werkstattumfangs: Der Serviceberater teilt dem Kunden mit, dass keine Anmeldung möglich ist, und der UC wird beendet.']
  };
  const TXT_REPA = 'Ein Kunde erscheint am Service-Schalter der Kfz-Werkstatt BäM’s Schrauberbude mit Fahrzeugschein und Fahrzeug.\nDer Serviceberater ruft im **Werkstattsystem** die Funktion „Reparatur anmelden“ auf, prüft die Identität bzw. Stammdaten des Kunden und erfasst anschließend das Fahrzeug (z. B. per Kennzeichen oder FIN). Das System prüft die Annahmefähigkeit für den gewünschten Zeitraum – insbesondere verfügbare Kapazitäten, passende Ressourcen (z. B. Hebebühne, Hochvolt-Spezialist) und Annahmefenster. Ist alles in Ordnung, legt das System einen Reparaturauftrag an, weist eine Annahmezeit bzw. einen Termin zu und erzeugt eine Auftragsbestätigung. Dazu sendet er die Auftragsbestätigungsdaten an den Netzwerkdrucker. Der Serviceberater händigt die Bestätigung als Ausdruck dem Kunden aus.\nTritt beim Erfassen der Fahrzeugdaten ein Problem auf (z. B. Barcode/FIN nicht lesbar), gibt der Serviceberater die Daten manuell ein und führt den Vorgang fort. Fehlen Pflichtangaben (z. B. Kontakt, Fahrzeugtyp, Fehlerbeschreibung), werden diese nacherfasst und die Prüfung wird fortgesetzt. Kann der Kunde nicht identifiziert werden, ist keine Kapazität im gewünschten Zeitraum verfügbar oder liegt das Fahrzeug außerhalb des Werkstattumfangs, wird keine Anmeldung durchgeführt und der Vorgang endet ohne Auftrag.';
  TASKS.push({ id: 'U2', a: 'uc', t: 'Reparatur anmelden', k: 'Altklausur WDSx24 (2025), 15 Punkte', q: TXT_REPA + '\n**Erstellen Sie mit der UC-Schablone aus der Vorlesung den Use Case „Reparatur anmelden“.**',
    sol: uc(U_REPA), hint: 'Nummerierung wie in Bächles abgehaktem BPMN-Beispiel: Die Variante bekommt die Nummer des Schritts, den sie **ersetzt** (Kunde nicht identifiziert → statt Schritt 2 „Fahrzeug erfassen“ → 2a). „Funktion aufrufen“ ist ein Bedien-Mikroschritt und gehört nicht in die Beschreibung. Der Kunde bedient das System nicht selbst; deshalb ist hier nur der Serviceberater primärer Akteur. Nacherfassen und weitermachen **ergänzt** Schritt 3 → Erweiterung.',
    check: [...UC_CHECK, '„Funktion aufrufen“ **nicht** als Schritt', 'FIN nicht lesbar → Alternative (manuelle Eingabe ersetzt Erfassung), UC geht weiter', 'Pflichtangaben fehlen → **Erweiterung** (Nacherfassen, dann weiter)', 'Kunde nicht identifiziert, keine Kapazität, außerhalb Werkstattumfang → je eigene Alternative mit „und der UC wird beendet.“', 'Netzwerkdrucker als sekundärer Akteur, Werkstattsystem nicht als Akteur'] });

  const U_FIT = {
    name: 'PUC 001 Neues Mitglied registrieren',
    ziel: 'Die Person ist als Mitglied mit gültigem Vertrag und Mitgliedskarte registriert.',
    vor: 'Die Person ist noch kein Mitglied des Fitnessstudios.',
    erf: 'Das neue Mitglied wurde registriert, der unterschriebene Vertrag wurde im System vermerkt und die Mitgliedskarte wurde ausgehändigt.',
    fehl: 'Die Registrierung wurde abgebrochen; es wurde kein neues Mitglied angelegt.',
    akt: 'primär: Mitarbeiter des Fitnessstudios; sekundär: keine',
    ae: 'Eine Person möchte neues Mitglied des Fitnessstudios werden.',
    ab: ['Der Mitarbeiter erfasst die Registrierungsdaten des neuen Mitglieds im Mitgliederverwaltungssystem.',
      'Das Mitgliederverwaltungssystem validiert die Registrierungsdaten auf formale Plausibilität und Vollständigkeit.',
      'Der Mitarbeiter wählt den mit dem neuen Mitglied geklärten Mitgliedsvertrag (Basis oder Premium) im System aus.',
      'Das Mitgliederverwaltungssystem druckt den Mitgliedsvertrag zweifach aus.',
      'Der Mitarbeiter vermerkt im System, dass der Vertrag unterschrieben und eine Ausfertigung ausgehändigt wurde.',
      'Das Mitgliederverwaltungssystem beschreibt die Mitgliedskarte mit den Daten des neuen Mitglieds.',
      'Der Mitarbeiter händigt dem neuen Mitglied die Mitgliedskarte aus.'],
    erw: [],
    alt: ['3a Die Registrierungsdaten sind nicht plausibel oder unvollständig: offen (der Text sagt nicht, was dann passiert → beim Auftraggeber erfragen).',
      '5a Die Person unterschreibt den Vertrag nicht: Der Mitarbeiter bricht die Registrierung ab und der UC wird beendet.']
  };
  const TXT_FIT = 'Für ein Fitnessstudio wird ein neues **Mitgliederverwaltungssystem** entwickelt. Eine Funktion soll die Registrierung neuer Mitglieder durch einen Mitarbeiter ermöglichen:\n„Kommt jemand zu uns neu in das Fitnessstudio, dann müssen wir diese Person zuerst im System als neues Mitglied registrieren. Dazu gibt der Mitarbeiter die Registrierungsdaten des neuen Mitgliedes in das Mitgliederverwaltungssystem ein. Das System prüft dann die Daten auf formale Plausibilität, also ob alle erforderlichen Angaben gemacht wurden. Danach klärt der Mitarbeiter mit dem neuen Mitglied, ob er Basis- oder Premiummitglied werden will und wählt den entsprechenden Mitgliedsvertrag im System aus. Dieser Vertrag wird zweimal ausgedruckt und vom Kunden unterschrieben. Eine Kopie bekommt das neue Mitglied, eine bekommen wir. Dies wird im System vermerkt, damit wir wissen, dass der Vertrag vom Mitglied unterschrieben und eine Version ihm auch ausgehändigt wurde. Unterschreibt die Person nicht, weil sie mit dem Vertrag nicht einverstanden ist, dann wird die Registrierung abgebrochen. Ansonsten beschreibt das Mitgliederverwaltungssystem die Mitgliedskarte des neuen Mitglieds mit dessen Daten und der Mitarbeiter händigt diese Karte dem Mitglied aus.“';
  TASKS.push({ id: 'U3', a: 'uc', t: 'Neues Mitglied registrieren', k: 'Altklausur WWIDSx22, 15 Punkte', q: TXT_FIT + '\n**Erstellen Sie den Product Use Case „PUC 001 Neues Mitglied registrieren“.**',
    sol: uc(U_FIT), hint: 'Basis oder Premium ist eine **Auswahl zwischen Alternativen** innerhalb eines Schritts, keine UC-Variante. Was bei unplausiblen Daten passiert, steht nicht im Text: **als offen markieren**, nicht erfinden. Nicht unterschreiben ersetzt Schritt 5 (Vermerk) → Alternative 5a.',
    check: [...UC_CHECK, 'Basis/Premium **nicht** als Alternative modelliert', 'Unplausible Daten als **offen** markiert (nicht erfunden)', 'Nicht unterschrieben → Alternative mit „und der UC wird beendet.“'] });

  const U_BUCH = {
    name: 'Buch ausleihen',
    ziel: 'Das Buch ist an den Benutzer ausgeliehen.',
    vor: 'Der Benutzer ist in der Bibliothek registriert und besitzt einen Ausweis. (Im Text nicht genannt → in der Praxis erfragen.)',
    erf: 'Die Ausleihe wurde mit Rückgabefrist gespeichert.',
    fehl: 'Es wurde keine Ausleihe gespeichert.',
    akt: 'primär: Bibliotheksmitarbeiter; sekundär: keine',
    ae: 'Ein Benutzer legt am Ausleihschalter Ausweis und Buch zur Ausleihe vor.',
    ab: ['Der Bibliotheksmitarbeiter erfasst Ausweis und Buch im Bibliotheksverwaltungssystem.',
      'Das Bibliotheksverwaltungssystem validiert die Ausleihberechtigung des Benutzers und die Ausleihbarkeit des Buchs.',
      'Das Bibliotheksverwaltungssystem speichert die Ausleihe mit Rückgabefrist.'],
    erw: ['3a Der Benutzer wünscht einen Ausleihbeleg: Das Bibliotheksverwaltungssystem druckt den Ausleihbeleg aus.'],
    alt: ['3a Das Benutzerkonto ist gesperrt: Der Bibliotheksmitarbeiter informiert den Benutzer, dass keine Ausleihe möglich ist, und der UC wird beendet.',
      '3b Das Buch ist nicht ausleihbar: offen (im Text nicht beschrieben; vermutlich wie 3a).']
  };
  TASKS.push({ id: 'U4', a: 'uc', t: 'Buch ausleihen', k: 'Funktionstest aus dem RE-Tutor-Paket', q: 'SuD: **Bibliotheksverwaltungssystem**. Der Bibliotheksmitarbeiter erfasst Ausweis und Buch. Das System prüft Ausleihberechtigung und Ausleihbarkeit. Bei gesperrtem Benutzerkonto ist keine Ausleihe möglich. Auf Wunsch erhält der Benutzer einen Ausleihbeleg. Bei erfolgreicher Ausleihe wird die Rückgabefrist gespeichert.\n**Erstellen Sie den Product Use Case „Buch ausleihen“.**',
    sol: uc(U_BUCH), hint: 'Der Ausleihbeleg „auf Wunsch“ **ergänzt** den Ablauf → Erweiterung. Gesperrtes Konto **ersetzt** das Speichern → Alternative. Dieselbe Nummer 3a in beiden Rubriken ist richtig: Buchstaben zählen je Rubrik und Aktivität ab a.',
    check: [...UC_CHECK, 'Ausleihbeleg = **Erweiterung**', 'Gesperrtes Konto = **Alternative** mit „und der UC wird beendet.“', 'Fehlende Vorbedingung erkannt bzw. als Annahme gekennzeichnet'] });

  /* ================= UC-Fehler finden ================= */
  TASKS.push({ id: 'F1', a: 'uf', t: 'Reparatur umbuchen: 5 schwere formale Fehler', k: 'Altklausur WDSx24 (2025), 10 Punkte', q: 'Finden und korrigieren Sie **fünf schwere formale Modellierungsfehler** und begründen Sie jede Korrektur kurz.\nUse Case #007: Reparatur umbuchen\nZiel: Der bestehende Reparaturauftrag ist auf einen neuen Termin geändert.\nVorbedingung: Der Reparaturauftrag des Kunden wurde erfolgreich angelegt.\nNB Erfolg: Reparaturauftrag wurde geändert.\nNB Fehlschlag: Reparaturauftrag wurde nicht geändert.\nAkteure: Kunde (primär), Serviceberater, SuD, Druckdienst.\nAuslösendes Ereignis: Kunde erscheint am Service-Schalter und wünscht eine Terminänderung.\nNormaler Ablauf:\n1. Serviceberater erfragt die Auftragsnummer vom Kunden und öffnet den bestehenden Reparaturauftrag im System.\n2. Serviceberater erfasst den gewünschten neuen Zeitraum.\n3. Kapazität und Ressourcen werden geprüft.\n4. System legt den neuen Termin fest, aktualisiert den Reparaturauftrag (schreibt in Tabelle REPAIR_ORDERS und ruft SP_UPDATE_CAPACITY auf) und sendet die Druckdaten an den Druckdienst.\n5. Druckdienst druckt die geänderte Bestätigung.\n6. Serviceberater händigt den Ausdruck dem Kunden aus.\nErweiterungen:\n1a. Auftragsnummer nicht zur Hand: UC beenden (Fehlschlag).\nAlternativen:\n3a. Keine Kapazität im gewünschten Zeitraum: UC beenden (Fehlschlag).',
    sol: ul(['<b>SuD als Akteur</b> → streichen. Das SuD ist nie Akteur. Akteure: primär: Serviceberater; sekundär: Druckdienst. Der Kunde bedient das System nicht selbst.',
      '<b>Schritt 4 enthält Implementierungsdetails</b> (Tabelle REPAIR_ORDERS, SP_UPDATE_CAPACITY) → fachlich: „Das Werkstattsystem legt den neuen Termin fest und aktualisiert den Reparaturauftrag.“',
      '<b>Schritt 3 im Passiv, ohne Akteur und mit „prüfen“</b> → „Das Werkstattsystem validiert Kapazität und Ressourcen für den gewünschten Zeitraum.“ (Who has the ball, validieren statt prüfen)',
      '<b>1a ist keine Erweiterung</b>: Sie ergänzt nichts, sondern ersetzt den Ablauf und beendet den UC → gehört zu den <b>Alternativen</b>.',
      '<b>Endformulierung falsch</b> („UC beenden (Fehlschlag).“) → Satz muss mit „… und der UC wird beendet.“ enden, z. B. „1a Die Auftragsnummer liegt nicht vor: Der Serviceberater teilt dem Kunden mit, dass keine Umbuchung möglich ist, und der UC wird beendet.“',
      'Außerdem vertretbar: Alternative zu „keine Kapazität“ ersetzt Schritt 4 → <b>4a</b> statt 3a; Varianten ohne fachliche Aktivität (nur „UC beenden“); Schritt 1 enthält zwei Handlungen (erfragen + öffnen); „Normaler Ablauf“ heißt in der Folienfassung „Beschreibung“.']),
    hint: 'Pro Fehler: Fehler benennen + Korrektur + Begründung = 2 Punkte.',
    check: ['SuD als Akteur gefunden', 'Implementierungsdetails in Schritt 4 gefunden', 'Schritt 3: Passiv/kein Akteur/„prüfen“ gefunden', '1a als falsch eingeordnete Erweiterung erkannt', 'Falsche Endformulierung („und der UC wird beendet.“) erkannt', 'Zu jedem Fehler eine konkrete Korrektur geschrieben', 'Zu jedem Fehler eine kurze Begründung geschrieben'] });

  TASKS.push({ id: 'F2', a: 'uf', t: 'Bestellung abschließen: 5 formale Fehler', k: 'Altklausur WDSx23 (2024), 15 Punkte', q: 'Identifizieren Sie **fünf formale Fehler**, korrigieren Sie sie und begründen Sie jede Korrektur.\nUse Case: Bestellung abschließen\nZiel: Der Kunde gibt eine Bestellung erfolgreich auf und erhält eine Bestätigung per E-Mail.\nVorbedingung: Der Kunde ist authentifiziert und hat Produkte im Warenkorb.\nZustand Erfolg: Die Bestellung ist erfolgreich abgeschlossen, und der Kunde erhält eine Bestätigung.\nZustand Fehlschlag: keiner\nAkteure: Kunde, Zahlungssystem, Onlineshop\nAuslösendes Ereignis: Der Kunde klickt auf „Bestellung abschließen“.\nNormaler Ablauf:\n1. Der Kunde klickt auf „Bestellung abschließen“, um den Bestellvorgang zu starten.\n2. Der Kunde gibt Lieferadresse und Rechnungsadresse ein, um die Adressen im System zu speichern.\n3. Der Kunde wählt die Zahlungsart und gibt die Zahlungsinformationen zur Verarbeitung ein.\n4. Das Zahlungssystem verarbeitet die Zahlung und bestätigt diese an den Onlineshop.\n5. Der Onlineshop zeigt dem Kunden eine Bestellbestätigung an und schickt ihm die Bestellbestätigung als E-Mail über den E-Mailserver.\nErweiterungen:\n4a. Der Kunde wird zur zusätzlichen Sicherheitsüberprüfung aufgefordert.\nAlternativen:\n5a. Die Verarbeitung im Zahlungssystem schlug fehl: Der Onlineshop bricht den Bestellprozess unter Angabe des Grundes ab.',
    sol: ul(['<b>Onlineshop (SuD) als Akteur</b> → streichen; Akteure: primär: Kunde; sekundär: Zahlungssystem (ggf. E-Mail-Server).',
      '<b>Auslösendes Ereignis = Schritt 1</b> → redundanten Schritt 1 streichen und neu nummerieren; Trigger fachlich: „Der Kunde möchte die Produkte im Warenkorb bestellen.“',
      '<b>Zustand Fehlschlag „keiner“</b> → es gibt immer einen: „Die Bestellung wurde nicht aufgegeben.“',
      '<b>Zustand Erfolg nicht als erreichter Zustand im Passiv</b> („Kunde erhält“) → „Die Bestellung wurde aufgegeben und die Bestellbestätigung wurde versendet.“',
      '<b>Erweiterung 4a ohne Bedingung und Doppelpunkt</b>, Fortsetzung unklar → „4a Die Zahlung erfordert eine Sicherheitsüberprüfung: Der Kunde bestätigt die Zahlung zusätzlich, danach wird mit Schritt 4 fortgefahren.“',
      '<b>Alternative 5a</b> referenziert den falschen Schritt (Zahlung ist 4, ersetzt wird 5), fehlende Endformulierung → „5a Die Zahlung wurde abgelehnt: Der Onlineshop informiert den Kunden über den Grund und der UC wird beendet.“',
      'Weitere: UI-Details („klickt“), Ziel enthält Technikdetail (E-Mail) und ist kein Zustand; Schritt 5 enthält zwei Handlungen.']),
    hint: '15 Punkte = je Fehler 3 Punkte (finden, korrigieren, begründen).',
    check: ['SuD als Akteur', 'Trigger = Schritt 1 (Redundanz)', 'Fehlschlag „keiner“', 'Erfolgszustand nicht im Passiv', 'Erweiterung 4a ohne Bedingung/Doppelpunkt', 'Alternative 5a: Referenz bzw. Endformulierung', 'Korrektur und Begründung je Fehler'] });

  TASKS.push({ id: 'F3', a: 'uf', t: 'Ausweis scannen: alle Fehler finden', k: 'Funktionstest aus dem RE-Tutor-Paket', q: 'Überprüfen Sie den PUC anhand der Vorlesungsregeln (ohne korrigierte Fassung). SuD: Bibliotheksverwaltungssystem.\nName: Ausweis scannen. Ziel: Barcode wird eingelesen. Vorbedingung: Mitarbeiter scannt Ausweis. Erfolg: System speichert Ausleihe. Fehlschlag: Server ist ausgefallen. Akteure: Mitarbeiter, Bibliotheksverwaltungssystem. Trigger: Mitarbeiter scannt Ausweis.\nNormaler Ablauf: 1. Mitarbeiter scannt Ausweis. 2. Mitarbeiter erfasst Buch oder bricht ab. 3. System speichert Ausleihe.\nErweiterung: 2.1 Benutzer hat gesperrtes Konto und Ausleihe wird abgelehnt.',
    sol: ul(['<b>Granularität zu niedrig</b> (Ausweis scannen ist kein Benutzerziel, Coffee-Break-Test) und Ziel widerspricht dem eigentlichen Zweck (Buch ausleihen)', '<b>Vorbedingung ist kein Zustand</b>, sondern eine Handlung', '<b>Erfolg ist kein erreichter Zustand im Passiv</b> („System speichert“)', '<b>Fehlschlag ist ein technischer Fehler</b> (Server ausgefallen)', '<b>SuD als Akteur</b>', '<b>Trigger = Schritt 1</b> (Redundanz)', '<b>Vermischung von Pfaden</b> in Schritt 2 („oder bricht ab“)', '<b>Nummerierung 2.1</b> unzulässig → 2a', '<b>Gesperrtes Konto ist eine Alternative</b>, keine Erweiterung; Bedingung ohne Doppelpunkt', '<b>Endformulierung fehlt</b> („und der UC wird beendet.“)']),
    hint: 'Erwartete Befunde laut Funktionstest im RE-Tutor-Paket.',
    check: ['Granularität/Ziel', 'Vorbedingung kein Zustand', 'Erfolg nicht im Passiv', 'Technischer Fehler im Fehlschlag', 'SuD als Akteur', 'Trigger-Redundanz', 'Pfadvermischung in Schritt 2', 'Nummerierung 2.1', 'Gesperrtes Konto = Alternative', 'Fehlende Endformulierung'] });


  /* ================= BPMN aus Text ================= */
  const mitUC = (m, u) => bp(m) + (u ? `<details><summary>Zugehöriger Use Case (Musterlösung)</summary>${uc(u)}</details>` : '');
  const B_TICKET = { n: [['s', 's', 0, 0, 'Ticket wurde dem Mitarbeiter zugewiesen'], ['1', 't', 0, 1, '1 Über Problem informieren'], ['2', 't', 0, 2, '2 Lösung in Wissensdatenbank suchen'],
    ['g1', 'x', 0, 3, 'Lösung gefunden?'], ['3a', 't', 1, 3, '3a Ticket an Second-Level weiterleiten'], ['e1', 'e', 1, 4, 'Ticket an Second-Level weitergeleitet'],
    ['3', 't', 0, 4, '3 Lösungsvorschlag mitteilen'], ['4', 't', 0, 5, '4 Lösungsvorschlag testen'], ['g2', 'x', 0, 6, 'Problem gelöst?'],
    ['5a', 't', 1, 6, '5a Ticket an Second-Level weiterleiten'], ['e2', 'e', 1, 7, 'Ticket an Second-Level weitergeleitet'], ['5', 't', 0, 7, '5 Ticket schließen'], ['e', 'e', 0, 8, 'Problem gelöst, Ticket geschlossen']],
    e: [['s', '1'], ['1', '2'], ['2', 'g1'], ['g1', '3', 'ja'], ['g1', '3a', 'nein'], ['3a', 'e1'], ['3', '4'], ['4', 'g2'], ['g2', '5', 'ja'], ['g2', '5a', 'nein'], ['5a', 'e2'], ['5', 'e']] };
  TASKS.push({ id: 'B1', a: 'bp', t: 'Ticket im First-Level-Support bearbeiten', k: 'Altklausur WDSx23 (2024), 5 Punkte, ohne Swimlanes', q: TXT_TICKET + '\n**Erstellen Sie das zugehörige BPMN-Modell (ohne Swimlanes).** Tipp: erst den UC (Aufgabe „Ticket …“ unter Use Case) lösen, dann übersetzen.',
    sol: mitUC(B_TICKET, U_TICKET), hint: 'Je Alternative mit UC-Ende ein eigenes, beschriftetes Endereignis, genau wie in deinem abgehakten Modell (3a, 7a).', check: [...BP_CHECK, 'Zwei Rauten: „Lösung gefunden?“ und „Problem gelöst?“, jeweils mit ja/nein', 'Beide Weiterleitungen enden in eigenem Endereignis'] });

  const B_REPA = { n: [['s', 's', 1, 0, 'Kunde mit Fahrzeugschein und Fahrzeug am Schalter erschienen'], ['1', 't', 1, 1, '1 Kunden validieren'], ['g1', 'x', 1, 2, 'Kunde identifiziert?'],
    ['2a', 't', 2, 2, '2a Kunden informieren: keine Anmeldung'], ['e1', 'e', 2, 3, 'Keine Anmeldung durchgeführt'],
    ['g2', 'x', 1, 3, 'FIN lesbar?'], ['2', 't', 1, 4, '2 Fahrzeug erfassen'], ['2b', 't', 0, 4, '2b Fahrzeugdaten manuell eingeben'], ['m1', 'x', 1, 5, ''],
    ['3', 't', 1, 6, '3 Annahmefähigkeit validieren'], ['g3', 'x', 1, 7, 'Pflichtangaben fehlen?'], ['3a', 't', 2, 7, '3a Pflichtangaben nacherfassen'], ['m2', 'x', 1, 8, ''],
    ['g4', 'x', 1, 9, '^Annahme möglich?'], ['4a', 't', 2, 9, '4a Kunden informieren: keine Kapazität'], ['e2', 'e', 2, 10, 'Keine Anmeldung durchgeführt'],
    ['4b', 't', 0, 9, '4b Kunden informieren: außerhalb Werkstattumfang'], ['e3', 'e', 0, 10, 'Keine Anmeldung durchgeführt'],
    ['4', 't', 1, 10, '4 Reparaturauftrag anlegen, Termin zuweisen'], ['5', 't', 1, 11, '5 Bestätigung erzeugen und an Drucker senden'], ['6', 't', 1, 12, '6 Bestätigung aushändigen'], ['e', 'e', 1, 13, 'Reparaturauftrag angelegt, Bestätigung ausgehändigt']],
    e: [['s', '1'], ['1', 'g1'], ['g1', 'g2', 'ja'], ['g1', '2a', 'nein'], ['2a', 'e1'], ['g2', '2', 'ja'], ['g2', '2b', 'nein'], ['2', 'm1'], ['2b', 'm1'], ['m1', '3'], ['3', 'g3'],
      ['g3', 'm2', 'nein'], ['g3', '3a', 'ja'], ['3a', 'm2'], ['m2', 'g4'], ['g4', '4', 'ja'], ['g4', '4a', 'keine Kapazität'], ['g4', '4b', 'außerhalb'], ['4a', 'e2'], ['4b', 'e3'], ['4', '5'], ['5', '6'], ['6', 'e']] };
  TASKS.push({ id: 'B2', a: 'bp', t: 'Reparatur anmelden', k: 'Altklausur WDSx24 (2025), 4 Punkte', q: TXT_REPA + '\n**Erstellen Sie das zugehörige BPMN-Modell.**',
    sol: mitUC(B_REPA, U_REPA), hint: 'Die Erweiterung 3a (nacherfassen) läuft über eine Raute mit Zusammenführung zurück in den Hauptpfad, wie 5a in deinem Match-Modell. Eine Raute darf mehr als zwei beschriftete Ausgänge haben.',
    check: [...BP_CHECK, 'Manuelle Eingabe (2b) läuft über Zusammenführung zurück vor Schritt 3', 'Drei Abbruchfälle enden je in einem beschrifteten Endereignis'] });

  const B_FIT = { n: [['s', 's', 0, 0, 'Person möchte Mitglied werden'], ['1', 't', 0, 1, '1 Registrierungsdaten erfassen'], ['2', 't', 0, 2, '2 Registrierungsdaten validieren'],
    ['3', 't', 0, 3, '3 Mitgliedsvertrag auswählen'], ['4', 't', 0, 4, '4 Vertrag zweifach drucken'], ['g', 'x', 0, 5, 'Vertrag unterschrieben?'],
    ['5a', 't', 1, 5, '5a Registrierung abbrechen'], ['e1', 'e', 1, 6, 'Registrierung abgebrochen'], ['5', 't', 0, 6, '5 Unterschrift und Aushändigung vermerken'],
    ['6', 't', 0, 7, '6 Mitgliedskarte beschreiben'], ['7', 't', 0, 8, '7 Mitgliedskarte aushändigen'], ['e', 'e', 0, 9, 'Mitglied registriert, Karte ausgehändigt']],
    e: [['s', '1'], ['1', '2'], ['2', '3'], ['3', '4'], ['4', 'g'], ['g', '5', 'ja'], ['g', '5a', 'nein'], ['5a', 'e1'], ['5', '6'], ['6', '7'], ['7', 'e']] };
  TASKS.push({ id: 'B3', a: 'bp', t: 'Neues Mitglied registrieren', k: 'Altklausur WWIDSx22 (dort als Aktivitätsdiagramm), hier BPMN', q: TXT_FIT + '\n**Erstellen Sie das BPMN-Modell zum PUC „Neues Mitglied registrieren“.**',
    sol: mitUC(B_FIT, U_FIT), hint: 'Was bei unplausiblen Daten passiert, ist offen. Im Modell nichts erfinden; ggf. als Anmerkung „offen“ notieren. Basis/Premium ist keine Verzweigung im Prozess, sondern eine Auswahl in Schritt 3.',
    check: [...BP_CHECK, 'Keine erfundene Verzweigung für unplausible Daten', 'Keine Raute für Basis/Premium'] });

  const B_BUCH = { n: [['s', 's', 0, 0, 'Benutzer legt Ausweis und Buch vor'], ['1', 't', 0, 1, '1 Ausweis und Buch erfassen'], ['2', 't', 0, 2, '2 Berechtigung und Ausleihbarkeit validieren'],
    ['g1', 'x', 0, 3, 'Konto gesperrt?'], ['3a', 't', 1, 3, '3a Benutzer informieren'], ['e1', 'e', 1, 4, 'Keine Ausleihe gespeichert'],
    ['3', 't', 0, 4, '3 Ausleihe mit Rückgabefrist speichern'], ['g2', 'x', 0, 5, 'Beleg gewünscht?'], ['3e', 't', 1, 5, '3a Ausleihbeleg drucken'], ['m', 'x', 0, 6, ''], ['e', 'e', 0, 7, 'Ausleihe gespeichert']],
    e: [['s', '1'], ['1', '2'], ['2', 'g1'], ['g1', '3', 'nein'], ['g1', '3a', 'ja'], ['3a', 'e1'], ['3', 'g2'], ['g2', 'm', 'nein'], ['g2', '3e', 'ja'], ['3e', 'm'], ['m', 'e']] };
  TASKS.push({ id: 'B4', a: 'bp', t: 'Buch ausleihen', k: 'Funktionstest RE-Tutor-Paket', q: 'SuD: **Bibliotheksverwaltungssystem**. Der Bibliotheksmitarbeiter erfasst Ausweis und Buch. Das System prüft Ausleihberechtigung und Ausleihbarkeit. Bei gesperrtem Benutzerkonto ist keine Ausleihe möglich. Auf Wunsch erhält der Benutzer einen Ausleihbeleg. Bei erfolgreicher Ausleihe wird die Rückgabefrist gespeichert.\n**Erstellen Sie das BPMN-Modell.**',
    sol: mitUC(B_BUCH, U_BUCH), hint: 'Erweiterung (Beleg) = Zweig + Zusammenführung; Alternative mit Abbruch = eigenes Endereignis.', check: [...BP_CHECK, 'Beleg-Zweig läuft in eine Zusammenführungs-Raute', 'Gesperrtes Konto endet in eigenem Endereignis'] });

  const B_002 = { n: [['s', 's', 1, 0, 'Bestellung des Kunden liegt vor'], ['g0', 'x', 1, 1, 'Neukunde?'], ['1a', 'p', 0, 2, '1a Neukunde erfassen (UC #001)'], ['1', 't', 2, 2, '1 Kundendaten auf Aktualität prüfen'],
    ['g1', 'x', 2, 3, 'Kundendaten aktuell?'], ['1e', 'p', 3, 3, '1a Kundendaten aktualisieren (UC #004)'], ['m1', 'x', 1, 4, ''],
    ['2', 't', 1, 5, '2 Lieferbarkeit prüfen'], ['g2', 'x', 1, 6, 'Lieferbar?'], ['3a', 't', 2, 6, '3a Kunden mitteilen, dass nichts lieferbar'], ['e1', 'e', 3, 6, 'Nichts geliefert, Kunde informiert'],
    ['g3', 'x', 1, 7, 'Nachlieferbare Artikel?'], ['2e', 'p', 2, 7, '2a Nachlieferung veranlassen (UC #003)'], ['m3', 'x', 1, 8, ''],
    ['3', 'p', 1, 9, '3 Rechnung erstellen (UC #020)'], ['a1', 'a', 1, 10, ''], ['4', 't', 0, 11, '4 Auftrag vom Lager ausführen lassen'], ['5', 't', 2, 11, '5 Rechnungskopie an Buchhaltung geben'], ['a2', 'a', 1, 12, ''], ['e', 'e', 1, 13, 'Ware ausgeliefert, Rechnungskopie bei Buchhaltung']],
    e: [['s', 'g0'], ['g0', '1a', 'ja'], ['g0', '1', 'nein'], ['1', 'g1'], ['g1', 'm1', 'ja'], ['g1', '1e', 'nein'], ['1a', 'm1'], ['1e', 'm1'], ['m1', '2'], ['2', 'g2'], ['g2', '3a', 'nein'], ['3a', 'e1'],
      ['g2', 'g3', 'ja'], ['g3', '2e', 'ja'], ['g3', 'm3', 'nein'], ['2e', 'm3'], ['m3', '3'], ['3', 'a1'], ['a1', '4'], ['a1', '5'], ['4', 'a2'], ['5', 'a2'], ['a2', 'e']] };
  TASKS.push({ id: 'B5', a: 'bp', t: 'UC #002 Kundenauftrag ausführen (Folienbeispiel)', k: 'Folie LE 8, S. 10: mit Teilprozessen und UND', q: 'Use Case: #002 Kundenauftrag ausführen\nZiel: Ware an Kunden geliefert. Vorbedingung: –\nAkteure: Kundensachbearbeiter, Lagersachbearbeiter, Buchhaltung. Auslösendes Ereignis: Bestellung des Kunden liegt vor.\nBeschreibung: 1 Die Kundendaten werden auf Aktualität geprüft. 2 Lieferbarkeit prüfen. 3 Rechnung erstellen: UC #020 Rechnung erstellen. 4 Auftrag vom Lager ausführen lassen. 5 Rechnungskopie an Buchhaltung geben.\nErweiterungen: 1a Wenn die gespeicherten Kundendaten nicht aktuell sind: UC #004 Kundendaten aktualisieren. 2a Für nachlieferbare Artikel: UC #003 Nachlieferung veranlassen.\nAlternativen: 1a Wenn der Besteller noch nicht Kunde ist: UC #001 Neukunde erfassen. 3a Wenn ein Artikel nicht lieferbar: Kunde mitteilen, dass nicht geliefert werden kann. UC beenden.\n**Erstellen Sie das BPMN-Modell. Schritte 4 und 5 müssen nicht nacheinander ablaufen.**',
    sol: bp(B_002), hint: 'Nachgebaut nach Folie 10. Referenzierte UCs = Teilprozess mit +. Schritte 4 und 5 parallel über UND-Raute aufteilen und wieder synchronisieren. Der Folien-UC ist älter und hält Bächles heutige Formulierungsregeln nicht ein; das Modell zählt.',
    check: [...BP_CHECK, 'UC #001, #003, #004, #020 als Teilprozess (+)', 'UND-Aufteilung vor 4/5 und UND-Synchronisation danach'] });

  /* ================= Entscheidungstabellen ================= */
  /* et(name, Bedingungen, Aktionen, Regeln) – Regel: [Nummer, 'JN-…' je Bedingung, 'X.X' je Aktion ('.' = leer)] */
  function et(name, B, A, R) {
    const k = (n) => `<tr><th colspan="${R.length + 1}" style="text-align:left">${n}</th></tr>`;
    return `<div class="scroll"><table class="et"><tr><th>${esc(name)}</th>${R.map((r) => `<th>R${r[0]}</th>`).join('')}</tr>${k('Bedingungen')}${B.map((b, i) => `<tr><td>${esc(b)}</td>${R.map((r) => `<td>${r[1][i]}</td>`).join('')}</tr>`).join('')}${k('Aktionen')}${A.map((a, i) => `<tr><td>${esc(a)}</td>${R.map((r) => `<td>${r[2][i] === 'X' ? 'X' : ''}</td>`).join('')}</tr>`).join('')}</table></div>`;
  }
  const ET_CHECK = [
    '**Schritt 1**: alle Bedingungen und Aktionen aus dem Text identifiziert, Bedingungen als J/N-Aussagen formuliert',
    '**Schritt 2**: alle **2ⁿ Regeln** aufgestellt (n = Anzahl Bedingungen)',
    'Aufbau: Kopf „ET #… Name“, Spalten **R1 … Rn**, **Bedingungsteil oben** (J/N/-), **Aktionsteil unten** (X)',
    '**Schritt 3 Konsolidieren**: Regeln mit **gleichen Aktionen**, die sich **nur in einer Bedingung** unterscheiden, zu einer Regel mit **„-“** zusammengefasst',
    '**Schritt 4 Redundanzfreiheit**: keine Regel ist in einer anderen schon enthalten',
    '**Widerspruchsfreiheit**: keine Bedingungskombination führt zu verschiedenen Aktionen; unsinnige Regeln aus „stupider Kombinatorik“ gestrichen',
    '**Vollständigkeit**: jede Kombination ist von genau einer Regel abgedeckt; jede Regel hat mindestens eine Aktion'
  ];
  const GELD_B = ['Karte gültig', 'PIN korrekt', 'noch nicht 3. fehlerhafte PIN-Eingabe', 'eingezahlter Betrag akzeptabel'];
  const GELD_A = ['Karte zurückweisen', 'PIN erneut anfordern', 'Karte einbehalten', 'Schacht öffnen', 'Geld verbuchen'];
  const GELD_16 = []; for (let i = 0; i < 16; i++) { const b = [8, 4, 2, 1].map((m) => (i & m ? 'N' : 'J')).join(''); const a = b[0] === 'N' ? 'X....' : b[1] === 'J' && b[2] === 'J' ? (b[3] === 'J' ? '...XX' : '...X.') : b[2] === 'N' ? '..X..' : '.X...'; GELD_16.push([i + 1, b, a]); }
  TASKS.push({ id: 'E1', a: 'et', t: 'ET #001 Geld einzahlen (AIM)', k: 'Bächles eigene Musterlösung (LE 9)', q: 'ET #001 „Geld einzahlen“ für UC #001 „Geld einzahlen“:\nIst die Karte gültig und wird die korrekte PIN eingegeben, dann wird der Schacht für die Geldeingabe geöffnet. Ist die Karte nicht gültig, wird sie zurückgewiesen. Ist die PIN falsch, wird sie erneut angefordert. Bei der dritten fehlerhaften PIN-Eingabe wird die Karte einbehalten. Ist der eingezahlte Betrag nach seiner Prüfung akzeptabel (kein Falschgeld, keine Fremdwährung), wird das Geld auf dem Konto des Kunden verbucht. Ansonsten wird der Schacht zur Geldentnahme geöffnet.\n**Modellieren Sie die konsolidierte Entscheidungstabelle ET #001 „Geld einzahlen“.**',
    sol: `<p><b>Schritt 1:</b> Bedingungen: ${GELD_B.join(', ')}. Aktionen: ${GELD_A.join(', ')}.</p><p><b>Schritt 2:</b> 4 Bedingungen → 2⁴ = 16 Regeln.</p>${et('ET #01 Geld einzahlen', GELD_B, GELD_A, GELD_16)}
      <p><b>Schritt 3:</b> R3+R4 → R3, R5+R6 → R4, R7+R8 → R5, R9–R16 → R6.</p>${et('ET #01 Geld einzahlen', GELD_B, GELD_A, [[1, 'JJJJ', '...XX'], [2, 'JJJN', '...X.'], [3, 'JJN-', '..X..'], [4, 'JNJ-', '.X...'], [5, 'JNN-', '..X..'], [6, 'N---', 'X....']])}
      <p><b>Schritt 4:</b> R3 (PIN korrekt, aber 3. Fehleingabe → einbehalten) ist Quatsch aus der Kombinatorik und widerspricht R5 → <b>R3 streichen</b>. Nicht R3 und R5 zu „-“ zusammenfassen, da stimmt die Logik nicht.</p>${et('ET #01 Geld einzahlen', GELD_B, GELD_A, [[1, 'JJJJ', '...XX'], [2, 'JJJN', '...X.'], [4, 'JNJ-', '.X...'], [5, 'JNN-', '..X..'], [6, 'N---', 'X....']])}`,
    hint: 'Bächle behält nach dem Streichen die alten Regelnummern (R1, R2, R4, R5, R6). Exkurs Schachtelung: Ist eine Bedingung selbst komplex, verweist man auf eine eigene ET, z. B. „eingezahlter Betrag akzeptabel (ET #02 Geld prüfen)“.',
    check: [...ET_CHECK, 'R3 als widersprüchlich erkannt und gestrichen'] });

  const RAB_B = ['Stammkunde', 'Bestellwert > 100 €', 'Sonderangebot aktiv'], RAB_A = ['Rabatt gewähren', 'keinen Rabatt gewähren'];
  TASKS.push({ id: 'E2', a: 'et', t: 'Rabatt im Onlineshop', k: 'Altklausur WDSx23 (2024), 10 Punkte', q: 'Ein Onlineshop gewährt Rabatt abhängig von drei Bedingungen:\n1. Kundenstatus: Stammkunde oder Neukunde.\n2. Bestellwert: überschreitet 100 € oder nicht.\n3. Saisonales Angebot: Sonderangebot aktiv oder nicht.\nRegeln:\n- Stammkunde und Bestellwert über 100 € → immer Rabatt, unabhängig vom Sonderangebot.\n- Neukunden erhalten nur dann Rabatt, wenn der Bestellwert über 100 € liegt und ein Sonderangebot aktiv ist.\n- Alle anderen Kombinationen → kein Rabatt.\n**Erstellen Sie die konsolidierte und widerspruchsfreie Entscheidungstabelle.**',
    sol: `<p><b>Vollständig (2³ = 8 Regeln):</b></p>${et('ET Rabatt gewähren', RAB_B, RAB_A, [[1, 'JJJ', 'X.'], [2, 'JJN', 'X.'], [3, 'JNJ', '.X'], [4, 'JNN', '.X'], [5, 'NJJ', 'X.'], [6, 'NJN', '.X'], [7, 'NNJ', '.X'], [8, 'NNN', '.X']])}
      <p><b>Konsolidiert:</b> R1+R2 → R1 (Sonderangebot egal); R3+R4+R7+R8 → R3 (Bestellwert ≤ 100 € → nie Rabatt).</p>${et('ET Rabatt gewähren', RAB_B, RAB_A, [[1, 'JJ-', 'X.'], [3, '-N-', '.X'], [5, 'NJJ', 'X.'], [6, 'NJN', '.X']])}`,
    hint: 'Eine Aktion „keinen Rabatt gewähren“ macht klar, dass jede Regel eine Aktion hat. Alternativ nur A1 „Rabatt gewähren“ und leere Spalten; dann aber erklären.',
    check: [...ET_CHECK, 'Ergebnis hat 4 Regeln (oder gleichwertig)'] });

  const BU_B = ['Buch lieferbar', 'Bonität in Ordnung'], BU_A = ['Bestellung ablehnen', 'auf Vorauskasse bestellen', 'auf Rechnung bestellen'];
  TASKS.push({ id: 'E3', a: 'et', t: 'Buchbestellung bei BäMs Lesefreuden', k: 'Altklausur WWIDS19, 10 Punkte', q: 'Muss in der Buchhandlung „BäMs Lesefreuden“ für einen Kunden ein Buch bestellt werden, weil es nicht vorrätig ist, wird zunächst geprüft, ob das Buch lieferbar ist. Für nicht-lieferbare Bücher wird die Bestellung abgelehnt. Bei lieferbaren Büchern wird die Bonität des Kunden geprüft. Wenn diese nicht in Ordnung ist, kann nur auf Vorauskasse bestellt werden. Ist die Bonität in Ordnung, wird immer auf Rechnung bestellt und der Kunde zahlt erst nach Erhalt des Buchs.\n**Modellieren Sie eine konsolidierte Entscheidungstabelle.**',
    sol: `${et('ET Buch bestellen', BU_B, BU_A, [[1, 'JJ', '..X'], [2, 'JN', '.X.'], [3, 'NJ', 'X..'], [4, 'NN', 'X..']])}<p><b>Konsolidiert:</b> R3+R4 → R3 (bei nicht lieferbarem Buch ist die Bonität egal).</p>${et('ET Buch bestellen', BU_B, BU_A, [[1, 'JJ', '..X'], [2, 'JN', '.X.'], [3, 'N-', 'X..']])}`,
    hint: '', check: [...ET_CHECK] });

  const KH_B = ['innerhalb der Besuchszeit', 'ansteckende Krankheit', 'Fieber'], KH_A = ['Besuch ohne Einschränkung', 'Begleitung durch Krankenschwester', 'Besuch max. 30 Minuten', 'Besuch ablehnen'];
  TASKS.push({ id: 'E4', a: 'et', t: 'Besuchsregelung im Krankenhaus', k: 'Altklausur WWIDS120/121, 10 Punkte', q: 'Die Patientin kann ohne Einschränkungen innerhalb der Besuchszeit besucht werden, sofern keine ansteckende Krankheit bei ihr vorliegt und sie kein Fieber hat. Außerhalb der Besuchszeit ist grundsätzlich eine Krankenschwester als Begleitung erforderlich. Falls die Patientin eine ansteckende Krankheit hat, werden Besuche ganz abgelehnt. Wenn die Krankheit nicht ansteckend ist, die Patientin aber Fieber hat, darf der Besuch innerhalb der Besuchszeit maximal 30 Minuten betragen. Außerhalb der Besuchszeiten dürfen Patienten mit Fieber nicht besucht werden.\n**Modellieren Sie eine konsolidierte Entscheidungstabelle.**',
    sol: `${et('ET Besuch', KH_B, KH_A, [[1, 'JJJ', '...X'], [2, 'JJN', '...X'], [3, 'JNJ', '..X.'], [4, 'JNN', 'X...'], [5, 'NJJ', '...X'], [6, 'NJN', '...X'], [7, 'NNJ', '...X'], [8, 'NNN', '.X..']])}
      <p><b>Konsolidiert:</b> R1+R2+R5+R6 → R1 (ansteckend → immer ablehnen). R7 bleibt einzeln (unterscheidet sich von R1 in zwei Bedingungen).</p>${et('ET Besuch', KH_B, KH_A, [[1, '-J-', '...X'], [3, 'JNJ', '..X.'], [4, 'JNN', 'X...'], [7, 'NNJ', '...X'], [8, 'NNN', '.X..']])}`,
    hint: 'Falle: „Außerhalb grundsätzlich Begleitung“ gilt nur, wenn der Besuch überhaupt erlaubt ist. Sonst entsteht ein Widerspruch (Begleitung UND ablehnen).',
    check: [...ET_CHECK, 'Kein Widerspruch bei außerhalb + Fieber (nur ablehnen)'] });

  const BI_B = ['Exemplar nach Bestandsregeln ausleihbar', 'aktive Vormerkung liegt vor', 'offene Gebühren'], BI_A = ['Funktion „Gebühr bezahlen“ ausführen', 'Ausleihe verbuchen (Rückgabedatum, Quittung)', 'Ausleihe verweigern'];
  TASKS.push({ id: 'E5', a: 'et', t: 'Ausleihe in der DHBW-Bibliothek', k: 'Altklausur WDSx24 (2025), 10 Punkte', q: 'Ein registrierter Studierender bringt ein physisches Buch und seinen Ausweis an den Ausleihschalter. Die Mitarbeiterin erfasst das Exemplar durch Scannen des Barcodes. Unmittelbar danach entscheidet das Bibliothekssystem:\n1. Die Ausleihe kann direkt fortgesetzt werden (Verbuchung, Rückgabedatum, Quittungsdruck),\n2. es müssen zunächst offene Gebühren bezahlt werden (Funktion „Gebühr bezahlen“), danach wird sofort mit der Ausleihe fortgefahren, oder\n3. die Ausleihe wird aufgrund von Bestandsregeln (z. B. Präsenzbestand) oder einer aktiven Vormerkung verweigert.\nHinweis: Der Lesefehler beim Barcode-Scan wird vorher behandelt und ist nicht Teil der Entscheidung.\n**Erstellen Sie die konsolidierte, redundanz- und widerspruchsfreie Entscheidungstabelle.**',
    sol: `${et('ET Ausleihe', BI_B, BI_A, [[1, 'JJJ', '..X'], [2, 'JJN', '..X'], [3, 'JNJ', 'XX.'], [4, 'JNN', '.X.'], [5, 'NJJ', '..X'], [6, 'NJN', '..X'], [7, 'NNJ', '..X'], [8, 'NNN', '..X']])}
      <p><b>Konsolidiert:</b> R5–R8 → R5 (nicht ausleihbar → immer verweigern); R1+R2 → R1 (Vormerkung → verweigern, Gebühren egal).</p>${et('ET Ausleihe', BI_B, BI_A, [[1, 'JJ-', '..X'], [3, 'JNJ', 'XX.'], [4, 'JNN', '.X.'], [5, 'N--', '..X']])}`,
    hint: 'Der Scan-Lesefehler gehört **nicht** in die ET (steht ausdrücklich im Text). Bei R3 laufen beide Aktionen nacheinander: erst Gebühr, dann Ausleihe.',
    check: [...ET_CHECK, 'Lesefehler nicht als Bedingung aufgenommen'] });

  root.SE_TASKS = TASKS;
  root.SE_UC = { uc, bp, UC_CHECK, BP_CHECK, ul };
})(window);
