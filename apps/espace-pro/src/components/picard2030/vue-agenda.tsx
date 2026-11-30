"use client";

import { CalendarCheck, ChevronDown, Diamond, Flag, Users } from "lucide-react";
import { Fragment, useMemo, useState } from "react";
import { Segmented } from "@/components/ui/segmented";
import { cn } from "@/lib/cn";
import { compteARebours, evenementsAgenda, jours, type Evenement, type Plan, type TypeEvenement } from "@/lib/picard2030/calculs";
import { Barre, BulleAction, couleurRubrique, moisAnnee, moisCourt, useBulle } from "./outils";

const TYPES: Record<TypeEvenement, { label: string; icone: typeof Flag }> = {
  jalon: { label: "Jalon", icone: Diamond },
  rendez_vous: { label: "Rendez-vous", icone: Users },
  echeance: { label: "Échéance", icone: Flag },
};
const JOURS = ["dim.", "lun.", "mar.", "mer.", "jeu.", "ven.", "sam."];

type Ligne = { cle: string; groupe?: Evenement[]; e?: Evenement };

export function VueAgenda({ plan, auj }: { plan: Plan; auj: Date }) {
  const [rubrique, setRubrique] = useState("tout");
  const [passes, setPasses] = useState(false);
  const debutMois = new Date(auj.getFullYear(), auj.getMonth(), 1);

  const mois = useMemo(() => {
    const ev = evenementsAgenda(plan.themes.filter((t) => rubrique === "tout" || t.rubrique === rubrique));
    const parMois = new Map<string, Evenement[]>();
    for (const e of ev) {
      const k = `${e.date.getFullYear()}-${String(e.date.getMonth()).padStart(2, "0")}`;
      parMois.set(k, [...(parMois.get(k) ?? []), e]);
    }
    return Array.from(parMois.entries()).map(([cle, liste]) => {
      // Les échéances d'un même jour sont regroupées à partir de 3
      const lignes: Ligne[] = [];
      const parJour = new Map<string, Evenement[]>();
      for (const e of liste) if (e.type === "echeance") parJour.set(e.date.toDateString(), [...(parJour.get(e.date.toDateString()) ?? []), e]);
      const vus = new Set<string>();
      for (const e of liste) {
        const g = parJour.get(e.date.toDateString());
        if (e.type === "echeance" && g && g.length >= 3) {
          if (!vus.has(e.date.toDateString())) {
            vus.add(e.date.toDateString());
            lignes.push({ cle: `g-${e.date.toDateString()}`, groupe: g });
          }
        } else lignes.push({ cle: `${e.theme.id}-${e.action.nom}-${e.date.getTime()}`, e });
      }
      return { cle, date: liste[0].date, lignes };
    });
  }, [plan, rubrique]);

  const anciens = mois.filter((m) => new Date(m.date.getFullYear(), m.date.getMonth(), 1) < debutMois);
  const visibles = passes ? mois : mois.filter((m) => !anciens.includes(m));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Segmented
          label="Rubrique"
          value={rubrique}
          onChange={setRubrique}
          options={[{ value: "tout", label: "Tout le plan" }, ...plan.rubriques.map((r) => ({ value: r.id, label: r.nom }))]}
        />
        {anciens.length ? (
          <button type="button" onClick={() => setPasses((p) => !p)} className="text-sm font-medium text-text-2 underline-offset-4 hover:text-text hover:underline">
            {passes ? "Masquer les mois passés" : `Afficher les ${anciens.length} mois passés`}
          </button>
        ) : null}
      </div>

      <div className="flex flex-col gap-8">
        {visibles.map((m) => {
          const courant = m.date.getFullYear() === auj.getFullYear() && m.date.getMonth() === auj.getMonth();
          let repere = false;
          return (
            <section key={m.cle} aria-label={moisAnnee(m.date)} className="grid gap-4 md:grid-cols-[160px_1fr]">
              <h3 className="md:sticky md:top-20 md:self-start">
                <span className={cn("block font-display text-xl font-semibold first-letter:uppercase", courant ? "text-cta-deep" : "text-text")}>{moisCourt(m.date)}</span>
                <span className="block text-sm text-text-3 tabular">{m.date.getFullYear()}</span>
              </h3>
              <ol className="flex flex-col gap-2">
                {m.lignes.map((l) => {
                  const d = l.e?.date ?? l.groupe![0].date;
                  const avant = courant && !repere && d >= new Date(auj.getFullYear(), auj.getMonth(), auj.getDate());
                  if (avant) repere = true;
                  return (
                    <Fragment key={l.cle}>
                      {avant ? <Aujourdhui /> : null}
                      {l.e ? <CarteEvenement e={l.e} auj={auj} /> : <Groupe evenements={l.groupe!} auj={auj} />}
                    </Fragment>
                  );
                })}
                {courant && !repere ? <Aujourdhui /> : null}
              </ol>
            </section>
          );
        })}
      </div>
    </div>
  );
}

function Aujourdhui() {
  return (
    <li aria-label="Aujourd’hui" className="flex items-center gap-3 py-1 text-xs font-semibold text-cta-deep">
      <span className="size-2 rounded-full bg-cta" />
      Aujourd’hui
      <span className="h-px flex-1 bg-cta" />
    </li>
  );
}

function Rebours({ date, auj, fait }: { date: Date; auj: Date; fait: boolean }) {
  if (fait) return <span className="inline-flex h-6 items-center gap-1 rounded-full bg-success-soft px-2 text-xs font-semibold text-success"><CalendarCheck aria-hidden className="size-3" />Fait</span>;
  const n = jours(auj, date);
  return (
    <span className={cn("inline-flex h-6 items-center rounded-full px-2 text-xs font-semibold tabular", n < 0 ? "bg-sunken text-text-3" : n < 7 ? "bg-danger-soft text-danger" : "bg-sunken text-text-2")}>
      {compteARebours(date, auj)}
    </span>
  );
}

function CarteEvenement({ e, auj }: { e: Evenement; auj: Date }) {
  const T = TYPES[e.type];
  const fait = e.action.avancement >= 100;
  const passe = e.date < new Date(auj.getFullYear(), auj.getMonth(), auj.getDate());
  const bulle = useBulle(() => <BulleAction a={e.action} theme={e.theme} auj={auj} />);
  return (
    <li
      tabIndex={0}
      className={cn("grid grid-cols-[48px_minmax(0,1fr)_auto] items-center gap-4 rounded-md border border-line bg-surface px-4 py-3 outline-none transition-colors hover:border-line-strong focus-visible:ring-2 focus-visible:ring-accent", passe && !fait && "border-danger-soft", fait && "opacity-80")}
      style={{ boxShadow: `inset 3px 0 0 ${couleurRubrique(e.theme.rubrique)}` }}
      {...bulle}
    >
      <span className="text-center">
        <span className="block font-display text-xl font-semibold leading-6 text-text tabular">{e.date.getDate()}</span>
        <span className="block text-xs text-text-3">{JOURS[e.date.getDay()]}</span>
      </span>
      <span className="min-w-0">
        <span className="flex items-center gap-2 text-xs text-text-3">
          <T.icone aria-hidden className="size-3" />
          {T.label}
          {e.action.estimee ? <span className="rounded-sm bg-sunken px-1 text-text-2">date estimée</span> : null}
        </span>
        <span className="mt-0.5 block truncate font-semibold text-text">{e.action.nom}</span>
        <span className="block truncate text-xs text-text-2">{e.theme.nom}</span>
      </span>
      <span className="flex items-center gap-3">
        {e.type === "echeance" && !fait ? (
          <span className="hidden w-24 items-center gap-2 sm:flex">
            <Barre valeur={e.action.avancement} couleur={couleurRubrique(e.theme.rubrique)} className="flex-1" />
            <b className="text-xs tabular text-text-2">{e.action.avancement} %</b>
          </span>
        ) : null}
        <Rebours date={e.date} auj={auj} fait={fait} />
      </span>
    </li>
  );
}

function Groupe({ evenements, auj }: { evenements: Evenement[]; auj: Date }) {
  const [ouvert, setOuvert] = useState(false);
  const d = evenements[0].date;
  const faites = evenements.filter((e) => e.action.avancement >= 100).length;
  return (
    <li className="rounded-md border border-line bg-surface">
      <button type="button" onClick={() => setOuvert((o) => !o)} aria-expanded={ouvert} className="grid w-full grid-cols-[48px_minmax(0,1fr)_auto] items-center gap-4 px-4 py-3 text-left">
        <span className="text-center">
          <span className="block font-display text-xl font-semibold leading-6 text-text tabular">{d.getDate()}</span>
          <span className="block text-xs text-text-3">{JOURS[d.getDay()]}</span>
        </span>
        <span className="min-w-0">
          <span className="flex items-center gap-2 text-xs text-text-3"><Flag aria-hidden className="size-3" />Échéances groupées</span>
          <span className="mt-0.5 block font-semibold text-text">{evenements.length} échéances le {d.getDate()} {moisCourt(d)}</span>
          <span className="block text-xs text-text-2">{faites} terminées, {evenements.length - faites} à suivre</span>
        </span>
        <span className="flex items-center gap-3">
          <Rebours date={d} auj={auj} fait={faites === evenements.length} />
          <ChevronDown aria-hidden className={cn("size-4 text-text-3 transition-transform", ouvert && "rotate-180")} />
        </span>
      </button>
      {ouvert ? (
        <ol className="flex flex-col gap-2 border-t border-line p-2">
          {evenements.map((e) => <CarteEvenement key={e.theme.id + e.action.nom} e={e} auj={auj} />)}
        </ol>
      ) : null}
    </li>
  );
}
