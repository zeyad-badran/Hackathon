// Puts the map library's worker files where the browser can load them.
import { copyFileSync, mkdirSync } from "node:fs";
mkdirSync("public/map", { recursive: true });
for (const f of ["maplibre-gl-worker.mjs", "maplibre-gl-shared.mjs"]) copyFileSync(`node_modules/maplibre-gl/dist/${f}`, `public/map/${f}`);
