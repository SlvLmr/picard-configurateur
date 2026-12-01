/**
 * Moteur de configuration : types des gammes techniques.
 * Le contenu (références, nomenclature, panneaux, formules) est importé en base depuis
 * le fichier de référence de chaque gamme : rien de ces données ne figure dans le code.
 */

export type Bati = "reno" | "tub";
export type Main = "droite" | "gauche";
export type Activite = "iap" | "serrurier" | "menuisier";
export type Cote = "ext" | "int";

export type Bornes = Partial<
  Record<"lMin" | "lMax" | "hMin" | "hMax" | "cMin" | "cMax" | "fMin" | "fMax" | "hcfMin" | "hcMin" | "hcMax" | "pMin" | "pMax" | "ccMin", number | null>
>;

export type Mecanisme = { code: string; designation: string; variante: "standard" | "dore" | "bouton" };
export type Cylindre = { code: string; designation: string; type: "double" | "bouton" };

export type RefPorte = {
  code: string;
  bati: Bati;
  main: Main;
  serrure: string;
  serrureLabel: string;
  famille: string;
  activites: Activite[];
  bornes: Bornes;
  percage: string;
  a2p: boolean;
  a2pSerrure: boolean;
  feu: boolean;
  mecanismes: Mecanisme[];
  cylindres: Cylindre[];
  jeu: string;
};

export type FormeGarniture = "rosace" | "plaque";
export type Poignee = "verona" | "genova" | "tirage" | "cylindre" | "borgne";
export type Finition = "chrome" | "laiton" | "chrome_mat";

export type Garniture = {
  code: string;
  designation: string;
  cote: Cote;
  forme: FormeGarniture;
  poignee: Poignee;
  finition: Finition;
  etb: boolean;
};

export type FamillePanneau = "melamine" | "estampe" | "contemporain" | "haussmannien" | "alu" | "acier" | "pierre";
export type Panneau = { code: string; nom: string; famille: FamillePanneau; ordre: number | null; teinte: string };

export type ConditionsOption = {
  poses?: string[];
  posesExclues?: string[];
  lMax?: number;
  hMax?: number;
  pourtourMin?: number;
  bati?: Bati[];
};
export type OptionGamme = {
  id: string;
  groupe: "technique" | "garniture" | "couleur" | "panneau" | "option" | "commande";
  label: string;
  code: string | null;
  conditions?: ConditionsOption;
  complements?: Record<string, string[]>;
};

export type Pourtours = { mode: "saisie"; min: number; max: number } | { mode: "fixe"; pcs: number; pcp: number; pph: number };
export type Pose = {
  id: string;
  bati: Bati;
  label: string;
  code?: string;
  champs: ChampReleve[];
  pourtours: Pourtours;
  formules: Record<string, string>;
};

export type SerrureGamme = {
  id: string;
  label: string;
  cleSupp: string | null;
  numero: string | null;
  variure: string | null;
  profil: boolean;
};

export type Gamme = {
  id: string;
  nom: string;
  version: string;
  descriptif: string;
  dimensions: { defaut: { largeur: number; hauteur: number } };
  a2p: { hMin: number; lMin: number };
  hautCochonnet: { standardMin: number; standardMax: number; plusValueMax: number };
  serrures: SerrureGamme[];
  refs: RefPorte[];
  garnitures: Garniture[];
  jeuxGarnitures: Record<string, { ext: string[]; int: string[] }>;
  panneaux: Panneau[];
  options: OptionGamme[];
  poses: Pose[];
};

/** Cotes relevées sur le chantier (en millimètres) */
export type ChampReleve = "LRC" | "HRC" | "CR" | "FR" | "HCR" | "HCD" | "DMI" | "LTR" | "HTR" | "DB" | "ED";
