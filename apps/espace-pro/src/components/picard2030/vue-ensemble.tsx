"use client";

import { CalendarClock, ChevronDown, Flag, TriangleAlert, User } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/cn";
import {
  actionsEnRetard, attenduEnsemble, attenduTheme, avancementEnsemble, avancementTheme, compteARebours, jours, meteoAction, meteoTheme,
  plageAction, plageTheme, prochainesEcheances, type Plan, type Rubrique, type Theme,
} from "@/lib/picard2030/calculs";
import { Anneau, Barre, BulleAction, BulleTheme, COULEUR_METEO, PastilleMeteo, couleurRubrique, dateCourte, moisAnnee, useBulle } from "./outils";

export function VueEnsemble({ plan, auj }: { plan: Plan; auj: Date }) {
  const themes = plan.themes;
  const reel = avancementEnsemble(themes, auj);
  const attendu = attenduEnsemble(themes, auj);
  const actions = themes.flatMap((t) => t.actions);
  const terminees = actions.filter((a) => a.avancement >= 100).length;
  const enCours = actions.filter((a) => a.avancement > 0 && a.avancement < 100).length;
  const retards = themes.reduce((n, t) => n + actionsEnRetard(t, auj).length, 0);
  const debut = new Date(plan.debutPlan, 0, 1);
  const fin = new Date(plan.finPlan, 11, 31);
  const ecoule = Math.max(0, Math.min(100, Math.round((100 * jours(debut, auj)) / jours(debut, fin))));

  return (
    <div className="flex flex-col gap-8">
      {/* ───────── Le plan en un coup d'œil ───────── */}
      <section aria-label="Avancement du plan" className="grid gap-8 rounded-lg border border-line bg-surface p-8 shadow-card lg:grid-cols-[auto_1fr]">
        <div className="flex items-center gap-6">
          <Anneau valeur={reel} attendu={attendu} couleur="var(--cta)" taille={160} epaisseur={12}>
            <span className="block font-display text-2xl font-bold text-text tabular">{reel} %</span>
            <span className="block text-xs text-text-3">réalisé</span>
          </Anneau>
          <div>
            <p className="text-sm text-text-3">Plan {plan.debutPlan} à {plan.finPlan}</p>
            <p className="mt-1 font-display text-xl font-semibold text-text">{reel >= attendu - 5 ? "Le plan avance au rythme prévu" : "Le plan accuse un retard"}</p>
            <p className="mt-2 max-w-prose text-sm text-text-2">
              Attendu à date : <b className="tabular text-text">{attendu} %</b>. Le repère sur l’anneau indique où le plan devrait en être aujourd’hui.
            </p>
          </div>
        </div>
        <div className="flex flex-col justify-between gap-6">
          <dl className="grid grid-cols-2 gap-4">
            {[
              { l: "Thèmes", v: themes.length },
              { l: "Actions terminées", v: `${terminees} sur ${actions.length}` },
              { l: "Actions en cours", v: enCours },
              { l: "Échéances dépassées", v: retards, alerte: retards > 0 },
            ].map((k) => (
              <div key={k.l} className="rounded-md bg-sunken px-4 py-3">
                <dt className="text-xs text-text-3">{k.l}</dt>
                <dd className={cn("mt-1 whitespace-nowrap font-display text-xl font-semibold tabular", k.alerte ? "text-danger" : "text-text")}>{k.v}</dd>
              </div>
            ))}
          </dl>
          <div>
            <div className="flex justify-between text-xs text-text-3">
              {Array.from({ length: plan.finPlan - plan.debutPlan + 1 }, (_, i) => <span key={i} className="tabular">{plan.debutPlan + i}</span>)}
            </div>
            <div className="relative mt-2 h-2 rounded-full bg-sunken">
              <div className="h-full rounded-full bg-cta" style={{ width: `${ecoule}%` }} />
              <span className="absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-surface bg-text" style={{ left: `${ecoule}%` }} />
            </div>
            <p className="mt-2 text-xs text-text-3">Aujourd’hui, {ecoule} % de la durée du plan est écoulée.</p>
          </div>
        </div>
      </section>

      {/* ───────── Une carte par rubrique ───────── */}
      <section aria-label="Rubriques" className="grid gap-6 lg:grid-cols-2">
        {plan.rubriques.map((r) => (
          <CarteRubrique key={r.id} r={r} themes={themes.filter((t) => t.rubrique === r.id)} auj={auj} />
        ))}
      </section>

      {/* ───────── Les thèmes ───────── */}
      {plan.rubriques.map((r) => (
        <section key={r.id} aria-labelledby={`themes-${r.id}`} className="flex flex-col gap-4">
          <h2 id={`themes-${r.id}`} className="flex items-center gap-3 font-display text-lg font-semibold text-text">
            <span aria-hidden className="h-4 w-1 rounded-full" style={{ background: couleurRubrique(r.id) }} />
            {r.nom}
            {r.exemple ? <Badge>Exemple</Badge> : null}
          </h2>
          <div className="grid items-start gap-4 md:grid-cols-2 xl:grid-cols-3">
            {themes.filter((t) => t.rubrique === r.id).map((t) => <CarteTheme key={t.id} t={t} auj={auj} />)}
          </div>
        </section>
      ))}
    </div>
  );
}

function CarteRubrique({ r, themes, auj }: { r: Rubrique; themes: Theme[]; auj: Date }) {
  const reel = avancementEnsemble(themes, auj);
  const attendu = attenduEnsemble(themes, auj);
  const meteos = themes.map((t) => meteoTheme(t, auj));
  const retard = meteos.filter((m) => m === "retard").length;
  const vigilance = meteos.filter((m) => m === "vigilance").length;
  const prochaine = prochainesEcheances(themes, auj)[0];
  const proche = prochaine && jours(auj, prochaine.date) < 7;
  return (
    <article className="flex flex-col rounded-lg border border-line bg-surface shadow-card">
      <header className="flex items-center gap-6 p-6">
        <Anneau valeur={reel} attendu={attendu} couleur={couleurRubrique(r.id)} taille={96} epaisseur={8}>
          <span className="block font-display text-xl font-bold text-text tabular">{reel} %</span>
        </Anneau>
        <div className="min-w-0 flex-1">
          <h3 className="flex items-center gap-2 font-display text-xl font-semibold text-text">
            {r.nom}
            {r.exemple ? <Badge>Exemple</Badge> : null}
          </h3>
          <p className="mt-1 text-sm text-text-2">{themes.length} thèmes, attendu à date {attendu} %</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <span className="inline-flex h-6 items-center gap-2 rounded-full bg-danger-soft px-2 text-xs font-medium text-danger"><TriangleAlert aria-hidden className="size-3" />{retard} en retard</span>
            <span className="inline-flex h-6 items-center gap-2 rounded-full bg-warning-soft px-2 text-xs font-medium text-warning">{vigilance} en vigilance</span>
          </div>
        </div>
      </header>
      <ul className="flex flex-1 flex-col gap-3 border-t border-line px-6 py-4">
        {themes.map((t) => (
          <li key={t.id} className="grid grid-cols-[minmax(0,1fr)_96px_40px] items-center gap-3 text-sm">
            <span className="flex min-w-0 items-center gap-2">
              <span aria-hidden className="size-2 shrink-0 rounded-full" style={{ background: COULEUR_METEO[meteoTheme(t, auj)] }} />
              <span className="truncate text-text">{t.nom}</span>
            </span>
            <Barre valeur={avancementTheme(t)} couleur={couleurRubrique(r.id)} />
            <span className="text-right text-xs font-semibold tabular text-text-2">{avancementTheme(t)} %</span>
          </li>
        ))}
      </ul>
      <footer className="flex items-center gap-3 border-t border-line px-6 py-4 text-sm">
        <Flag aria-hidden className="size-4 shrink-0 text-text-3" />
        {prochaine ? (
          <>
            <span className="min-w-0 flex-1 truncate text-text-2">Prochaine échéance : <b className="font-semibold text-text">{prochaine.nom}</b></span>
            <span className={cn("shrink-0 rounded-full px-2 text-xs font-semibold tabular leading-6", proche ? "bg-danger-soft text-danger" : "bg-sunken text-text-2")}>
              {compteARebours(prochaine.date, auj)}
            </span>
          </>
        ) : (
          <span className="text-text-3">Aucune échéance à venir</span>
        )}
      </footer>
    </article>
  );
}

function CarteTheme({ t, auj }: { t: Theme; auj: Date }) {
  const [ouvert, setOuvert] = useState(false);
  const p = plageTheme(t, auj);
  const reel = avancementTheme(t);
  const meteo = meteoTheme(t, auj);
  const faites = t.actions.filter((a) => a.avancement >= 100).length;
  const bulle = useBulle(() => <BulleTheme t={t} auj={auj} />);
  return (
    <article className={cn("rounded-lg border bg-surface shadow-card transition-colors", ouvert ? "border-line-strong" : "border-line")}>
      <button type="button" onClick={() => setOuvert((o) => !o)} aria-expanded={ouvert} className="flex w-full items-start gap-4 p-6 text-left" {...bulle}>
        <Anneau valeur={reel} attendu={attenduTheme(t, auj)} couleur={couleurRubrique(t.rubrique)} taille={56} epaisseur={5}>
          <span className="text-xs font-bold tabular text-text">{reel}</span>
        </Anneau>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold leading-5 text-text">{t.nom}</span>
          <span className="mt-1 flex items-center gap-1 text-xs text-text-3">
            <CalendarClock aria-hidden className="size-3" />
            {moisAnnee(p.debut)} à {moisAnnee(p.fin)}
          </span>
          <span className="mt-3 flex flex-wrap items-center gap-2">
            <PastilleMeteo meteo={meteo} />
            <span className="text-xs text-text-3 tabular">{faites} sur {t.actions.length} actions terminées</span>
          </span>
        </span>
        <ChevronDown aria-hidden className={cn("mt-1 size-4 shrink-0 text-text-3 transition-transform", ouvert && "rotate-180")} />
      </button>
      {ouvert ? (
        <div className="border-t border-line px-6 pb-6 pt-4">
          {t.responsable ? <p className="mb-2 flex items-center gap-1 text-xs text-text-3"><User aria-hidden className="size-3" />{t.responsable}</p> : null}
          {t.note ? <p className="text-sm leading-6 text-text-2">{t.note}</p> : null}
          <ul className="mt-4 flex flex-col gap-3">
            {t.actions.map((a) => <LigneAction key={a.nom + a.debut} a={a} t={t} auj={auj} />)}
          </ul>
        </div>
      ) : null}
    </article>
  );
}

function LigneAction({ a, t, auj }: { a: Theme["actions"][number]; t: Theme; auj: Date }) {
  const p = plageAction(a);
  const bulle = useBulle(() => <BulleAction a={a} theme={t} auj={auj} />);
  return (
    <li tabIndex={0} className="rounded-md outline-none focus-visible:ring-2 focus-visible:ring-accent" {...bulle}>
      <div className="flex items-start gap-2 text-sm">
        <span aria-hidden className="mt-2 size-2 shrink-0 rounded-full" style={{ background: COULEUR_METEO[meteoAction(a, auj)] }} />
        <span className="min-w-0 flex-1 text-text">{a.nom}</span>
        <span className="shrink-0 text-xs font-semibold tabular text-text-2">{a.avancement} %</span>
      </div>
      <div className="ml-4 mt-1 flex items-center gap-3">
        <Barre valeur={a.avancement} couleur={couleurRubrique(t.rubrique)} className="flex-1" />
        <span className="shrink-0 text-xs text-text-3">{a.estimee ? "vers le " : ""}{dateCourte(p.fin)}</span>
      </div>
    </li>
  );
}
