/**
 * Picard 2030 : calculs d'avancement, de météo et d'échéances.
 * Mêmes règles que l'outil de suivi Picard 2030 :
 *  - l'avancement d'un thème est la moyenne des actions commencées, pondérée par leur durée ;
 *  - l'attendu est linéaire entre la date de début et la date de fin ;
 *  - météo : en retard si l'écart dépasse 15 points (ou échéance dépassée), vigilance au-delà de 5 points.
 * Fonctions pures, réutilisables côté serveur, client et future application mobile.
 */

export type Action = { nom: string; debut: string; fin: string; avancement: number; note: string; estimee: boolean };
export type Theme = { id: string; rubrique: string; nom: string; responsable: string; note: string; debut?: string; fin?: string; actions: Action[] };
export type Rubrique = { id: string; nom: string; exemple: boolean };
export type Plan = { majLe: string; debutPlan: number; finPlan: number; rubriques: Rubrique[]; themes: Theme[] };
export type Meteo = "ok" | "vigilance" | "retard" | "termine" | "a_venir";

export const SEUIL_VIGILANCE = 5;
export const SEUIL_RETARD = 15;
const JOUR = 86400000;

export const date = (d: string) => {
  const [a, m, j] = d.split("-").map(Number);
  return new Date(a, (m || 1) - 1, j || 1, 12);
};
export const jours = (a: Date, b: Date) => Math.round((b.getTime() - a.getTime()) / JOUR);
const duree = (a: Date, b: Date) => Math.max(1, jours(a, b) + 1);
const borne = (v: number) => Math.max(0, Math.min(100, v));

export function attenduLineaire(debut: Date, fin: Date, auj: Date) {
  if (auj < debut) return 0;
  if (auj >= fin) return 100;
  return Math.round((100 * (auj.getTime() - debut.getTime())) / Math.max(JOUR, fin.getTime() - debut.getTime()));
}

export function plageAction(a: Action) {
  const debut = date(a.debut);
  const fin = date(a.fin || a.debut);
  return { debut, fin: fin < debut ? debut : fin };
}
export const estJalon = (a: Action) => !a.fin || a.fin === a.debut;

export function plageTheme(t: Theme, auj: Date) {
  if (t.debut && t.fin) return { debut: date(t.debut), fin: date(t.fin) };
  const d = t.actions.flatMap((a) => {
    const p = plageAction(a);
    return [p.debut, p.fin];
  });
  if (t.debut) d.push(date(t.debut));
  if (t.fin) d.push(date(t.fin));
  if (!d.length) return { debut: auj, fin: auj };
  return { debut: new Date(Math.min(...d.map(Number))), fin: new Date(Math.max(...d.map(Number))) };
}

// Les actions encore à 0 % ne comptent pas dans les pourcentages : le retard est signalé par la météo.
const commencees = (t: Theme) => t.actions.filter((a) => a.avancement > 0);
const themeCommence = (t: Theme, auj: Date) => (t.actions.length ? commencees(t).length > 0 : plageTheme(t, auj).debut <= auj);

function moyennePonderee(actions: Action[], valeur: (a: Action) => number) {
  let poids = 0;
  let somme = 0;
  for (const a of actions) {
    const p = plageAction(a);
    const d = duree(p.debut, p.fin);
    poids += d;
    somme += d * valeur(a);
  }
  return poids ? Math.round(somme / poids) : 0;
}

export const avancementTheme = (t: Theme) => moyennePonderee(commencees(t), (a) => borne(a.avancement));
export function attenduTheme(t: Theme, auj: Date) {
  if (!t.actions.length) {
    const p = plageTheme(t, auj);
    return attenduLineaire(p.debut, p.fin, auj);
  }
  return moyennePonderee(commencees(t), (a) => {
    const p = plageAction(a);
    return attenduLineaire(p.debut, p.fin, auj);
  });
}

function meteoDe(avancement: number, attendu: number, debut: Date, depasse: boolean, auj: Date): Meteo {
  if (avancement >= 100) return "termine";
  if (debut > auj) return "a_venir";
  if (depasse) return "retard";
  const ecart = avancement - attendu;
  if (ecart < -SEUIL_RETARD) return "retard";
  if (ecart < -SEUIL_VIGILANCE) return "vigilance";
  return "ok";
}

export function meteoAction(a: Action, auj: Date) {
  const p = plageAction(a);
  return meteoDe(a.avancement, attenduLineaire(p.debut, p.fin, auj), p.debut, p.fin < auj, auj);
}
export const actionsEnRetard = (t: Theme, auj: Date) => t.actions.filter((a) => a.avancement < 100 && plageAction(a).fin < auj);
export function meteoTheme(t: Theme, auj: Date) {
  const p = plageTheme(t, auj);
  return meteoDe(avancementTheme(t), attenduTheme(t, auj), p.debut, actionsEnRetard(t, auj).length > 0, auj);
}

/** Avancement d'un ensemble de thèmes : seuls les thèmes commencés comptent, pondérés par leur durée. */
function ponderation(themes: Theme[], auj: Date, valeur: (t: Theme) => number) {
  let poids = 0;
  let somme = 0;
  for (const t of themes.filter((x) => themeCommence(x, auj))) {
    const p = plageTheme(t, auj);
    const d = duree(p.debut, p.fin);
    poids += d;
    somme += d * valeur(t);
  }
  return poids ? Math.round(somme / poids) : 0;
}
export const avancementEnsemble = (themes: Theme[], auj: Date) => ponderation(themes, auj, avancementTheme);
export const attenduEnsemble = (themes: Theme[], auj: Date) => ponderation(themes, auj, (t) => attenduTheme(t, auj));

export type Echeance = { nom: string; date: Date; theme: Theme; action?: Action };
/** Prochaines échéances : fin des actions non terminées, à partir d'aujourd'hui. */
export function prochainesEcheances(themes: Theme[], auj: Date): Echeance[] {
  const debutJour = new Date(auj.getFullYear(), auj.getMonth(), auj.getDate());
  return themes
    .flatMap((t) =>
      t.actions.length
        ? t.actions.filter((a) => a.avancement < 100).map((a) => ({ nom: a.nom, date: plageAction(a).fin, theme: t, action: a }))
        : avancementTheme(t) < 100
          ? [{ nom: t.nom, date: plageTheme(t, auj).fin, theme: t }]
          : [],
    )
    .filter((e) => e.date >= debutJour)
    .sort((a, b) => a.date.getTime() - b.date.getTime());
}

export function compteARebours(d: Date, auj: Date) {
  const n = jours(new Date(auj.getFullYear(), auj.getMonth(), auj.getDate(), 12), d);
  if (n === 0) return "aujourd’hui";
  return n > 0 ? `J-${n}` : `J+${-n}`;
}

/** Type d'un événement d'agenda : jalon (début = fin), rendez-vous (7 jours au plus), échéance sinon. */
export type TypeEvenement = "jalon" | "rendez_vous" | "echeance";
export type Evenement = { theme: Theme; action: Action; type: TypeEvenement; date: Date; debut: Date; fin: Date };
export function evenementsAgenda(themes: Theme[]): Evenement[] {
  const rang: Record<TypeEvenement, number> = { jalon: 0, rendez_vous: 1, echeance: 2 };
  return themes
    .flatMap((t) =>
      t.actions.map((a) => {
        const p = plageAction(a);
        const type: TypeEvenement = estJalon(a) ? "jalon" : duree(p.debut, p.fin) <= 7 ? "rendez_vous" : "echeance";
        return { theme: t, action: a, type, date: type === "echeance" ? p.fin : p.debut, debut: p.debut, fin: p.fin };
      }),
    )
    .sort((x, y) => x.date.getTime() - y.date.getTime() || rang[x.type] - rang[y.type]);
}

export const METEO: Record<Meteo, { label: string; ton: "success" | "warning" | "danger" | "accent" | "neutral" }> = {
  ok: { label: "Dans les temps", ton: "success" },
  vigilance: { label: "Vigilance", ton: "warning" },
  retard: { label: "En retard", ton: "danger" },
  termine: { label: "Terminé", ton: "accent" },
  a_venir: { label: "À venir", ton: "neutral" },
};
