/**
 * Teintes RAL proposées pour le bâti.
 * Liste provisoire de teintes courantes, à confirmer avec la liste des 20 RAL standard de la gamme.
 */
export const LISTE_RAL_A_CONFIRMER = true;

export const RAL_STANDARD: { code: string; nom: string; hex: string }[] = [
  { code: "9016", nom: "Blanc signalisation", hex: "#f1f0ea" },
  { code: "9010", nom: "Blanc pur", hex: "#f2efe4" },
  { code: "9001", nom: "Blanc crème", hex: "#e9e0cd" },
  { code: "1013", nom: "Blanc perlé", hex: "#e3d9c3" },
  { code: "1015", nom: "Ivoire clair", hex: "#e6d2b0" },
  { code: "7035", nom: "Gris clair", hex: "#c5c7c4" },
  { code: "7001", nom: "Gris argent", hex: "#8f969c" },
  { code: "7030", nom: "Gris pierre", hex: "#8f8b80" },
  { code: "7039", nom: "Gris quartz", hex: "#6b675e" },
  { code: "7012", nom: "Gris basalte", hex: "#575d5e" },
  { code: "7022", nom: "Gris terre d'ombre", hex: "#4b4d46" },
  { code: "7016", nom: "Gris anthracite", hex: "#383e42" },
  { code: "7021", nom: "Gris noir", hex: "#2f3234" },
  { code: "9005", nom: "Noir foncé", hex: "#151619" },
  { code: "8019", nom: "Brun gris", hex: "#3d3635" },
  { code: "8017", nom: "Brun chocolat", hex: "#45302b" },
  { code: "3004", nom: "Rouge pourpre", hex: "#6b1c23" },
  { code: "5003", nom: "Bleu saphir", hex: "#1f3855" },
  { code: "5014", nom: "Bleu pigeon", hex: "#637d96" },
  { code: "6005", nom: "Vert mousse", hex: "#114232" },
];

export const ral = (code: string) => RAL_STANDARD.find((r) => r.code === code);
