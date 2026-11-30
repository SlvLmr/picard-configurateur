/**
 * Dépannage : base de diagnostic de démonstration.
 * Produit, puis symptôme, puis questions oui/non, puis solution pas à pas.
 * Une question peut orienter directement vers une solution (siOui / siNon) ;
 * sinon on passe à la suivante, et la solution par défaut du symptôme s'applique à la fin.
 */

export type IconeProduit = "blindee" | "multipoints" | "cylindre" | "cremone" | "bloc" | "ferme";

export type Question = { id: string; texte: string; aide?: string; siOui?: string; siNon?: string };
export type Symptome = { id: string; titre: string; detail: string; questions: Question[]; defaut: string };
export type Produit = { id: string; nom: string; description: string; icone: IconeProduit; symptomes: Symptome[] };
export type Difficulte = "Facile" | "Intermédiaire" | "Technicien";
export type Solution = {
  id: string;
  titre: string;
  cause: string;
  duree: string;
  difficulte: Difficulte;
  outils: string[];
  etapes: string[];
  attention?: string;
  fiche: { titre: string; ref: string };
  video: { titre: string; duree: string };
};

export const PRODUITS: Produit[] = [
  {
    id: "porte-blindee",
    nom: "Porte blindée",
    description: "Portes de palier et d’entrée, gammes A2P",
    icone: "blindee",
    symptomes: [
      {
        id: "frotte",
        titre: "La porte frotte ou ferme difficilement",
        detail: "Il faut pousser ou soulever la porte pour la fermer",
        questions: [
          { id: "q1", texte: "Le frottement se situe-t-il en bas de la porte, côté serrure ?", aide: "Regardez les traces sur le seuil ou le bas de l’huisserie.", siOui: "reglage-paumelles" },
          { id: "q2", texte: "Le problème apparaît-il surtout par temps chaud ou humide ?", siOui: "dilatation-joint" },
        ],
        defaut: "reglage-paumelles",
      },
      {
        id: "cle-tourne",
        titre: "La clé tourne mais la porte ne s’ouvre pas",
        detail: "Le cylindre répond, mais les pênes restent engagés",
        questions: [
          { id: "q1", texte: "Porte ouverte, les pênes rentrent-ils quand vous tournez la clé ?", aide: "Faites l’essai porte ouverte pour isoler la serrure.", siNon: "mecanisme-serrure" },
          { id: "q2", texte: "En poussant ou en tirant fort sur la porte, la clé tourne-t-elle mieux ?", siOui: "gache-desalignee" },
        ],
        defaut: "gache-desalignee",
      },
      {
        id: "penes",
        titre: "Les pênes accrochent à la fermeture",
        detail: "Un point haut ou bas bute dans sa gâche",
        questions: [
          { id: "q1", texte: "Voit-on des traces de frottement sur une ou plusieurs gâches ?", siOui: "gache-desalignee" },
          { id: "q2", texte: "La serrure a-t-elle été lubrifiée au cours de l’année écoulée ?", siNon: "lubrification-serrure" },
        ],
        defaut: "lubrification-serrure",
      },
    ],
  },
  {
    id: "serrure-multipoints",
    nom: "Serrure multipoints",
    description: "Serrures 3 et 5 points, en applique ou à larder",
    icone: "multipoints",
    symptomes: [
      {
        id: "cle-dure",
        titre: "La clé est dure à tourner",
        detail: "Il faut forcer pour verrouiller ou déverrouiller",
        questions: [
          { id: "q1", texte: "Porte ouverte, la clé tourne-t-elle facilement ?", aide: "Si oui, la serrure est saine : le problème vient de l’alignement.", siOui: "gache-desalignee" },
          { id: "q2", texte: "La serrure a-t-elle été lubrifiée depuis plus d’un an ?", siOui: "lubrification-serrure" },
        ],
        defaut: "lubrification-serrure",
      },
      {
        id: "point-bloque",
        titre: "Un point de fermeture ne sort plus",
        detail: "Le pêne haut ou bas reste rentré",
        questions: [
          { id: "q1", texte: "En tirant le pêne bloqué à la main, sort-il ?", siOui: "tringle-dereglee", siNon: "mecanisme-serrure" },
        ],
        defaut: "mecanisme-serrure",
      },
      {
        id: "poignee-basse",
        titre: "La poignée reste en position basse",
        detail: "Elle ne remonte plus après manœuvre",
        questions: [
          { id: "q1", texte: "La poignée remonte-t-elle seule une fois démontée de la porte ?", siOui: "mecanisme-serrure", siNon: "ressort-poignee" },
        ],
        defaut: "ressort-poignee",
      },
    ],
  },
  {
    id: "cylindre",
    nom: "Cylindre européen",
    description: "Cylindres de sécurité, haute sécurité et à bouton",
    icone: "cylindre",
    symptomes: [
      {
        id: "cle-entre-mal",
        titre: "La clé entre mal ou plus du tout",
        detail: "Elle bute avant d’être enfoncée complètement",
        questions: [
          { id: "q1", texte: "Le problème se produit-il avec toutes les clés ?", aide: "Essayez la clé de réserve, rangée à l’abri.", siNon: "cle-usee" },
          { id: "q2", texte: "Le cylindre est-il exposé à la pluie, au gel ou à la poussière ?", siOui: "cylindre-encrasse" },
        ],
        defaut: "cylindre-encrasse",
      },
      {
        id: "tourne-vide",
        titre: "La clé tourne dans le vide",
        detail: "Elle fait le tour complet sans rien entraîner",
        questions: [
          { id: "q1", texte: "En retirant le cylindre, la came bouge-t-elle quand vous tournez la clé ?", aide: "La came est la pièce centrale qui entraîne la serrure.", siNon: "came-cassee" },
        ],
        defaut: "vis-cylindre",
      },
      {
        id: "cle-cassee",
        titre: "La clé est cassée dans le cylindre",
        detail: "Une partie de la clé est restée à l’intérieur",
        questions: [{ id: "q1", texte: "Un morceau de la clé dépasse-t-il du cylindre ?" }],
        defaut: "cle-cassee",
      },
    ],
  },
  {
    id: "cremone",
    nom: "Crémone et fenêtre",
    description: "Crémones, oscillo-battants, fenêtres PVC et alu",
    icone: "cremone",
    symptomes: [
      {
        id: "poignee-dure",
        titre: "La poignée est dure ou bloquée",
        detail: "Elle ne pivote plus jusqu’au bout",
        questions: [
          { id: "q1", texte: "Le blocage se produit-il seulement fenêtre fermée ?", siOui: "gaches-fenetre" },
          { id: "q2", texte: "La crémone grince-t-elle à la manœuvre ?", siOui: "lubrification-cremone" },
        ],
        defaut: "lubrification-cremone",
      },
      {
        id: "air",
        titre: "La fenêtre laisse passer l’air",
        detail: "Courant d’air ou sifflement fenêtre fermée",
        questions: [{ id: "q1", texte: "Le joint est-il écrasé, fendu ou décollé ?", siOui: "joint-fenetre" }],
        defaut: "compression-galets",
      },
    ],
  },
  {
    id: "bloc-porte",
    nom: "Bloc-porte",
    description: "Blocs-portes techniques, coupe-feu et acoustiques",
    icone: "bloc",
    symptomes: [
      {
        id: "reste-pas-fermee",
        titre: "La porte ne reste pas fermée",
        detail: "Elle se rouvre d’elle-même",
        questions: [{ id: "q1", texte: "Porte ouverte, le pêne demi-tour sort-il franchement ?", siNon: "mecanisme-serrure" }],
        defaut: "gache-desalignee",
      },
      {
        id: "jour",
        titre: "Un jour apparaît entre la porte et l’huisserie",
        detail: "La lumière passe sur un côté",
        questions: [{ id: "q1", texte: "Le jour est-il plus large en haut qu’en bas ?", siOui: "reglage-paumelles" }],
        defaut: "dilatation-joint",
      },
    ],
  },
  {
    id: "ferme-porte",
    nom: "Ferme-porte",
    description: "Ferme-portes à bras compas et à coulisse",
    icone: "ferme",
    symptomes: [
      {
        id: "claque",
        titre: "La porte claque",
        detail: "Elle se referme trop vite et trop fort",
        questions: [{ id: "q1", texte: "Le ferme-porte présente-t-il une trace d’huile ?", siOui: "ferme-porte-hs" }],
        defaut: "vitesse-ferme-porte",
      },
      {
        id: "pas-complet",
        titre: "La porte ne se ferme pas complètement",
        detail: "Elle s’arrête avant d’enclencher la serrure",
        questions: [
          { id: "q1", texte: "Le ferme-porte présente-t-il une trace d’huile ?", siOui: "ferme-porte-hs" },
          { id: "q2", texte: "Le problème est-il apparu avec le froid ?", aide: "L’huile s’épaissit en dessous de 5 °C." },
        ],
        defaut: "vitesse-ferme-porte",
      },
    ],
  },
];

const S = (s: Solution) => s;

export const SOLUTIONS: Record<string, Solution> = Object.fromEntries(
  [
    S({
      id: "reglage-paumelles", titre: "Régler les paumelles", cause: "La porte s’est affaissée côté serrure : les paumelles doivent être remontées.",
      duree: "15 min", difficulte: "Intermédiaire", outils: ["Clé Allen de 4 et 6", "Cale de bois", "Niveau"],
      etapes: [
        "Ouvrez la porte à 90° et glissez une cale sous le bas, côté serrure, pour la soulager.",
        "Retirez les caches des paumelles puis desserrez légèrement la vis de blocage de chacune.",
        "Tournez la vis de réglage vertical d’un demi-tour pour remonter l’ouvrant, en commençant par la paumelle haute.",
        "Refermez la porte et contrôlez le jeu : 3 à 4 mm réguliers sur tout le pourtour.",
        "Resserrez les vis de blocage et remettez les caches.",
      ],
      attention: "Ne dépassez pas deux tours de réglage : au-delà, les pênes risquent de ne plus entrer dans les gâches.",
      fiche: { titre: "Réglage des paumelles 3D", ref: "FT-PB-012" }, video: { titre: "Régler une porte blindée qui frotte", duree: "2 min 40" },
    }),
    S({
      id: "dilatation-joint", titre: "Ajuster le joint et le seuil", cause: "Le joint gonfle avec la chaleur ou l’humidité et crée une surépaisseur.",
      duree: "10 min", difficulte: "Facile", outils: ["Tournevis plat", "Joint de remplacement si besoin"],
      etapes: [
        "Repérez la zone de frottement en refermant doucement la porte.",
        "Contrôlez que le joint est bien logé dans sa rainure sur toute la longueur.",
        "Remettez-le en place en le pressant au doigt, ou remplacez la portion déformée.",
        "Si le seuil est réglable, abaissez-le d’un cran avec le tournevis.",
      ],
      fiche: { titre: "Joints et seuils de porte blindée", ref: "FT-PB-021" }, video: { titre: "Remplacer un joint de porte", duree: "1 min 50" },
    }),
    S({
      id: "mecanisme-serrure", titre: "Faire contrôler le mécanisme de serrure", cause: "Une pièce interne de la serrure est usée ou cassée. L’intervention nécessite un démontage.",
      duree: "45 min", difficulte: "Technicien", outils: ["Intervention d’un technicien Picard"],
      etapes: [
        "Ne forcez plus sur la clé ni sur la poignée pour ne pas aggraver la casse.",
        "Notez la référence de la serrure, gravée sur le coffre ou la têtière.",
        "Prenez une photo de la têtière et des pênes, porte ouverte.",
        "Déclarez une demande SAV : la pièce sera préparée avant l’intervention.",
      ],
      attention: "Sous garantie, n’ouvrez pas le coffre de serrure vous-même : le scellé fait foi.",
      fiche: { titre: "Identifier une serrure Picard", ref: "FT-SE-003" }, video: { titre: "Où trouver la référence de la serrure", duree: "1 min 10" },
    }),
    S({
      id: "gache-desalignee", titre: "Réaligner les gâches", cause: "Les pênes ne tombent plus en face de leurs gâches : la serrure force à chaque manœuvre.",
      duree: "20 min", difficulte: "Intermédiaire", outils: ["Tournevis cruciforme", "Crayon gras", "Lime plate"],
      etapes: [
        "Passez un trait de crayon gras sur l’extrémité de chaque pêne.",
        "Fermez la porte, manœuvrez la clé, puis rouvrez : les marques montrent où les pênes touchent.",
        "Desserrez la gâche concernée et décalez-la de 1 à 2 mm dans le bon sens.",
        "Resserrez, puis vérifiez que la clé tourne sans effort porte fermée.",
        "Si la gâche n’est pas réglable, élargissez légèrement la lumière à la lime.",
      ],
      fiche: { titre: "Réglage des gâches multipoints", ref: "FT-SE-018" }, video: { titre: "Réaligner une gâche en 3 minutes", duree: "3 min 05" },
    }),
    S({
      id: "lubrification-serrure", titre: "Nettoyer et lubrifier la serrure", cause: "Poussière et graisse sèche freinent les pênes et les renvois.",
      duree: "10 min", difficulte: "Facile", outils: ["Lubrifiant sec au PTFE", "Chiffon"],
      etapes: [
        "Porte ouverte, sortez tous les pênes en tournant la clé.",
        "Essuyez les pênes et les têtières avec un chiffon sec.",
        "Pulvérisez le lubrifiant sur chaque pêne et dans les renvois d’angle.",
        "Manœuvrez la clé une dizaine de fois pour répartir le produit.",
      ],
      attention: "Évitez les huiles grasses : elles retiennent la poussière et encrassent le mécanisme.",
      fiche: { titre: "Entretien annuel des serrures", ref: "FT-SE-001" }, video: { titre: "Lubrifier une serrure multipoints", duree: "1 min 30" },
    }),
    S({
      id: "tringle-dereglee", titre: "Recaler la tringle du point bloqué", cause: "La tringle de renvoi s’est désolidarisée du boîtier ou a glissé.",
      duree: "25 min", difficulte: "Intermédiaire", outils: ["Tournevis cruciforme", "Clé plate de 8"],
      etapes: [
        "Retirez le cache de la tringle sur le chant de la porte.",
        "Contrôlez que l’embout de la tringle est bien engagé dans le boîtier central.",
        "Repositionnez-la, pêne rentré, puis serrez la vis de blocage.",
        "Manœuvrez la serrure porte ouverte pour vérifier la sortie complète du pêne.",
      ],
      fiche: { titre: "Tringles et renvois d’angle", ref: "FT-SE-024" }, video: { titre: "Recaler une tringle de serrure", duree: "2 min 15" },
    }),
    S({
      id: "ressort-poignee", titre: "Remplacer le ressort de rappel", cause: "Le ressort de rappel de la poignée est fatigué ou cassé.",
      duree: "15 min", difficulte: "Intermédiaire", outils: ["Clé Allen de 3", "Ressort de rappel réf. RR-08"],
      etapes: [
        "Desserrez la vis de la poignée et retirez-la de son carré.",
        "Déposez la rosace pour accéder au ressort.",
        "Remplacez le ressort en respectant son sens de montage.",
        "Remontez la rosace et la poignée, puis testez le retour en position haute.",
      ],
      fiche: { titre: "Poignées et rosaces", ref: "FT-AC-007" }, video: { titre: "Changer un ressort de poignée", duree: "2 min 00" },
    }),
    S({
      id: "cle-usee", titre: "Faire reproduire une clé neuve", cause: "La clé utilisée est usée : ses crans ne lèvent plus correctement les goupilles.",
      duree: "5 min", difficulte: "Facile", outils: ["Carte de propriété"],
      etapes: [
        "Utilisez la clé de réserve pour vérifier que le cylindre fonctionne.",
        "Retrouvez la carte de propriété livrée avec le cylindre.",
        "Commandez une reproduction depuis la rubrique Reproduction de clés.",
      ],
      fiche: { titre: "Clés protégées et carte de propriété", ref: "FT-CY-002" }, video: { titre: "Commander une clé protégée", duree: "1 min 00" },
    }),
    S({
      id: "cylindre-encrasse", titre: "Nettoyer le cylindre", cause: "Le canal de clé est encrassé par la poussière ou oxydé par l’humidité.",
      duree: "5 min", difficulte: "Facile", outils: ["Bombe de nettoyant pour cylindre", "Lubrifiant sec"],
      etapes: [
        "Soufflez le nettoyant dans le canal de clé, puis attendez une minute.",
        "Introduisez et retirez la clé plusieurs fois, en l’essuyant à chaque passage.",
        "Terminez par une courte pulvérisation de lubrifiant sec.",
      ],
      attention: "N’utilisez jamais de graphite humide ni d’huile ménagère dans un cylindre de sécurité.",
      fiche: { titre: "Entretien des cylindres européens", ref: "FT-CY-005" }, video: { titre: "Débloquer un cylindre encrassé", duree: "1 min 20" },
    }),
    S({
      id: "came-cassee", titre: "Remplacer le cylindre", cause: "La came du cylindre est cassée : elle n’entraîne plus la serrure.",
      duree: "10 min", difficulte: "Intermédiaire", outils: ["Tournevis cruciforme", "Mètre", "Cylindre de remplacement"],
      etapes: [
        "Mesurez le cylindre de chaque côté, depuis la vis de fixation (par exemple 32 x 42).",
        "Dévissez la vis de fixation sur la têtière.",
        "Tournez légèrement la clé pour aligner la came et retirez le cylindre.",
        "Insérez le nouveau cylindre, revissez et testez porte ouverte.",
      ],
      fiche: { titre: "Mesurer et changer un cylindre", ref: "FT-CY-009" }, video: { titre: "Changer un cylindre européen", duree: "2 min 30" },
    }),
    S({
      id: "vis-cylindre", titre: "Resserrer la vis de fixation du cylindre", cause: "La vis de fixation s’est desserrée : le cylindre a reculé et la came n’accroche plus.",
      duree: "5 min", difficulte: "Facile", outils: ["Tournevis cruciforme"],
      etapes: [
        "Porte ouverte, repérez la vis sur la têtière, au niveau du cylindre.",
        "Repoussez le cylindre bien à fond, came en position basse.",
        "Resserrez la vis sans forcer, puis testez la clé.",
      ],
      fiche: { titre: "Fixation des cylindres", ref: "FT-CY-011" }, video: { titre: "Resserrer un cylindre", duree: "0 min 50" },
    }),
    S({
      id: "cle-cassee", titre: "Extraire la clé cassée", cause: "Un fragment de clé bloque les goupilles du cylindre.",
      duree: "15 min", difficulte: "Intermédiaire", outils: ["Extracteur de clé", "Pince fine"],
      etapes: [
        "Remettez le canal en position verticale si possible.",
        "Si un morceau dépasse, saisissez-le à la pince et tirez dans l’axe.",
        "Sinon, glissez l’extracteur le long des crans et ramenez le fragment.",
        "Contrôlez le cylindre avec la clé de réserve avant de refermer.",
      ],
      attention: "Si le fragment ne sort pas, ne percez pas : demandez un remplacement du cylindre.",
      fiche: { titre: "Extraction d’une clé cassée", ref: "FT-CY-014" }, video: { titre: "Retirer une clé cassée", duree: "2 min 10" },
    }),
    S({
      id: "gaches-fenetre", titre: "Régler les gâches de la fenêtre", cause: "Les galets de crémone entrent trop serrés dans les gâches du dormant.",
      duree: "15 min", difficulte: "Intermédiaire", outils: ["Clé Allen de 4", "Tournevis cruciforme"],
      etapes: [
        "Repérez la gâche qui bloque en refermant lentement la poignée.",
        "Desserrez sa vis et décalez-la de 1 mm vers l’extérieur.",
        "Resserrez et testez la manœuvre de la poignée.",
      ],
      fiche: { titre: "Réglage des fenêtres oscillo-battantes", ref: "FT-FE-006" }, video: { titre: "Régler une fenêtre qui force", duree: "2 min 20" },
    }),
    S({
      id: "lubrification-cremone", titre: "Lubrifier la crémone", cause: "Les points de friction de la crémone sont secs.",
      duree: "10 min", difficulte: "Facile", outils: ["Graisse en spray", "Chiffon"],
      etapes: [
        "Fenêtre ouverte, nettoyez les galets et la tringle de crémone.",
        "Appliquez une fine couche de graisse sur chaque galet et chaque renvoi.",
        "Manœuvrez la poignée plusieurs fois, puis essuyez l’excédent.",
      ],
      fiche: { titre: "Entretien des crémones", ref: "FT-FE-002" }, video: { titre: "Graisser une crémone", duree: "1 min 15" },
    }),
    S({
      id: "joint-fenetre", titre: "Remplacer le joint", cause: "Le joint d’étanchéité est écrasé ou fendu et ne remplit plus son rôle.",
      duree: "20 min", difficulte: "Facile", outils: ["Cutter", "Joint de remplacement"],
      etapes: [
        "Retirez l’ancien joint en le tirant de sa rainure.",
        "Nettoyez la rainure.",
        "Posez le nouveau joint en partant d’un angle, sans l’étirer.",
        "Coupez l’excédent et contrôlez la fermeture.",
      ],
      fiche: { titre: "Joints de fenêtre", ref: "FT-FE-011" }, video: { titre: "Changer un joint de fenêtre", duree: "2 min 40" },
    }),
    S({
      id: "compression-galets", titre: "Augmenter la compression des galets", cause: "Les galets excentriques sont réglés trop lâches : l’ouvrant ne plaque plus sur le joint.",
      duree: "10 min", difficulte: "Facile", outils: ["Clé Allen de 4"],
      etapes: [
        "Repérez les galets ronds sur le chant de l’ouvrant.",
        "Tournez chaque galet d’un quart de tour vers l’intérieur.",
        "Fermez la fenêtre et testez le serrage avec une feuille de papier : elle doit résister.",
      ],
      fiche: { titre: "Réglage de la compression", ref: "FT-FE-008" }, video: { titre: "Supprimer un courant d’air", duree: "1 min 40" },
    }),
    S({
      id: "vitesse-ferme-porte", titre: "Régler la vitesse du ferme-porte", cause: "Les vis de réglage de vitesse ou d’à-coup final sont mal ajustées.",
      duree: "10 min", difficulte: "Facile", outils: ["Clé Allen de 3", "Tournevis plat"],
      etapes: [
        "Repérez les vis de réglage sur le corps du ferme-porte (vitesse et à-coup final).",
        "Pour ralentir, tournez la vis de vitesse d’un quart de tour dans le sens horaire.",
        "Réglez l’à-coup final pour que la porte enclenche la serrure sans claquer.",
        "Testez sur plusieurs fermetures complètes.",
      ],
      attention: "Ne dévissez jamais une vis de plus de deux tours : l’huile pourrait s’échapper.",
      fiche: { titre: "Réglage des ferme-portes", ref: "FT-FP-004" }, video: { titre: "Régler un ferme-porte", duree: "1 min 55" },
    }),
    S({
      id: "ferme-porte-hs", titre: "Remplacer le ferme-porte", cause: "Une fuite d’huile signale un joint interne défaillant : le ferme-porte ne peut plus être réglé.",
      duree: "30 min", difficulte: "Intermédiaire", outils: ["Perceuse", "Tournevis", "Ferme-porte de même force"],
      etapes: [
        "Relevez la force du ferme-porte (EN 2 à EN 5) inscrite sur l’étiquette.",
        "Déposez le bras puis le corps du ferme-porte.",
        "Fixez le nouveau corps sur les mêmes perçages si possible.",
        "Remontez le bras et réglez la vitesse.",
      ],
      fiche: { titre: "Choisir un ferme-porte", ref: "FT-FP-001" }, video: { titre: "Remplacer un ferme-porte", duree: "3 min 20" },
    }),
  ].map((s) => [s.id, s]),
);

/** Pannes les plus consultées ce mois-ci */
export const FREQUENTES: { produit: string; symptome: string; consultations: number }[] = [
  { produit: "porte-blindee", symptome: "frotte", consultations: 184 },
  { produit: "serrure-multipoints", symptome: "cle-dure", consultations: 152 },
  { produit: "cylindre", symptome: "cle-entre-mal", consultations: 131 },
  { produit: "porte-blindee", symptome: "cle-tourne", consultations: 97 },
  { produit: "ferme-porte", symptome: "claque", consultations: 76 },
  { produit: "cremone", symptome: "air", consultations: 64 },
];

export const STATS_DEPANNAGE = { resolues: 214, evolution: "+18 %", tempsMoyen: 12, fiches: 86 };
