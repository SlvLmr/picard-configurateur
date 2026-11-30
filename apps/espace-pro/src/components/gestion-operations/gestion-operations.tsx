"use client";

import { Check, Euro, FileCheck2, Gift, Megaphone, PartyPopper, Send, ShieldCheck, Store, Users, type LucideIcon } from "lucide-react";
import { useMemo, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Badge, NiveauBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { Panel, PanelBody, PanelHeader } from "@/components/ui/panel";
import { Picto } from "@/components/ui/picto";
import { Segmented } from "@/components/ui/segmented";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/cn";
import { OPERATIONS, type ClientCible, type StatutClient } from "@/lib/demo/gestion-operations";
import { formatNumber } from "@/lib/format";

const ICONES: Record<string, LucideIcon> = { "remboursement-blindee": ShieldCheck, parrainage: Gift, "mois-securite": PartyPopper, "kit-vitrine": Store };

const STATUTS: Record<StatutClient, { label: string; variant: "success" | "accent" | "warning" | "neutral" }> = {
  participe: { label: "Participe", variant: "success" },
  interesse: { label: "Intéressé", variant: "accent" },
  a_relancer: { label: "À relancer", variant: "warning" },
  non_concerne: { label: "Pas concerné", variant: "neutral" },
};

type Filtre = "tous" | StatutClient;
const jour = (iso: string) => new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short" }).format(new Date(iso));
const joursRestants = (fin: string) => Math.max(0, Math.ceil((new Date(`${fin}T23:59:00`).getTime() - Date.now()) / 86400000));
const restant = (fin: string) => {
  const j = joursRestants(fin);
  return j === 0 ? "Se termine aujourd’hui" : j === 1 ? "1 jour restant" : `${j} jours restants`;
};
const tauxParticipation = (clients: ClientCible[]) => {
  const concernes = clients.filter((c) => c.statut !== "non_concerne");
  return concernes.length ? Math.round((concernes.filter((c) => c.statut === "participe").length / concernes.length) * 100) : 0;
};

export function GestionOperations() {
  const toast = useToast();
  const [opId, setOpId] = useState(OPERATIONS[0].id);
  const [filtre, setFiltre] = useState<Filtre>("tous");
  const [vus, setVus] = useState<Set<string>>(new Set());
  const [relances, setRelances] = useState<Set<string>>(new Set());
  const op = OPERATIONS.find((o) => o.id === opId) ?? OPERATIONS[0];

  const comptes = useMemo(() => {
    const n = { tous: op.clients.length, participe: 0, interesse: 0, a_relancer: 0, non_concerne: 0 };
    op.clients.forEach((c) => (n[c.statut] += 1));
    return n;
  }, [op]);
  const clients = op.clients.filter((c) => filtre === "tous" || c.statut === filtre);
  const taux = tauxParticipation(op.clients);
  const dossiers = op.clients.reduce((s, c) => s + c.dossiers, 0);
  const ca = op.clients.reduce((s, c) => s + c.ca, 0);
  const maxSecteur = Math.max(1, ...op.secteurs.map((s) => s.dossiers));

  const relancer = (c: ClientCible) => {
    setRelances((r) => new Set(r).add(`${op.id}-${c.id}`));
    toast(`Relance envoyée à ${c.nom} (démonstration)`);
  };
  const marquerVu = (c: ClientCible) => setVus((v) => new Set(v).add(`${op.id}-${c.id}`));
  const relancerTous = () => {
    const cibles = op.clients.filter((c) => c.statut === "a_relancer");
    setRelances((r) => {
      const n = new Set(r);
      cibles.forEach((c) => n.add(`${op.id}-${c.id}`));
      return n;
    });
    toast(`${cibles.length} relances envoyées (démonstration)`);
  };

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Gestion opérations" description="Déployer les opérations nationales chez vos clients, suivre leur participation et leurs résultats." />

      <section aria-label="Opérations en cours" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {OPERATIONS.map((o) => {
          const t = tauxParticipation(o.clients);
          const on = o.id === op.id;
          const Icone = ICONES[o.id] ?? Megaphone;
          return (
            <button
              key={o.id}
              type="button"
              onClick={() => {
                setOpId(o.id);
                setFiltre("tous");
              }}
              aria-pressed={on}
              className={cn(
                "flex flex-col gap-4 rounded-lg border bg-surface p-6 text-left shadow-card transition-colors",
                on ? "border-cta ring-2 ring-cta/40" : "border-line hover:border-line-strong",
              )}
            >
              <span className="flex items-start justify-between gap-3">
                <Picto icon={Icone} tone={on ? "cta" : "accent"} />
                <span className="text-xs text-text-3">{restant(o.fin)}</span>
              </span>
              <span>
                <span className="block font-semibold leading-snug text-text">{o.titre}</span>
                <span className="mt-1 block text-xs text-text-3">
                  Du {jour(o.debut)} au {jour(o.fin)}
                </span>
              </span>
              <span className="mt-auto">
                <span className="flex items-baseline justify-between text-xs text-text-2">
                  <span>Participation</span>
                  <span className="tabular font-semibold text-text">
                    {t} %<span className="font-normal text-text-3">, objectif {o.objectifParticipation} %</span>
                  </span>
                </span>
                <span className="relative mt-2 block h-2 overflow-hidden rounded-full bg-sunken">
                  <span className={cn("block h-full rounded-full", t >= o.objectifParticipation ? "bg-success" : "bg-cta")} style={{ width: `${t}%` }} />
                  <span aria-hidden className="absolute inset-y-0 w-0.5 bg-text" style={{ left: `${o.objectifParticipation}%` }} />
                </span>
              </span>
            </button>
          );
        })}
      </section>

      <Panel>
        <PanelHeader title={op.titre} description={op.accroche} />
        <PanelBody className="grid gap-4 sm:grid-cols-3">
          <Chiffre icone={Users} ton="accent" libelle="Clients participants" valeur={`${comptes.participe} sur ${op.clients.length - comptes.non_concerne}`} detail={`${taux} % de participation`} />
          <Chiffre icone={FileCheck2} ton="success" libelle="Dossiers déposés" valeur={String(dossiers)} detail={`objectif ${op.objectifDossiers}, ${Math.round((dossiers / op.objectifDossiers) * 100)} % atteint`} />
          <Chiffre icone={Euro} ton="cta" libelle="Chiffre d’affaires généré" valeur={ca ? `${formatNumber(ca)} €` : "Sans objet"} detail={ca ? "sur vos clients" : "opération sans vente directe"} />
        </PanelBody>
      </Panel>

      <div className="grid gap-8 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Panel>
          <PanelHeader
            title="Clients ciblés"
            description="Vos installateurs concernés par l’opération"
            actions={
              comptes.a_relancer ? (
                <Button variant="primary" size="sm" onClick={relancerTous}>
                  <Send aria-hidden />
                  Relancer les {comptes.a_relancer}
                </Button>
              ) : null
            }
          />
          <div className="px-6 pb-4">
            <Segmented<Filtre>
              label="Filtrer par statut"
              size="sm"
              value={filtre}
              onChange={setFiltre}
              options={[
                { value: "tous", label: "Tous", count: comptes.tous },
                { value: "participe", label: "Participe", count: comptes.participe },
                { value: "interesse", label: "Intéressé", count: comptes.interesse },
                { value: "a_relancer", label: "À relancer", count: comptes.a_relancer },
                { value: "non_concerne", label: "Pas concerné", count: comptes.non_concerne },
              ]}
            />
          </div>
          <ul>
            {clients.map((c) => {
              const cle = `${op.id}-${c.id}`;
              const vu = vus.has(cle);
              const relance = relances.has(cle);
              return (
                <li key={c.id} className="flex flex-wrap items-center gap-4 border-t border-line px-6 py-4">
                  <Avatar name={c.nom} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-center gap-2">
                      <span className="truncate font-semibold text-text">{c.nom}</span>
                      <NiveauBadge type={c.niveau} />
                    </p>
                    <p className="truncate text-sm text-text-2">
                      {c.ville}, dernier contact le {jour(c.dernierContact)}
                      {c.dossiers ? `, ${c.dossiers} dossier${c.dossiers > 1 ? "s" : ""}` : ""}
                    </p>
                  </div>
                  <Badge variant={STATUTS[c.statut].variant}>{STATUTS[c.statut].label}</Badge>
                  <div className="flex items-center gap-2">
                    {c.statut === "a_relancer" || c.statut === "interesse" ? (
                      <Button size="sm" variant="secondary" onClick={() => relancer(c)} disabled={relance}>
                        <Send aria-hidden />
                        {relance ? "Relancé" : "Relancer"}
                      </Button>
                    ) : null}
                    <Button size="sm" variant="ghost" iconOnly aria-label={vu ? `${c.nom} vu` : `Marquer ${c.nom} comme vu`} title={vu ? "Vu" : "Marquer comme vu"} onClick={() => marquerVu(c)} className={cn(vu && "text-success")}>
                      <Check aria-hidden />
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        </Panel>

        <Panel className="self-start">
          <PanelHeader title="Classement des secteurs" description="Dossiers déposés sur l’opération" />
          <PanelBody>
            <ol className="flex flex-col gap-4">
              {[...op.secteurs]
                .sort((a, b) => b.dossiers - a.dossiers)
                .map((s, i) => (
                  <li key={s.secteur} className="flex items-center gap-3">
                    <span className={cn("tabular grid size-6 shrink-0 place-items-center rounded-full text-xs font-bold", i === 0 ? "bg-cta text-cta-text" : "bg-sunken text-text-2")}>{i + 1}</span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2 text-sm">
                        <span className="truncate font-medium text-text">{s.secteur}</span>
                        <span className="tabular shrink-0 font-semibold text-text">{s.dossiers}</span>
                      </div>
                      <div className="mt-1 h-2 overflow-hidden rounded-full bg-sunken">
                        <div className={cn("h-full rounded-full", i === 0 ? "bg-cta" : "bg-accent")} style={{ width: `${(s.dossiers / maxSecteur) * 100}%` }} />
                      </div>
                      {s.ca ? <p className="tabular mt-1 text-xs text-text-3">{formatNumber(s.ca)} € générés</p> : null}
                    </div>
                  </li>
                ))}
            </ol>
          </PanelBody>
        </Panel>
      </div>
    </div>
  );
}

function Chiffre({ icone, ton, libelle, valeur, detail }: { icone: LucideIcon; ton: "accent" | "success" | "cta"; libelle: string; valeur: string; detail: string }) {
  return (
    <div className="flex items-center gap-4 rounded-md bg-sunken p-4">
      <Picto icon={icone} tone={ton} />
      <div className="min-w-0">
        <p className="text-sm text-text-2">{libelle}</p>
        <p className="font-display tabular text-xl font-bold text-text">{valeur}</p>
        <p className="text-xs text-text-3">{detail}</p>
      </div>
    </div>
  );
}
