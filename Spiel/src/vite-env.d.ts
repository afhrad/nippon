/**
 * Was Vite beim Bauen einsetzt. `?worker&url` bündelt eine Datei für sich
 * und liefert ihren Pfad — so bekommt das AudioWorklet ein eigenständiges
 * Modul, das `audioWorklet.addModule` laden kann.
 */
declare module "*?worker&url" {
  const pfad: string;
  export default pfad;
}
