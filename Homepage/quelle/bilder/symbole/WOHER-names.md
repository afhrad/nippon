# names.png

Das Zeichen **名** (*na*, »Name«), gesetzt aus *Hiragino Sans GB* und
um 6 Punkte verdickt, damit es bei 42 Punkten Anzeigegröße nicht
ausfranst. Erzeugt mit:

    magick -size 512x512 xc:none -gravity center \
      -font "/System/Library/Fonts/Hiragino Sans GB.ttc" \
      -pointsize 380 -fill black -stroke black -strokewidth 6 \
      -annotate +0+0 "名" names.png

Es ist das einzige Symbol als PNG statt SVG: Ein Kanji in einen
Vektorpfad zu wandeln bräuchte `potrace` oder `fontTools`, und beides
ist hier nicht vorhanden. Bei 42 Punkten Anzeige und 512 Punkten
Vorlage fällt der Unterschied nicht auf.
