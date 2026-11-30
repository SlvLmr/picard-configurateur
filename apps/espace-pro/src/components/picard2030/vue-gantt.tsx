"use client";

import { ChevronRight } from "lucide-react";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Segmented } from "@/components/ui/segmented";
import { cn } from "@/lib/cn";
import { avancementTheme, estJalon, meteoAction, meteoTheme, plageAction, plageTheme, type Action, type Plan, type Theme } from "@/lib/picard2030/calculs";
import { BulleAction, BulleTheme, COULEUR_METEO, couleurRubrique, moisCourt, useBulle } from "./outils";

type Echelle = "6m" | "1a" | "plan";

export function VueGantt({ plan, auj }: { plan: Plan; auj: Date }) {
  const [echelle, setEchelle] = useState<Echelle>("1a");
  const [ouverts, setOuverts] = useState<Set<string>>(() => new Set());

  const { debut, fin, reperes } = useMemo(() => {
    if (echelle === "plan") {
      const d = new Date(plan.debutPlan, 0, 1);
      const f = new Date(plan.finPlan + 1, 0, 1);
      const r: { date: Date; label: string; fort: boolean }[] = [];
      for (let a = plan.debutPlan; a <= plan.finPlan; a++) for (let t = 0; t < 4; t++) r.push({ date: new Date(a, t * 3, 1), label: t === 0 ? String(a) : `T${t + 1}`, fort: t === 0 });
      return { debut: d, fin: f, reperes: r };
    }
    const n = echelle === "6m" ? 6 : 12;
    const d = new Date(auj.getFullYear(), auj.getMonth() - 1, 1);
    const f = new Date(d.getFullYear(), d.getMonth() + n, 1);
    const r = Array.from({ length: n }, (_, i) => {
      const m = new Date(d.getFullYear(), d.getMonth() + i, 1);
      return { date: m, label: m.getMonth() === 0 || i === 0 ? `${moisCourt(m)} ${m.getFullYear()}` : moisCourt(m), fort: m.getMonth() === 0 };
    });
    return { debut: d, fin: f, reperes: r };
  }, [echelle, plan, auj]);

  const total = fin.getTime() - debut.getTime();
  const pos = (d: Date) => Math.max(0, Math.min(100, ((d.getTime() - debut.getTime()) / total) * 100));
  const visible = (a: Date, b: Date) => b >= debut && a < fin;
  const xAuj = pos(auj);
  const basculer = (id: string) => setOuverts((s) => {
    const n = new Set(s);
    if (n.has(id)) n.delete(id);
    else n.add(id);
    return n;
  });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Segmented<Echelle> label="Échelle" value={echelle} onChange={setEchelle} options={[{ value: "6m", label: "6 mois" }, { value: "1a", label: "1 an" }, { value: "plan", label: "Plan complet" }]} />
        <div className="flex flex-wrap items-center gap-4 text-xs text-text-3">
          <span className="flex items-center gap-2"><span className="h-2 w-6 rounded-full bg-sunken" />Durée prévue</span>
          <span className="flex items-center gap-2"><span className="h-2 w-6 rounded-full bg-cta" />Réalisé</span>
          <span className="flex items-center gap-2"><span className="size-2 rotate-45 bg-text" />Jalon</span>
          <span className="flex items-center gap-2"><span className="h-3 w-px bg-cta-deep" />Aujourd’hui</span>
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border border-line bg-surface shadow-card">
        {/* En-tête */}
        <div className="grid grid-cols-[240px_1fr] border-b border-line bg-sunken">
          <div className="px-4 py-3 text-xs font-semibold text-text-3">Thèmes et actions</div>
          <div className="relative h-10">
            {reperes.map((r) => (
              <span key={r.date.getTime()} className={cn("absolute top-0 flex h-full items-center border-l pl-2 text-xs tabular", r.fort ? "border-line-strong font-semibold text-text" : "border-line text-text-3")} style={{ left: `${pos(r.date)}%` }}>
                {r.label}
              </span>
            ))}
          </div>
        </div>

        {/* Lignes */}
        <div className="relative">
          <div aria-hidden className="pointer-events-none absolute inset-y-0 left-60 right-0">
            {reperes.map((r) => <span key={r.date.getTime()} className={cn("absolute inset-y-0 border-l", r.fort ? "border-line-strong" : "border-line")} style={{ left: `${pos(r.date)}%` }} />)}
            {auj >= debut && auj < fin ? (
              <span className="absolute inset-y-0 z-10 border-l-2 border-cta-deep" style={{ left: `${xAuj}%` }}>
                <span className="absolute -top-px left-0 -translate-x-1/2 rounded-sm bg-cta-deep px-1 text-xs font-semibold text-white">Aujourd’hui</span>
              </span>
            ) : null}
          </div>

          {plan.rubriques.map((r) => (
            <div key={r.id}>
              <div className="flex items-center gap-2 border-b border-line bg-surface px-4 py-2 text-sm font-semibold text-text">
                <span aria-hidden className="h-3 w-1 rounded-full" style={{ background: couleurRubrique(r.id) }} />
                {r.nom}
                {r.exemple ? <Badge>Exemple</Badge> : null}
              </div>
              {plan.themes.filter((t) => t.rubrique === r.id).map((t) => (
                <LigneTheme key={t.id} t={t} auj={auj} ouvert={ouverts.has(t.id)} onBasculer={() => basculer(t.id)} pos={pos} visible={visible} />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

type Positions = { pos: (d: Date) => number; visible: (a: Date, b: Date) => boolean };

function LigneTheme({ t, auj, ouvert, onBasculer, pos, visible }: { t: Theme; auj: Date; ouvert: boolean; onBasculer: () => void } & Positions) {
  const p = plageTheme(t, auj);
  const v = avancementTheme(t);
  const couleur = couleurRubrique(t.rubrique);
  const bulle = useBulle(() => <BulleTheme t={t} auj={auj} />);
  return (
    <>
      <div className="grid grid-cols-[240px_1fr] border-b border-line hover:bg-sunken/50">
        <button type="button" onClick={onBasculer} aria-expanded={ouvert} className="flex min-w-0 items-center gap-2 px-4 py-2 text-left text-sm">
          <ChevronRight aria-hidden className={cn("size-4 shrink-0 text-text-3 transition-transform", ouvert && "rotate-90")} />
          <span aria-hidden className="size-2 shrink-0 rounded-full" style={{ background: COULEUR_METEO[meteoTheme(t, auj)] }} />
          <span className="truncate font-medium text-text">{t.nom}</span>
        </button>
        <div className="relative h-10">
          {visible(p.debut, p.fin) ? (
            <span
              tabIndex={0}
              className="absolute top-1/2 h-4 -translate-y-1/2 overflow-hidden rounded-full outline-none focus-visible:ring-2 focus-visible:ring-accent"
              style={{ left: `${pos(p.debut)}%`, width: `max(8px, ${pos(p.fin) - pos(p.debut)}%)`, background: `color-mix(in srgb, ${couleur} 22%, transparent)` }}
              {...bulle}
            >
              <span className="block h-full rounded-full" style={{ width: `${v}%`, background: couleur }} />
            </span>
          ) : null}
        </div>
      </div>
      {ouvert ? t.actions.map((a) => <LigneAction key={a.nom + a.debut} a={a} t={t} auj={auj} pos={pos} visible={visible} />) : null}
    </>
  );
}

function LigneAction({ a, t, auj, pos, visible }: { a: Action; t: Theme; auj: Date } & Positions) {
  const p = plageAction(a);
  const couleur = couleurRubrique(t.rubrique);
  const bulle = useBulle(() => <BulleAction a={a} theme={t} auj={auj} />);
  return (
    <div className="grid grid-cols-[240px_1fr] border-b border-line bg-sunken/40">
      <div className="flex min-w-0 items-center gap-2 py-2 pl-12 pr-4 text-xs">
        <span aria-hidden className="size-2 shrink-0 rounded-full" style={{ background: COULEUR_METEO[meteoAction(a, auj)] }} />
        <span className="truncate text-text-2" title={a.nom}>{a.nom}</span>
      </div>
      <div className="relative h-8">
        {visible(p.debut, p.fin) ? (
          estJalon(a) ? (
            <span tabIndex={0} className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rotate-45 outline-none ring-2 ring-surface focus-visible:ring-accent" style={{ left: `${pos(p.debut)}%`, background: a.avancement >= 100 ? couleur : "var(--text)" }} {...bulle} />
          ) : (
            <span
              tabIndex={0}
              className={cn("absolute top-1/2 h-2 -translate-y-1/2 overflow-hidden rounded-full outline-none focus-visible:ring-2 focus-visible:ring-accent", a.estimee && "opacity-70")}
              style={{ left: `${pos(p.debut)}%`, width: `max(6px, ${pos(p.fin) - pos(p.debut)}%)`, background: `color-mix(in srgb, ${couleur} 22%, transparent)` }}
              {...bulle}
            >
              <span className="block h-full rounded-full" style={{ width: `${a.avancement}%`, background: couleur }} />
            </span>
          )
        ) : null}
      </div>
    </div>
  );
}
