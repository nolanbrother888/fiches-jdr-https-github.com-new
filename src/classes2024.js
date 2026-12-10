import { SOUS_PLUS } from "./sous2024.js";
// Données de classes D&D 2024 (niveaux 1 à 20) pour JDR Fable.
// Résumés rédigés pour l'appli (pas de recopie des livres). Une sous-classe détaillée par classe
// (celle du document libre SRD 5.2), les autres sont listées par leur nom.
// cap : [niveau, nom, résumé]   res : ressources de classe dont le maximum suit le niveau
const L = (...v) => v; // tableau de 20 valeurs (niveaux 1 à 20)
const step = (pts) => { const a = []; let v = 0; for (let n = 1; n <= 20; n++) { if (pts[n] !== undefined) v = pts[n]; a.push(v); } return a; };
const modOf = (c, k) => Math.floor(((+((c.car || {})[k]) || 10) - 10) / 2);
const ATK = (nom, carac, des, type, extra) => Object.assign({ nom, kind: "arme", main: "", carac, bonusToucher: 0, maitrise: true, modDegats: true, des: [{ n: des, type }], fixe: [], pct: [], cout: "" }, extra || {});

export const CLASSES_2024 = {
  Barbare: {
    dv: 12, car: "for", lanceur: null,
    res: [
      { nom: "Rage", max: step({ 1: 2, 3: 3, 6: 4, 12: 5, 17: 6 }), reset: "Repos long", note: "1 utilisation revient après un repos court." }
    ],
    cap: [
      [1, "Rage", "Action bonus : résistance aux dégâts contondants, perforants et tranchants, bonus aux dégâts de Force (+2, +3 au niv. 9, +4 au niv. 16) et avantage en Force. Dure jusqu'à 10 minutes si tu continues d'attaquer ou de forcer."],
      [1, "Défense sans armure", "Sans armure, ta CA vaut 10 + mod. de Dextérité + mod. de Constitution (bouclier autorisé)."],
      [1, "Maîtrise d'arme", "Tu exploites la propriété de maîtrise de 2 armes de corps à corps (3 au niv. 4, 4 au niv. 10)."],
      [2, "Sens du danger", "Avantage aux sauvegardes de Dextérité tant que tu n'es pas neutralisé."],
      [2, "Attaque téméraire", "Tu attaques avec avantage en Force ce tour-ci, mais on t'attaque aussi avec avantage."],
      [3, "Sous-classe", "Choisis ta voie primitive."],
      [3, "Savoir primitif", "Une compétence de barbare en plus ; en rage, certains jets (Acrobaties, Intimidation, Perception, Discrétion, Survie) peuvent utiliser la Force."],
      [4, "Amélioration de caractéristique", "+2 à une caractéristique, +1 à deux, ou un don (aussi aux niv. 8, 12 et 16)."],
      [5, "Attaque supplémentaire", "Tu attaques deux fois quand tu prends l'action Attaquer."],
      [5, "Déplacement rapide", "+3 m de vitesse sans armure lourde."],
      [7, "Instinct sauvage", "Avantage aux jets d'initiative."],
      [7, "Bond instinctif", "Quand tu entres en rage, tu te déplaces de la moitié de ta vitesse."],
      [9, "Frappe brutale", "Avec l'attaque téméraire, tu peux renoncer à l'avantage pour +1d10 dégâts et un effet (repousser ou ralentir)."],
      [11, "Rage implacable", "À 0 PV en rage, sauvegarde de Constitution (DD 10, +5 à chaque fois) pour rester à un nombre de PV égal au double de ton niveau."],
      [13, "Frappe brutale améliorée", "Nouveaux effets de frappe brutale (sauvegarde ratée, coup étourdissant…)."],
      [15, "Rage persistante", "Ta rage ne s'arrête plus faute d'attaquer ; au jet d'initiative tu récupères toutes tes rages (1 fois par repos long)."],
      [17, "Frappe brutale améliorée", "La frappe brutale fait +2d10 et applique deux effets."],
      [18, "Puissance indomptable", "Si ton jet de Force fait moins que ta valeur de Force, tu peux utiliser cette valeur."],
      [19, "Don épique", "Un don épique de ton choix."],
      [20, "Champion primitif", "+4 en Force et en Constitution (maximum 25)."]
    ],
    sous: { "Voie du Berserker": [
      [3, "Frénésie", "En rage avec l'attaque téméraire, ta première attaque réussie du tour fait des dégâts en plus (autant de d6 que ton bonus de rage)."],
      [6, "Rage aveugle", "Immunité aux états charmé et effrayé pendant la rage (ces états cessent quand tu entres en rage)."],
      [10, "Représailles", "Quand une créature à 1,50 m te blesse, tu peux l'attaquer en réaction."],
      [14, "Présence intimidante", "Action bonus : les ennemis autour de toi font une sauvegarde de Sagesse ou sont effrayés 1 minute (1 fois par repos long, ou en dépensant une rage)."]
    ] },
    autres: ["Voie de l'Arbre-monde", "Voie du Cœur sauvage", "Voie du Fanatique"],
    kit: [ATK("Hache à deux mains", "for", "1d12", "tranchant"), ATK("Hachette (lancer)", "for", "1d6", "tranchant")]
  },

  Barde: {
    dv: 8, car: "cha", lanceur: "full",
    tours: step({ 1: 2, 4: 3, 10: 4 }),
    prepares: L(4, 5, 6, 7, 9, 10, 11, 12, 14, 15, 16, 16, 17, 17, 18, 18, 19, 20, 21, 22),
    res: [
      { nom: "Inspiration bardique", max: (n, c) => Math.max(1, modOf(c, "cha")), reset: n => n >= 5 ? "Repos court" : "Repos long", note: "Dé : d6 (d8 au niv. 5, d10 au niv. 10, d12 au niv. 15)." }
    ],
    cap: [
      [1, "Inspiration bardique", "Action bonus : un allié à 18 m gagne un dé d'inspiration à ajouter à un jet raté dans l'heure."],
      [1, "Incantation", "Sorts de barde avec le Charisme."],
      [2, "Touche-à-tout", "La moitié de ton bonus de maîtrise aux tests de compétences non maîtrisées."],
      [2, "Expertise", "Bonus de maîtrise doublé pour 2 compétences (2 de plus au niv. 9)."],
      [3, "Sous-classe", "Choisis ton collège."],
      [4, "Amélioration de caractéristique", "Aussi aux niv. 8, 12 et 16."],
      [5, "Source d'inspiration", "L'inspiration bardique revient après un repos court ; tu peux dépenser un emplacement pour en récupérer une."],
      [7, "Contre-charme", "En réaction, un allié qui rate une sauvegarde contre charme ou effroi peut la relancer avec avantage."],
      [10, "Secrets magiques", "Tes sorts préparés peuvent venir des listes de barde, clerc, druide et magicien."],
      [18, "Inspiration supérieure", "Au jet d'initiative, tu récupères des inspirations jusqu'à 2 si tu en as moins."],
      [19, "Don épique", "Un don épique de ton choix."],
      [20, "Mots de création", "Tu connais toujours Mot de pouvoir mortel et Mot de pouvoir guérisseur, et ils peuvent viser une 2e créature."]
    ],
    sous: { "Collège du Savoir": [
      [3, "Maîtrises supplémentaires", "3 compétences de ton choix."],
      [3, "Mots cinglants", "En réaction, tu dépenses une inspiration pour retrancher le dé à un jet d'attaque, de dégâts ou de caractéristique d'un ennemi."],
      [6, "Découvertes magiques", "2 sorts de n'importe quelle liste (barde, clerc, druide, magicien), toujours préparés."],
      [14, "Talent hors pair", "Si tu rates un test de caractéristique, tu peux y ajouter un dé d'inspiration."]
    ] },
    autres: ["Collège de la Danse", "Collège du Glamour", "Collège de la Vaillance"],
    kit: [ATK("Dague", "dex", "1d4", "perforant")]
  },

  Clerc: {
    dv: 8, car: "sag", lanceur: "full",
    tours: step({ 1: 3, 4: 4, 10: 5 }),
    prepares: L(4, 5, 6, 7, 9, 10, 11, 12, 14, 15, 16, 16, 17, 17, 18, 18, 19, 20, 21, 22),
    res: [
      { nom: "Conduit divin", max: step({ 2: 2, 6: 3, 18: 4 }), reset: "Repos long", note: "1 utilisation revient après un repos court." },
      { nom: "Intervention divine", max: step({ 10: 1 }), reset: "Repos long" }
    ],
    cap: [
      [1, "Incantation", "Sorts de clerc avec la Sagesse."],
      [1, "Ordre divin", "Protecteur (armes de guerre, armures lourdes) ou Thaumaturge (un tour de magie en plus, bonus en Arcanes/Religion)."],
      [2, "Conduit divin", "Renvoi des morts-vivants ou Étincelle divine (soins ou dégâts radiants/nécrotiques)."],
      [3, "Sous-classe", "Choisis ton domaine."],
      [4, "Amélioration de caractéristique", "Aussi aux niv. 8, 12 et 16."],
      [5, "Destruction des morts-vivants", "Le renvoi inflige aussi des dégâts radiants aux morts-vivants."],
      [7, "Frappes bénies", "Frappe divine (+1d8 sur une attaque d'arme) ou Incantation puissante (+ mod. Sagesse aux dégâts des tours de magie), une fois par tour."],
      [10, "Intervention divine", "Lance un sort de clerc de niveau 5 ou moins sans emplacement (1 fois par repos long)."],
      [14, "Frappes bénies améliorées", "Les frappes bénies font 2d8, ou tes tours de magie te soignent aussi."],
      [19, "Don épique", "Un don épique de ton choix."],
      [20, "Intervention divine supérieure", "Une fois, tu lances Souhait via l'intervention divine (puis 2d4 repos longs d'attente)."]
    ],
    sous: { "Domaine de la Vie": [
      [3, "Disciple de la vie", "Tes sorts de soins rendent 2 + niveau du sort PV en plus."],
      [3, "Sorts du domaine", "Sorts de soins toujours préparés selon ton niveau."],
      [3, "Préservation de la vie", "Conduit divin : tu répartis 5 × ton niveau de PV de soins entre les créatures proches (jusqu'à la moitié de leurs PV max)."],
      [6, "Guérisseur béni", "Quand tu soignes un autre, tu récupères aussi 2 + niveau du sort PV."],
      [17, "Guérison suprême", "Tes dés de soins comptent toujours au maximum."]
    ] },
    autres: ["Domaine de la Lumière", "Domaine de la Ruse", "Domaine de la Guerre"],
    kit: [ATK("Masse d'armes", "for", "1d6", "contondant")]
  },

  Druide: {
    dv: 8, car: "sag", lanceur: "full",
    tours: step({ 1: 2, 4: 3, 10: 4 }),
    prepares: L(4, 5, 6, 7, 9, 10, 11, 12, 14, 15, 16, 16, 17, 17, 18, 18, 19, 20, 21, 22),
    res: [
      { nom: "Forme sauvage", max: step({ 2: 2, 6: 3, 17: 4 }), reset: "Repos long", note: "1 utilisation revient après un repos court." }
    ],
    cap: [
      [1, "Incantation", "Sorts de druide avec la Sagesse."],
      [1, "Druidique", "Langue secrète des druides ; tu connais toujours Communication avec les animaux."],
      [1, "Ordre primitif", "Magicien (un tour de magie en plus, bonus en Arcanes/Nature) ou Gardien (armes de guerre, armure intermédiaire)."],
      [2, "Forme sauvage", "Action bonus : tu prends la forme d'une bête que tu as vue (FP 1/4 au niv. 2, 1/2 au niv. 4, 1 au niv. 8), pendant la moitié de ton niveau en heures."],
      [2, "Compagnon sauvage", "Tu dépenses un emplacement ou une forme sauvage pour lancer Appel de familier sans composantes."],
      [3, "Sous-classe", "Choisis ton cercle."],
      [4, "Amélioration de caractéristique", "Aussi aux niv. 8, 12 et 16."],
      [5, "Retour sauvage", "Tu peux dépenser un emplacement de sort pour récupérer une forme sauvage."],
      [7, "Fureur élémentaire", "Frappe primitive (+1d8 froid, feu, foudre ou tonnerre sur une attaque) ou Incantation puissante (+ mod. Sagesse aux tours de magie)."],
      [15, "Fureur élémentaire améliorée", "La frappe primitive passe à 2d8, ou tes tours de magie portent plus loin."],
      [18, "Sorts bestiaux", "Tu peux lancer des sorts en forme sauvage."],
      [19, "Don épique", "Un don épique de ton choix."],
      [20, "Archidruide", "À l'initiative, tu récupères une forme sauvage si tu n'en as plus ; tu peux convertir des formes en emplacements ; tu vieillis 10 fois moins vite."]
    ],
    sous: { "Cercle de la Terre": [
      [3, "Sorts du cercle", "Sorts toujours préparés selon le terrain choisi (aride, polaire, tempéré, tropical), qui changent à chaque repos long."],
      [3, "Aide de la terre", "Forme sauvage dépensée : une zone de 3 m à 18 m inflige 2d6 nécrotiques aux ennemis (sauvegarde de Con) et soigne 2d6 un allié (3d6 au niv. 10, 4d6 au niv. 14)."],
      [6, "Récupération naturelle", "Une fois par repos long, tu récupères des emplacements (total ≤ moitié de ton niveau de druide, pas de niveau 6+) et lances un sort de cercle sans emplacement."],
      [10, "Protection de la nature", "Immunité à l'empoisonnement et résistance à un type de dégâts lié à ton terrain."],
      [14, "Sanctuaire de la nature", "Forme sauvage dépensée : un cube de 4,50 m d'arbres spectraux donne un abri partiel aux alliés et ta résistance de terrain."]
    ] },
    autres: ["Cercle de la Lune", "Cercle de la Mer", "Cercle des Étoiles"],
    kit: [
      ATK("Bâton", "for", "1d6", "contondant"),
      ATK("Serpe", "for", "1d4", "tranchant"),
      ATK("Crosse des druides (bâton)", "sag", "1d8", "contondant", { degats: "Tour de magie Crosse des druides : le bâton utilise la Sagesse, d8 (d10 au niv. 5, d12 au niv. 11, 2d6 au niv. 17), dégâts contondants ou de force." })
    ]
  },

  Ensorceleur: {
    dv: 6, car: "cha", lanceur: "full",
    tours: step({ 1: 4, 4: 5, 10: 6 }),
    prepares: L(2, 4, 6, 7, 9, 10, 11, 12, 14, 15, 16, 16, 17, 17, 18, 18, 19, 20, 21, 22),
    res: [
      { nom: "Points de sorcellerie", max: n => n >= 2 ? n : 0, reset: "Repos long" },
      { nom: "Sorcellerie innée", max: step({ 1: 2 }), reset: "Repos long" }
    ],
    cap: [
      [1, "Incantation", "Sorts d'ensorceleur avec le Charisme."],
      [1, "Sorcellerie innée", "Action bonus, 1 minute : +1 au DD de tes sorts et avantage à tes attaques de sort (2 fois par repos long)."],
      [2, "Source de magie", "Points de sorcellerie égaux à ton niveau ; conversion entre points et emplacements."],
      [2, "Métamagie", "2 options pour modifier tes sorts avec des points (2 de plus aux niv. 10 et 17)."],
      [3, "Sous-classe", "Choisis l'origine de ta magie."],
      [4, "Amélioration de caractéristique", "Aussi aux niv. 8, 12 et 16."],
      [5, "Restauration sorcière", "Après un repos court, tu récupères des points de sorcellerie (moitié de ton niveau), 1 fois par repos long."],
      [7, "Ensorcellement", "Tu peux activer la sorcellerie innée en dépensant 2 points."],
      [19, "Don épique", "Un don épique de ton choix."],
      [20, "Apothéose arcanique", "Sous sorcellerie innée, une métamagie gratuite par tour."]
    ],
    sous: { "Sorcellerie draconique": [
      [3, "Résilience draconique", "+3 PV max puis +1 par niveau ; sans armure, CA = 10 + Dex + Cha."],
      [3, "Sorts draconiques", "Sorts toujours préparés liés aux dragons."],
      [6, "Affinité élémentaire", "Résistance à un type de dégâts lié à ton dragon, et + mod. Charisme aux dégâts de ce type."],
      [14, "Ailes de dragon", "Action bonus : des ailes te donnent une vitesse de vol de 18 m pendant 1 heure."],
      [18, "Compagnon dragon", "Tu lances Invocation de dragon sans composantes matérielles, 1 fois sans emplacement par repos long."]
    ] },
    autres: ["Sorcellerie aberrante", "Sorcellerie mécanique", "Magie sauvage"],
    kit: [ATK("Lance", "for", "1d6", "perforant"), ATK("Dague", "dex", "1d4", "perforant")]
  },

  Guerrier: {
    dv: 10, car: "for", lanceur: null,
    res: [
      { nom: "Second souffle", max: step({ 1: 2, 4: 3, 10: 4 }), reset: "Repos long", note: "1 utilisation revient après un repos court. Soigne 1d10 + niveau de guerrier." },
      { nom: "Fougue", max: step({ 2: 1, 17: 2 }), reset: "Repos court" },
      { nom: "Indomptable", max: step({ 9: 1, 13: 2, 17: 3 }), reset: "Repos long" }
    ],
    cap: [
      [1, "Style de combat", "Un don de style de combat (Archerie, Défense, Duel, Arme à deux mains…)."],
      [1, "Second souffle", "Action bonus : tu récupères 1d10 + ton niveau de guerrier en PV."],
      [1, "Maîtrise d'arme", "Propriété de maîtrise de 3 armes (4 au niv. 4, 5 au niv. 10, 6 au niv. 16)."],
      [2, "Fougue", "Une action supplémentaire pendant ton tour (pas la Magie)."],
      [2, "Esprit tactique", "Si tu rates un test de caractéristique, tu dépenses un second souffle pour ajouter 1d10."],
      [3, "Sous-classe", "Choisis ton archétype."],
      [4, "Amélioration de caractéristique", "Aussi aux niv. 6, 8, 12, 14 et 16."],
      [5, "Attaque supplémentaire", "Deux attaques par action Attaquer (trois au niv. 11, quatre au niv. 20)."],
      [5, "Déplacement tactique", "Quand tu utilises le second souffle, tu te déplaces de la moitié de ta vitesse sans attaques d'opportunité."],
      [9, "Indomptable", "Relance une sauvegarde ratée avec un bonus égal à ton niveau de guerrier."],
      [9, "Maître tacticien", "Une fois par tour, tu remplaces une attaque par l'action Aider contre une cible proche."],
      [13, "Attaques étudiées", "Si tu rates une créature, ta prochaine attaque contre elle a l'avantage."],
      [19, "Don épique", "Un don épique de ton choix."]
    ],
    sous: { "Champion": [
      [3, "Critique amélioré", "Critique sur 19 ou 20."],
      [3, "Athlète remarquable", "Avantage à l'initiative et aux tests d'Athlétisme ; après un critique, déplacement de la moitié de ta vitesse."],
      [7, "Style de combat supplémentaire", "Un deuxième don de style de combat."],
      [10, "Combattant héroïque", "Pendant un combat, tu gagnes l'inspiration héroïque au début de ton tour si tu ne l'as pas."],
      [15, "Critique supérieur", "Critique sur 18 à 20."],
      [18, "Survivant", "Avantage aux jets contre la mort ; si tu as moins de la moitié de tes PV, tu récupères 5 + mod. Con PV au début de ton tour."]
    ] },
    autres: ["Maître de guerre", "Chevalier occulte", "Guerrier psi"],
    kit: [ATK("Épée à deux mains", "for", "2d6", "tranchant"), ATK("Javeline", "for", "1d6", "perforant")]
  },

  Magicien: {
    dv: 6, car: "int", lanceur: "full",
    tours: step({ 1: 3, 4: 4, 10: 5 }),
    prepares: L(4, 5, 6, 7, 9, 10, 11, 12, 14, 15, 16, 16, 17, 18, 19, 21, 22, 23, 24, 25),
    res: [
      { nom: "Récupération arcanique", max: step({ 1: 1 }), reset: "Repos long" }
    ],
    cap: [
      [1, "Incantation", "Sorts de magicien avec l'Intelligence, notés dans ton grimoire."],
      [1, "Adepte des rituels", "Tu lances tes sorts rituels sans les préparer."],
      [1, "Récupération arcanique", "Après un repos court, tu récupères des emplacements (total ≤ moitié de ton niveau, pas de niveau 6+), 1 fois par repos long."],
      [2, "Érudit", "Expertise dans une compétence d'Intelligence maîtrisée."],
      [3, "Sous-classe", "Choisis ta tradition arcanique."],
      [4, "Amélioration de caractéristique", "Aussi aux niv. 8, 12 et 16."],
      [5, "Mémorisation de sort", "Après un repos court, tu échanges un sort préparé contre un autre du grimoire."],
      [18, "Maîtrise des sorts", "Un sort de niveau 1 et un de niveau 2 lancés à volonté à leur niveau le plus bas."],
      [19, "Don épique", "Un don épique de ton choix."],
      [20, "Sorts signatures", "Deux sorts de niveau 3 toujours préparés, chacun lancé une fois sans emplacement par repos court."]
    ],
    sous: { "Évocateur": [
      [3, "Savant en évocation", "Deux sorts d'évocation gratuits dans ton grimoire, et un de plus à chaque nouveau niveau de sort."],
      [3, "Tour de magie puissant", "Si une cible réussit sa sauvegarde contre ton tour de magie, elle subit quand même la moitié des dégâts."],
      [6, "Sorts sculptés", "Tes alliés choisis réussissent automatiquement leur sauvegarde contre ton sort d'évocation et ne subissent aucun dégât."],
      [10, "Évocation renforcée", "+ mod. Intelligence aux dégâts de tes sorts d'évocation."],
      [14, "Surcharge", "Dégâts maximaux pour un sort de niveau 1 à 5 ; utilisations suivantes avant un repos long : dégâts nécrotiques pour toi."]
    ] },
    autres: ["Abjurateur", "Devin", "Illusionniste"],
    kit: [ATK("Bâton", "for", "1d6", "contondant"), ATK("Dague", "dex", "1d4", "perforant")]
  },

  Moine: {
    dv: 8, car: "dex", lanceur: null,
    res: [
      { nom: "Points de discipline", max: n => n >= 2 ? n : 0, reset: "Repos court" }
    ],
    cap: [
      [1, "Arts martiaux", "Dé d'arts martiaux (d6, d8 au niv. 5, d10 au niv. 11, d12 au niv. 17) pour tes frappes à mains nues et armes de moine ; attaque à mains nues en action bonus."],
      [1, "Défense sans armure", "Sans armure ni bouclier, CA = 10 + Dex + Sagesse."],
      [2, "Discipline du moine", "Points de discipline (= niveau) : Déluge de coups, Défense patiente, Pas du vent."],
      [2, "Mouvement sans armure", "+3 m de vitesse (davantage aux niveaux supérieurs)."],
      [2, "Métabolisme surnaturel", "À l'initiative, tu récupères tous tes points de discipline et soignes un dé d'arts martiaux + niveau (1 fois par repos long)."],
      [3, "Sous-classe", "Choisis ta tradition."],
      [3, "Parade des projectiles", "Réaction : réduis les dégâts d'une attaque à distance ou d'arme et renvoie le projectile."],
      [4, "Amélioration de caractéristique", "Aussi aux niv. 8, 12 et 16."],
      [4, "Chute ralentie", "Réaction : réduis les dégâts de chute de 5 × ton niveau."],
      [5, "Attaque supplémentaire", "Deux attaques par action Attaquer."],
      [5, "Frappe étourdissante", "1 point : la cible fait une sauvegarde de Constitution ou est étourdie jusqu'à ton prochain tour."],
      [6, "Frappes empuissantées", "Tes frappes à mains nues peuvent infliger des dégâts de force."],
      [7, "Dérobade", "Réussite à une sauvegarde de Dextérité : aucun dégât ; échec : moitié."],
      [9, "Mouvement acrobatique", "Tu cours sur les murs et sur l'eau pendant ton tour."],
      [10, "Discipline accrue", "Tes options de discipline s'améliorent."],
      [10, "Purification du corps", "Action : tu mets fin aux états charmé, effrayé ou empoisonné."],
      [13, "Parade des sorts", "Ta parade des projectiles fonctionne aussi contre les attaques de sort."],
      [14, "Âme de diamant", "Maîtrise de toutes les sauvegardes ; 1 point pour relancer une sauvegarde ratée."],
      [15, "Esprit inépuisable", "À l'initiative, si tu as moins de 4 points de discipline, tu remontes à 4."],
      [18, "Défense supérieure", "3 points : résistance à tous les dégâts sauf force pendant 1 minute."],
      [19, "Don épique", "Un don épique de ton choix."],
      [20, "Corps et esprit", "+4 en Dextérité et en Sagesse (maximum 25)."]
    ],
    sous: { "Guerrier de la Paume": [
      [3, "Technique de la paume", "Avec le Déluge de coups, chaque coup peut faire tomber, repousser de 4,50 m ou empêcher les réactions."],
      [6, "Intégrité du corps", "Action bonus : tu récupères un dé d'arts martiaux + mod. Sagesse PV (Sagesse fois par repos long)."],
      [11, "Pas véloce", "Avec Pas du vent, tu peux aussi faire une frappe à mains nues."],
      [17, "Paume vibrante", "Tu laisses une vibration dans la cible qui explose plus tard pour 10d12 dégâts de force (moitié si sauvegarde)."]
    ] },
    autres: ["Guerrier de l'Ombre", "Guerrier des Éléments", "Guerrier de la Miséricorde"],
    kit: [ATK("Frappe à mains nues (arts martiaux)", "dex", "1d6", "contondant"), ATK("Lance", "dex", "1d6", "perforant")]
  },

  Occultiste: {
    dv: 8, car: "cha", lanceur: "pacte",
    tours: step({ 1: 2, 4: 3, 10: 4 }),
    prepares: L(2, 3, 4, 5, 6, 7, 8, 9, 10, 10, 11, 11, 12, 12, 13, 13, 14, 14, 15, 15),
    res: [
      { nom: "Astuce magique", max: step({ 2: 1 }), reset: "Repos long", note: "Récupère des emplacements de pacte après 1 minute de rituel." },
      { nom: "Arcanum mystique", max: step({ 11: 1, 13: 2, 15: 3, 17: 4 }), reset: "Repos long", note: "Un sort de niveau 6 (puis 7, 8, 9) lancé une fois sans emplacement." }
    ],
    cap: [
      [1, "Manifestations occultes", "Invocations occultes (1 au niv. 1, puis de plus en plus jusqu'à 10)."],
      [1, "Magie de pacte", "Emplacements de pacte au niveau maximal, récupérés après un repos court ; Charisme."],
      [2, "Astuce magique", "Rituel d'une minute pour récupérer des emplacements de pacte (1 fois par repos long)."],
      [3, "Sous-classe", "Choisis ton protecteur."],
      [4, "Amélioration de caractéristique", "Aussi aux niv. 8, 12 et 16."],
      [9, "Contacter un protecteur", "Tu lances Contact avec un autre plan pour joindre ton protecteur, réussite automatique (1 fois par repos long)."],
      [11, "Arcanum mystique", "Un sort de niveau 6 lancé une fois par repos long (niv. 7 au 13, niv. 8 au 15, niv. 9 au 17)."],
      [19, "Don épique", "Un don épique de ton choix."],
      [20, "Maître de l'occulte", "Astuce magique te rend tous tes emplacements de pacte."]
    ],
    sous: { "Protecteur Fiélon": [
      [3, "Bénédiction du ténébreux", "Quand tu fais tomber un ennemi à 0 PV, tu gagnes mod. Charisme + niveau d'occultiste PV temporaires."],
      [3, "Sorts du fiélon", "Sorts toujours préparés liés à ton protecteur."],
      [6, "Chance du ténébreux", "Ajoute 1d10 à un test de caractéristique ou une sauvegarde (Charisme fois par repos long)."],
      [10, "Résilience fiélonne", "Après un repos, tu choisis une résistance à un type de dégâts (sauf force)."],
      [14, "Projection en enfer", "Quand tu touches, la cible traverse les plans inférieurs : 8d10 dégâts psychiques (1 fois par repos long)."]
    ] },
    autres: ["Protecteur Archifée", "Protecteur Céleste", "Protecteur Grand Ancien"],
    kit: [ATK("Dague", "dex", "1d4", "perforant"), ATK("Décharge occulte", "cha", "1d10", "force", { kind: "sort", degats: "Tour de magie : 1 rayon (2 au niv. 5, 3 au niv. 11, 4 au niv. 17), 36 m." })]
  },

  Paladin: {
    dv: 10, car: "cha", lanceur: "demi",
    prepares: L(2, 3, 4, 5, 6, 6, 7, 7, 9, 9, 10, 10, 11, 11, 12, 12, 14, 14, 15, 15),
    res: [
      { nom: "Imposition des mains (PV)", max: n => 5 * n, reset: "Repos long", note: "Réserve de soins ; 5 PV soignent aussi un empoisonnement." },
      { nom: "Châtiment gratuit", max: step({ 2: 1 }), reset: "Repos long", note: "Châtiment divin sans emplacement." },
      { nom: "Conduit divin", max: step({ 3: 2, 11: 3 }), reset: "Repos long", note: "1 utilisation revient après un repos court." }
    ],
    cap: [
      [1, "Imposition des mains", "Action bonus : réserve de 5 × niveau PV de soins."],
      [1, "Incantation", "Sorts de paladin avec le Charisme."],
      [1, "Maîtrise d'arme", "Propriété de maîtrise de 2 armes."],
      [2, "Style de combat", "Un don de style de combat, ou un style de champion béni (tours de magie de clerc)."],
      [2, "Châtiment du paladin", "Tu connais toujours Châtiment divin, et tu le lances une fois sans emplacement par repos long."],
      [3, "Conduit divin", "Sens divin, plus l'option de ton serment."],
      [3, "Sous-classe", "Choisis ton serment."],
      [4, "Amélioration de caractéristique", "Aussi aux niv. 8, 12 et 16."],
      [5, "Attaque supplémentaire", "Deux attaques par action Attaquer."],
      [5, "Destrier fidèle", "Tu connais toujours Appel de destrier, et tu le lances une fois sans emplacement par repos long."],
      [6, "Aura de protection", "Toi et tes alliés à 3 m ajoutez ton mod. Charisme aux sauvegardes."],
      [9, "Abjurer les ennemis", "Conduit divin : les ennemis proches qui ratent une sauvegarde de Sagesse sont effrayés."],
      [10, "Aura de courage", "Toi et tes alliés dans l'aura ne pouvez pas être effrayés."],
      [11, "Frappes radiantes", "Tes attaques d'arme au corps à corps infligent +1d8 radiants."],
      [14, "Toucher purifiant", "Tu mets fin à un sort sur toi ou sur un allié (Charisme fois par repos long)."],
      [18, "Expansion d'aura", "Tes auras portent à 9 m."],
      [19, "Don épique", "Un don épique de ton choix."]
    ],
    sous: { "Serment de Dévotion": [
      [3, "Sorts du serment", "Sorts toujours préparés liés à ton serment."],
      [3, "Arme sacrée", "Conduit divin : ton arme ajoute ton Charisme aux attaques, inflige des dégâts radiants et éclaire, pendant 10 minutes."],
      [7, "Aura de dévotion", "Toi et tes alliés dans l'aura ne pouvez pas être charmés."],
      [15, "Châtiment protecteur", "Quand tu lances Châtiment divin, tes alliés proches gagnent un abri partiel jusqu'à ton prochain tour."],
      [20, "Nimbe sacré", "Action bonus, 10 minutes : aura de lumière, dégâts radiants aux ennemis et avantage aux sauvegardes contre fiélons et morts-vivants (1 fois par repos long)."]
    ] },
    autres: ["Serment de Gloire", "Serment des Anciens", "Serment de Vengeance"],
    kit: [ATK("Épée longue", "for", "1d8", "tranchant"), ATK("Javeline", "for", "1d6", "perforant")]
  },

  Rôdeur: {
    dv: 10, car: "sag", lanceur: "demi",
    prepares: L(2, 3, 4, 5, 6, 6, 7, 7, 9, 9, 10, 10, 11, 11, 12, 12, 14, 14, 15, 15),
    res: [
      { nom: "Ennemi juré (Marque du chasseur)", max: step({ 1: 2, 5: 3, 9: 4, 13: 5, 17: 6 }), reset: "Repos long", note: "Marque du chasseur sans emplacement." }
    ],
    cap: [
      [1, "Incantation", "Sorts de rôdeur avec la Sagesse."],
      [1, "Ennemi juré", "Tu connais toujours Marque du chasseur et tu la lances plusieurs fois sans emplacement."],
      [1, "Maîtrise d'arme", "Propriété de maîtrise de 2 armes."],
      [2, "Explorateur aguerri", "Expertise dans une compétence, et 2 langues."],
      [2, "Style de combat", "Un don de style de combat, ou un style de guerrier druidique (tours de magie de druide)."],
      [3, "Sous-classe", "Choisis ton archétype."],
      [4, "Amélioration de caractéristique", "Aussi aux niv. 8, 12 et 16."],
      [5, "Attaque supplémentaire", "Deux attaques par action Attaquer."],
      [6, "Vagabond", "+3 m de vitesse, escalade et nage."],
      [9, "Expertise", "Expertise dans 2 compétences."],
      [10, "Infatigable", "Action : PV temporaires (1d8 + Sagesse) ; un repos court réduit l'épuisement."],
      [13, "Chasseur implacable", "Les dégâts ne rompent plus ta concentration sur Marque du chasseur."],
      [14, "Voile de la nature", "Action bonus : tu deviens invisible jusqu'à la fin de ton prochain tour."],
      [17, "Chasseur précis", "Avantage aux attaques contre la créature marquée."],
      [18, "Sens sauvages", "Vision aveugle sur 9 m."],
      [19, "Don épique", "Un don épique de ton choix."],
      [20, "Tueur d'ennemis", "Le dé de Marque du chasseur passe à d10."]
    ],
    sous: { "Chasseur": [
      [3, "Savoir du chasseur", "Tu connais les immunités, résistances et vulnérabilités de la créature marquée."],
      [3, "Proie du chasseur", "Briseur de colosse (+1d8 une fois par tour sur une cible blessée) ou Tueur de hordes (une attaque sur une 2e cible proche)."],
      [7, "Tactiques défensives", "Échapper à la horde ou Défense contre les attaques multiples."],
      [11, "Proie supérieure", "Les dégâts de Marque du chasseur touchent aussi une 2e créature proche."],
      [15, "Défense supérieure du chasseur", "Réaction : résistance aux dégâts d'une attaque, et un ennemi proche subit à ta place."]
    ] },
    autres: ["Maître des bêtes", "Traqueur des ténèbres", "Vagabond féérique"],
    kit: [ATK("Arc long", "dex", "1d8", "perforant"), ATK("Cimeterre", "dex", "1d6", "tranchant"), ATK("Épée courte", "dex", "1d6", "perforant")]
  },

  Roublard: {
    dv: 8, car: "dex", lanceur: null,
    res: [
      { nom: "Coup de chance", max: step({ 20: 1 }), reset: "Repos court" }
    ],
    cap: [
      [1, "Expertise", "Bonus de maîtrise doublé pour 2 compétences (2 de plus au niv. 6)."],
      [1, "Attaque sournoise", "Une fois par tour, +1d6 dégâts (et 1d6 de plus tous les 2 niveaux) avec avantage ou un allié à côté de la cible."],
      [1, "Jargon des voleurs", "Langage secret des voleurs, plus une langue."],
      [1, "Maîtrise d'arme", "Propriété de maîtrise de 2 armes."],
      [2, "Ruse", "Action bonus : Foncer, Se désengager ou Se cacher."],
      [3, "Sous-classe", "Choisis ton archétype."],
      [3, "Visée stable", "Action bonus : avantage à ta prochaine attaque si tu ne bouges pas."],
      [4, "Amélioration de caractéristique", "Aussi aux niv. 8, 10, 12 et 16."],
      [5, "Frappe rusée", "Tu remplaces des dés d'attaque sournoise par des effets (empoisonner, faire tomber, se retirer)."],
      [5, "Esquive instinctive", "Réaction : tu divises par deux les dégâts d'une attaque."],
      [7, "Dérobade", "Réussite à une sauvegarde de Dextérité : aucun dégât ; échec : moitié."],
      [7, "Talent fiable", "Un 9 ou moins au d20 d'une compétence maîtrisée compte comme 10."],
      [11, "Frappe rusée améliorée", "Deux effets de frappe rusée par attaque sournoise."],
      [14, "Frappes sournoises", "Nouveaux effets : hébéter, assommer, obscurcir."],
      [15, "Esprit fuyant", "Maîtrise des sauvegardes de Sagesse et de Charisme."],
      [18, "Insaisissable", "Aucun jet d'attaque n'a l'avantage contre toi."],
      [19, "Don épique", "Un don épique de ton choix."],
      [20, "Coup de chance", "Transforme un test raté en 20 naturel (1 fois par repos court)."]
    ],
    sous: { "Voleur": [
      [3, "Mains rapides", "Avec la Ruse : escamotage, crochetage ou utiliser un objet."],
      [3, "Monte-en-l'air", "Vitesse d'escalade égale à ta vitesse ; sauts plus longs."],
      [9, "Discrétion suprême", "Avantage à la Discrétion si tu ne dépasses pas la moitié de ta vitesse."],
      [13, "Utilisation d'objets magiques", "Tu ignores les restrictions de classe des objets magiques et peux harmoniser 4 objets."],
      [17, "Réflexes de voleur", "Deux tours au premier round d'un combat."]
    ] },
    autres: ["Assassin", "Escroc arcanique", "Âme acérée"],
    kit: [ATK("Rapière", "dex", "1d8", "perforant"), ATK("Arc court", "dex", "1d6", "perforant"), ATK("Dague", "dex", "1d4", "perforant")]
  },

  Artificier: {
    dv: 8, car: "int", lanceur: "demi",
    tours: step({ 1: 2, 10: 3, 14: 4 }),
    prepares: L(2, 3, 4, 5, 6, 6, 7, 7, 9, 9, 10, 10, 11, 11, 12, 12, 14, 14, 15, 15),
    res: [
      { nom: "Éclair de génie", max: (n, c) => n >= 7 ? Math.max(1, modOf(c, "int")) : 0, reset: "Repos long" }
    ],
    cap: [
      [1, "Bricolage magique", "Tu crées de petits objets utiles avec tes outils de voleur ou d'artisan."],
      [1, "Incantation", "Sorts d'artificier avec l'Intelligence, lancés à travers des outils."],
      [2, "Infusions / Plans", "Tu imprègnes des objets de propriétés magiques (nombre selon ton niveau)."],
      [3, "Sous-classe", "Choisis ta spécialité."],
      [4, "Amélioration de caractéristique", "Aussi aux niv. 8, 12 et 16."],
      [6, "Expertise des outils", "Bonus de maîtrise doublé avec les outils."],
      [7, "Éclair de génie", "Réaction : + mod. Intelligence au test ou à la sauvegarde d'un allié proche."],
      [10, "Adepte des objets magiques", "Une harmonisation de plus, objets créés plus vite."],
      [11, "Objet de stockage", "Un objet garde un sort de niveau 1 à 3 utilisable plusieurs fois."],
      [14, "Savant en objets magiques", "Encore une harmonisation, restrictions ignorées."],
      [18, "Maître des objets magiques", "Six objets harmonisés."],
      [20, "Âme de l'artifice", "+1 aux sauvegardes par objet harmonisé ; tu peux éviter de tomber à 0 PV."]
    ],
    sous: {},
    autres: ["Alchimiste", "Armurier", "Artilleur", "Forgeron de guerre"],
    kit: [ATK("Arbalète légère", "dex", "1d8", "perforant"), ATK("Marteau léger", "for", "1d4", "contondant")]
  }
};

// Sous-classes hors SRD : on ajoute leurs capacités (résumés maison)
for (const [cl, L] of Object.entries(SOUS_PLUS)) { const C = CLASSES_2024[cl]; if (!C) continue;
  for (const [nom, f] of Object.entries(L)) { C.sous[nom] = f; C.autres = (C.autres || []).filter(x => x !== nom); } }

// Niveau de sort maximum qu'une classe peut lancer à son niveau (pour limiter le Grimoire)
const SLOT_MAX = [0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 9, 9];
const PACT_L = [0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5];
export function niveauSortMax(nomClasse, niv, sous) {
  const C = CLASSES_2024[nomClasse]; niv = Math.max(0, Math.min(20, +niv || 0));
  if (!C || !niv) return -1;
  if (C.lanceur === "full") return SLOT_MAX[niv];
  if (C.lanceur === "demi") return Math.min(5, SLOT_MAX[Math.ceil(niv / 2)]);
  if (C.lanceur === "pacte") return niv >= 17 ? 9 : niv >= 15 ? 8 : niv >= 13 ? 7 : niv >= 11 ? 6 : PACT_L[niv];
  // tiers de lanceur (chevalier occulte, escroc arcanique)
  if (/occulte|arcanique/i.test(sous || "") && niv >= 3) return Math.min(4, SLOT_MAX[Math.ceil(niv / 3)]);
  return -1;
}
export function nbTours(nomClasse, niv) { const C = CLASSES_2024[nomClasse]; return C && C.tours ? C.tours[Math.max(1, Math.min(20, +niv || 1)) - 1] : 0; }
export function nbPrepares(nomClasse, niv) { const C = CLASSES_2024[nomClasse]; return C && C.prepares ? C.prepares[Math.max(1, Math.min(20, +niv || 1)) - 1] : 0; }
// Ressources attendues pour une classe à un niveau donné
export function ressourcesClasse(nomClasse, niv, c) {
  const C = CLASSES_2024[nomClasse]; niv = Math.max(1, Math.min(20, +niv || 1)); if (!C) return [];
  return C.res.map(r => ({ nom: r.nom, max: typeof r.max === "function" ? r.max(niv, c) : r.max[niv - 1], reset: typeof r.reset === "function" ? r.reset(niv) : r.reset, note: r.note || "" })).filter(r => r.max > 0);
}
// Capacités débloquées (classe + sous-classe libre), et prochaine à venir
export function capacitesClasse(nomClasse, niv, sous) {
  const C = CLASSES_2024[nomClasse]; niv = +niv || 0; if (!C) return { acquises: [], aVenir: [] };
  const S = sous && C.sous[sous] ? C.sous[sous].map(x => [x[0], x[1], x[2], sous]) : [];
  const tout = C.cap.map(x => [x[0], x[1], x[2], ""]).concat(S).sort((a, b) => a[0] - b[0]);
  return { acquises: tout.filter(x => x[0] <= niv), aVenir: tout.filter(x => x[0] > niv) };
}
export function sousClasses(nomClasse) { const C = CLASSES_2024[nomClasse]; return C ? Object.keys(C.sous).concat(C.autres || []) : []; }
export function sousLibre(nomClasse, sous) { const C = CLASSES_2024[nomClasse]; return !!(C && C.sous[sous]); }
export function kitClasse(nomClasse) { const C = CLASSES_2024[nomClasse]; return C ? JSON.parse(JSON.stringify(C.kit || [])) : []; }
