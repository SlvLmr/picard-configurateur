"use client";

import { ChevronLeft, Info, Printer, TriangleAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { descriptif, nomenclature, poseChoisie, referenceChoisie, type Alerte, type ConfigPorte, type Cotes } from "@/lib/configurateur/moteur/moteur";
import type { Gamme } from "@/lib/configurateur/moteur/types";
import { RenduPorte } from "../rendu/rendu-porte";
import { SchemaCote } from "../rendu/schema-cote";

const STYLE_IMPRESSION = `@page { size: A4; margin: 12mm; }
@media print {
  body * { visibility: hidden; }
  .fiche-porte, .fiche-porte * { visibility: visible; }
  .fiche-porte { position: absolute; inset: 0 auto auto 0; width: 100%; border: 0 !important; box-shadow: none !important; padding: 0 !important; }
  :root, :root[data-theme] { --surface: #ffffff; --bg: #ffffff; --sunken: #f4f1ea; --text: #0b2545; --text-2: #3b4f6b; --text-3: #5f6f86; --line: #e4dccb; --line-strong: #cfc4ae; }
  html, body { background: #ffffff !important; }
}`;

/** Récapitulatif : vues extérieure et intérieure, schéma coté, nomenclature, alertes et descriptif. S'imprime en PDF. */
export function FichePorte({ gamme, c, cotes, alertes, manquants, a2p, onRetour }: { gamme: Gamme; c: ConfigPorte; cotes: Cotes | null; alertes: Alerte[]; manquants: Alerte[]; a2p: boolean; onRetour: () => void }) {
  const ref = referenceChoisie(gamme, c);
  const pose = poseChoisie(gamme, c);
  const lignes = nomenclature(gamme, c);
  const texte = descriptif(gamme, c, cotes, a2p);
  const groupes = Array.from(new Set(lignes.map((l) => l.groupe)));
  const date = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long" }).format(new Date());

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: STYLE_IMPRESSION }} />
      <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
        <Button variant="ghost" onClick={onRetour}>
          <ChevronLeft aria-hidden />
          Revenir aux options
        </Button>
        <Button variant="primary" onClick={() => window.print()}>
          <Printer aria-hidden />
          Imprimer ou enregistrer en PDF
        </Button>
      </div>

      {manquants.length ? (
        <ul className="flex flex-col gap-2 print:hidden">
          {manquants.map((a) => (
            <li key={a.texte} className="flex items-start gap-2 rounded-md bg-warning-soft px-4 py-3 text-sm text-warning">
              <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
              {a.texte}
            </li>
          ))}
        </ul>
      ) : null}

      <article className="fiche-porte flex flex-col gap-6 rounded-lg border border-line bg-surface p-8 shadow-card">
        <header className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-6">
          <div>
            <p className="text-sm text-text-3">Fiche de configuration, {date}</p>
            <h2 className="font-display text-2xl font-bold text-text">{c.reference || "Chantier sans référence"}</h2>
            <p className="mt-1 text-sm text-text-2">
              {gamme.nom}
              {ref ? `, référence ${ref.code}` : ""}
              {c.clientFinal ? `, pour ${c.clientFinal}` : ""}
              {c.quantite > 1 ? `, ${c.quantite} portes` : ""}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {a2p ? <Badge variant="success">Certifiée A2P</Badge> : <Badge variant="warning">Sans certification A2P</Badge>}
            <Badge variant="neutral">Tarif à venir</Badge>
          </div>
        </header>

        <section className="grid gap-6 sm:grid-cols-3">
          {(["ext", "int"] as const).map((v) => (
            <figure key={v} className="flex flex-col gap-2">
              <div className="rounded-md bg-[#f3f1ec] p-4">
                <RenduPorte gamme={gamme} c={c} cotes={cotes} vue={v} className="mx-auto h-72 w-full" />
              </div>
              <figcaption className="text-center text-sm font-medium text-text-2">Vue {v === "ext" ? "extérieure" : "intérieure"}</figcaption>
            </figure>
          ))}
          <figure className="flex flex-col gap-2">
            <div className="flex h-full items-center rounded-md border border-line p-4">{cotes ? <SchemaCote c={c} cotes={cotes} /> : null}</div>
            <figcaption className="text-center text-sm font-medium text-text-2">Cotes de fabrication, pose {pose?.label.toLowerCase() ?? "à préciser"}</figcaption>
          </figure>
        </section>

        <section>
          <h3 className="mb-3 font-display text-lg font-semibold text-text">Nomenclature</h3>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left text-text-3">
                <th className="py-2 pr-4 font-medium">Désignation</th>
                <th className="py-2 pr-4 font-medium">Code</th>
                <th className="py-2 pr-4 text-right font-medium">Qté</th>
                <th className="py-2 text-right font-medium">Prix</th>
              </tr>
            </thead>
            <tbody>
              {groupes.map((g) => (
                <GroupeLignes key={g} titre={g} lignes={lignes.filter((l) => l.groupe === g)} />
              ))}
            </tbody>
          </table>
        </section>

        {alertes.length ? (
          <section>
            <h3 className="mb-3 font-display text-lg font-semibold text-text">Points de vigilance</h3>
            <ul className="flex flex-col gap-2">
              {alertes.map((a) => (
                <li key={a.texte} className={cn("flex items-start gap-2 text-sm", a.niveau === "attention" ? "text-warning" : "text-accent-strong")}>
                  {a.niveau === "attention" ? <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden /> : <Info className="mt-0.5 size-4 shrink-0" aria-hidden />}
                  {a.texte}
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <section>
          <h3 className="mb-3 font-display text-lg font-semibold text-text">Descriptif</h3>
          <div className="flex flex-col gap-1 text-sm leading-6 text-text-2">
            {texte.map((t) => (
              <p key={t}>{t}</p>
            ))}
          </div>
        </section>
      </article>
    </>
  );
}

function GroupeLignes({ titre, lignes }: { titre: string; lignes: ReturnType<typeof nomenclature> }) {
  return (
    <>
      <tr>
        <td colSpan={4} className="pb-1 pt-4 text-xs font-semibold text-text-3">
          {titre}
        </td>
      </tr>
      {lignes.map((l, i) => (
        <tr key={`${l.libelle}-${i}`} className="border-b border-line">
          <td className="py-2 pr-4 text-text">{l.libelle}</td>
          <td className="tabular py-2 pr-4 text-text-2">{l.code ?? "–"}</td>
          <td className="tabular py-2 pr-4 text-right text-text">{l.quantite}</td>
          <td className="py-2 text-right text-text-3">à venir</td>
        </tr>
      ))}
    </>
  );
}
