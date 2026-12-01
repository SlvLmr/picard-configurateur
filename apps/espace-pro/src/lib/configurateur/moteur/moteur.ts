import { evaluerSur } from "./expression";
import { ral } from "./ral";
import type { Activite, Bati, ChampReleve, Garniture, Gamme, Main, OptionGamme, Panneau, Pose, RefPorte } from "./types";

/* ───────── Configuration saisie ───────── */

export type IdOption = "coupe_feu" | "etb" | "microviseur_optique" | "microviseur_numerique" | "pommeau" | "gache" | "pene_hb" | "imposte" | "prioritaire";

export type ConfigPorte = {
  reference: string;
  clientFinal: string;
  quantite: number;
  bati: Bati;
  pose: string;
  support: "bois" | "metal";
  releve: Partial<Record<ChampReleve, number>>;
  pourtours: { pcs: number; pcp: number; pph: number };
  main: Main;
  serrure: string;
  mecanisme: "standard" | "dore" | "bouton";
  cylindre: "double" | "bouton";
  clesSupp: number;
  optionNumero: boolean;
  memeVariure: boolean;
  profilCle: string;
  garnitureExt: string | null;
  garnitureInt: string | null;
  panneauExt: string | null;
  panneauInt: string | null;
  ralBati: string;
  autreRal: string;
  bicolore: boolean;
  ralBatiInt: string;
  options: IdOption[];
  hauteurImposte: number;
};

export const LIBELLES_CHAMPS: Record<ChampReleve, { label: string; aide?: string }> = {
  LRC: { label: "Largeur relevée", aide: "Largeur réelle entre maçonneries" },
  HRC: { label: "Hauteur relevée", aide: "Hauteur réelle sous linteau" },
  CR: { label: "Cochonnet relevé" },
  FR: { label: "Feuillure relevée" },
  HCR: { label: "Hauteur de cochonnet relevée" },
  HCD: { label: "Hauteur de cochonnet souhaitée" },
  DMI: { label: "Décalage du mur intérieur" },
  LTR: { label: "Largeur du tableau relevée" },
  HTR: { label: "Hauteur du tableau relevée" },
  DB: { label: "Débord" },
  ED: { label: "Épaisseur de doublage" },
};

const RELEVE_DEFAUT: Record<ChampReleve, number> = { LRC: 900, HRC: 2100, CR: 20, FR: 30, HCR: 0, HCD: 18, DMI: 10, LTR: 900, HTR: 2100, DB: 10, ED: 50 };

export function configurationInitiale(g: Gamme): ConfigPorte {
  const pose = g.poses.find((p) => p.bati === "reno") ?? g.poses[0];
  return {
    reference: "",
    clientFinal: "",
    quantite: 1,
    bati: pose?.bati ?? "reno",
    pose: pose?.id ?? "",
    support: "bois",
    releve: { ...RELEVE_DEFAUT, LRC: g.dimensions.defaut.largeur, HRC: g.dimensions.defaut.hauteur, LTR: g.dimensions.defaut.largeur, HTR: g.dimensions.defaut.hauteur },
    pourtours: { pcs: 40, pcp: 40, pph: 40 },
    main: "droite",
    serrure: g.refs[0]?.serrure ?? "",
    mecanisme: "standard",
    cylindre: "double",
    clesSupp: 0,
    optionNumero: false,
    memeVariure: false,
    profilCle: "",
    garnitureExt: null,
    garnitureInt: null,
    panneauExt: g.panneaux.find((p) => p.famille === "melamine")?.code ?? null,
    panneauInt: g.panneaux.find((p) => p.famille === "melamine")?.code ?? null,
    ralBati: "7016",
    autreRal: "",
    bicolore: false,
    ralBatiInt: "9016",
    options: [],
    hauteurImposte: 400,
  };
}

/* ───────── Filtrage ───────── */

/** Activité du compte client : le type de compte décide des serrures autorisées. */
export function activiteDuCompte(typeCompte: string | null): Activite | null {
  if (typeCompte === "IAP") return "iap";
  if (typeCompte === "Serrurier") return "serrurier";
  if (typeCompte === "Fenêtrier") return "menuisier";
  return null; // équipes internes : tout est visible
}

export function serruresDisponibles(g: Gamme, bati: Bati, activite: Activite | null) {
  const ids = new Set(g.refs.filter((r) => r.bati === bati && (!activite || r.activites.includes(activite))).map((r) => r.serrure));
  return g.serrures.filter((s) => ids.has(s.id));
}

export function referenceChoisie(g: Gamme, c: ConfigPorte): RefPorte | null {
  return g.refs.find((r) => r.bati === c.bati && r.main === c.main && r.serrure === c.serrure) ?? null;
}

export const poseChoisie = (g: Gamme, c: ConfigPorte): Pose | null => g.poses.find((p) => p.id === c.pose) ?? null;
export const garniture = (g: Gamme, code: string | null): Garniture | null => (code ? g.garnitures.find((x) => x.code === code) ?? null : null);
export const panneau = (g: Gamme, code: string | null): Panneau | null => (code ? g.panneaux.find((x) => x.code === code) ?? null : null);
export const optionGamme = (g: Gamme, id: string): OptionGamme | undefined => g.options.find((o) => o.id === id);
export const aOption = (c: ConfigPorte, id: IdOption) => c.options.includes(id);

/** Garnitures compatibles : celles de la référence, variante entrebâilleur respectée, plaque extérieure imposant une plaque intérieure. */
export function garnituresCompatibles(g: Gamme, c: ConfigPorte, cote: "ext" | "int"): Garniture[] {
  const ref = referenceChoisie(g, c);
  if (!ref) return [];
  const jeu = g.jeuxGarnitures[ref.jeu]?.[cote] ?? [];
  let liste = jeu.map((code) => garniture(g, code)).filter((x): x is Garniture => !!x);
  if (cote === "int") {
    const etb = aOption(c, "etb");
    const avecEtb = liste.filter((x) => x.etb);
    if (etb && avecEtb.length) liste = avecEtb;
    if (!etb) liste = liste.filter((x) => !x.etb);
    if (garniture(g, c.garnitureExt)?.forme === "plaque") liste = liste.filter((x) => x.forme === "plaque");
  }
  return liste.sort((a, b) => a.forme.localeCompare(b.forme) || a.poignee.localeCompare(b.poignee) || a.finition.localeCompare(b.finition));
}

/** Options disponibles selon le bâti et la pose (les autres restent affichées comme indisponibles). */
export function optionDisponible(g: Gamme, c: ConfigPorte, id: string): { ok: boolean; raison?: string } {
  const o = optionGamme(g, id === "gache" ? (c.main === "droite" ? "gache_droite" : "gache_gauche") : id);
  if (!o) return { ok: false, raison: "Non proposée sur cette gamme" };
  const k = o.conditions;
  if (k?.bati && !k.bati.includes(c.bati)) return { ok: false, raison: k.bati.includes("tub") ? "Uniquement sur bâti tubulaire" : "Uniquement en rénovation" };
  if (k?.posesExclues?.includes(c.pose)) return { ok: false, raison: "Impossible avec ce type de pose" };
  if (k?.poses && !k.poses.includes(c.pose)) return { ok: false, raison: "Non disponible avec ce type de pose" };
  return { ok: true };
}

/* ───────── Cotes de fabrication ───────── */

export type Cotes = { LP: number; HP: number; F: number; C: number; HC: number; PCS: number; PCP: number; PPH: number; CP: number; LHT: number; HHT: number };

export function pourtoursEffectifs(pose: Pose | null, c: ConfigPorte) {
  if (pose?.pourtours.mode === "fixe") return { pcs: pose.pourtours.pcs, pcp: pose.pourtours.pcp, pph: pose.pourtours.pph };
  return c.pourtours;
}

export function calculerCotes(g: Gamme, c: ConfigPorte): Cotes | null {
  const pose = poseChoisie(g, c);
  if (!pose) return null;
  const p = pourtoursEffectifs(pose, c);
  const v: Record<string, number> = { BM: c.support === "metal" ? 1 : 0, PCS: p.pcs, PCP: p.pcp, PPH: p.pph };
  for (const [k, val] of Object.entries(c.releve)) if (typeof val === "number") v[k] = val;
  for (const cle of ["LP", "HP", "F", "C", "HC"]) v[cle] = evaluerSur(pose.formules[cle], v);
  for (const cle of ["CP", "LHT", "HHT"]) v[cle] = evaluerSur(pose.formules[cle], v);
  const arrondi = (n: number) => Math.round(n * 10) / 10;
  return {
    LP: arrondi(v.LP), HP: arrondi(v.HP), F: arrondi(v.F), C: arrondi(v.C), HC: arrondi(v.HC),
    PCS: p.pcs, PCP: p.pcp, PPH: p.pph, CP: arrondi(v.CP), LHT: arrondi(v.LHT), HHT: arrondi(v.HHT),
  };
}

/* ───────── Contrôles ───────── */

export type Alerte = { niveau: "attention" | "info"; texte: string; etape: Etape };
export type Etape = "chantier" | "pose" | "cotes" | "sens" | "serrure" | "garnitures" | "panneaux" | "options" | "recap";

const mm = (n: number) => `${new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 }).format(n)} mm`;

export function controler(g: Gamme, c: ConfigPorte, cotes: Cotes | null): { alertes: Alerte[]; manquants: Alerte[]; a2p: boolean } {
  const alertes: Alerte[] = [];
  const manquants: Alerte[] = [];
  const ref = referenceChoisie(g, c);
  const pose = poseChoisie(g, c);
  const ext = garniture(g, c.garnitureExt);
  const int = garniture(g, c.garnitureInt);

  if (!c.reference.trim()) manquants.push({ niveau: "attention", texte: "Renseignez la référence du chantier", etape: "chantier" });
  if (!pose) manquants.push({ niveau: "attention", texte: "Choisissez un type de pose", etape: "pose" });
  if (!ref) manquants.push({ niveau: "attention", texte: "Aucune référence ne correspond à ce bâti, ce sens et cette serrure", etape: "serrure" });
  if (!ext) manquants.push({ niveau: "attention", texte: "Choisissez la garniture extérieure", etape: "garnitures" });
  if (!int) manquants.push({ niveau: "attention", texte: "Choisissez la garniture intérieure", etape: "garnitures" });
  if (!c.panneauExt || !c.panneauInt) manquants.push({ niveau: "attention", texte: "Choisissez les panneaux extérieur et intérieur", etape: "panneaux" });

  let a2p = !!ref?.a2p;
  if (cotes && ref) {
    const b = ref.bornes;
    const hors = (val: number, min: number | null | undefined, max: number | null | undefined, nom: string, etape: Etape) => {
      if (!Number.isFinite(val)) return;
      if (min != null && val < min) alertes.push({ niveau: "attention", texte: `${nom} de ${mm(val)}, en dessous du minimum de ${mm(min)}`, etape });
      if (max != null && val > max) alertes.push({ niveau: "attention", texte: `${nom} de ${mm(val)}, au-dessus du maximum de ${mm(max)}`, etape });
    };
    hors(cotes.LP, b.lMin, b.lMax, "Largeur de fabrication", "cotes");
    hors(cotes.HP, b.hMin, b.hMax, "Hauteur de fabrication", "cotes");
    if (pose?.bati === "reno") {
      hors(cotes.C, b.cMin, b.cMax, "Cochonnet", "cotes");
      if (cotes.F > 0) hors(cotes.F, b.fMin, b.fMax, "Feuillure", "cotes");
      hors(cotes.HC, b.hcMin, b.hcMax, "Hauteur de cochonnet", "cotes");
      if (b.hcfMin != null && cotes.F > 0 && cotes.HC + cotes.F < b.hcfMin) alertes.push({ niveau: "attention", texte: `Hauteur de cochonnet et feuillure cumulées inférieures à ${mm(b.hcfMin)}`, etape: "cotes" });
    }
    if (pose?.pourtours.mode === "saisie") {
      for (const [val, nom] of [[cotes.PCS, "Pourtour côté serrure"], [cotes.PCP, "Pourtour côté paumelles"], [cotes.PPH, "Pourtour partie haute"]] as const) {
        hors(val, Math.max(pose.pourtours.min, b.pMin ?? 0), Math.min(pose.pourtours.max, b.pMax ?? Infinity), nom, "cotes");
      }
    }
    if (cotes.HC > g.hautCochonnet.standardMax && cotes.HC <= g.hautCochonnet.plusValueMax) alertes.push({ niveau: "info", texte: `Hauteur de cochonnet au-delà de ${mm(g.hautCochonnet.standardMax)} : plus-value`, etape: "cotes" });
    if (ref.a2p && (cotes.HP < g.a2p.hMin || cotes.LP < g.a2p.lMin)) {
      a2p = false;
      alertes.push({ niveau: "attention", texte: `Certification A2P perdue : hauteur sous ${mm(g.a2p.hMin)} ou largeur sous ${mm(g.a2p.lMin)}`, etape: "cotes" });
    }
  }

  if (aOption(c, "coupe_feu")) {
    const o = optionGamme(g, "coupe_feu")?.conditions;
    if (o?.poses && !o.poses.includes(c.pose)) alertes.push({ niveau: "attention", texte: "Coupe-feu non disponible avec ce type de pose", etape: "options" });
    if (cotes && o?.lMax && cotes.LP > o.lMax) alertes.push({ niveau: "attention", texte: `Coupe-feu limité à ${mm(o.lMax)} de largeur`, etape: "options" });
    if (cotes && o?.hMax && cotes.HP > o.hMax) alertes.push({ niveau: "attention", texte: `Coupe-feu limité à ${mm(o.hMax)} de hauteur`, etape: "options" });
  }
  if (aOption(c, "etb") && !optionDisponible(g, c, "etb").ok) alertes.push({ niveau: "attention", texte: "Entrebâilleur impossible avec ce type de pose", etape: "options" });
  if (aOption(c, "imposte") && c.bati !== "tub") alertes.push({ niveau: "attention", texte: "Imposte uniquement sur bâti tubulaire", etape: "options" });
  if (aOption(c, "gache") && cotes) {
    const min = optionGamme(g, c.main === "droite" ? "gache_droite" : "gache_gauche")?.conditions?.pourtourMin;
    if (min && cotes.PCS < min) alertes.push({ niveau: "attention", texte: `Gâche électrique : pourtour côté serrure d'au moins ${mm(min)} requis`, etape: "options" });
  }
  if (ext?.forme === "plaque" && int && int.forme !== "plaque") alertes.push({ niveau: "attention", texte: "Une plaque extérieure impose une plaque intérieure", etape: "garnitures" });
  const jeuInt = ref ? g.jeuxGarnitures[ref.jeu]?.int ?? [] : [];
  const variantesEtb = jeuInt.some((code) => garniture(g, code)?.etb);
  if (aOption(c, "etb") && int && !int.etb && variantesEtb) alertes.push({ niveau: "attention", texte: "La garniture intérieure doit être prévue pour l'entrebâilleur", etape: "garnitures" });

  return { alertes, manquants, a2p };
}

/* ───────── Nomenclature et descriptif ───────── */

export type LigneNomenclature = { groupe: string; libelle: string; code: string | null; quantite: number };

const LIB_POIGNEE = { verona: "béquille Verona", genova: "béquille Genova", tirage: "tirage", cylindre: "cylindre seul", borgne: "borgne" } as const;
const LIB_FINITION = { chrome: "chromé", laiton: "laiton", chrome_mat: "chromé mat" } as const;
const LIB_FAMILLE = { melamine: "Mélaminé", estampe: "Estampé", contemporain: "Contemporain", haussmannien: "Haussmannien", alu: "Aluminium", acier: "Acier", pierre: "Pierre" } as const;
export const libelleGarniture = (x: Garniture) => `${x.forme === "plaque" ? "Plaque" : "Rosace"} ${LIB_POIGNEE[x.poignee]}, ${LIB_FINITION[x.finition]}${x.etb ? ", avec entrebâilleur" : ""}`;
export const libellePanneau = (x: Panneau) => `${LIB_FAMILLE[x.famille]} ${x.nom.charAt(0)}${x.nom.slice(1).toLowerCase()}`;
export const libelleBati = (b: Bati) => (b === "reno" ? "Rénovation" : "Tubulaire");
export const libelleTeinte = (code: string, autre: string) => (code === "autre" ? `RAL ${autre || "à préciser"}` : `RAL ${code}${ral(code) ? `, ${ral(code)!.nom.toLowerCase()}` : ""}`);

export function nomenclature(g: Gamme, c: ConfigPorte): LigneNomenclature[] {
  const ref = referenceChoisie(g, c);
  const pose = poseChoisie(g, c);
  const s = g.serrures.find((x) => x.id === c.serrure);
  const lignes: LigneNomenclature[] = [];
  const q = Math.max(1, c.quantite);
  if (ref) {
    lignes.push({ groupe: "Bloc-porte", libelle: `${g.nom}, ${libelleBati(ref.bati).toLowerCase()}, ${ref.main}, ${ref.serrureLabel}`, code: ref.code, quantite: q });
    const meca = ref.mecanismes.find((m) => m.variante === c.mecanisme) ?? ref.mecanismes[0];
    if (meca) lignes.push({ groupe: "Serrure", libelle: meca.designation, code: meca.code, quantite: q });
    const cyl = ref.cylindres.find((x) => x.type === c.cylindre) ?? ref.cylindres[0];
    if (cyl) lignes.push({ groupe: "Serrure", libelle: cyl.designation, code: cyl.code, quantite: q });
  }
  if (pose?.code) lignes.push({ groupe: "Pose", libelle: `Pose ${pose.label.toLowerCase()}`, code: pose.code, quantite: q });
  for (const [cote, code] of [["extérieure", c.garnitureExt], ["intérieure", c.garnitureInt]] as const) {
    const x = garniture(g, code);
    if (x) lignes.push({ groupe: "Garnitures", libelle: `Garniture ${cote} : ${x.designation}`, code: x.code, quantite: q });
  }
  const plaque = [garniture(g, c.garnitureExt), garniture(g, c.garnitureInt)].some((x) => x?.forme === "plaque");
  if (plaque && optionGamme(g, "plaque")?.code) lignes.push({ groupe: "Garnitures", libelle: optionGamme(g, "plaque")!.label, code: optionGamme(g, "plaque")!.code, quantite: q });
  for (const [cote, code] of [["extérieur", c.panneauExt], ["intérieur", c.panneauInt]] as const) {
    const x = panneau(g, code);
    if (x) lignes.push({ groupe: "Panneaux", libelle: `Panneau ${cote} : ${libellePanneau(x)}`, code: x.code, quantite: q });
  }
  lignes.push({ groupe: "Couleurs", libelle: `Bâti ${libelleTeinte(c.ralBati, c.autreRal)}`, code: null, quantite: q });
  if (c.ralBati === "autre" && optionGamme(g, "autre_ral")) lignes.push({ groupe: "Couleurs", libelle: optionGamme(g, "autre_ral")!.label, code: optionGamme(g, "autre_ral")!.code, quantite: q });
  if (c.bicolore && optionGamme(g, "bicolore")) lignes.push({ groupe: "Couleurs", libelle: `${optionGamme(g, "bicolore")!.label}, intérieur ${libelleTeinte(c.ralBatiInt, "")}`, code: optionGamme(g, "bicolore")!.code, quantite: q });
  for (const id of c.options) {
    const o = optionGamme(g, id === "gache" ? (c.main === "droite" ? "gache_droite" : "gache_gauche") : id);
    if (!o) continue;
    lignes.push({ groupe: "Options", libelle: id === "imposte" ? `${o.label}, hauteur ${c.hauteurImposte} mm` : o.label, code: o.code, quantite: q });
    if (id === "etb" && plaque)
      for (const k of o.complements?.plaque ?? []) if (!lignes.some((l) => l.code === k)) lignes.push({ groupe: "Options", libelle: "Complément entrebâilleur sur plaque", code: k, quantite: q });
  }
  if (s && c.clesSupp > 0) lignes.push({ groupe: "Clés", libelle: `Clé supplémentaire ${s.label}`, code: s.cleSupp, quantite: c.clesSupp * q });
  if (s && c.optionNumero) lignes.push({ groupe: "Clés", libelle: "Option sur numéro de carte", code: s.numero, quantite: q });
  if (s && c.memeVariure) lignes.push({ groupe: "Clés", libelle: "Option même variure", code: s.variure, quantite: q });
  if (s?.profil && c.profilCle.trim()) lignes.push({ groupe: "Clés", libelle: `Profil de clé : ${c.profilCle.trim()}`, code: null, quantite: q });
  return lignes;
}

export function descriptif(g: Gamme, c: ConfigPorte, cotes: Cotes | null, a2p: boolean): string[] {
  const ref = referenceChoisie(g, c);
  const pose = poseChoisie(g, c);
  const ext = garniture(g, c.garnitureExt);
  const int = garniture(g, c.garnitureInt);
  const pe = panneau(g, c.panneauExt);
  const pi = panneau(g, c.panneauInt);
  const lignes = [
    `Bloc-porte ${g.nom}, bâti ${libelleBati(c.bati).toLowerCase()}, pose ${pose?.label.toLowerCase() ?? "à préciser"}, support ${c.support === "metal" ? "métal" : "bois"}.`,
    cotes ? `Dimensions de fabrication ${mm(cotes.LP)} de large sur ${mm(cotes.HP)} de haut, cote de passage ${mm(cotes.CP)}, hors tout ${mm(cotes.LHT)} sur ${mm(cotes.HHT)}.` : "",
    `Ouverture ${c.main === "droite" ? "à droite" : "à gauche"}, en tirant.`,
    ref ? `Serrure ${ref.serrureLabel}${a2p ? ", porte certifiée A2P" : ""}.` : "",
    ext ? `Garniture extérieure : ${libelleGarniture(ext).toLowerCase()}.` : "",
    int ? `Garniture intérieure : ${libelleGarniture(int).toLowerCase()}.` : "",
    pe ? `Panneau extérieur ${libellePanneau(pe).toLowerCase()}, panneau intérieur ${pi ? libellePanneau(pi).toLowerCase() : "à préciser"}.` : "",
    `Bâti ${libelleTeinte(c.ralBati, c.autreRal)}${c.bicolore ? `, intérieur ${libelleTeinte(c.ralBatiInt, "")}` : ""}.`,
    g.descriptif,
  ];
  return lignes.filter(Boolean);
}
