/** SAV management : données de démonstration, en attendant le branchement sur les demandes SAV réelles. */

export type PeriodeSav = "mois" | "trimestre" | "annee";

export type IndicateursSav = {
  ouvertes: number;
  priseEnChargeH: number;
  resolutionJ: number;
  premierContactPct: number;
  satisfaction: number;
  coutMois: number;
};

/** Valeurs par période, puis valeurs de la période précédente pour la tendance */
export const INDICATEURS: Record<PeriodeSav, { actuel: IndicateursSav; precedent: IndicateursSav }> = {
  mois: {
    actuel: { ouvertes: 47, priseEnChargeH: 5.2, resolutionJ: 6.4, premierContactPct: 38, satisfaction: 4.3, coutMois: 18400 },
    precedent: { ouvertes: 53, priseEnChargeH: 6.1, resolutionJ: 7.2, premierContactPct: 34, satisfaction: 4.1, coutMois: 19900 },
  },
  trimestre: {
    actuel: { ouvertes: 47, priseEnChargeH: 5.6, resolutionJ: 6.8, premierContactPct: 36, satisfaction: 4.2, coutMois: 19100 },
    precedent: { ouvertes: 58, priseEnChargeH: 6.9, resolutionJ: 8.1, premierContactPct: 31, satisfaction: 4.0, coutMois: 21300 },
  },
  annee: {
    actuel: { ouvertes: 47, priseEnChargeH: 6.3, resolutionJ: 7.5, premierContactPct: 33, satisfaction: 4.1, coutMois: 20200 },
    precedent: { ouvertes: 61, priseEnChargeH: 8.4, resolutionJ: 9.6, premierContactPct: 27, satisfaction: 3.8, coutMois: 23500 },
  },
};

/** Demandes reçues et résolues sur les 12 derniers mois (décembre 2025 à novembre 2026) */
export const EVOLUTION = [
  { mois: "déc.", recues: 96, resolues: 88 },
  { mois: "janv.", recues: 112, resolues: 101 },
  { mois: "févr.", recues: 104, resolues: 107 },
  { mois: "mars", recues: 121, resolues: 113 },
  { mois: "avr.", recues: 118, resolues: 122 },
  { mois: "mai", recues: 109, resolues: 111 },
  { mois: "juin", recues: 97, resolues: 102 },
  { mois: "juil.", recues: 84, resolues: 89 },
  { mois: "août", recues: 63, resolues: 70 },
  { mois: "sept.", recues: 115, resolues: 104 },
  { mois: "oct.", recues: 108, resolues: 112 },
  { mois: "nov.", recues: 99, resolues: 106 },
];

/** Défauts les plus fréquents, sur la période */
export const DEFAUTS = [
  { produit: "Serrure 3 points A2P", defaut: "Pêne qui accroche à la fermeture", nombre: 64 },
  { produit: "Porte blindée Elite", defaut: "Réglage des paumelles", nombre: 51 },
  { produit: "Cylindre haute sécurité", defaut: "Clé qui tourne difficilement", nombre: 43 },
  { produit: "Bloc-porte A2P BP2", defaut: "Joint d'étanchéité décollé", nombre: 31 },
  { produit: "Crémone pompier", defaut: "Tringle désaxée", nombre: 24 },
  { produit: "Porte palière Confort", defaut: "Ferme-porte trop rapide", nombre: 18 },
];

export type Intervenant = { nom: string; secteur: string; traitees: number; enCours: number; delaiJ: number; satisfaction: number };

export const INTERVENANTS: Intervenant[] = [
  { nom: "Julien Morel", secteur: "Île-de-France", traitees: 86, enCours: 9, delaiJ: 5.1, satisfaction: 4.6 },
  { nom: "Sophie Lambert", secteur: "Nord et Est", traitees: 71, enCours: 7, delaiJ: 6.0, satisfaction: 4.4 },
  { nom: "Karim Benali", secteur: "Rhône-Alpes", traitees: 64, enCours: 11, delaiJ: 7.4, satisfaction: 4.1 },
  { nom: "Claire Dubois", secteur: "Grand Ouest", traitees: 58, enCours: 6, delaiJ: 5.8, satisfaction: 4.5 },
  { nom: "Thomas Garnier", secteur: "Sud-Ouest", traitees: 49, enCours: 8, delaiJ: 8.2, satisfaction: 3.9 },
  { nom: "Nadia Fontaine", secteur: "Méditerranée", traitees: 44, enCours: 6, delaiJ: 6.7, satisfaction: 4.2 },
];

export const SECTEURS = [
  { label: "Île-de-France", value: 142, color: "var(--bleu-700)" },
  { label: "Rhône-Alpes", value: 96, color: "var(--bleu-500)" },
  { label: "Nord et Est", value: 88, color: "var(--bleu-300)" },
  { label: "Grand Ouest", value: 74, color: "var(--laiton-500)" },
  { label: "Sud-Ouest", value: 61, color: "var(--laiton-300)" },
  { label: "Méditerranée", value: 55, color: "var(--creme-400)" },
];

/** Délai moyen de résolution par secteur, en jours */
export const DELAIS_SECTEUR = [
  { secteur: "Île-de-France", delaiJ: 5.1 },
  { secteur: "Nord et Est", delaiJ: 6.0 },
  { secteur: "Grand Ouest", delaiJ: 5.8 },
  { secteur: "Méditerranée", delaiJ: 6.7 },
  { secteur: "Rhône-Alpes", delaiJ: 7.4 },
  { secteur: "Sud-Ouest", delaiJ: 8.2 },
];

export type DemandeAlerte = { reference: string; client: string; ville: string; produit: string; ouverteJ: number; seuilJ: number; statut: string; intervenant: string };

export const ALERTES: DemandeAlerte[] = [
  { reference: "SAV-2611-0412", client: "Martin Fermetures", ville: "Lyon", produit: "Porte blindée Elite", ouverteJ: 19, seuilJ: 10, statut: "Pièce en commande", intervenant: "Karim Benali" },
  { reference: "SAV-2611-0397", client: "Sécurité Duval", ville: "Bordeaux", produit: "Serrure 3 points A2P", ouverteJ: 16, seuilJ: 10, statut: "En attente du client", intervenant: "Thomas Garnier" },
  { reference: "SAV-2611-0388", client: "Clés et Serrures du Nord", ville: "Lille", produit: "Cylindre haute sécurité", ouverteJ: 14, seuilJ: 10, statut: "Intervention planifiée", intervenant: "Sophie Lambert" },
  { reference: "SAV-2611-0379", client: "Atelier Rousseau", ville: "Toulouse", produit: "Bloc-porte A2P BP2", ouverteJ: 12, seuilJ: 10, statut: "Analyse bureau d'études", intervenant: "Thomas Garnier" },
  { reference: "SAV-2611-0371", client: "Bertin Menuiserie", ville: "Grenoble", produit: "Crémone pompier", ouverteJ: 11, seuilJ: 10, statut: "Pièce en commande", intervenant: "Karim Benali" },
];
