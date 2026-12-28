import { defineConfig } from "vite";

export default defineConfig({
  base: "./",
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
