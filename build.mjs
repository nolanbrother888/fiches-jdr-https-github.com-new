import { build } from "esbuild";
import { mkdirSync, copyFileSync, existsSync, cpSync, readFileSync, writeFileSync } from "fs";
// Style Néo (parchemin, onglets refaits) : par défaut pour le site et l'APK.
// THEME=classique reconstruit l'ancienne apparence si besoin.
const NEO = process.env.THEME !== "classique";
mkdirSync("www", { recursive: true });
await build({ entryPoints: ["src/app.js"], bundle: true, format: "esm", minify: true, target: ["chrome90"], outfile: "www/app.js", define: { __NEO__: String(NEO) },
  // hors Néo, le module du thème est remplacé par un module vide : le site reste identique
  plugins: NEO ? [] : [{ name: "sans-neo", setup(b) { b.onResolve({ filter: /^\.\/neo\.js$/ }, () => ({ path: new URL("./src/neo-off.js", import.meta.url).pathname })) } }] });
// plateau de dés 3D : chargé à part, seulement quand on l'ouvre
await build({ entryPoints: ["src/des3d.js"], bundle: true, format: "iife", minify: true, target: ["chrome90"], outfile: "www/des3d.js" });
// lecture des fiches PDF remplissables : chargée à part, seulement à l'import
await build({ entryPoints: ["src/pdfimp.js"], bundle: true, format: "iife", minify: true, target: ["chrome90"], outfile: "www/pdfimp.js" });
for (const f of ["index.html", "style.css", "seed.json", "sorts-srd.json"]) if (existsSync("src/" + f)) copyFileSync("src/" + f, "www/" + f);
if (existsSync("src/img")) cpSync("src/img", "www/img", { recursive: true });
if (existsSync("src/sons")) cpSync("src/sons", "www/sons", { recursive: true });
if (existsSync("src/fonts")) cpSync("src/fonts", "www/fonts", { recursive: true });
if (NEO) {
  copyFileSync("src/neo.css", "www/neo.css");
  mkdirSync("www/fonts", { recursive: true });
  for (const f of ["inter/files/inter-latin-400-normal", "inter/files/inter-latin-500-normal", "inter/files/inter-latin-600-normal", "inter/files/inter-latin-700-normal",
    "barlow-semi-condensed/files/barlow-semi-condensed-latin-500-normal", "barlow-semi-condensed/files/barlow-semi-condensed-latin-600-normal", "barlow-semi-condensed/files/barlow-semi-condensed-latin-700-normal"])
    copyFileSync("node_modules/@fontsource/" + f + ".woff2", "www/fonts/" + f.split("/").pop() + ".woff2");
  let h = readFileSync("www/index.html", "utf8");
  h = h.replace('<link rel="stylesheet" href="style.css">', '<link rel="stylesheet" href="style.css">\n<link rel="stylesheet" href="neo.css">')
       .replace('<body class="fd fd-accueil">', '<body class="fd fd-accueil neo">').replace('content="#1b1c1f"', 'content="#070d18"');
  writeFileSync("www/index.html", h);
}
console.log("www/ prêt" + (NEO ? " (Néo)" : ""));
