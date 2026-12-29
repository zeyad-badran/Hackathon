// Lists the built files, so public/sw.js can save all of them for offline use.
import { readdirSync, writeFileSync } from "node:fs";
const files = readdirSync(".next/static", { recursive: true, withFileTypes: true })
  .filter((f) => f.isFile() && /\.(js|css|woff2)$/.test(f.name) && !f.name.startsWith("_"))
  .map((f) => `/${`${f.parentPath}/${f.name}`.replaceAll("\\", "/").replace(/^\.next/, "_next")}`);
writeFileSync("public/offline-files.json", JSON.stringify(files));
