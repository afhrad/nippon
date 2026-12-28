# Leaflet 1.9.4

Die Kartenbibliothek, mit der die Weltkarte und die Stadtpläne
angezeigt werden. Sie liegt **hier im Projekt** und wird von der
eigenen Seite ausgeliefert, nicht von einem fremden Server.

## Warum nicht vom CDN

Bis Sitzung 23 kam sie von `unpkg.com`. Das bedeutete: Bei jedem
Aufruf einer der achtzig Kartenseiten ging die IP-Adresse des
Besuchers an einen fremden Server in den USA — ohne daß es irgendwo
stand, und ohne daß es nötig war.

Hier zu liegen ist in jeder Hinsicht besser: keine Übertragung an
Dritte, nichts in der Datenschutzerklärung zu erklären, eine
Verbindung weniger beim Laden, und die Seite funktioniert auch dann,
wenn unpkg einmal nicht erreichbar ist.

## Woher genau

    https://unpkg.com/leaflet@1.9.4/dist/

Geholt am 28. Dezember 2026. Die beiden Hauptdateien wurden gegen
die Prüfsummen abgeglichen, die das Leaflet-Projekt für 1.9.4
veröffentlicht:

    leaflet.js    sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=
    leaflet.css   sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=

Beide stimmten überein.

## Lizenz

Leaflet steht unter der BSD-2-Clause-Lizenz, © 2010–2024 Volodymyr
Agafonkin, © 2010–2011 CloudMade. Der vollständige Text steht im
Kopf von `leaflet.js`.

## Erneuern

Dateien ersetzen, Prüfsummen vergleichen, Fassung hier eintragen.
Mehr ist nicht zu tun — `bauen.py` kopiert den Ordner, wie er ist.
