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
  // thèmes sombres générés depuis le Parchemin + retouches
  const { genererTheme, THEMES } = await import("./tools/themes.mjs");
  // source des thèmes : le Parchemin + les anciennes règles « parchemin du combat » de style.css
  const neo = readFileSync("src/neo.css", "utf8") + "\n" + (readFileSync("src/style.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "").match(/[^{}]*bgparch[^{}]*\{[^{}]*\}/g) || []).join("\n");
  const or = neo.match(/--c-tl:[^;]+;|--c-tr:[^;]+;|--c-bl:[^;]+;|--c-br:[^;]+;|--orn:[^;]+;/g).join("").replace(/%236b4a24|%237a5a30/g, "%23c9a46a");
  writeFileSync("www/themes.css", "/* généré par tools/themes.mjs */\n" + Object.entries(THEMES).map(([n, T]) => genererTheme(neo.replace(/[^{}]*\.card4[^{}]*\{[^{}]*\}/g, ""), n, T)).join("\n") +
    "\nhtml.th-nuit body.neo{" + or + "}\nhtml.th-bleu body.neo{--c-tl:none;--c-tr:none;--c-bl:none;--c-br:none;--orn:none}\n" + readFileSync("src/themes-extra.css", "utf8"));
  let h = readFileSync("www/index.html", "utf8");
  h = h.replace('<link rel="stylesheet" href="style.css">', '<link rel="stylesheet" href="style.css">\n<link rel="stylesheet" href="neo.css">\n<link rel="stylesheet" href="themes.css">\n<script>try{var t=localStorage.getItem("fj_theme");if(t&&t!=="parch")document.documentElement.classList.add("th-"+t);var z=localStorage.getItem("fj_texte");if(z)document.documentElement.classList.add("tx-"+z)}catch(e){}</script>')
       .replace('<body class="fd fd-accueil">', '<body class="fd fd-accueil neo">').replace('content="#1b1c1f"', 'content="#070d18"');
  writeFileSync("www/index.html", h);
}
console.log("www/ prêt" + (NEO ? " (Néo)" : ""));
