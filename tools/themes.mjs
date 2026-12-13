// Génère les thèmes sombres (Nuit & Or, Néo bleu et or) à partir du style Parchemin (src/neo.css).
// Chaque règle qui porte une couleur est recopiée sous html.th-<thème>, avec ses couleurs converties :
//  - papier clair            -> panneau sombre (opacité gardée)
//  - encre / brun foncé      -> texte clair (encre), filets -> filets du thème, fonds -> teinte du thème
//  - or, rouge des PV, bleu, vert, violet -> gardés (éclaircis s'ils servent de texte)
// La disposition n'est jamais touchée : seules les déclarations de couleur sont recopiées.

const COULEUR = /#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b|rgba?\([^)]*\)/g;
const A_COULEUR = new RegExp(COULEUR.source);

function lire(c) {
  if (c[0] === "#") {
    let h = c.slice(1); if (h.length === 3) h = h.split("").map(x => x + x).join("");
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), 1];
  }
  const n = c.match(/[\d.]+/g).map(Number);
  return [n[0], n[1], n[2], n[3] === undefined ? 1 : n[3]];
}
const ecrire = ([r, g, b, a]) => a >= 1 ? "#" + [r, g, b].map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("")
  : "rgba(" + [r, g, b].map(v => Math.round(Math.max(0, Math.min(255, v)))).join(",") + "," + +a.toFixed(3) + ")";
function hsl([r, g, b]) {
  r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let h = 0, s = 0;
  if (mx !== mn) { const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn);
    h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; }
  return [h, s, l];
}
function rgb(h, s, l) {
  const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l), f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [f(0) * 255, f(8) * 255, f(4) * 255];
}
const lum = ([r, g, b]) => (.299 * r + .587 * g + .114 * b) / 255;

function convertir(prop, c, T) {
  const v = lire(c), [h, s, l] = hsl(v), L = lum(v), a = v[3];
  if (v[0] === 0 && v[1] === 0 && v[2] === 0) return c;                       // noir : ombres
  const brun = h >= 12 && h <= 55, texte = prop === "color" || prop === "fill" && false;
  const or = h >= 30 && h <= 52 && s > .42 && l > .5 && (l < .72 || prop === "color"); // or : gardé (les papiers clairs n'en sont pas)
  if (!brun || or) {                                                           // rouge, vert, bleu, violet, or
    if (texte && L < .45) { const [hh, ss, ll] = hsl(v); return ecrire([...rgb(hh, ss, Math.min(.78, ll + .35)), a]); }
    return c;
  }
  if (L > .62) {                                                               // papier clair
    if (texte) return c;                                                       // texte clair sur fond sombre : gardé
    const t = Math.min(1, (L - .62) / .35);
    return ecrire([...T.panneau.map((x, i) => x + (T.panneau2[i] - x) * t), a]);
  }
  if (texte) return L < .3 ? ecrire([...T.encre, a]) : s > .45 ? ecrire([...T.accent, a]) : ecrire([...T.attenue, a]);
  if (/border|outline|shadow|stroke/.test(prop)) return ecrire([...T.filet, Math.min(1, a * T.filetA)]);
  return ecrire([...rgb(T.teinte, Math.min(.55, s * .8), Math.max(.05, l * .85)), a]);       // fond brun -> teinte du thème
}

export function genererTheme(css, nom, T) {
  css = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const out = [];
  const traiter = (bloc, media) => {
    const re = /([^{}]+)\{([^{}]*)\}/g; let m;
    while ((m = re.exec(bloc))) {
      const sel = m[1].trim(); if (!sel || sel.startsWith("@")) continue;
      const decl = m[2].split(/;(?![^(]*\))/).map(x => x.trim()).filter(Boolean)
        .filter(d => A_COULEUR.test(d)).map(d => {
          const i = d.indexOf(":"), prop = d.slice(0, i).trim();
          if (/^--c-|^--orn/.test(prop)) return null;                          // ornements : gérés à part
          const role = !prop.startsWith("--") ? prop : /line|filet/.test(prop) ? "border" : /panel|papier|nuit|bg|fond/.test(prop) ? "background" : "color";
          return prop + ":" + d.slice(i + 1).replace(COULEUR, c => convertir(role, c, T));
        }).filter(Boolean);
      if (!decl.length) continue;
      const sels = sel.split(/,(?![^(]*\))/).map(x => "html.th-" + nom + " " + x.trim()).join(",");
      out.push((media ? media + "{" : "") + sels + "{" + decl.join(";") + "}" + (media ? "}" : ""));
    }
  };
  // les blocs @media sont traités à part, le reste règle par règle
  const medias = [];
  css = css.replace(/@media[^{]+\{((?:[^{}]*\{[^{}]*\})*[^{}]*)\}/g, (all, inner) => { medias.push([all.slice(0, all.indexOf("{")).trim(), inner]); return ""; });
  css = css.replace(/@font-face\s*\{[^}]*\}/g, "");
  traiter(css, "");
  medias.forEach(([m, inner]) => traiter(inner, m));
  return out.join("\n");
}

export const THEMES = {
  // Nuit & Or : les couleurs de la v83 (bleu nuit, or), avec la disposition actuelle
  nuit: { teinte: 226, panneau: [13, 20, 38], panneau2: [24, 34, 58], encre: [236, 230, 214], attenue: [160, 166, 182], accent: [226, 192, 120], filet: [212, 175, 107], filetA: .75 },
  // Néo bleu et or : panneaux bleu nuit, filets bleus, accents or
  bleu: { teinte: 214, panneau: [10, 18, 34], panneau2: [20, 34, 58], encre: [233, 238, 246], attenue: [136, 153, 178], accent: [226, 184, 102], filet: [78, 168, 255], filetA: .6 },
};
