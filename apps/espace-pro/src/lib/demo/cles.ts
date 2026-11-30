/** Reproduction de clés : demandes de démonstration (aucune donnée en base). */

export const ETAPES_CLES = ["Reçue", "Carte vérifiée", "En fabrication", "Expédiée", "Livrée"] as const;

export type DemandeCle = {
  numero: string;
  date: string;
  carte: string;
  cylindre: string;
  quantite: number;
  client: string;
  etape: number; // index dans ETAPES_CLES
  suivi?: string;
};

export const CYLINDRES = ["Picard Vigie 5", "Picard Héraclès", "Picard Duo", "Picard Atlas", "Picard Rempart", "Autre modèle Picard"];

export const DEMANDES_CLES: DemandeCle[] = [
  { numero: "CLE-26-1184", date: "2026-11-29", carte: "PV5-0042817", cylindre: "Picard Vigie 5", quantite: 2, client: "M. Lefèvre, Lyon 3e", etape: 0 },
  { numero: "CLE-26-1179", date: "2026-11-27", carte: "PHE-0019304", cylindre: "Picard Héraclès", quantite: 3, client: "SCI Les Tilleuls", etape: 1 },
  { numero: "CLE-26-1171", date: "2026-11-25", carte: "PV5-0038452", cylindre: "Picard Vigie 5", quantite: 1, client: "Mme Garnier, Écully", etape: 2 },
  { numero: "CLE-26-1162", date: "2026-11-22", carte: "PAT-0007731", cylindre: "Picard Atlas", quantite: 4, client: "Cabinet Moreau", etape: 3, suivi: "6A21847392204" },
  { numero: "CLE-26-1150", date: "2026-11-18", carte: "PV5-0035190", cylindre: "Picard Vigie 5", quantite: 2, client: "M. Rousseau, Tassin", etape: 4, suivi: "6A21847384011" },
  { numero: "CLE-26-1138", date: "2026-11-13", carte: "PRE-0002846", cylindre: "Picard Rempart", quantite: 2, client: "Mme Faure, Lyon 6e", etape: 4, suivi: "6A21847377650" },
];
