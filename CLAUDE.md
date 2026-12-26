# Wichtelalarm: Notizen für Claude Code

Weihnachtlicher Schneeball-Shooter im Browser. Kein Build, keine Abhängigkeiten zum Installieren. Online über GitHub Pages: https://justinacklin.github.io/wichtelalarm/ (Branch `main`, jeder Push ist nach etwa einer Minute live).

## Schreibregeln
- Texte auf Deutsch, Schweizer Rechtschreibung (immer ss), keine Gedankenstriche.
- Keine geschützten Figuren. Das Leitrentier heisst darum Köbi (Treichel, Blumenkranz, Lichterkette im Geweih).
- Figuren haben alle die gleiche Trefferfläche (`SPH`), sie unterscheiden sich nur im Aussehen.

## Dateien
- `index.html`: das ganze Spiel. Wichtige Stellen über Kommentare suchen: `CFG` (alle Spielwerte), `Karten` (`MAPS`, `setMap`), `Wegfindung` (A* auf Gitter, Sprung über niedrige Mauern), `Slots, Landung, Zuckerstange`, `Mehrspieler`, `Regie` (Kamera für Fondue TV), `Meine Figur`.
- `fabrik.js`: Karte Geschenkfabrik, aufgebaut wie die Team Deathmatch Karten in Valorant: Büro (Rot) und Laderampe (Blau) mit je drei Ausgängen, dazwischen Stall, Halle und Packraum als drei Wege, vier Durchgänge, keine Sackgassen. Deckung ist gespiegelt, entweder niedrig (1.06) oder hoch, Kleinkram steht nie im Weg. Masse in Bildpunkten eines Plans (`X()`, `Z()`). Räume stehen in `ROOMS`, daraus entstehen Wände, Decken, Boden und Kollision von selbst. `GR` und `GH` vergrössern am Schluss alles. `versetzt` verschiebt eine fertige Gruppe. Ändert sich der Grundriss, auch `PRE` hochzählen.
- `kampagne-karten.js`: Karten der Kampagne (Waffenkammer und neun Akte). Räume, Gegnerwellen und Gegenstände stehen pro Akt in `AKTE`, der Kopf der Datei erklärt das Format. `schmuecken` verziert Wände und Decken je nach Stil des Raums (`MOTIV`), ohne Kollision.
- `kampagne.js`: alle Regeln der Kampagne (`window.Kampagne`), im Spiel als `KA`. Waffen, Gegner, Wichtelkönig, Abklatschen, Anzeige, Truhe.
- `sofa.html`: Splitscreen für 2 bis 4 Leute an einem Bildschirm. Lädt `index.html?sofa=0` bis `3` in Rahmen, liest die Controller (Gamepad API) und gibt jedem Rahmen nur seinen eigenen (`Sofa.read`). Die Rahmen reden über `Sofa.netz` statt übers Internet. Mitmachen mit L und R zusammen, alle Controller gemischt. Chrome fasst irgendein linkes und irgendein rechtes Joy-Con zu einem Controller zusammen (Produkt 200e, 22 Knöpfe), auch wenn sie zwei Leuten gehören. `half` zerlegt sie darum, und ein Paar (`t: 'duo'`) bilden die Hälften, auf denen jemand gleichzeitig L und R drückt. Ein einzelnes Joy-Con quer geht mit SL und SR. Chrome erlaubt je nach Version 4 oder 8 Controller, ein Paar zählt als einer. Im Spiel steht der Teil unter `Splitscreen: ein Rahmen, ein Controller` (`padTick`, Zielhilfe `assist`).
- `netz.js`: Ersatzweg über öffentliche MQTT Dienste, wenn WebRTC nicht klappt. Daten sind verschlüsselt.
- `symbole.js`: alle Symbole der Oberfläche als SVG (`Symbol64('gun0')`), gezeichnet mit Gemini.
- `lieder.js`: vier Remixe von Jingle Bells fürs Menü als Noten, komponiert mit Gemini. `MENU_LIED` wählt das Lied, `?lied=0` bis `?lied=3` zum Probehören.
- `buehne.js`: `Beat` berechnet das normale Lied (Spiel) und den Remix (Menü) beim Laden selber und spielt immer nur eines davon. `Buehne` stellt die Figuren mit Sonnenbrillen auf, lässt sie nicken und schneidet die Kamera jeden Takt oder halben Takt (`VOR` für die ersten vier Takte, danach `CLIP`).
- `stimme.js` und `stimme/`: Ansagen (Stimme C3 Maximum, von Justin ausgewählt). `RANG` ist die Wichtigkeit. Wann welche kommt, steht in `index.html` bei `serie`, `roundOver`, `duelEnd` und `ko` (Solo). Neue Ansagen Justin zuerst vorspielen.
- `verbindung.html`: Testseite für Verbindungsprobleme.
- Bei Änderungen an einer `.js` Datei die Nummer `?v=` in `index.html` (und `verbindung.html`) erhöhen, sonst laden Handys die alte Datei.

## Oberfläche
- Leitidee: Emailleschilder und Blechtasten von Fondue TV. Farben und Schriften stehen als Variablen in `:root` (Rot, Crème, Eisen, Käse, Eis). Deckende Flächen mit dunkler Kontur, kein Glas, keine weichen Schatten.
- Nur zeigen, was man gerade braucht. Kein Bildschirm darf scrollen, auch nicht bei 740 x 340 (Handy quer).
- Bausteine: `.plate` (Tafel), `.b` (Knopf), `.b.red` (Hauptaktion, höchstens eine pro Bildschirm), `.seg` (Auswahl), `.ic` (Symbolknopf). `--z` vergrössert alles auf grossen Bildschirmen und am Fernseher.
- Bildschirme stehen in `SCR`, umschalten mit `show(id)`. Einstellungen (Ton, Vollbild, Empfindlichkeit, Tasten) im Bereich `Einstellungen`, Tasten in `ACT` und `bind`.
- Live-Event (`#ev`, `evStart`, `evTick`): Anzeige oben im Bild für den goldenen Wichtel, mit Pfeil, Metern und Restzeit (`CFG.gold`). Goldene Wichtel gibt es nur im Solo.
- Browser erlauben Ton erst nach dem ersten Klick, darum der Vorspann `intro`.

## Mehrspieler
- Stern: alle Gäste verbinden sich mit dem Host (PeerJS), der Host leitet weiter und zählt Punkte. Host kann auch ein Fernseher sein, der nur zuschaut (id ab 10).
- Ob ein Schneeball trifft, entscheidet der Getroffene. Nahkampf entscheidet der Angreifer.
- Nur der Gruppenchef (erster Spieler) startet und wählt Karte und Modus.
- Ändert sich das Nachrichtenformat, `PRE` in `index.html` und das Präfix in `netz.js` hochzählen, damit alte und neue Versionen sich nicht mischen.
- Zum Testen: `?server=localhost:9000` (npm `peer`), `?broker=ws://localhost:9001`, `?nop2p=1` erzwingt den Ersatzweg.

- Bis zu 6 Spieler (`IDS`), also auch 3 gegen 3.
- Schlummernebel (`CFG.nebel`, Funktionen `nebel...`): schrumpft gegen Ende der Runde auf einen von vier Punkten (`MAP.zones`, der Host lost aus und schickt `nb` mit). Im Nebel füllt sich `P.sl`, beim fünften Schäfchen schläft man ein (`dead` mit `z: 1`, gibt niemandem einen Punkt). Jedes Gerät rechnet das für seine eigene Figur.

## Kampagne
- Eigener Modus (`G.mode === 'quest'`, `quest()`), allein oder bis zu viert. Vorbild fürs Spielgefühl ist "Quest for the Golden Trophy" aus Rec Room: Mechaniken ja, Karten, Namen und Gegenstände sind eigene.
- Ein Treffer und man ist eingeschneit, andere klatschen einen ab (E oder R). Pro Hand ein Gegenstand, einer auf dem Rücken: Maus links ist die rechte Hand, Maus rechts die linke, Q oder Mausrad tauscht mit dem Rücken.
- Liegen alle, geht es auf Original und Wild zurück in die Waffenkammer, auf Gemütlich beginnt der Akt neu. Allein beginnt auf Original auch nur der Akt neu, weil niemand abklatschen kann.
- Der Host rechnet Gegner, Türen und Gold. Ereignisse laufen über die Nachricht `q`, der laufende Zustand über `qs` (nur der neuste zählt). Ob man getroffen ist, entscheidet jedes Gerät für sich.
- Ritter und König haben Rüstung, nur Treffer von hinten zählen.
- Schmuck aus der Truhe liegt in `localStorage` (`wichtelalarm-schmuck`) und erscheint unter `Meine Figur`.
- Zum Testen in der Konsole: `G.KA.solo(1)`, `G.KA.laden(5)` springt in einen Akt.

## Bewegung und Schiessen (Desktop zuerst, Vorbild Valorant)
- Alle Werte in `CFG.player` und `CFG.bloom`. Volles Tempo in 0.1 s, Stillstand in 0.07 s ohne Rutschen (`boden`).
- Counter-Strafe: Gegenrichtung oder beide Tasten zusammen setzen diese Achse sofort auf 0.
- Streuung (`streu`) hängt vom Tempo ab und ist im Stand genau 0. Das Fadenkreuz (`kreuz`) zeigt sie.
- Ducken auf Shift, Schleichen auf C, bewusst nicht Ctrl (Ctrl+W schliesst den Tab). Rennen gibt es nicht mehr, Laufen ist das volle Tempo. Geduckt sind Kamera und Trefferfläche tiefer (`augen`, `tief`), das Feld `u` schickt es an die anderen.
- Schritte hört man nur im Lauf (`schritte`, `schritteAndere`), das Radar zeigt nahe Gegner nur, wenn sie laut sind.
- Nach der Landung kurze Bremse, ausser man springt im Zeitfenster `hopEarly`/`hopLate` wieder ab (Bunnyhop, Sprung wird gepuffert).
- Air Strafe in `airMove`: starkes Lenken nur mit A plus Maus links oder D plus Maus rechts.

- Nur Einzelschüsse: ein Druck, ein Schuss (`G.tap`), höchstens `CFG.gun.rate` pro Sekunde, für Maus, Controller und Handy. Kein Dauerfeuer, auch nicht durch Powerups.
- Alle Powerup-Werte stehen in `CFG.up` (Solo) und `CFG.duel` (Mehrspieler). Die Texte in `UPS` nennen Zahlen und müssen dazu passen.
- Ducken senkt die Kamera um `CFG.player.duckH`, die Trefferfläche über `tief` und `kopf`. Hinter niedriger Deckung (1.06) muss man geduckt ganz geschützt sein, nach jeder Änderung prüfen.
- Maus: keine rohen Mausdaten (`unadjustedMovement`) verlangen. Nach dem Einbau meldete Justin, dass die Maus ständig aus dem Spiel fällt (Zusammenhang nicht bewiesen). `maus` wirft einzelne Riesensprünge weg, schnelle echte Drehungen bleiben ganz. Seitentasten und Zurück fangen `riegel` und die Zeilen darüber ab. Nach Esc verweigert der Browser die Sperre gut eine Sekunde, darum versucht es `fang` weiter.

## Offen
- Kampagne: Schwierigkeit mit echten Leuten prüfen, bisher nur mit automatischen Spielern getestet. Übers Internet und mit echten Controllern noch nicht getestet.
- Ducken hat am Handy noch keinen Knopf.
- Auf echten Android Handys testen (Samsung Internet: Beitreten klappte vor dem Ersatzweg nicht).
- iPhone: Leisten durch Wischen ausblenden ist nicht auf echtem Gerät geprüft.
- Splitscreen mit echten Joy-Cons testen (bisher nur mit simulierten Controllern).
- Eigener Server zuhause geplant, damit kein öffentlicher Zwischendienst mehr nötig ist.
