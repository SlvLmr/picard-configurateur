/** Gestion des opérations (commerciaux) : données de démonstration. */

export type StatutClient = "participe" | "interesse" | "a_relancer" | "non_concerne";
export type NiveauClient = "Elite" | "Premium" | "Officiel" | "Client";

export type ClientCible = { id: string; nom: string; ville: string; niveau: NiveauClient; statut: StatutClient; dossiers: number; ca: number; dernierContact: string };

export type Operation = {
  id: string;
  titre: string;
  accroche: string;
  debut: string;
  fin: string;
  objectifParticipation: number;
  objectifDossiers: number;
  clients: ClientCible[];
  secteurs: { secteur: string; dossiers: number; ca: number }[];
};

const c = (id: string, nom: string, ville: string, niveau: NiveauClient, statut: StatutClient, dossiers: number, ca: number, dernierContact: string): ClientCible => ({ id, nom, ville, niveau, statut, dossiers, ca, dernierContact });

export const OPERATIONS: Operation[] = [
  {
    id: "remboursement-blindee",
    titre: "Offre de remboursement porte blindée",
    accroche: "Jusqu’à 150 € remboursés au client final sur les portes blindées Elite.",
    debut: "2026-10-01",
    fin: "2026-12-31",
    objectifParticipation: 70,
    objectifDossiers: 120,
    clients: [
      c("c1", "Martin Fermetures", "Lyon", "Elite", "participe", 14, 38200, "2026-11-24"),
      c("c2", "Sécurité Duval", "Bordeaux", "Premium", "participe", 9, 24100, "2026-11-19"),
      c("c3", "Clés et Serrures du Nord", "Lille", "Elite", "participe", 11, 29800, "2026-11-21"),
      c("c4", "Atelier Rousseau", "Toulouse", "Officiel", "interesse", 0, 0, "2026-11-12"),
      c("c5", "Bertin Menuiserie", "Grenoble", "Premium", "participe", 6, 15700, "2026-11-18"),
      c("c6", "Protect Habitat", "Nantes", "Officiel", "a_relancer", 0, 0, "2026-10-28"),
      c("c7", "Serrurerie Lemoine", "Rennes", "Premium", "participe", 7, 18900, "2026-11-25"),
      c("c8", "Portes et Fenêtres Garcia", "Marseille", "Officiel", "a_relancer", 0, 0, "2026-10-15"),
      c("c9", "Fermetures Blanchard", "Dijon", "Client", "interesse", 1, 2600, "2026-11-20"),
      c("c10", "Sécurité Plus Mercier", "Strasbourg", "Elite", "participe", 12, 33400, "2026-11-26"),
      c("c11", "Menuiserie Faure", "Clermont-Ferrand", "Client", "non_concerne", 0, 0, "2026-09-30"),
      c("c12", "Accès Sécurité Picot", "Montpellier", "Officiel", "a_relancer", 0, 0, "2026-11-02"),
      c("c13", "Serrures Chevalier", "Tours", "Premium", "interesse", 2, 5100, "2026-11-22"),
      c("c14", "Habitat Sûr Roux", "Nice", "Client", "a_relancer", 0, 0, "2026-10-20"),
    ],
    secteurs: [
      { secteur: "Rhône-Alpes", dossiers: 24, ca: 61800 },
      { secteur: "Nord et Est", dossiers: 23, ca: 63200 },
      { secteur: "Grand Ouest", dossiers: 18, ca: 47400 },
      { secteur: "Sud-Ouest", dossiers: 11, ca: 28300 },
      { secteur: "Méditerranée", dossiers: 6, ca: 14900 },
    ],
  },
  {
    id: "parrainage",
    titre: "Parrainage installateurs",
    accroche: "500 points offerts au parrain et au filleul pour chaque nouvel installateur.",
    debut: "2026-09-01",
    fin: "2027-03-31",
    objectifParticipation: 40,
    objectifDossiers: 30,
    clients: [
      c("c1", "Martin Fermetures", "Lyon", "Elite", "participe", 2, 0, "2026-11-24"),
      c("c3", "Clés et Serrures du Nord", "Lille", "Elite", "participe", 1, 0, "2026-11-21"),
      c("c7", "Serrurerie Lemoine", "Rennes", "Premium", "interesse", 0, 0, "2026-11-25"),
      c("c10", "Sécurité Plus Mercier", "Strasbourg", "Elite", "participe", 3, 0, "2026-11-26"),
      c("c2", "Sécurité Duval", "Bordeaux", "Premium", "a_relancer", 0, 0, "2026-10-30"),
      c("c5", "Bertin Menuiserie", "Grenoble", "Premium", "interesse", 0, 0, "2026-11-18"),
      c("c4", "Atelier Rousseau", "Toulouse", "Officiel", "a_relancer", 0, 0, "2026-11-12"),
      c("c13", "Serrures Chevalier", "Tours", "Premium", "non_concerne", 0, 0, "2026-11-22"),
      c("c6", "Protect Habitat", "Nantes", "Officiel", "a_relancer", 0, 0, "2026-10-28"),
      c("c9", "Fermetures Blanchard", "Dijon", "Client", "interesse", 0, 0, "2026-11-20"),
      c("c12", "Accès Sécurité Picot", "Montpellier", "Officiel", "a_relancer", 0, 0, "2026-11-02"),
      c("c8", "Portes et Fenêtres Garcia", "Marseille", "Officiel", "non_concerne", 0, 0, "2026-10-15"),
    ],
    secteurs: [
      { secteur: "Nord et Est", dossiers: 4, ca: 0 },
      { secteur: "Rhône-Alpes", dossiers: 2, ca: 0 },
      { secteur: "Grand Ouest", dossiers: 1, ca: 0 },
      { secteur: "Sud-Ouest", dossiers: 0, ca: 0 },
    ],
  },
  {
    id: "mois-securite",
    titre: "Mois de la sécurité",
    accroche: "Animation en magasin et chez les installateurs : diagnostic sécurité offert.",
    debut: "2026-11-15",
    fin: "2026-12-15",
    objectifParticipation: 60,
    objectifDossiers: 80,
    clients: [
      c("c1", "Martin Fermetures", "Lyon", "Elite", "participe", 9, 12400, "2026-11-24"),
      c("c10", "Sécurité Plus Mercier", "Strasbourg", "Elite", "participe", 7, 9800, "2026-11-26"),
      c("c7", "Serrurerie Lemoine", "Rennes", "Premium", "participe", 5, 6900, "2026-11-25"),
      c("c2", "Sécurité Duval", "Bordeaux", "Premium", "participe", 4, 5600, "2026-11-19"),
      c("c3", "Clés et Serrures du Nord", "Lille", "Elite", "interesse", 1, 1300, "2026-11-21"),
      c("c5", "Bertin Menuiserie", "Grenoble", "Premium", "a_relancer", 0, 0, "2026-11-18"),
      c("c9", "Fermetures Blanchard", "Dijon", "Client", "participe", 2, 2100, "2026-11-20"),
      c("c13", "Serrures Chevalier", "Tours", "Premium", "interesse", 0, 0, "2026-11-22"),
      c("c6", "Protect Habitat", "Nantes", "Officiel", "a_relancer", 0, 0, "2026-10-28"),
      c("c14", "Habitat Sûr Roux", "Nice", "Client", "non_concerne", 0, 0, "2026-10-20"),
      c("c4", "Atelier Rousseau", "Toulouse", "Officiel", "participe", 3, 3800, "2026-11-12"),
      c("c12", "Accès Sécurité Picot", "Montpellier", "Officiel", "a_relancer", 0, 0, "2026-11-02"),
      c("c11", "Menuiserie Faure", "Clermont-Ferrand", "Client", "interesse", 0, 0, "2026-09-30"),
    ],
    secteurs: [
      { secteur: "Rhône-Alpes", dossiers: 9, ca: 12400 },
      { secteur: "Nord et Est", dossiers: 8, ca: 11100 },
      { secteur: "Grand Ouest", dossiers: 5, ca: 6900 },
      { secteur: "Sud-Ouest", dossiers: 7, ca: 9400 },
      { secteur: "Bourgogne", dossiers: 2, ca: 2100 },
    ],
  },
  {
    id: "kit-vitrine",
    titre: "Kit vitrine Picard",
    accroche: "Habillage de vitrine et présentoir offerts aux partenaires IAP qui exposent la gamme.",
    debut: "2026-10-15",
    fin: "2027-01-31",
    objectifParticipation: 50,
    objectifDossiers: 40,
    clients: [
      c("c1", "Martin Fermetures", "Lyon", "Elite", "participe", 1, 0, "2026-11-24"),
      c("c3", "Clés et Serrures du Nord", "Lille", "Elite", "participe", 1, 0, "2026-11-21"),
      c("c10", "Sécurité Plus Mercier", "Strasbourg", "Elite", "participe", 1, 0, "2026-11-26"),
      c("c2", "Sécurité Duval", "Bordeaux", "Premium", "interesse", 0, 0, "2026-11-19"),
      c("c5", "Bertin Menuiserie", "Grenoble", "Premium", "participe", 1, 0, "2026-11-18"),
      c("c7", "Serrurerie Lemoine", "Rennes", "Premium", "a_relancer", 0, 0, "2026-11-25"),
      c("c13", "Serrures Chevalier", "Tours", "Premium", "interesse", 0, 0, "2026-11-22"),
      c("c4", "Atelier Rousseau", "Toulouse", "Officiel", "a_relancer", 0, 0, "2026-11-12"),
      c("c6", "Protect Habitat", "Nantes", "Officiel", "non_concerne", 0, 0, "2026-10-28"),
      c("c12", "Accès Sécurité Picot", "Montpellier", "Officiel", "a_relancer", 0, 0, "2026-11-02"),
      c("c8", "Portes et Fenêtres Garcia", "Marseille", "Officiel", "interesse", 0, 0, "2026-10-15"),
      c("c9", "Fermetures Blanchard", "Dijon", "Client", "non_concerne", 0, 0, "2026-11-20"),
    ],
    secteurs: [
      { secteur: "Nord et Est", dossiers: 2, ca: 0 },
      { secteur: "Rhône-Alpes", dossiers: 2, ca: 0 },
      { secteur: "Grand Ouest", dossiers: 0, ca: 0 },
    ],
  },
];
