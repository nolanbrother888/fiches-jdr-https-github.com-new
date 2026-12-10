// Capacités des sous-classes hors SRD (résumés maison, règles 2024 simplifiées)
// Format : [niveau, nom, résumé]
export const SOUS_PLUS = {
  Barbare: {
    "Voie de l'Arbre-monde": [
      [3, "Vitalité de l'arbre", "En entrant en rage, tu gagnes des PV temporaires égaux à ton niveau de barbare. Au début de chacun de tes tours en rage, un allié à 3 m gagne des PV temporaires (autant de d6 que ton bonus de rage)."],
      [6, "Branches de l'arbre", "Réaction en rage : une créature que tu vois à 9 m fait une sauvegarde de Force ou est téléportée à côté de toi et sa vitesse tombe à 0 jusqu'à la fin du tour."],
      [10, "Racines frappantes", "Avec une arme lourde ou polyvalente, ta portée augmente de 3 m et tu peux ajouter l'effet Poussée ou Renversement à tes coups."],
      [14, "Voyage le long de l'arbre", "En rage, action bonus : téléportation jusqu'à 18 m. Une fois par rage, 45 m en emmenant jusqu'à 6 alliés proches."]
    ],
    "Voie du Cœur sauvage": [
      [3, "Parleur des animaux", "Tu peux lancer Sens animal et Communication avec les animaux en rituel."],
      [3, "Rage sauvage", "En entrant en rage, choisis un esprit : Ours (résistance à tous les dégâts sauf force, nécrotique, psychique et radiant), Aigle (Foncer et Se désengager en action bonus) ou Loup (tes alliés ont l'avantage contre les ennemis à 1,50 m de toi)."],
      [6, "Aspect sauvage", "Après un repos long, choisis : Hibou (vision dans le noir 18 m), Panthère (escalade égale à ta vitesse) ou Saumon (nage égale à ta vitesse)."],
      [10, "Parleur de la nature", "Tu peux lancer Communion avec la nature en rituel."],
      [14, "Puissance sauvage", "En rage, choisis en plus : Faucon (vol égal à ta vitesse), Lion (les ennemis à 1,50 m ont le désavantage contre les autres que toi) ou Bélier (une cible de taille Grande ou moins touchée est jetée à terre)."]
    ],
    "Voie du Fanatique": [
      [3, "Fureur divine", "En rage, ta première créature touchée à chaque tour subit 1d6 + la moitié de ton niveau de barbare en dégâts nécrotiques ou radiants."],
      [3, "Guerrier des dieux", "Réserve de 4 d12 (5 au niv. 6, 6 au 12, 7 au 17). Action bonus : dépense des dés et récupère autant de PV. Repos long pour la recharger."],
      [6, "Concentration fanatique", "Une fois par rage, si tu rates une sauvegarde, tu la relances avec ton bonus de rage en plus."],
      [10, "Présence zélée", "Action bonus : jusqu'à 10 alliés ont l'avantage aux attaques et aux sauvegardes jusqu'à ton prochain tour. Une fois par repos long, ou en dépensant une Rage."],
      [14, "Rage des dieux", "Une fois par repos long, en entrant en rage : vol égal à ta vitesse, résistance nécrotique, psychique et radiant, et en réaction tu dépenses une Rage pour qu'un allié qui tombe à 0 PV reste debout."]
    ]
  },
  Barde: {
    "Collège de la Danse": [
      [3, "Jeu de jambes éblouissant", "Sans armure ni bouclier : CA = 10 + Dex + Cha. Tes frappes à mains nues utilisent ton dé d'inspiration + Dex. Quand tu donnes une inspiration, tu peux faire une frappe à mains nues."],
      [6, "Mouvement inspiré", "Réaction, en dépensant une inspiration quand un ennemi finit son tour près de toi : toi et un allié vous déplacez de la moitié de votre vitesse sans provoquer d'attaque d'opportunité."],
      [6, "Esquive en tandem", "Quand l'initiative est lancée, tu dépenses une inspiration : toi et tes alliés proches ajoutez le dé à l'initiative."],
      [14, "Évasion menée", "Sauvegarde de Dex réussie contre une zone : aucun dégât (moitié si ratée). Tu peux en faire profiter les alliés à 1,50 m."]
    ],
    "Collège du Glamour": [
      [3, "Manteau d'inspiration", "Action bonus, en dépensant une inspiration : jusqu'à Cha créatures gagnent 2 × le dé en PV temporaires et peuvent se déplacer en réaction sans provoquer."],
      [3, "Magie envoûtante", "Après un sort d'enchantement ou d'illusion, une cible fait une sauvegarde de Sagesse ou est charmée ou effrayée 1 minute."],
      [6, "Manteau de majesté", "Action bonus : pendant 1 minute (concentration), tu lances Injonction sans emplacement à chaque tour."],
      [14, "Majesté inébranlable", "Action bonus : pendant 1 minute, qui veut t'attaquer fait une sauvegarde de Charisme ou doit choisir une autre cible."]
    ],
    "Collège de la Vaillance": [
      [3, "Entraînement martial", "Maîtrise des armes de guerre, des armures intermédiaires et des boucliers."],
      [3, "Inspiration de combat", "Un allié inspiré peut ajouter le dé à ses dégâts, ou à sa CA en réaction contre une attaque."],
      [6, "Attaque supplémentaire", "Deux attaques par action Attaque. Tu peux remplacer l'une d'elles par un tour de magie."],
      [14, "Magie de combat", "Après avoir lancé un sort avec ton action, tu peux faire une attaque en action bonus."]
    ]
  },
  Clerc: {
    "Domaine de la Lumière": [
      [3, "Embrasement radieux", "Conduit divin, action : les créatures que tu choisis à 9 m font une sauvegarde de Con, 2d10 + niveau de clerc dégâts radiants (moitié si réussie)."],
      [3, "Lueur de protection", "Réaction : un attaquant que tu vois a le désavantage sur son attaque. Sag fois par repos long."],
      [6, "Lueur améliorée", "La Lueur de protection fonctionne aussi pour protéger un allié et revient en partie au repos court."],
      [17, "Couronne de lumière", "Action : aura de lumière 1 minute. Les ennemis dedans ont le désavantage aux sauvegardes contre tes sorts de feu ou radiants."]
    ],
    "Domaine de la Ruse": [
      [3, "Bénédiction de l'escroc", "Action : un allié a l'avantage aux tests de Discrétion pendant 1 heure."],
      [3, "Invocation de double", "Conduit divin, action bonus : un double illusoire de toi pendant 1 minute. Tu peux lancer tes sorts depuis lui, et tu as l'avantage contre une cible proche de vous deux."],
      [6, "Transposition", "Action bonus : tu échanges ta place avec ton double."],
      [17, "Double amélioré", "Ton double distrait : les ennemis près de lui ont le désavantage, et tu peux soigner 2d4 un allié à côté de lui quand il disparaît."]
    ],
    "Domaine de la Guerre": [
      [3, "Prêtre de guerre", "Action bonus : une attaque avec une arme. Sag fois par repos court."],
      [3, "Frappe guidée", "Conduit divin, réaction : +10 à un jet d'attaque, le tien ou celui d'un allié."],
      [6, "Bénédiction du dieu de la guerre", "Conduit divin : Arme spirituelle ou Bouclier de la foi sans emplacement ni concentration."],
      [17, "Avatar de bataille", "Résistance aux dégâts contondants, perforants et tranchants."]
    ]
  },
  Druide: {
    "Cercle de la Lune": [
      [3, "Formes du cercle", "Forme sauvage jusqu'au FP niveau/3 (minimum 1), CA = 13 + Sag si meilleure, et 3 × ton niveau de druide en PV temporaires."],
      [6, "Formes améliorées", "En forme sauvage, tes attaques peuvent faire des dégâts radiants et tu ajoutes ta Sagesse aux sauvegardes de Con."],
      [10, "Pas lunaire", "Action bonus : téléportation jusqu'à 9 m et avantage à ta prochaine attaque. Sag fois par repos long."],
      [14, "Forme lunaire", "Une fois par tour en forme sauvage, +2d10 radiant à une attaque réussie, et tu peux emmener un allié avec ton Pas lunaire."]
    ],
    "Cercle de la Mer": [
      [3, "Fureur des mers", "Forme sauvage dépensée : émanation de 1,50 m pendant 10 minutes. Action bonus : une créature dedans fait une sauvegarde de Con ou subit des dégâts de froid (Sag × d6) et est repoussée de 4,50 m."],
      [6, "Affinité aquatique", "L'émanation passe à 3 m et tu gagnes une vitesse de nage égale à ta vitesse."],
      [10, "Né de la tempête", "Pendant ta Fureur des mers : vol égal à ta vitesse et résistance au froid, à la foudre et au tonnerre."],
      [14, "Don océanique", "Tu peux placer l'émanation sur un allié, ou sur vous deux en dépensant deux Formes sauvages."]
    ],
    "Cercle des Étoiles": [
      [3, "Carte stellaire", "Assistance et Rayon traçant toujours préparés. Rayon traçant sans emplacement Sag fois par repos long."],
      [3, "Forme étoilée", "Forme sauvage dépensée, action bonus : constellation 10 minutes. Archer : attaque bonus 1d8 + Sag radiant. Calice : tes soins rendent 1d8 + Sag en plus. Dragon : tes jets de concentration valent au moins 10."],
      [6, "Présage cosmique", "Après un repos long, lance un d6. Pair : réaction, +1d6 au jet d'un allié. Impair : réaction, −1d6 au jet d'un ennemi. Sag fois par repos long."],
      [10, "Constellations scintillantes", "Les dés de la Forme étoilée passent à 2d8, le Dragon donne un vol de 6 m, et tu peux changer de constellation à chaque tour."],
      [14, "Plénitude stellaire", "En Forme étoilée, résistance aux dégâts contondants, perforants et tranchants."]
    ]
  },
  Ensorceleur: {
    "Sorcellerie aberrante": [
      [3, "Parole télépathique", "Action bonus : lien télépathique avec une créature à 9 m pendant des minutes égales à ton niveau."],
      [6, "Sorcellerie psionique", "Tu peux lancer tes sorts psioniques sans composantes en dépensant des points de sorcellerie."],
      [6, "Défenses psychiques", "Résistance aux dégâts psychiques, avantage contre charmé et effrayé."],
      [14, "Révélation dans la chair", "Action bonus, points de sorcellerie : vol, nage avec respiration aquatique, voir l'invisible ou te faufiler partout, pendant 10 minutes."],
      [18, "Implosion distordante", "Action : téléportation à 36 m, les créatures autour de ton point de départ subissent 3d10 force et sont attirées. Une fois par repos long, ou 5 points."]
    ],
    "Sorcellerie mécanique": [
      [3, "Rétablir l'équilibre", "Réaction : annule l'avantage ou le désavantage d'un jet d'une créature proche. Cha fois par repos long."],
      [6, "Bastion de la loi", "Action, 1 à 5 points de sorcellerie : une créature gagne autant de d8 qu'elle dépense pour réduire les dégâts reçus."],
      [14, "Transe de l'ordre", "Action bonus, 1 minute : tes d20 de 9 ou moins comptent comme 10, et on n'a jamais l'avantage contre toi."],
      [18, "Cavalcade mécanique", "Action : dans un cube de 9 m, soins jusqu'à 100 PV, objets réparés et sorts de niveau 6 ou moins dissipés. Une fois par repos long, ou 7 points."]
    ],
    "Magie sauvage": [
      [3, "Poussée de magie sauvage", "Une fois par tour, quand tu lances un sort avec un emplacement, lance un d20 : sur 20, effet aléatoire de la table de magie sauvage."],
      [3, "Marées du chaos", "Avantage à un jet. Recharge après un repos long ou quand une poussée se déclenche."],
      [6, "Contrôle de la chance", "Réaction, 1 point de sorcellerie : fais relancer le d20 d'une créature que tu vois."],
      [14, "Chaos contrôlé", "Sur une poussée, lance deux fois sur la table et choisis l'effet."],
      [18, "Magie domptée", "Une fois par repos long, en lançant un sort de niveau 1 à 5 avec un emplacement, tu choisis l'effet de magie sauvage."]
    ]
  },
  Guerrier: {
    "Maître de guerre": [
      [3, "Supériorité au combat", "4 dés de supériorité (d8) et 3 manœuvres (riposte, croc-en-jambe, désarmement…). Les dés reviennent au repos court."],
      [3, "Élève de la guerre", "Maîtrise d'un outil d'artisan et d'une compétence."],
      [7, "Jauger l'adversaire", "Action bonus : tu apprends si une créature est plus forte ou plus faible que toi sur un point."],
      [10, "Supériorité améliorée", "Tes dés de supériorité passent au d10 (d12 au niveau 18)."],
      [15, "Implacable", "Une fois par tour, si tu n'as plus de dé, tu utilises un d8 de manœuvre gratuit."]
    ],
    "Chevalier occulte": [
      [3, "Incantation", "Sorts de magicien (Intelligence), surtout abjuration et évocation."],
      [3, "Arme liée", "Tu lies jusqu'à deux armes : impossible de te désarmer, tu les rappelles en main en action bonus."],
      [7, "Magie de guerre", "Tu peux remplacer une de tes attaques par un tour de magie."],
      [10, "Frappe occulte", "Une créature touchée par ton arme a le désavantage à sa prochaine sauvegarde contre un de tes sorts."],
      [15, "Charge arcanique", "Quand tu utilises Fougue, tu te téléportes jusqu'à 9 m."],
      [18, "Magie de guerre améliorée", "Tu peux remplacer deux attaques par un sort de niveau 1 ou 2."]
    ],
    "Guerrier psi": [
      [3, "Puissance psionique", "Dés d'énergie psionique (d6). Champ protecteur (réaction, réduis les dégâts d'un allié), Frappe psionique (+dé + Int force) ou Mouvement télékinétique."],
      [7, "Adepte télékinétique", "Bond psi (vol temporaire) et Coup télékinétique (renverse ou repousse sur Frappe psionique)."],
      [10, "Esprit gardé", "Résistance aux dégâts psychiques ; tu peux te libérer de charmé ou effrayé avec un dé psionique."],
      [15, "Rempart de force", "Action bonus : abri partiel pour toi et tes alliés proches pendant 1 minute."],
      [18, "Maître télékinésiste", "Tu lances Télékinésie sans emplacement, et tu peux attaquer en action bonus pendant."]
    ]
  },
  Magicien: {
    "Abjurateur": [
      [3, "Protection arcanique", "Quand tu lances un sort d'abjuration, tu crées une protection de 2 × niveau + Int PV qui absorbe les dégâts à ta place."],
      [6, "Protection projetée", "Réaction : ta protection absorbe les dégâts d'un allié à 9 m."],
      [10, "Briseur de sorts", "Contresort et Dissipation de la magie toujours préparés, avec ta maîtrise ajoutée au jet."],
      [14, "Résistance aux sorts", "Avantage aux sauvegardes contre les sorts et résistance à leurs dégâts."]
    ],
    "Devin": [
      [3, "Présage", "Après un repos long, lance deux d20 et note-les. Tu peux remplacer n'importe quel d20 (le tien ou celui d'une créature que tu vois) par l'un d'eux."],
      [6, "Expert en divination", "Lancer un sort de divination te rend un emplacement de niveau inférieur."],
      [10, "Troisième œil", "Action bonus : vision dans le noir, voir l'invisible ou lire toutes les langues jusqu'au repos."],
      [14, "Présage supérieur", "Trois d20 de présage au lieu de deux."]
    ],
    "Illusionniste": [
      [3, "Illusions améliorées", "Sorts d'illusion sans composante verbale, portée +18 m, Illusion mineure améliorée."],
      [6, "Créatures fantasmagoriques", "Invocation de bête ou de fée gratuite une fois par repos long, sous forme d'illusion."],
      [10, "Moi illusoire", "Réaction : une attaque contre toi rate automatiquement. Une fois par repos court."],
      [14, "Réalité illusoire", "Action bonus : un objet de ton illusion devient réel pendant 1 minute."]
    ]
  },
  Moine: {
    "Guerrier de l'Ombre": [
      [3, "Arts de l'ombre", "1 point de discipline : Ténèbres sans emplacement, et tu vois à travers. Vision dans le noir."],
      [6, "Pas de l'ombre", "Action bonus, dans la pénombre : téléportation jusqu'à 18 m vers une autre ombre, avantage à ta prochaine attaque."],
      [11, "Pas améliorés", "Après un Pas de l'ombre, 1 point : une attaque à mains nues en plus."],
      [17, "Manteau des ombres", "3 points, action bonus : invisible dans l'ombre pendant 1 minute."]
    ],
    "Guerrier des Éléments": [
      [3, "Accord élémentaire", "1 point de discipline : 10 minutes, portée +3 m, tes coups font acide, froid, feu, foudre ou tonnerre et peuvent pousser ou attirer de 3 m."],
      [6, "Explosion élémentaire", "2 points, action : sphère de 6 m, sauvegarde de Dex, 3 dés d'arts martiaux d'un type élémentaire."],
      [11, "Foulée élémentaire", "1 point : vol ou nage égal à ta vitesse pendant 10 minutes."],
      [17, "Épitomé élémentaire", "En accord : résistance à un élément, dégâts à qui tu frôles, +1 dé d'arts martiaux une fois par tour."]
    ],
    "Guerrier de la Miséricorde": [
      [3, "Main de guérison", "Remplace une frappe du Déluge de coups (ou 1 point) : soin d'un dé d'arts martiaux + Sag."],
      [3, "Main de nuisance", "Une fois par tour, 1 point sur une frappe : + dé d'arts martiaux + Sag nécrotique, la cible est empoisonnée."],
      [6, "Toucher du médecin", "Ta Main de guérison retire aussi aveuglé, assourdi, paralysé, empoisonné ou étourdi."],
      [11, "Déluge de guérison et nuisance", "Ton Déluge de coups peut soigner ou nuire sur chaque frappe sans point en plus."],
      [17, "Main de miséricorde ultime", "Une fois par repos long, 5 points : ramène une créature morte depuis moins de 24 h avec 4d10 + Sag PV."]
    ]
  },
  Occultiste: {
    "Protecteur Archifée": [
      [3, "Pas de la fée", "Foulée brumeuse sans emplacement, Cha fois par repos long, avec un effet en plus : PV temporaires, désavantage aux attaques d'un ennemi proche ou invisibilité courte."],
      [6, "Fuite brumeuse", "Foulée brumeuse en réaction quand tu subis des dégâts."],
      [10, "Défenses envoûtantes", "Immunité à charmé ; en réaction, tu renvoies un charme ou des dégâts psychiques."],
      [14, "Magie ensorcelante", "Après un sort d'enchantement ou d'illusion, Foulée brumeuse gratuite."]
    ],
    "Protecteur Céleste": [
      [3, "Lumière guérisseuse", "Réserve de d6 égale à 1 + ton niveau. Action bonus : tu soignes une créature avec jusqu'à Cha dés."],
      [6, "Âme radieuse", "Résistance aux dégâts radiants, + Cha aux dégâts radiants ou de feu d'un sort une fois par tour."],
      [10, "Résilience céleste", "Après un repos, PV temporaires pour toi et jusqu'à 5 alliés."],
      [14, "Vengeance ardente", "Une fois par repos long, à 0 PV : tu te relèves à la moitié de tes PV, les ennemis proches subissent 2d8 + Cha radiant et sont aveuglés."]
    ],
    "Protecteur Grand Ancien": [
      [3, "Esprit éveillé", "Télépathie avec une créature à 9 m."],
      [6, "Combattant clairvoyant", "Action bonus : une créature fait une sauvegarde de Sag, sinon tu as l'avantage contre elle et elle le désavantage contre toi jusqu'à ton prochain tour."],
      [10, "Bouclier mental", "Pensées illisibles, résistance psychique, et qui te blesse avec du psychique en subit autant."],
      [14, "Créer un serviteur", "Invocation d'aberration sans emplacement ni concentration, liée à toi."]
    ]
  },
  Paladin: {
    "Serment de Gloire": [
      [3, "Athlète inégalé", "Conduit divin, action bonus : 1 heure d'avantage en Athlétisme et Acrobaties, sauts plus longs."],
      [3, "Châtiment inspirant", "Après un Châtiment divin, tu répartis 2d8 + niveau de paladin en PV temporaires entre tes alliés."],
      [7, "Aura d'alacrité", "+3 m de vitesse. Un allié qui commence son tour dans ton aura gagne aussi +3 m."],
      [15, "Défense glorieuse", "Réaction : + Cha à la CA d'un allié attaqué, et si l'attaque rate tu ripostes."],
      [20, "Légende vivante", "Action bonus, 10 minutes : avantage aux tests de Cha, une attaque ratée devient réussie une fois par tour, relance une sauvegarde ratée."]
    ],
    "Serment des Anciens": [
      [3, "Courroux de la nature", "Conduit divin, action : des lianes entravent les ennemis proches (sauvegarde de Force)."],
      [7, "Aura de garde", "Toi et tes alliés dans l'aura avez la résistance aux dégâts nécrotiques, psychiques et radiants."],
      [15, "Sentinelle immortelle", "Une fois par repos long, tomber à 0 PV te laisse à 1 PV. Tu ne vieillis plus."],
      [20, "Champion des Anciens", "Action bonus, 1 minute : tu récupères 10 PV par tour, lances certains sorts en action bonus, et les ennemis proches ont le désavantage contre tes sorts."]
    ],
    "Serment de Vengeance": [
      [3, "Vœu d'inimitié", "Conduit divin, quand tu attaques : avantage contre une créature pendant 1 minute."],
      [7, "Vengeur implacable", "Quand tu touches en attaque d'opportunité, la vitesse de la cible tombe à 0 et tu peux te déplacer de moitié sans provoquer."],
      [15, "Âme de vengeance", "Réaction : quand la cible de ton vœu attaque, tu l'attaques."],
      [20, "Ange vengeur", "Action bonus, 10 minutes : vol de 18 m et aura qui effraie les ennemis."]
    ]
  },
  Rôdeur: {
    "Maître des bêtes": [
      [3, "Compagnon primitif", "Une bête de la terre, de la mer ou du ciel combat avec toi. Elle agit à ton tour ; action bonus pour lui faire attaquer."],
      [7, "Entraînement exceptionnel", "Ta bête peut Esquiver, Foncer ou Se désengager en action bonus, et ses attaques font des dégâts de force si tu veux."],
      [11, "Furie bestiale", "Ta bête attaque deux fois, et peut infliger les dégâts de ta Marque du chasseur."],
      [15, "Partage des sorts", "Un sort qui te cible peut aussi viser ta bête."]
    ],
    "Traqueur des ténèbres": [
      [3, "Embuscade terrifiante", "+ Sag à l'initiative. Frappe terrifiante : une fois par tour, +2d6 psychique (Sag fois par repos long)."],
      [3, "Voile d'ombre", "Invisible pour les créatures qui comptent sur la vision dans le noir. Vision dans le noir 18 m."],
      [7, "Esprit d'acier", "Maîtrise des sauvegardes de Sagesse."],
      [11, "Rafale du traqueur", "Si tu rates une attaque, tu peux en refaire une une fois par tour."],
      [15, "Esquive de l'ombre", "Réaction : un attaquant a le désavantage, puis tu te téléportes de 9 m."]
    ],
    "Vagabond féérique": [
      [3, "Coups redoutables", "Une fois par tour, +1d4 psychique à une attaque réussie (1d6 au niveau 11)."],
      [3, "Glamour d'outre-monde", "+ Sag aux tests de Charisme, et une maîtrise sociale en plus."],
      [7, "Tours séducteurs", "Réaction : quand toi ou un allié résistez au charme ou à l'effroi, tu rediriges l'effet sur une autre créature."],
      [11, "Renforts féériques", "Invocation de fée sans emplacement une fois par repos long."],
      [15, "Vagabond brumeux", "Foulée brumeuse sans emplacement, en emmenant un allié."]
    ]
  },
  Roublard: {
    "Assassin": [
      [3, "Assassinat", "Avantage à l'initiative. Au premier round, avantage contre les créatures qui n'ont pas encore agi, et ton Attaque sournoise ajoute ton niveau de roublard aux dégâts."],
      [3, "Outils d'assassin", "Maîtrise du kit de déguisement et du kit d'empoisonneur."],
      [9, "Expertise d'infiltration", "Visée stable sans perdre ta vitesse, et tu imites voix et écritures après les avoir étudiées."],
      [13, "Armes empoisonnées", "Frappe rusée Empoisonnement : +2d6 poison en plus de l'état empoisonné."],
      [17, "Frappe mortelle", "Au premier round, une créature touchée par ton Attaque sournoise fait une sauvegarde de Con ou subit le double des dégâts."]
    ],
    "Escroc arcanique": [
      [3, "Incantation", "Sorts de magicien (Intelligence), surtout enchantement et illusion."],
      [3, "Main de mage invisible", "Ta Main du mage est invisible et peut crocheter ou voler."],
      [9, "Embuscade magique", "Si tu es caché, la cible de ton sort a le désavantage à sa sauvegarde."],
      [13, "Escroc polyvalent", "Action bonus : ta Main du mage distrait une créature, avantage contre elle."],
      [17, "Voleur de sorts", "Réaction : quand un sort te cible, tu le voles (sauvegarde) et tu peux le lancer pendant 8 heures."]
    ],
    "Âme acérée": [
      [3, "Lames psychiques", "Tes lames de pensée : 1d6 psychique, finesse, lancer 18 m, et une seconde lame en action bonus (1d4)."],
      [3, "Pouvoirs psioniques", "Dés d'énergie psionique : ajoute un dé à un test raté, et Murmures psychiques (télépathie avec tes alliés)."],
      [9, "Lames de l'âme", "Frappes ciblées (+dé à une attaque ratée) et Téléportation psychique en lançant une lame."],
      [13, "Voile psychique", "Action, 1 heure : tu deviens invisible."],
      [17, "Déchirer l'esprit", "Sur une Attaque sournoise avec tes lames : sauvegarde de Sag ou étourdie 1 minute."]
    ]
  },
  Artificier: {
    "Alchimiste": [
      [3, "Élixir expérimental", "Après un repos long, tu prépares un élixir au hasard (soin, rapidité, résilience, audace, vol, métamorphose)."],
      [5, "Savant alchimique", "+ Int aux soins et aux dégâts acide, feu, nécrotique ou poison de tes sorts."],
      [9, "Agents restaurateurs", "Tes élixirs donnent aussi 2d6 + Int PV temporaires."],
      [15, "Maîtrise chimique", "Résistance à l'acide et au poison, et Guérison ou Restauration supérieure gratuites."]
    ],
    "Armurier": [
      [3, "Armure arcanique", "Ton armure devient un outil magique. Modèle Gardien : gantelets de tonnerre 1d8 (la cible a le désavantage contre les autres). Infiltrateur : lance-foudre 1d6, +1d6 une fois par tour."],
      [5, "Attaque supplémentaire", "Deux attaques par action Attaque."],
      [9, "Modifications d'armure", "Ton armure compte comme plusieurs objets pour tes infusions."],
      [15, "Armure parfaite", "Gardien : attire et frappe un ennemi en réaction. Infiltrateur : la cible touchée brille et subit +1d6."]
    ],
    "Artilleur": [
      [3, "Canon occulte", "Action : canon pendant 1 heure. Lance-flammes (cône, 2d8 feu), baliste de force (2d8 force, repousse) ou protecteur (1d8 + Int PV temporaires)."],
      [5, "Arme arcanique", "+1d8 aux dégâts ou soins d'un sort une fois par tour."],
      [9, "Canon explosif", "Dés du canon +1d8, et tu peux le faire exploser (3d10 force)."],
      [15, "Position fortifiée", "Deux canons, et tes alliés près d'eux ont un abri partiel."]
    ],
    "Forgeron de guerre": [
      [3, "Défenseur d'acier", "Un compagnon mécanique combat avec toi, agit à ton tour et peut imposer le désavantage à un attaquant."],
      [3, "Prêt au combat", "Armes de guerre, et Int pour attaquer avec une arme magique."],
      [5, "Attaque supplémentaire", "Deux attaques par action Attaque."],
      [9, "Décharge arcanique", "Une fois par tour, +2d6 force sur un coup, ou 2d6 PV de soin à un allié."],
      [15, "Défenseur amélioré", "Décharge à 4d6, et ton défenseur riposte avec 1d4 + Int force."]
    ]
  }
};
