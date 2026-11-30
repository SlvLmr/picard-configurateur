/** Commande serrures : catalogue, commandes et factures de démonstration (aucune donnée en base). */

export type Famille = "cylindre" | "multipoint" | "applique" | "cremone" | "gache" | "ferme_porte" | "entrebailleur" | "poignee";

export const FAMILLES: Record<Famille, string> = {
  cylindre: "Cylindres",
  multipoint: "Serrures multipoints",
  applique: "Serrures en applique",
  cremone: "Crémones",
  gache: "Gâches",
  ferme_porte: "Ferme-portes",
  entrebailleur: "Entrebâilleurs",
  poignee: "Poignées",
};

export type Produit = {
  ref: string;
  nom: string;
  famille: Famille;
  detail: string;
  prixPublic: number;
  remise: number;
  dispo: "stock" | "5j";
  a2p?: 1 | 2 | 3;
};

export const CATALOGUE: Produit[] = [
  { ref: "CY-V5-3030", nom: "Cylindre européen Vigie 5", famille: "cylindre", detail: "30 x 30 mm, 5 clés brevetées, carte de propriété", prixPublic: 189, remise: 35, dispo: "stock", a2p: 2 },
  { ref: "CY-V5-3040", nom: "Cylindre européen Vigie 5", famille: "cylindre", detail: "30 x 40 mm, 5 clés brevetées, carte de propriété", prixPublic: 196, remise: 35, dispo: "stock", a2p: 2 },
  { ref: "CY-HS-3535", nom: "Cylindre haute sécurité Héraclès", famille: "cylindre", detail: "35 x 35 mm, anti-perçage, anti-arrachement", prixPublic: 289, remise: 32, dispo: "stock", a2p: 3 },
  { ref: "CY-BT-3045", nom: "Cylindre à bouton Duo", famille: "cylindre", detail: "30 x 45 mm, bouton intérieur, 3 clés", prixPublic: 142, remise: 35, dispo: "5j", a2p: 1 },
  { ref: "MP-3P-A2P1", nom: "Serrure 3 points Atlas", famille: "multipoint", detail: "Têtière 2 150 mm, axe 50 mm, pênes ronds", prixPublic: 412, remise: 30, dispo: "stock", a2p: 1 },
  { ref: "MP-5P-A2P2", nom: "Serrure 5 points Atlas Plus", famille: "multipoint", detail: "Têtière 2 150 mm, crochets anti-dégondage", prixPublic: 598, remise: 30, dispo: "stock", a2p: 2 },
  { ref: "MP-7P-A2P3", nom: "Serrure 7 points Rempart", famille: "multipoint", detail: "Pour porte blindée, 7 points, renvoi d'angle", prixPublic: 864, remise: 28, dispo: "5j", a2p: 3 },
  { ref: "MP-MOT-AUT", nom: "Serrure motorisée Atlas Connect", famille: "multipoint", detail: "Verrouillage automatique, clavier et application", prixPublic: 1290, remise: 25, dispo: "5j", a2p: 2 },
  { ref: "AP-HOR-01", nom: "Serrure en applique horizontale", famille: "applique", detail: "Pêne dormant, pour porte d'entrée", prixPublic: 168, remise: 35, dispo: "stock", a2p: 1 },
  { ref: "AP-VER-3P", nom: "Serrure en applique 3 points verticale", famille: "applique", detail: "Tringles haute et basse, cylindre fourni", prixPublic: 348, remise: 32, dispo: "stock", a2p: 2 },
  { ref: "CR-PAN-01", nom: "Crémone pompier panoramique", famille: "cremone", detail: "Tringles réglables jusqu'à 2 500 mm", prixPublic: 226, remise: 33, dispo: "stock" },
  { ref: "CR-SAF-02", nom: "Crémone à larder Saphir", famille: "cremone", detail: "Pour porte bois, finition laiton", prixPublic: 184, remise: 33, dispo: "5j" },
  { ref: "GA-PL-215", nom: "Gâche filante pleine hauteur", famille: "gache", detail: "Acier zingué, 2 150 mm, réglable", prixPublic: 96, remise: 35, dispo: "stock" },
  { ref: "GA-EL-12V", nom: "Gâche électrique à rupture", famille: "gache", detail: "12 V, mémoire d'ouverture, réversible", prixPublic: 118, remise: 30, dispo: "stock" },
  { ref: "FP-BR-04", nom: "Ferme-porte à bras compas", famille: "ferme_porte", detail: "Force 2 à 4, vitesse réglable, gris argent", prixPublic: 134, remise: 30, dispo: "stock" },
  { ref: "FP-GL-05", nom: "Ferme-porte à glissière", famille: "ferme_porte", detail: "Force 2 à 5, discret, arrêt d'ouverture", prixPublic: 189, remise: 30, dispo: "5j" },
  { ref: "EB-SEC-01", nom: "Entrebâilleur de sécurité", famille: "entrebailleur", detail: "Acier massif, verrouillage par cylindre", prixPublic: 74, remise: 35, dispo: "stock" },
  { ref: "EB-BAR-02", nom: "Barre de sécurité Bastion", famille: "entrebailleur", detail: "Pose intérieure, largeur jusqu'à 1 100 mm", prixPublic: 218, remise: 32, dispo: "5j", a2p: 2 },
  { ref: "PO-PL-NOIR", nom: "Ensemble poignées sur plaque", famille: "poignee", detail: "Noir mat, entraxe 70 mm, condamnation", prixPublic: 92, remise: 35, dispo: "stock" },
  { ref: "PO-BAT-INOX", nom: "Bâton de maréchal inox", famille: "poignee", detail: "Longueur 600 mm, fixations traversantes", prixPublic: 148, remise: 33, dispo: "stock" },
  { ref: "PO-ROS-LAI", nom: "Béquille sur rosace Héritage", famille: "poignee", detail: "Laiton vieilli, rosace ronde", prixPublic: 86, remise: 35, dispo: "5j" },
];

export const prixClient = (p: Produit) => Math.round(p.prixPublic * (1 - p.remise / 100) * 100) / 100;

export type StatutCommande = "preparation" | "expediee" | "livree";
export const STATUTS_COMMANDE: Record<StatutCommande, { label: string; variant: "warning" | "accent" | "success" }> = {
  preparation: { label: "En préparation", variant: "warning" },
  expediee: { label: "Expédiée", variant: "accent" },
  livree: { label: "Livrée", variant: "success" },
};

export type Commande = {
  numero: string;
  date: string;
  statut: StatutCommande;
  suivi?: string;
  livraisonPrevue?: string;
  reference: string;
  lignes: { ref: string; qte: number }[];
};

export const COMMANDES: Commande[] = [
  { numero: "CMD-26-04812", date: "2026-11-28", statut: "preparation", livraisonPrevue: "2026-12-03", reference: "Chantier Martin, Lyon 6e", lignes: [{ ref: "MP-5P-A2P2", qte: 2 }, { ref: "CY-V5-3040", qte: 2 }] },
  { numero: "CMD-26-04790", date: "2026-11-26", statut: "expediee", suivi: "6A21847390215", livraisonPrevue: "2026-12-01", reference: "Stock atelier", lignes: [{ ref: "CY-V5-3030", qte: 10 }, { ref: "GA-PL-215", qte: 4 }] },
  { numero: "CMD-26-04751", date: "2026-11-21", statut: "expediee", suivi: "6A21847388470", livraisonPrevue: "2026-11-30", reference: "Résidence Les Tilleuls", lignes: [{ ref: "FP-BR-04", qte: 6 }, { ref: "PO-BAT-INOX", qte: 2 }] },
  { numero: "CMD-26-04702", date: "2026-11-14", statut: "livree", suivi: "6A21847381102", reference: "Chantier Dupont, Villeurbanne", lignes: [{ ref: "MP-7P-A2P3", qte: 1 }, { ref: "CY-HS-3535", qte: 1 }, { ref: "EB-BAR-02", qte: 1 }] },
  { numero: "CMD-26-04655", date: "2026-11-07", statut: "livree", suivi: "6A21847376934", reference: "Stock atelier", lignes: [{ ref: "CY-BT-3045", qte: 8 }, { ref: "EB-SEC-01", qte: 6 }] },
  { numero: "CMD-26-04598", date: "2026-10-29", statut: "livree", suivi: "6A21847369211", reference: "Agence immobilière Bellecour", lignes: [{ ref: "AP-VER-3P", qte: 3 }, { ref: "CY-V5-3040", qte: 3 }] },
  { numero: "CMD-26-04541", date: "2026-10-20", statut: "livree", suivi: "6A21847360587", reference: "Chantier Bernard, Caluire", lignes: [{ ref: "MP-MOT-AUT", qte: 1 }, { ref: "GA-EL-12V", qte: 1 }] },
];

export const produitParRef = (ref: string) => CATALOGUE.find((p) => p.ref === ref)!;
export const totalCommande = (c: Commande) => c.lignes.reduce((s, l) => s + prixClient(produitParRef(l.ref)) * l.qte, 0);

export type Facture = { numero: string; date: string; commande: string; echeance: string; payee: boolean };

export const FACTURES: Facture[] = COMMANDES.filter((c) => c.statut !== "preparation").map((c, i) => ({
  numero: `FA-26-${String(31870 - i * 37).padStart(5, "0")}`,
  date: c.date,
  commande: c.numero,
  echeance: new Date(new Date(c.date).getTime() + 45 * 86400000).toISOString().slice(0, 10),
  payee: i > 1,
}));
