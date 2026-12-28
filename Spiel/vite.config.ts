import { defineConfig } from "vite";

/**
 * Die Fassungsnummer: wann dieses Spiel gebaut wurde.
 *
 * Format `JJMMTT.HHMM`, also `261228.1230` für den 28. Dezember
 * 2026, halb eins mittags. Ortszeit, denn sie ist für Menschen da
 * und nicht für Maschinen: Wer eine Seite im Netz sieht, soll ohne
 * Nachrechnen erkennen, ob sie den letzten Stand zeigt.
 */
function bauzeit(): string {
  const d = new Date();
  const z = (n: number) => String(n).padStart(2, "0");
  return `${z(d.getFullYear() % 100)}${z(d.getMonth() + 1)}${z(d.getDate())}`
       + `.${z(d.getHours())}${z(d.getMinutes())}`;
}

export default defineConfig({
  base: "./",
  // Zur Bauzeit eingesetzt. Auf dem Entwicklungsserver ist es die
  // Zeit, zu der er gestartet wurde — dort sagt die Nummer darum
  // nichts über den Stand des Quelltextes, und das Spiel schreibt
  // statt dessen „Entwicklung".
  define: {
    __FASSUNG__: JSON.stringify(bauzeit()),
    __GEBAUT__: JSON.stringify(process.env.NODE_ENV !== "development"),
  },
  build: {
    target: "es2022",
    outDir: "dist",
    rollupOptions: {
      output: {
        // **Feste Namen statt wechselnder Prüfsummen.**
        //
        // Vite nennt seine Dateien von Haus aus `index-B_pI6Ulq.js`,
        // und bei jedem Bau anders. Beim Hochladen auf den Webserver
        // ist das eine Falle: Bleibt die alte `index.html` liegen,
        // während die Dateien neu sind — oder umgekehrt —, verweist
        // sie auf etwas, das es nicht gibt. Das Spiel scheitert dann
        // still, und man sieht nur einen schwarzen Kasten. Genau das
        // ist auf nippon-museum.de passiert.
        //
        // Mit festen Namen überschreibt jeder Upload sauber, was da
        // war. Gegen den Browser-Cache hilft stattdessen die
        // Fassungskennung, die `bauen.py` an die Adresse hängt.
        entryFileNames: "assets/[name].js",
        chunkFileNames: "assets/[name].js",
        assetFileNames: "assets/[name].[ext]",
      },
    },
  },
  // Das Klangwerk kommt über `?worker&url` herein und folgt darum
  // eigenen Namensregeln — ohne diesen Block trüge es weiter eine
  // Prüfsumme im Namen und könnte beim Hochladen zurückbleiben.
  worker: {
    rollupOptions: {
      output: {
        entryFileNames: "assets/[name].js",
        chunkFileNames: "assets/[name].js",
        assetFileNames: "assets/[name].[ext]",
      },
    },
  },
  server: { open: true },
});
