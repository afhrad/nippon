# Entscheidungen

Nummerierte, dauerhafte Entscheidungen mit Begründung. Eine getroffene Entscheidung
wird nicht gelöscht, sondern bei Bedarf als *überholt* markiert und durch eine neue
ersetzt. So bleibt nachvollziehbar, warum etwas einmal anders war.

Status: **gültig** · **überholt** · **vorläufig**

---

## E-001 — Neuimplementierung statt Emulation

**Datum:** 2026-11-16 · **Status:** gültig

Das Spiel wird anhand des Original-Quelltextes neu geschrieben, nicht emuliert.

**Begründung:** Eine modernisierte Bedienung und spätere Weiterentwicklung sind mit
einem Emulator nicht möglich. Das Hauptrisiko einer Neuimplementierung — abweichendes
Spielverhalten — ist deutlich kleiner als üblich, weil der vollständige Quelltext
vorliegt und nachweislich Byte für Byte dem veröffentlichten Spiel entspricht
(siehe [Originalanalyse.md](Originalanalyse.md), Abschnitt „Abgleich").

**Verworfene Alternativen:**
- *C64-Emulator im Browser (VICE/vc64web als WebAssembly):* technisch exakt und in
  Tagen umsetzbar, aber Ladezeiten und Diskwechsel bleiben, Modernisierung
  unmöglich, und die benötigten Commodore-ROMs sind rechtlich heikel.
- *Emulator mit abgefangenen Floppy-Zugriffen:* löst nur das Ladeproblem, nicht das
  Bedienproblem.

**Folge:** Der gesamte Lade- und Floppy-Apparat des Originals (eigenes serielles
Protokoll, Code in der Floppy, Nachladen der Karte im Hintergrund) entfällt
ersatzlos. Das sind mehrere hundert Zeilen Quelltext, die nicht übertragen werden
müssen.

---

## E-002 — Der Original-Quelltext ist die maßgebliche Quelle

**Datum:** 2026-11-16 · **Status:** gültig

Bei jeder Frage zum Spielverhalten gilt der Assembler-Quelltext, nicht die
Erinnerung und nicht die Vermutung.

**Begründung:** Das Spiel ist bald 40 Jahre alt. Erinnerung an Formeln, Wertebereiche
und Sonderfälle ist naturgemäß lückenhaft, der Quelltext ist es nicht. Wo der
Quelltext eine Antwort gibt, wird sie übernommen, auch wenn sie überrascht.

**Folge:** Jede nicht aus dem Quelltext belegte Annahme wird als Frage in
[Offene-Fragen.md](Offene-Fragen.md) eingetragen statt stillschweigend geraten.

---

## E-003 — Zielplattform: TypeScript im Browser

**Datum:** 2026-11-16 · **Status:** vorläufig

Umsetzung als Webanwendung in TypeScript.

**Begründung:** Browser ist die vorgegebene Zielplattform. TypeScript gibt bei einem
Projekt dieser Größe die nötige Typsicherheit, besonders bei der Übertragung von
Tabellen und Wertebereichen aus dem Assembler.

**Offen und bewusst noch nicht entschieden:** Darstellungsschicht (Canvas 2D,
WebGL, DOM), Framework-Frage, Audio-Lösung, Projektgerüst. Diese Entscheidungen
fallen erst, wenn die Analyse zeigt, was das Spiel wirklich braucht. Ein zu früh
gewähltes Gerüst würde die Analyse in eine Richtung drängen.

---

## E-004 — Analyse vor Implementierung

**Datum:** 2026-11-16 · **Status:** gültig

Vor dem Beginn der Implementierung werden Spielwelt, Regeln und Datenformate
dokumentiert.

**Begründung:** Es ist noch vieles über das Spiel unbekannt. Ein zu früh begonnener
Nachbau müsste bei jeder neuen Erkenntnis umgebaut werden. Die Analyse ist
zudem der eigentliche bleibende Wert des Projekts: Sie überlebt jede technische
Entscheidung und wäre auch dann noch nützlich, wenn die Umsetzung später anders
aussieht.

---

## E-005 — Projektdokumentation und Protokoll

**Datum:** 2026-11-16 · **Status:** gültig

Das Projekt führt ein fortlaufendes Gesprächsprotokoll
([GESPRAECHSLOG.md](../GESPRAECHSLOG.md)) und eine strukturierte Dokumentation in
`Dokumentation/`. Die `CLAUDE.md` bleibt schlank und verweist auf diese Dokumente.

**Begründung:** Arbeit über viele Sitzungen hinweg mit wechselndem Kontext. Das
Protokoll hält fest, *warum* etwas so ist, die Dokumente halten fest, *was* gilt.

---

## E-006 — Originaldaten sind unveränderlich

**Datum:** 2026-11-16 · **Status:** gültig

Die Inhalte von `Referenzen/C64/` werden nicht verändert. Die D64-Images sind die
letzte Sicherung eines fast 40 Jahre alten Datenträgers.

**Folge:** Aus den Images extrahierte Dateien dürfen ergänzt werden, Originale
werden nie überschrieben. Umwandlungen erzeugen stets neue Dateien an anderer
Stelle.
