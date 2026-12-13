// Thème « Néo » (or et bleu) : uniquement dans l'APK JDR Fable Néo.
// Icônes : Lucide (licence ISC, https://lucide.dev).
import { House, UserRound, Swords, Eye, BookOpen, Map, Backpack, CalendarDays, ScrollText, MessageCircle,
  IdCard, Dices, Target, Sparkles, Star, PawPrint, Puzzle, NotebookPen, Users, ChevronRight, Heart, Droplet, Shield, BicepsFlexed, Feather, Brain, Sparkle, Menu, Plus, Check, Pencil, Gem, Flame, Footprints, Wand, Package, X, BookMarked, MapPin, Swords as SwordsI } from "lucide";

const svgNode = ([tag, attrs, kids]) => "<" + tag + Object.entries(attrs || {}).map(([k, v]) => " " + k + '="' + v + '"').join("") + ">" + (kids || []).map(svgNode).join("") + "</" + tag + ">";
export const ico = (node, cls) => '<svg class="nic' + (cls ? " " + cls : "") + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + node.map(svgNode).join("") + "</svg>";

// onglets de l'accueil / barre du bas
export const HOME_ICONS = { accueil: House, persos: UserRound, combat: Swords, mj: Eye, biblio: BookOpen, cartes: Map, commun: Backpack, planning: CalendarDays, journal: ScrollText, messages: MessageCircle };
// onglets de la fiche
export const SHEET_ICONS = { id: IdCard, car: Dices, comp: Target, combat: Swords, sorts: Sparkles, inv: Backpack, dons: Star, fam: PawPrint, perso: Puzzle, notes: NotebookPen };
export const MENU_ICONS = Object.assign({ persos: Users }, HOME_ICONS);
export const chevron = () => ico(ChevronRight, "chev");

// couleur par caractéristique (comme la maquette)
export const AB_COL = { for: "#ff6b5e", dex: "#5fd88e", con: "#f2c14e", int: "#4ea8ff", sag: "#9b8cff", cha: "#d47cff" };
const AB_TXT = { for: "FOR", dex: "DEX", con: "CON", int: "INT", sag: "SAG", cha: "CHA" };

// seuils d'XP (D&D 2024)
const XP = [0, 300, 900, 2700, 6500, 14000, 23000, 34000, 48000, 64000, 85000, 100000, 120000, 140000, 165000, 195000, 225000, 265000, 305000, 355000];

const ring = (cls, lab, val, max, p, glyph) => {
  const C = 2 * Math.PI * 44, off = C * (1 - Math.max(0, Math.min(1, p)));
  return '<div class="nring ' + cls + '"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" class="nbg"/><circle cx="50" cy="50" r="44" class="nfg" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/></svg>' +
    '<div class="in"><small>' + lab + "</small><b>" + val + (max !== "" ? "<i> / " + max + "</i>" : "") + "</b>" + (glyph || "") + "</div></div>";
};

// En-tête « résumé » du personnage : portrait, XP, PV, défense, caracs en hexagones
export function heroHTML(c, h) {
  const { esc, num, level, mod, carE, defMode, resPct, classesTxt } = h;
  const lv = level(c), xp = num(c.xp), lo = XP[Math.min(lv - 1, 19)], hi = XP[Math.min(lv, 19)];
  const px = hi > lo ? Math.max(0, Math.min(1, (xp - lo) / (hi - lo))) : 1;
  const pv = c.pv || {}, pp = num(pv.max) ? num(pv.act) / num(pv.max) : 0;
  const pct = defMode(c) === "pct";
  const sg = v => (v >= 0 ? "+" : "") + v;
  // anneau bleu (le « PM » de la maquette) : emplacements de sorts restants, sinon la défense
  const smax = (c.slots || []).reduce((a, x) => a + num(x.max), 0) + num((c.pacte || {}).max);
  const sused = (c.slots || []).reduce((a, x) => a + Math.min(num(x.used), num(x.max)), 0) + Math.min(num((c.pacte || {}).used), num((c.pacte || {}).max));
  const bleu = smax ? ring("pm", "Sorts", smax - sused, smax, (smax - sused) / smax, ico(Droplet, "gl"))
    : pct ? ring("pm", "Armure", resPct(c, "physique") + "%", "", resPct(c, "physique") / 100, ico(Shield, "gl"))
    : ring("pm", "CA", num(c.ca), "", Math.min(1, num(c.ca) / 25), ico(Shield, "gl"));
  return '<div class="nhero" style="--c:' + esc(c.couleur || "#4ea8ff") + '">' +
    '<div class="nh-top' + (c.avatar ? "" : " noimg") + '"' + (c.avatar ? ' style="--img:url(' + esc(c.avatar) + ')"' : "") + '><div class="nh-shade"></div>' +
    (c.avatar ? "" : '<div class="nh-ini">' + esc((c.nom || "?")[0]) + "</div>") +
    '<div class="nh-id"><h2>' + esc(c.nom || "Personnage") + "</h2><p>" + esc([c.race, classesTxt(c), "Niveau " + lv].filter(Boolean).join(" · ")) + "</p>" +
    '<div class="nh-xp"><span>XP ' + xp.toLocaleString("fr-FR") + (hi > lo ? " / " + hi.toLocaleString("fr-FR") : "") + '</span><div class="xbar"><i style="width:' + (px * 100).toFixed(1) + '%"></i></div></div></div></div>' +
    '<div class="nh-rings">' +
    ring("pv", "PV", num(pv.act), num(pv.max), pp, ico(Heart, "gl")) + bleu +
    "</div>" +
    (h.dv && h.dv.length ? '<div class="nh-dv"><span>🎲 Dés de vie</span>' + h.dv.map(x => '<b>d' + x.d + ' <em>' + x.reste + "/" + x.max + "</em></b>").join("") + "</div>" : "") +
    '<div class="nh-hex">' + Object.keys(AB_TXT).map(k => { const v = carE(c, k);
      return '<div class="hex" style="--k:' + AB_COL[k] + '"><small>' + AB_TXT[k] + "</small><b>" + v + "</b><i>" + sg(mod(v)) + "</i></div>"; }).join("") + "</div></div>";
}

export const AB_ICON = { for: BicepsFlexed, dex: Feather, con: Shield, int: Brain, sag: Eye, cha: Sparkle };
export const I = { Menu, Plus, Check, Pencil, Gem, Flame, Footprints, Wand, Package, X, BookMarked, MapPin, Swords: SwordsI, ChevronRight, ScrollText, Sparkles, Backpack, Dices, Heart, Shield, Star, UserRound, Users };
// couleurs des niveaux de sort (gemmes)
export const NIV_COL = ["#9fb0c8", "#4ea8ff", "#3fd6a0", "#a77bff", "#f2c14e", "#ff7a5c", "#ff5aa5", "#5ce1ff", "#d8e36a", "#ffffff"];
export const gem = col => '<svg class="ngem" viewBox="0 0 24 28" aria-hidden="true"><path d="M12 1 L22 10 L12 27 L2 10 Z" fill="' + col + '" fill-opacity=".22" stroke="' + col + '" stroke-width="1.6" stroke-linejoin="round"/><path d="M2 10 H22 M12 1 L8 10 L12 27 L16 10 Z" fill="none" stroke="' + col + '" stroke-width="1" stroke-opacity=".7"/></svg>';

// barre du bas de la fiche (le reste est dans le menu latéral)
export const NEO_BAR = ["id", "inv", "comp", "sorts", "notes"];
export const NEO_TAB_LAB = { id: "Résumé", inv: "Équipement", comp: "Compétences", notes: "Journal", car: "Caractéristiques" };

// ---- Icônes d'objets façon jeu de rôle médiéval (Game-icons.net, CC BY 3.0) ----
import { GI, GI_TYPE, GI_NOM } from "./neo-icones.js";
const sansAccent = t => String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const giSvg = n => '<svg class="gico" viewBox="0 0 512 512" aria-hidden="true">' + (GI[n] || GI.swap_bag || "") + "</svg>";
// l'icône vient d'abord du nom (katana, sablier…), sinon du type d'objet
// les matières (pierre, cristal…) ne priment pas sur un type porté précis : « Anneau de pierre » reste un anneau
const MATIERE = new Set(["cut-diamond", "crystal-cluster", "rune-stone"]);
const trouve = (t, type) => { for (const [re, ic] of GI_NOM) if (new RegExp("\\b(" + re + ")s?\\b").test(t) && !(MATIERE.has(ic) && type && type !== "divers")) return ic; return null; };
export function objIco(x, type) {
  // 1) le nom de l'objet (Sablier Astral, Lance de Narzhul…)
  let ic = trouve(sansAccent(x && x.nom), type);
  // 2) pour une arme ou un objet sans type précis, sa description (« katana », « épée »…)
  if (!ic && (type === "arme" || type === "divers")) ic = trouve(sansAccent(x && (x.note || "")).slice(0, 160), type);
  return giSvg(ic || GI_TYPE[type] || GI_TYPE.divers);
}
const SLOT_ICO = { md: "broadsword", mg: "round-shield", anneau1: "diamond-ring", anneau2: "diamond-ring" };
export const slotIco = s => giSvg(SLOT_ICO[s[0]] || GI_TYPE[s[3][0]] || GI_TYPE.divers);
export const GI_CREDIT = "Icônes d'objets : Game-icons.net (Lorc, Delapouite et contributeurs), CC BY 3.0";
