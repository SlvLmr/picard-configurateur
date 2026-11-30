import type { ReponseQuestionnaire } from "@/lib/data/questionnaires";
import type { Reponses } from "@/lib/questionnaires";

/**
 * Réponses de démonstration des deux enquêtes d'exemple (identifiants fixes posés par la migration
 * 20261130100000_ep_donnees_demo). Une réponse en base exige un profil réel : ces réponses fictives
 * complètent l'affichage des résultats tant que les vraies réponses sont peu nombreuses.
 */
export const ENQUETE_ESPACE_PRO = "d0000000-0000-4000-d000-000000000001";
export const ENQUETE_SAV = "d0000000-0000-4000-d000-000000000002";

const pioche = <T,>(liste: T[], i: number) => liste[i % liste.length];
const jours = (n: number) => new Date(Date.now() - n * 86400000).toISOString();

const SUGGESTIONS = ["Une appli mobile pour les chantiers", "Pouvoir exporter mes leads", "Plus de vidéos de pose", "Très pratique, merci", "", "Recevoir les leads par SMS aussi", ""];
const COMMENTAIRES_SAV = ["Réponse rapide et efficace", "Échanges clairs avec le technicien", "", "Un peu long pour obtenir la pièce", "Très satisfait du suivi", ""];

function espacePro(i: number): Reponses {
  return {
    q1: pioche([10, 9, 9, 8, 10, 7, 9, 10, 6, 9, 8, 10, 9, 5], i),
    q2: pioche([5, 4, 4, 5, 3, 4, 5, 4], i),
    q3: pioche([["Leads", "Médiathèque"], ["Leads", "Configurateur"], ["Médiathèque", "SAV"], ["Leads", "Boutique", "Médiathèque"], ["Configurateur"], ["Leads"]], i),
    q4: pioche(SUGGESTIONS, i),
  };
}

function sav(i: number): Reponses {
  return {
    q1: pioche([4, 5, 3, 4, 5, 4, 2, 5], i),
    q2: pioche([5, 4, 4, 5, 3, 5, 4], i),
    q3: pioche(["Oui, du premier coup", "Oui, du premier coup", "Oui, après plusieurs échanges", "Oui, du premier coup", "Non"], i),
    q4: pioche(COMMENTAIRES_SAV, i),
  };
}

export const REPONSES_DEMO: ReponseQuestionnaire[] = [
  ...Array.from({ length: 23 }, (_, i) => ({ questionnaireId: ENQUETE_ESPACE_PRO, profilId: `demo-ep-${i}`, reponses: espacePro(i), creeLe: jours(6 - (i % 6)) })),
  ...Array.from({ length: 41 }, (_, i) => ({ questionnaireId: ENQUETE_SAV, profilId: `demo-sav-${i}`, reponses: sav(i), creeLe: jours(58 - i) })),
];

/** Complète les réponses réelles par celles de démonstration, enquête par enquête, sous un seuil. */
export function avecReponsesDemo(reelles: ReponseQuestionnaire[], seuil = 5): ReponseQuestionnaire[] {
  const ajout = [ENQUETE_ESPACE_PRO, ENQUETE_SAV].flatMap((id) =>
    reelles.filter((r) => r.questionnaireId === id).length < seuil ? REPONSES_DEMO.filter((r) => r.questionnaireId === id) : [],
  );
  return [...reelles, ...ajout];
}
