import { build } from "esbuild";
import { mkdirSync, copyFileSync, existsSync, cpSync } from "fs";
mkdirSync("www", { recursive: true });
await build({ entryPoints: ["src/app.js"], bundle: true, format: "esm", minify: true, target: ["chrome90"], outfile: "www/app.js" });
// plateau de dés 3D : chargé à part, seulement quand on l'ouvre
await build({ entryPoints: ["src/des3d.js"], bundle: true, format: "iife", minify: true, target: ["chrome90"], outfile: "www/des3d.js" });
// lecture des fiches PDF remplissables : chargée à part, seulement à l'import
await build({ entryPoints: ["src/pdfimp.js"], bundle: true, format: "iife", minify: true, target: ["chrome90"], outfile: "www/pdfimp.js" });
for (const f of ["index.html", "style.css", "seed.json", "sorts-srd.json"]) if (existsSync("src/" + f)) copyFileSync("src/" + f, "www/" + f);
if (existsSync("src/img")) cpSync("src/img", "www/img", { recursive: true });
if (existsSync("src/sons")) cpSync("src/sons", "www/sons", { recursive: true });
if (existsSync("src/fonts")) cpSync("src/fonts", "www/fonts", { recursive: true });
console.log("www/ prêt");
