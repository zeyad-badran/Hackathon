// Puts the files of the map and of the card reader where the browser can load them.
import { copyFileSync, mkdirSync } from "node:fs";
const copy = (to, files) => { mkdirSync(`public/${to}`, { recursive: true }); for (const f of files) copyFileSync(`node_modules/${f}`, `public/${to}/${f.split("/").pop()}`); };
copy("map", ["maplibre-gl/dist/maplibre-gl-worker.mjs", "maplibre-gl/dist/maplibre-gl-shared.mjs"]);
copy("ocr", [
  "tesseract.js/dist/worker.min.js",
  ...["", "-simd", "-relaxedsimd"].map((v) => `tesseract.js-core/tesseract-core${v}-lstm.wasm.js`),
  "@tesseract.js-data/ara/4.0.0_best_int/ara.traineddata.gz",
  "@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz",
]);
