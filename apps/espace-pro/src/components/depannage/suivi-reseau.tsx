"use client";

import { CircleCheck, Clock, Inbox, Timer, Users } from "lucide-react";
import { useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Panel, PanelHeader } from "@/components/ui/panel";
import { cn } from "@/lib/cn";
import { CLASSEMENT_REACTIFS, FIL_RESEAU, INSTALLATEURS_DISPONIBLES, KPI_RESEAU, STATUTS_RESEAU, TYPES_URGENCE, type StatutReseau } from "@/lib/demo/depannage-urgences";

/** Contour stylisé de la France métropolitaine, en coordonnées 0 à 100. */
const FRANCE =
  "M54 2 L60 6 L66 11 L74 14 L82 17 L91 21 L93 27 L90 38 L85 45 L87 52 L83 59 L88 67 L91 74 L95 79 L90 86 L82 90 L73 92 L64 89 L56 91 L50 95 L42 94 L33 91 L25 89 L27 79 L30 67 L28 58 L23 51 L17 46 L10 41 L5 37 L8 32 L17 31 L25 31 L31 27 L30 20 L36 23 L43 20 L47 13 Z";

/** Vue Picard : activité du jour, carte des demandes et des installateurs disponibles, fil en direct. */
export function SuiviReseau() {
  const [survol, setSurvol] = useState<string | null>(null);
  const kpis = [
    { label: "Demandes aujourd’hui", valeur: String(KPI_RESEAU.demandes), icone: Inbox },
    { label: "Taux d’acceptation", valeur: `${KPI_RESEAU.acceptation} %`, icone: CircleCheck },
    { label: "Prise en charge", valeur: KPI_RESEAU.priseEnCharge, icone: Clock },
    { label: "Arrivée sur place", valeur: KPI_RESEAU.arrivee, icone: Timer },
    { label: "Installateurs disponibles", valeur: String(KPI_RESEAU.disponibles), icone: Users },
  ];
  const parStatut = (s: StatutReseau) => FIL_RESEAU.filter((d) => d.statut === s).length;

  return (
    <div className="flex flex-col gap-6">
      <dl className="grid grid-cols-2 overflow-hidden rounded-lg border border-line bg-surface shadow-card md:grid-cols-3 xl:grid-cols-5">
        {kpis.map((k) => (
          <div key={k.label} className="flex flex-col gap-2 border-b border-r border-line p-6">
            <dt className="flex items-center gap-2 text-sm font-medium text-text-2">
              <k.icone aria-hidden className="size-4 text-text-3" />
              {k.label}
            </dt>
            <dd className="font-display tabular text-2xl font-bold text-text">{k.valeur}</dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Panel>
          <PanelHeader title="Carte en direct" description="Demandes du jour et installateurs d’astreinte" />
          <div className="border-t border-line p-6">
            <div className="relative mx-auto aspect-square max-w-[480px]">
              <svg viewBox="0 0 100 100" className="absolute inset-0 size-full" aria-hidden>
                <path d={FRANCE} className="fill-sunken stroke-line-strong" strokeWidth={0.4} strokeLinejoin="round" />
                <ellipse cx="94" cy="93" rx="2" ry="4" className="fill-sunken stroke-line-strong" strokeWidth={0.4} />
                {INSTALLATEURS_DISPONIBLES.map((p, k) => (
                  <circle key={k} cx={p.x} cy={p.y} r={0.9} className="fill-text-3" opacity={0.55} />
                ))}
              </svg>
              {FIL_RESEAU.map((d) => {
                const couleur = STATUTS_RESEAU[d.statut].couleur;
                const actif = survol === d.id;
                return (
                  <button
                    key={d.id}
                    type="button"
                    aria-label={`${TYPES_URGENCE[d.type].court} à ${d.ville}, ${STATUTS_RESEAU[d.statut].label}`}
                    onMouseEnter={() => setSurvol(d.id)}
                    onMouseLeave={() => setSurvol(null)}
                    onFocus={() => setSurvol(d.id)}
                    onBlur={() => setSurvol(null)}
                    className="absolute -translate-x-1/2 -translate-y-1/2"
                    style={{ left: `${d.x}%`, top: `${d.y}%` }}
                  >
                    {d.statut === "recherche" ? <span className="absolute inset-0 animate-ping rounded-full" style={{ background: couleur, opacity: 0.4 }} /> : null}
                    <span className={cn("relative block rounded-full border-2 border-white shadow-card transition-transform", actif ? "size-4 scale-125" : "size-3")} style={{ background: couleur }} />
                    {actif ? (
                      <span className="absolute bottom-full left-1/2 z-10 mb-2 w-48 -translate-x-1/2 rounded-md bg-text px-3 py-2 text-left text-xs text-surface shadow-card">
                        <span className="block font-semibold">{TYPES_URGENCE[d.type].court}, {d.ville}</span>
                        <span className="block opacity-80">{STATUTS_RESEAU[d.statut].label}{d.installateur ? `, ${d.installateur}` : ""}</span>
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
            <ul className="mt-6 flex flex-wrap gap-x-4 gap-y-2 text-xs text-text-2">
              {(Object.keys(STATUTS_RESEAU) as StatutReseau[]).map((s) => (
                <li key={s} className="flex items-center gap-2">
                  <span aria-hidden className="size-2 rounded-full" style={{ background: STATUTS_RESEAU[s].couleur }} />
                  {STATUTS_RESEAU[s].label}
                  <span className="tabular text-text-3">{parStatut(s)}</span>
                </li>
              ))}
              <li className="flex items-center gap-2">
                <span aria-hidden className="size-2 rounded-full bg-text-3 opacity-60" />
                Installateur disponible
              </li>
            </ul>
          </div>
        </Panel>

        <Panel>
          <PanelHeader title="Fil des demandes" description="Mis à jour en temps réel" />
          <ul>
            {FIL_RESEAU.map((d) => (
              <li
                key={d.id}
                onMouseEnter={() => setSurvol(d.id)}
                onMouseLeave={() => setSurvol(null)}
                className={cn("flex items-center gap-4 border-t border-line px-6 py-3 transition-colors", survol === d.id ? "bg-sunken" : "")}
              >
                <span className="tabular w-12 shrink-0 text-xs text-text-3">{d.heure}</span>
                <span aria-hidden className="size-2 shrink-0 rounded-full" style={{ background: STATUTS_RESEAU[d.statut].couleur }} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-text">
                    {TYPES_URGENCE[d.type].court}, {d.ville}
                  </span>
                  <span className="block truncate text-xs text-text-2">
                    {d.statut === "recherche" ? "Recherche d’un installateur d’astreinte" : d.statut === "reattribuee" ? `Sans réponse, réattribuée à ${d.installateur}` : `${STATUTS_RESEAU[d.statut].label} par ${d.installateur}`}
                  </span>
                </span>
                <span className="shrink-0 text-xs text-text-3">{d.delai}</span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <Panel>
        <PanelHeader title="Les installateurs les plus réactifs" description="Sur les 30 derniers jours" />
        <div className="overflow-x-auto border-t border-line">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-text-3">
                <th className="px-6 py-3 font-medium">Installateur</th>
                <th className="px-6 py-3 text-right font-medium">Acceptation</th>
                <th className="px-6 py-3 text-right font-medium">Délai de réponse</th>
                <th className="px-6 py-3 text-right font-medium">Note</th>
                <th className="px-6 py-3 text-right font-medium">Interventions</th>
              </tr>
            </thead>
            <tbody>
              {CLASSEMENT_REACTIFS.map((r, k) => (
                <tr key={r.nom} className="border-t border-line">
                  <td className="px-6 py-3">
                    <span className="flex items-center gap-3">
                      <span className="tabular w-4 text-xs font-semibold text-text-3">{k + 1}</span>
                      <Avatar name={r.nom} size="sm" />
                      <span>
                        <span className="block font-semibold text-text">{r.nom}</span>
                        <span className="block text-xs text-text-3">{r.ville}</span>
                      </span>
                    </span>
                  </td>
                  <td className="tabular px-6 py-3 text-right font-semibold text-success">{r.acceptation} %</td>
                  <td className="tabular px-6 py-3 text-right text-text">{r.delai}</td>
                  <td className="tabular px-6 py-3 text-right text-text">{String(r.note).replace(".", ",")} / 5</td>
                  <td className="tabular px-6 py-3 text-right text-text">{r.interventions}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
