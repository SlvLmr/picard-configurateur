"use client";

import { Check, FileCheck2, KeyRound, ShieldCheck, Timer, Truck, UploadCloud, X } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/field";
import { KpiBand } from "@/components/ui/kpi";
import { PageHeader } from "@/components/ui/page-header";
import { Panel, PanelBody, PanelHeader } from "@/components/ui/panel";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/cn";
import { CYLINDRES, DEMANDES_CLES, ETAPES_CLES, type DemandeCle } from "@/lib/demo/cles";

const dateCourte = (iso: string) => new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short" }).format(new Date(iso));
const VIDE = { carte: "", cylindre: CYLINDRES[0], quantite: "2", client: "", adresse: "" };

/** Reproduction de clés protégées : demande dématérialisée avec carte de propriété, puis suivi jusqu'à la livraison. */
export function ReproductionCles() {
  const toast = useToast();
  const [demandes, setDemandes] = useState<DemandeCle[]>(DEMANDES_CLES);
  const [f, setF] = useState(VIDE);
  const [justificatif, setJustificatif] = useState<string | null>(null);
  const fichier = useRef<HTMLInputElement>(null);
  const enCours = demandes.filter((d) => d.etape < 4).length;
  const complet = f.carte.trim().length >= 6 && f.client.trim() && f.adresse.trim() && justificatif;

  const envoyer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!complet) return;
    const numero = `CLE-26-${1185 + demandes.length - DEMANDES_CLES.length}`;
    setDemandes((d) => [
      { numero, date: new Date().toISOString().slice(0, 10), carte: f.carte.trim().toUpperCase(), cylindre: f.cylindre, quantite: Number(f.quantite), client: f.client.trim(), etape: 0 },
      ...d,
    ]);
    setF(VIDE);
    setJustificatif(null);
    toast("Demande envoyée (démonstration)");
  };

  return (
    <>
      <PageHeader title="Reproduction de clés" description="Commandez des clés protégées Picard en ligne : la carte de propriété est vérifiée, les clés sont fabriquées et expédiées sous 5 jours ouvrés." />
      <KpiBand
        className="mb-8"
        items={[
          { label: "Demandes en cours", value: enCours, icon: KeyRound, tone: "cta", note: "Hors demandes livrées" },
          { label: "Délai moyen", value: "4,2", unit: "jours", icon: Timer, tone: "success", delta: { text: "-1 jour", sens: "down", bon: true }, note: "De la demande à la livraison" },
          { label: "Clés livrées en 2026", value: 86, icon: Truck, tone: "accent", note: "Sur l’ensemble de vos demandes" },
          { label: "Cartes vérifiées", value: "100", unit: "%", icon: ShieldCheck, tone: "neutral", note: "Avant toute fabrication" },
        ]}
      />
      <div className="grid items-start gap-6 xl:grid-cols-[400px_minmax(0,1fr)]">
        <Panel>
          <PanelHeader title="Nouvelle demande" description="Clés reproduites uniquement sur présentation de la carte de propriété" />
          <PanelBody>
            <form onSubmit={envoyer} className="flex flex-col gap-4">
              <Field label="Numéro de carte de propriété" htmlFor="cle-carte" hint="Il figure au recto de la carte, par exemple PV5-0042817">
                <Input id="cle-carte" value={f.carte} onChange={(e) => setF({ ...f, carte: e.target.value })} placeholder="PV5-0000000" />
              </Field>
              <div className="grid grid-cols-[minmax(0,1fr)_96px] gap-3">
                <Field label="Modèle de cylindre" htmlFor="cle-cylindre">
                  <Select id="cle-cylindre" value={f.cylindre} onChange={(e) => setF({ ...f, cylindre: e.target.value })}>
                    {CYLINDRES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="Clés" htmlFor="cle-quantite">
                  <Input id="cle-quantite" type="number" min={1} max={10} value={f.quantite} onChange={(e) => setF({ ...f, quantite: e.target.value })} />
                </Field>
              </div>
              <Field label="Client final" htmlFor="cle-client">
                <Input id="cle-client" value={f.client} onChange={(e) => setF({ ...f, client: e.target.value })} placeholder="Nom du propriétaire" />
              </Field>
              <Field label="Adresse de livraison" htmlFor="cle-adresse">
                <Input id="cle-adresse" value={f.adresse} onChange={(e) => setF({ ...f, adresse: e.target.value })} placeholder="Votre atelier ou l’adresse du client" />
              </Field>
              <div className="flex flex-col gap-2">
                <span className="text-sm font-medium text-text">Justificatif</span>
                <input ref={fichier} type="file" accept="image/*,application/pdf" className="sr-only" onChange={(e) => setJustificatif(e.target.files?.[0]?.name ?? null)} />
                {justificatif ? (
                  <div className="flex items-center gap-3 rounded-md border border-line bg-success-soft px-3 py-2 text-sm">
                    <FileCheck2 aria-hidden className="size-4 text-success" />
                    <span className="min-w-0 flex-1 truncate font-medium text-text">{justificatif}</span>
                    <button type="button" aria-label="Retirer le justificatif" onClick={() => setJustificatif(null)} className="rounded-md p-1 text-text-3 hover:text-text">
                      <X className="size-4" aria-hidden />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fichier.current?.click()}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      setJustificatif(e.dataTransfer.files?.[0]?.name ?? null);
                    }}
                    className="flex flex-col items-center gap-2 rounded-md border border-dashed border-line-strong px-4 py-6 text-center transition-colors hover:border-accent hover:bg-sunken"
                  >
                    <UploadCloud aria-hidden className="size-6 text-text-3" />
                    <span className="text-sm font-medium text-text">Déposer la photo de la carte de propriété</span>
                    <span className="text-xs text-text-3">Image ou PDF, recto de la carte</span>
                  </button>
                )}
              </div>
              <Button type="submit" variant="primary" disabled={!complet}>
                Envoyer la demande
              </Button>
            </form>
          </PanelBody>
        </Panel>

        <Panel>
          <PanelHeader title="Suivi des demandes" description={`${demandes.length} demandes, de la réception à la livraison`} />
          <ul>
            {demandes.map((d) => (
              <li key={d.numero} className="border-t border-line px-6 py-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-semibold text-text">
                    {d.numero} <span className="font-normal text-text-3">du {dateCourte(d.date)}</span>
                  </p>
                  <p className="text-sm text-text-2">
                    {d.quantite} clé{d.quantite > 1 ? "s" : ""} {d.cylindre}, carte {d.carte}
                  </p>
                </div>
                <p className="mt-0.5 text-sm text-text-3">
                  {d.client}
                  {d.suivi ? `, suivi ${d.suivi}` : ""}
                </p>
                <Frise etape={d.etape} />
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </>
  );
}

/** Frise des étapes : les étapes franchies en vert, l'étape en cours en laiton. */
function Frise({ etape }: { etape: number }) {
  return (
    <ol className="mt-4 grid grid-cols-5 gap-2" aria-label={`Étape : ${ETAPES_CLES[etape]}`}>
      {ETAPES_CLES.map((e, i) => {
        const fait = i < etape || etape === ETAPES_CLES.length - 1;
        const actuel = i === etape && etape < ETAPES_CLES.length - 1;
        return (
          <li key={e} className="flex flex-col gap-2">
            <span className={cn("h-1 rounded-full", fait ? "bg-success" : actuel ? "bg-cta" : "bg-line")} />
            <span className={cn("flex items-center gap-1 text-xs", fait ? "text-text-2" : actuel ? "font-semibold text-text" : "text-text-3")}>
              {fait ? <Check aria-hidden className="size-3 text-success" /> : null}
              {e}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
