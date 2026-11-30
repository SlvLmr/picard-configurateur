/**
 * Dépannage d'urgence (démonstration) : un particulier envoie une demande en ligne,
 * les installateurs d'astreinte du secteur l'acceptent ou la refusent.
 * Données fictives, aucune requête base.
 */

export type TypeUrgence = "claquee" | "effraction" | "cle_cassee" | "bloquee" | "securisation";

export const TYPES_URGENCE: Record<TypeUrgence, { label: string; court: string; prix: string; detail: string }> = {
  claquee: { label: "Porte claquée", court: "Porte claquée", prix: "89 à 129 €", detail: "Ouverture sans dégât, clés restées à l'intérieur" },
  effraction: { label: "Effraction ou cambriolage", court: "Effraction", prix: "180 à 450 €", detail: "Serrure forcée, porte endommagée" },
  cle_cassee: { label: "Clé cassée dans la serrure", court: "Clé cassée", prix: "95 à 160 €", detail: "Extraction et remplacement du cylindre si besoin" },
  bloquee: { label: "Serrure bloquée", court: "Serrure bloquée", prix: "90 à 180 €", detail: "La clé ne tourne plus ou le pêne ne rentre pas" },
  securisation: { label: "Mise en sécurité après effraction", court: "Mise en sécurité", prix: "150 à 380 €", detail: "Fermeture provisoire en attendant la réparation" },
};

/** Demande reçue par l'installateur d'astreinte. Le délai d'acceptation est en secondes. */
export type DemandeUrgence = {
  id: string;
  type: TypeUrgence;
  quartier: string;
  ville: string;
  distanceKm: number;
  trajetMin: number;
  recue: string;
  delaiAcceptation: number;
  note: string;
  photo: boolean;
  client: { nom: string; telephone: string; adresse: string };
};

export const DEMANDES_ENTRANTES: DemandeUrgence[] = [
  {
    id: "U-2611-1842",
    type: "claquee",
    quartier: "Croix-Rousse",
    ville: "Lyon 4e",
    distanceKm: 3.2,
    trajetMin: 11,
    recue: "il y a 1 min",
    delaiAcceptation: 287,
    note: "Porte palière fermée avec les clés à l'intérieur, enfant de 2 ans dans l'appartement avec la nounou.",
    photo: false,
    client: { nom: "Camille Robert", telephone: "06 12 48 77 30", adresse: "14 rue d'Austerlitz, 69004 Lyon" },
  },
  {
    id: "U-2611-1843",
    type: "effraction",
    quartier: "Monplaisir",
    ville: "Lyon 8e",
    distanceKm: 6.8,
    trajetMin: 19,
    recue: "il y a 2 min",
    delaiAcceptation: 214,
    note: "Retour de week-end, porte fracturée, cylindre arraché. Police déjà passée, dépôt de plainte en cours.",
    photo: true,
    client: { nom: "Julien Marchand", telephone: "06 71 03 52 19", adresse: "37 avenue des Frères Lumière, 69008 Lyon" },
  },
  {
    id: "U-2611-1844",
    type: "cle_cassee",
    quartier: "Gerland",
    ville: "Lyon 7e",
    distanceKm: 4.5,
    trajetMin: 14,
    recue: "à l'instant",
    delaiAcceptation: 300,
    note: "La clé s'est cassée dans la serrure de la porte d'entrée, un morceau reste dans le cylindre.",
    photo: true,
    client: { nom: "Sarah Benali", telephone: "07 68 22 91 04", adresse: "8 rue de Gerland, 69007 Lyon" },
  },
];

export type EtapeIntervention = "acceptee" | "en_route" | "sur_place" | "terminee";
export const ETAPES_INTERVENTION: { id: EtapeIntervention; label: string }[] = [
  { id: "acceptee", label: "Acceptée" },
  { id: "en_route", label: "En route" },
  { id: "sur_place", label: "Sur place" },
  { id: "terminee", label: "Terminée" },
];

export type Intervention = DemandeUrgence & { etape: EtapeIntervention; accepteeA: string };

export const INTERVENTIONS_EN_COURS: Intervention[] = [
  {
    id: "U-2611-1831",
    type: "bloquee",
    quartier: "Villeurbanne",
    ville: "Villeurbanne",
    distanceKm: 5.1,
    trajetMin: 16,
    recue: "il y a 38 min",
    delaiAcceptation: 0,
    note: "Serrure 3 points qui ne s'ouvre plus de l'extérieur, la clé tourne dans le vide.",
    photo: false,
    client: { nom: "Marc Delorme", telephone: "06 33 85 12 47", adresse: "52 cours Émile Zola, 69100 Villeurbanne" },
    etape: "sur_place",
    accepteeA: "18 h 06",
  },
];

export const KPI_INSTALLATEUR = { interventionsMois: 23, caMois: 4870, note: 4.8, arriveeMin: 24 };

/* ───────── Suivi réseau (vue Picard) ───────── */

export type StatutReseau = "recherche" | "acceptee" | "en_route" | "terminee" | "reattribuee";
export const STATUTS_RESEAU: Record<StatutReseau, { label: string; couleur: string }> = {
  recherche: { label: "En recherche", couleur: "#e3a92b" },
  acceptee: { label: "Acceptée", couleur: "#2f5d9a" },
  en_route: { label: "En route", couleur: "#3f86dc" },
  terminee: { label: "Terminée", couleur: "#1d7a52" },
  reattribuee: { label: "Réattribuée", couleur: "#c2483a" },
};

/** Position sur la carte : x et y en pourcentage du cadre de la France stylisée. */
export type DemandeReseau = { id: string; type: TypeUrgence; ville: string; statut: StatutReseau; installateur: string | null; heure: string; delai: string; x: number; y: number };

export const FIL_RESEAU: DemandeReseau[] = [
  { id: "U-2611-1844", type: "cle_cassee", ville: "Lyon 7e", statut: "recherche", installateur: null, heure: "18 h 52", delai: "depuis 0 min", x: 69, y: 61 },
  { id: "U-2611-1843", type: "effraction", ville: "Lyon 8e", statut: "recherche", installateur: null, heure: "18 h 50", delai: "depuis 2 min", x: 70, y: 62 },
  { id: "U-2611-1841", type: "claquee", ville: "Paris 15e", statut: "en_route", installateur: "Serrurerie Lambert", heure: "18 h 47", delai: "arrivée dans 9 min", x: 51, y: 27 },
  { id: "U-2611-1840", type: "securisation", ville: "Bordeaux", statut: "acceptee", installateur: "Duval Sécurité", heure: "18 h 44", delai: "accepté en 1 min 40", x: 32, y: 70 },
  { id: "U-2611-1838", type: "effraction", ville: "Lille", statut: "reattribuee", installateur: "Clés et Serrures du Nord", heure: "18 h 39", delai: "réattribuée après 5 min", x: 54, y: 7 },
  { id: "U-2611-1836", type: "claquee", ville: "Marseille 6e", statut: "terminee", installateur: "Provence Fermetures", heure: "18 h 21", delai: "terminée en 41 min", x: 72, y: 88 },
  { id: "U-2611-1835", type: "bloquee", ville: "Nantes", statut: "terminee", installateur: "Atelier Gautier", heure: "18 h 12", delai: "terminée en 52 min", x: 23, y: 44 },
  { id: "U-2611-1833", type: "claquee", ville: "Toulouse", statut: "terminee", installateur: "Atelier Rousseau", heure: "17 h 58", delai: "terminée en 37 min", x: 44, y: 82 },
  { id: "U-2611-1831", type: "bloquee", ville: "Villeurbanne", statut: "en_route", installateur: "Martin Fermetures", heure: "17 h 54", delai: "sur place", x: 70, y: 59 },
  { id: "U-2611-1829", type: "cle_cassee", ville: "Strasbourg", statut: "terminee", installateur: "Alsace Serrures", heure: "17 h 40", delai: "terminée en 45 min", x: 88, y: 28 },
  { id: "U-2611-1827", type: "claquee", ville: "Rennes", statut: "terminee", installateur: "Breizh Sécurité", heure: "17 h 26", delai: "terminée en 33 min", x: 22, y: 33 },
  { id: "U-2611-1824", type: "effraction", ville: "Nice", statut: "terminee", installateur: "Azur Fermetures", heure: "17 h 05", delai: "terminée en 1 h 12", x: 87, y: 82 },
];

/** Installateurs d'astreinte disponibles en ce moment. */
export const INSTALLATEURS_DISPONIBLES: { x: number; y: number }[] = [
  { x: 49, y: 25 }, { x: 53, y: 29 }, { x: 47, y: 30 }, { x: 55, y: 9 }, { x: 52, y: 12 }, { x: 67, y: 58 }, { x: 72, y: 64 },
  { x: 30, y: 68 }, { x: 35, y: 72 }, { x: 74, y: 86 }, { x: 69, y: 90 }, { x: 25, y: 46 }, { x: 21, y: 31 }, { x: 42, y: 80 },
  { x: 86, y: 30 }, { x: 85, y: 84 }, { x: 60, y: 45 }, { x: 40, y: 52 }, { x: 78, y: 40 }, { x: 62, y: 72 },
];

export const KPI_RESEAU = { demandes: 37, acceptation: 94, priseEnCharge: "2 min 10", arrivee: "26 min", disponibles: 41 };

export const CLASSEMENT_REACTIFS: { nom: string; ville: string; acceptation: number; delai: string; note: number; interventions: number }[] = [
  { nom: "Serrurerie Lambert", ville: "Paris 15e", acceptation: 98, delai: "48 s", note: 4.9, interventions: 31 },
  { nom: "Martin Fermetures", ville: "Lyon", acceptation: 96, delai: "1 min 05", note: 4.8, interventions: 23 },
  { nom: "Provence Fermetures", ville: "Marseille", acceptation: 95, delai: "1 min 20", note: 4.8, interventions: 19 },
  { nom: "Duval Sécurité", ville: "Bordeaux", acceptation: 93, delai: "1 min 40", note: 4.7, interventions: 17 },
  { nom: "Breizh Sécurité", ville: "Rennes", acceptation: 91, delai: "1 min 52", note: 4.9, interventions: 14 },
];
