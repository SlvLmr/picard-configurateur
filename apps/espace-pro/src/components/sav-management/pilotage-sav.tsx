"use client";

import { ArrowUpRight, Clock, Euro, Inbox, MessageSquareCheck, Smile, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Jauge } from "@/components/ui/jauge";
import { KpiBand, type KpiItem } from "@/components/ui/kpi";
import { PageHeader } from "@/components/ui/page-header";
import { Panel, PanelBody, PanelHeader } from "@/components/ui/panel";
import { Picto } from "@/components/ui/picto";
import { Repartition } from "@/components/ui/repartition";
import { Segmented } from "@/components/ui/segmented";
import { cn } from "@/lib/cn";
import { ALERTES, DEFAUTS, DELAIS_SECTEUR, EVOLUTION, INDICATEURS, INTERVENANTS, SECTEURS, type PeriodeSav } from "@/lib/demo/sav-management";
import { formatNumber } from "@/lib/format";

const PERIODES: { value: PeriodeSav; label: string }[] = [
  { value: "mois", label: "Mois" },
  { value: "trimestre", label: "Trimestre" },
  { value: "annee", label: "Année" },
];
const LIBELLE_PERIODE: Record<PeriodeSav, string> = { mois: "le mois précédent", trimestre: "le trimestre précédent", annee: "l’année précédente" };

const virgule = (n: number, d = 1) => n.toLocaleString("fr-FR", { minimumFractionDigits: d, maximumFractionDigits: d });

/** Écart entre deux valeurs, présenté en texte ; « baisseBonne » : une baisse est une bonne nouvelle */
function ecart(actuel: number, precedent: number, baisseBonne: boolean, unite = "%"): KpiItem["delta"] {
  const diff = actuel - precedent;
  const sens = diff === 0 ? "flat" : diff > 0 ? "up" : "down";
  const texte = unite === "%" ? `${diff > 0 ? "+" : ""}${Math.round((diff / precedent) * 100)} %` : `${diff > 0 ? "+" : ""}${virgule(diff)}${unite}`;
  return { text: texte, sens, bon: diff === 0 ? true : baisseBonne ? diff < 0 : diff > 0 };
}

export function PilotageSav() {
  const [periode, setPeriode] = useState<PeriodeSav>("mois");
  const { actuel: a, precedent: p } = INDICATEURS[periode];

  const kpis: KpiItem[] = [
    { label: "Demandes ouvertes", value: a.ouvertes, icon: Inbox, tone: "accent", delta: ecart(a.ouvertes, p.ouvertes, true), note: `par rapport à ${LIBELLE_PERIODE[periode]}`, trend: [61, 58, 63, 55, 53, 47], href: "/sav" },
    { label: "Prise en charge", value: virgule(a.priseEnChargeH), unit: "h", icon: Clock, tone: "cta", delta: ecart(a.priseEnChargeH, p.priseEnChargeH, true, " h"), note: "délai moyen" },
    { label: "Résolution", value: virgule(a.resolutionJ), unit: "jours", icon: MessageSquareCheck, tone: "success", delta: ecart(a.resolutionJ, p.resolutionJ, true, " j"), note: "délai moyen" },
    { label: "Satisfaction", value: virgule(a.satisfaction), unit: "/ 5", icon: Smile, tone: "warning", delta: ecart(a.satisfaction, p.satisfaction, false, ""), note: "après intervention" },
  ];

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="SAV management"
        description="Volumes, délais, défauts récurrents, charge des intervenants et coût du service après-vente."
        actions={<Segmented label="Période" options={PERIODES} value={periode} onChange={setPeriode} />}
      />

      <KpiBand items={kpis} />

      <div className="grid gap-8 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Panel>
          <PanelHeader title="Évolution des demandes" description="Reçues et résolues, sur les 12 derniers mois" actions={<Legende />} />
          <PanelBody>
            <Courbes />
          </PanelBody>
        </Panel>
        <Panel className="flex flex-col">
          <PanelHeader title="Qualité et coût" description="Sur la période choisie" />
          <PanelBody className="flex flex-1 flex-col items-center justify-between gap-6">
            <Jauge value={a.premierContactPct} max={100} target={40} label="Résolution au premier contact" valueLabel={`${a.premierContactPct} %`} sousTitre="Résolues au premier contact, objectif 40 %" tone="success" size={200} />
            <div className="flex w-full items-center gap-4 rounded-md bg-sunken p-4">
              <Picto icon={Euro} tone="cta" />
              <div className="min-w-0 flex-1">
                <p className="text-sm text-text-2">Coût du SAV, moyenne mensuelle</p>
                <p className="font-display tabular text-xl font-bold text-text">{formatNumber(a.coutMois)} €</p>
              </div>
              <Badge variant={a.coutMois <= p.coutMois ? "success" : "danger"}>{Math.round(((a.coutMois - p.coutMois) / p.coutMois) * 100)} %</Badge>
            </div>
          </PanelBody>
        </Panel>
      </div>

      <div className="grid gap-8 xl:grid-cols-2">
        <Panel>
          <PanelHeader title="Défauts les plus fréquents" description="Par produit, nombre de demandes" />
          <PanelBody>
            <Defauts />
          </PanelBody>
        </Panel>
        <Panel>
          <PanelHeader title="Répartition par secteur" description={`${formatNumber(SECTEURS.reduce((s, x) => s + x.value, 0))} demandes sur 12 mois`} />
          <PanelBody>
            <Repartition label="Demandes SAV par secteur" segments={SECTEURS} />
            <p className="mt-8 text-sm font-semibold text-text">Délai moyen de résolution</p>
            <ul className="mt-4 flex flex-col gap-3">
              {DELAIS_SECTEUR.map((d) => (
                <li key={d.secteur} className="grid grid-cols-[120px_1fr_48px] items-center gap-3 text-sm">
                  <span className="truncate text-text-2">{d.secteur}</span>
                  <span className="h-2 overflow-hidden rounded-full bg-sunken">
                    <span className={cn("block h-full rounded-full", d.delaiJ > 7 ? "bg-danger" : "bg-success")} style={{ width: `${(d.delaiJ / 10) * 100}%` }} />
                  </span>
                  <span className={cn("tabular text-right font-semibold", d.delaiJ > 7 ? "text-danger" : "text-text")}>{virgule(d.delaiJ)} j</span>
                </li>
              ))}
            </ul>
          </PanelBody>
        </Panel>
      </div>

      <Panel>
        <PanelHeader title="Charge et performance des intervenants" description="Demandes traitées sur 12 mois, en cours aujourd’hui" />
        <Intervenants />
      </Panel>

      <Panel>
        <PanelHeader
          title="Demandes en alerte"
          description="Délai de résolution dépassé"
          actions={
            <Link href="/sav" className="inline-flex items-center gap-1 text-sm font-medium text-accent hover:underline">
              File SAV
              <ArrowUpRight aria-hidden className="size-4" />
            </Link>
          }
        />
        <ul>
          {ALERTES.map((d) => (
            <li key={d.reference} className="border-t border-line">
              <Link href="/sav" className="flex flex-wrap items-center gap-4 px-6 py-4 transition-colors hover:bg-sunken">
                <Picto icon={TriangleAlert} tone={d.ouverteJ >= 15 ? "danger" : "warning"} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-text">
                    {d.client}, {d.ville}
                  </p>
                  <p className="truncate text-sm text-text-2">
                    {d.reference} : {d.produit}
                  </p>
                </div>
                <span className="hidden text-sm text-text-2 md:block">{d.intervenant}</span>
                <Badge variant="neutral">{d.statut}</Badge>
                <Badge variant={d.ouverteJ >= 15 ? "danger" : "warning"}>
                  {d.ouverteJ} jours, seuil {d.seuilJ}
                </Badge>
              </Link>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}

function Legende() {
  return (
    <div className="flex items-center gap-4 text-xs text-text-2">
      <span className="flex items-center gap-2">
        <span aria-hidden className="h-1 w-4 rounded-full bg-accent" />
        Reçues
      </span>
      <span className="flex items-center gap-2">
        <span aria-hidden className="h-1 w-4 rounded-full bg-cta" />
        Résolues
      </span>
    </div>
  );
}

/** Deux courbes sur 12 mois, axe des valeurs discret, survol par mois */
function Courbes() {
  const [survol, setSurvol] = useState<number | null>(null);
  const w = 640;
  const h = 220;
  const g = { gauche: 32, droite: 8, haut: 12, bas: 28 };
  const max = 140;
  const x = (i: number) => g.gauche + (i / (EVOLUTION.length - 1)) * (w - g.gauche - g.droite);
  const y = (v: number) => g.haut + (1 - v / max) * (h - g.haut - g.bas);
  const trace = (cle: "recues" | "resolues") => EVOLUTION.map((m, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(m[cle]).toFixed(1)}`).join(" ");
  const graduations = [0, 35, 70, 105, 140];
  const m = survol === null ? null : EVOLUTION[survol];

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${w} ${h}`} className="h-auto w-full" role="img" aria-label="Évolution mensuelle des demandes SAV reçues et résolues" onMouseLeave={() => setSurvol(null)}>
        {graduations.map((v) => (
          <g key={v}>
            <line x1={g.gauche} x2={w - g.droite} y1={y(v)} y2={y(v)} stroke="var(--line)" strokeDasharray={v ? "3 4" : undefined} />
            <text x={g.gauche - 8} y={y(v) + 4} textAnchor="end" className="fill-[var(--text-3)] text-[11px]">
              {v}
            </text>
          </g>
        ))}
        {EVOLUTION.map((mo, i) => (
          <text key={mo.mois} x={x(i)} y={h - 8} textAnchor="middle" className={cn("text-[11px]", survol === i ? "fill-[var(--text)] font-semibold" : "fill-[var(--text-3)]")}>
            {mo.mois}
          </text>
        ))}
        {survol !== null ? <line x1={x(survol)} x2={x(survol)} y1={g.haut} y2={h - g.bas} stroke="var(--line-strong)" /> : null}
        <path d={trace("recues")} fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
        <path d={trace("resolues")} fill="none" stroke="var(--cta)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
        {EVOLUTION.map((mo, i) => (
          <g key={`p-${mo.mois}`}>
            <circle cx={x(i)} cy={y(mo.recues)} r={survol === i ? 5 : 3} fill="var(--surface)" stroke="var(--accent)" strokeWidth="2" />
            <circle cx={x(i)} cy={y(mo.resolues)} r={survol === i ? 5 : 3} fill="var(--surface)" stroke="var(--cta)" strokeWidth="2" />
            <rect x={x(i) - 24} y={g.haut} width="48" height={h - g.haut - g.bas} fill="transparent" onMouseEnter={() => setSurvol(i)} />
          </g>
        ))}
      </svg>
      {m && survol !== null ? (
        <div
          className="pointer-events-none absolute top-0 rounded-md border border-line bg-surface px-3 py-2 text-xs shadow-card"
          style={{ left: `${(x(survol) / w) * 100}%`, transform: `translateX(${survol > 8 ? "-110%" : "10%"})` }}
        >
          <p className="font-semibold text-text">{m.mois}</p>
          <p className="tabular text-text-2">{m.recues} reçues</p>
          <p className="tabular text-text-2">{m.resolues} résolues</p>
        </div>
      ) : null}
    </div>
  );
}

function Defauts() {
  const max = Math.max(...DEFAUTS.map((d) => d.nombre));
  const total = DEFAUTS.reduce((s, d) => s + d.nombre, 0);
  return (
    <ol className="flex flex-col gap-4">
      {DEFAUTS.map((d, i) => (
        <li key={d.produit}>
          <div className="flex items-baseline justify-between gap-4 text-sm">
            <span className="min-w-0 truncate">
              <span className="font-semibold text-text">{d.produit}</span>
              <span className="text-text-2">, {d.defaut.charAt(0).toLowerCase() + d.defaut.slice(1)}</span>
            </span>
            <span className="tabular shrink-0 font-semibold text-text">
              {d.nombre}
              <span className="ml-2 font-normal text-text-3">{Math.round((d.nombre / total) * 100)} %</span>
            </span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-sunken">
            <div className={cn("h-full rounded-full", i === 0 ? "bg-cta" : "bg-accent")} style={{ width: `${(d.nombre / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ol>
  );
}

function Intervenants() {
  const [tri, setTri] = useState<"traitees" | "delaiJ" | "satisfaction">("traitees");
  const lignes = useMemo(() => [...INTERVENANTS].sort((a, b) => (tri === "delaiJ" ? a.delaiJ - b.delaiJ : b[tri] - a[tri])), [tri]);
  const maxTraitees = Math.max(...INTERVENANTS.map((i) => i.traitees));
  const entete = (cle: typeof tri, libelle: string) => (
    <th scope="col" className="px-6 py-3 text-right font-medium">
      <button type="button" onClick={() => setTri(cle)} className={cn("hover:text-text", tri === cle && "font-semibold text-text")}>
        {libelle}
      </button>
    </th>
  );
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] text-sm">
        <thead className="border-t border-line text-xs text-text-3">
          <tr>
            <th scope="col" className="px-6 py-3 text-left font-medium">
              Intervenant
            </th>
            {entete("traitees", "Traitées")}
            <th scope="col" className="px-6 py-3 text-right font-medium">
              En cours
            </th>
            {entete("delaiJ", "Délai moyen")}
            {entete("satisfaction", "Satisfaction")}
          </tr>
        </thead>
        <tbody>
          {lignes.map((p) => (
            <tr key={p.nom} className="border-t border-line">
              <td className="px-6 py-3">
                <span className="flex items-center gap-3">
                  <Avatar name={p.nom} size="sm" />
                  <span>
                    <span className="block font-semibold text-text">{p.nom}</span>
                    <span className="block text-xs text-text-3">{p.secteur}</span>
                  </span>
                </span>
              </td>
              <td className="px-6 py-3">
                <span className="flex items-center justify-end gap-3">
                  <span className="hidden h-2 w-24 overflow-hidden rounded-full bg-sunken sm:block">
                    <span className="block h-full rounded-full bg-accent" style={{ width: `${(p.traitees / maxTraitees) * 100}%` }} />
                  </span>
                  <span className="tabular w-8 text-right font-semibold text-text">{p.traitees}</span>
                </span>
              </td>
              <td className="tabular px-6 py-3 text-right text-text-2">{p.enCours}</td>
              <td className="px-6 py-3 text-right">
                <span className={cn("tabular font-medium", p.delaiJ > 7 ? "text-danger" : "text-text")}>{virgule(p.delaiJ)} j</span>
              </td>
              <td className="px-6 py-3 text-right">
                <Badge variant={p.satisfaction >= 4.4 ? "success" : p.satisfaction >= 4 ? "neutral" : "warning"}>{virgule(p.satisfaction)} / 5</Badge>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
