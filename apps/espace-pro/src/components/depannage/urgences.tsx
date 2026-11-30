"use client";

import { Camera, Check, Clock, Coins, MapPin, Navigation, Phone, Star, Timer, User, Wrench, X, Zap } from "lucide-react";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { KpiBand } from "@/components/ui/kpi";
import { Panel, PanelHeader } from "@/components/ui/panel";
import { Picto } from "@/components/ui/picto";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/cn";
import {
  DEMANDES_ENTRANTES,
  ETAPES_INTERVENTION,
  INTERVENTIONS_EN_COURS,
  KPI_INSTALLATEUR,
  TYPES_URGENCE,
  type DemandeUrgence,
  type Intervention,
} from "@/lib/demo/depannage-urgences";
import { formatNumber } from "@/lib/format";

const minSec = (s: number) => `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, "0")}`;
const heureActuelle = () => new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit" }).format(new Date()).replace(":", " h ");

/** Vue installateur : astreinte, demandes entrantes à accepter ou refuser, interventions en cours. */
export function Urgences() {
  const toast = useToast();
  const [disponible, setDisponible] = useState(true);
  const [entrantes, setEntrantes] = useState<(DemandeUrgence & { reste: number })[]>(() => DEMANDES_ENTRANTES.map((d) => ({ ...d, reste: d.delaiAcceptation })));
  const [interventions, setInterventions] = useState<Intervention[]>(INTERVENTIONS_EN_COURS);

  // Compte à rebours d'acceptation : chaque seconde, les demandes non traitées se rapprochent de leur expiration
  useEffect(() => {
    if (!disponible) return;
    const t = window.setInterval(() => setEntrantes((l) => l.map((d) => ({ ...d, reste: Math.max(0, d.reste - 1) }))), 1000);
    return () => window.clearInterval(t);
  }, [disponible]);

  const accepter = (d: DemandeUrgence) => {
    setEntrantes((l) => l.filter((x) => x.id !== d.id));
    setInterventions((l) => [{ ...d, etape: "acceptee", accepteeA: heureActuelle() }, ...l]);
    toast(`Intervention acceptée, le client est prévenu de votre arrivée (démonstration)`);
  };
  const refuser = (d: DemandeUrgence) => {
    setEntrantes((l) => l.filter((x) => x.id !== d.id));
    toast("Demande refusée, elle est proposée à l’installateur suivant (démonstration)");
  };
  const avancer = (id: string) =>
    setInterventions((l) =>
      l.map((i) => {
        if (i.id !== id) return i;
        const n = ETAPES_INTERVENTION.findIndex((e) => e.id === i.etape);
        const suivante = ETAPES_INTERVENTION[Math.min(n + 1, ETAPES_INTERVENTION.length - 1)];
        toast(`${suivante.label} : le client est notifié (démonstration)`);
        return { ...i, etape: suivante.id };
      }),
    );

  return (
    <div className="flex flex-col gap-6">
      <section className={cn("flex flex-col gap-4 rounded-lg border p-6 shadow-card md:flex-row md:items-center", disponible ? "border-success/30 bg-success-soft" : "border-line bg-surface")}>
        <span className="relative inline-grid size-12 shrink-0 place-items-center rounded-full bg-surface">
          {disponible ? <span aria-hidden className="absolute inset-0 animate-ping rounded-full bg-success/20" /> : null}
          <Zap aria-hidden className={cn("size-6", disponible ? "text-success" : "text-text-3")} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-display text-lg font-semibold text-text">{disponible ? "Vous êtes disponible pour les urgences" : "Vous n’êtes pas d’astreinte"}</p>
          <p className="mt-0.5 text-sm text-text-2">
            {disponible ? "Les demandes de votre secteur arrivent ici en temps réel, avec une notification sur votre téléphone." : "Activez l’astreinte pour recevoir les demandes urgentes des particuliers de votre secteur."}
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={disponible}
          aria-label="Disponible pour les urgences"
          onClick={() => {
            setDisponible((v) => !v);
            toast(disponible ? "Astreinte désactivée (démonstration)" : "Astreinte activée (démonstration)");
          }}
          className={cn("relative h-8 w-16 shrink-0 rounded-full transition-colors", disponible ? "bg-success" : "bg-line-strong")}
        >
          <span aria-hidden className={cn("absolute top-1 size-6 rounded-full bg-white shadow-card transition-all", disponible ? "left-9" : "left-1")} />
        </button>
      </section>

      <KpiBand
        items={[
          { label: "Interventions ce mois", value: KPI_INSTALLATEUR.interventionsMois, icon: Wrench, tone: "cta", delta: { text: "+6", sens: "up", bon: true } },
          { label: "Chiffre d’affaires dépannage", value: formatNumber(KPI_INSTALLATEUR.caMois), unit: "€", icon: Coins, tone: "success", note: "Novembre, HT" },
          { label: "Note des clients", value: String(KPI_INSTALLATEUR.note).replace(".", ","), unit: "/ 5", icon: Star, tone: "warning", note: "Sur 41 avis" },
          { label: "Délai moyen d’arrivée", value: KPI_INSTALLATEUR.arriveeMin, unit: "min", icon: Timer, tone: "accent", delta: { text: "-4 min", sens: "down", bon: true } },
        ]}
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Panel>
          <PanelHeader
            title="Demandes entrantes"
            description={disponible ? `${entrantes.length} demande${entrantes.length > 1 ? "s" : ""} à moins de 10 km` : "Astreinte désactivée"}
            actions={disponible && entrantes.length ? <Badge variant="danger">En direct</Badge> : null}
          />
          {!disponible ? (
            <p className="border-t border-line px-6 py-12 text-center text-sm text-text-2">Activez l’astreinte pour voir les demandes de votre secteur.</p>
          ) : entrantes.length === 0 ? (
            <p className="border-t border-line px-6 py-12 text-center text-sm text-text-2">Aucune demande en attente. Les prochaines s’afficheront ici.</p>
          ) : (
            <ul className="flex flex-col gap-4 border-t border-line p-6">
              {entrantes.map((d) => (
                <CarteDemande key={d.id} d={d} onAccepter={() => accepter(d)} onRefuser={() => refuser(d)} />
              ))}
            </ul>
          )}
        </Panel>

        <Panel>
          <PanelHeader title="Mes interventions" description="Coordonnées du client débloquées à l’acceptation" />
          {interventions.length === 0 ? (
            <p className="border-t border-line px-6 py-12 text-center text-sm text-text-2">Aucune intervention en cours.</p>
          ) : (
            <ul>
              {interventions.map((i) => (
                <CarteIntervention key={i.id} i={i} onAvancer={() => avancer(i.id)} />
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}

function CarteDemande({ d, onAccepter, onRefuser }: { d: DemandeUrgence & { reste: number }; onAccepter: () => void; onRefuser: () => void }) {
  const type = TYPES_URGENCE[d.type];
  const expiree = d.reste === 0;
  const pct = (d.reste / 300) * 100;
  const urgent = d.reste < 60;
  return (
    <li className={cn("overflow-hidden rounded-lg border bg-surface shadow-card", expiree ? "border-line opacity-60" : urgent ? "border-danger/40" : "border-line")}>
      <div className="h-1 bg-sunken">
        <div className={cn("h-full transition-[width] duration-1000 ease-linear", urgent ? "bg-danger" : "bg-cta")} style={{ width: `${pct}%` }} />
      </div>
      <div className="flex flex-col gap-4 p-6">
        <div className="flex items-start gap-4">
          <Picto icon={d.type === "effraction" || d.type === "securisation" ? Zap : Wrench} tone={d.type === "effraction" ? "danger" : "cta"} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-semibold text-text">{type.label}</p>
              <span className="text-xs text-text-3">{d.recue}</span>
            </div>
            <p className="mt-0.5 text-sm text-text-2">{type.detail}</p>
          </div>
          <div className="text-right">
            <p className={cn("tabular text-lg font-bold", expiree ? "text-text-3" : urgent ? "text-danger" : "text-text")}>{expiree ? "Expirée" : minSec(d.reste)}</p>
            <p className="text-xs text-text-3">pour accepter</p>
          </div>
        </div>
        <div className="grid gap-2 text-sm text-text-2 sm:grid-cols-3">
          <span className="flex items-center gap-2"><MapPin aria-hidden className="size-4 text-text-3" />{d.quartier}, {d.ville}</span>
          <span className="flex items-center gap-2"><Navigation aria-hidden className="size-4 text-text-3" />{String(d.distanceKm).replace(".", ",")} km, {d.trajetMin} min</span>
          <span className="flex items-center gap-2"><Coins aria-hidden className="size-4 text-text-3" />{type.prix} indicatif</span>
        </div>
        <div className="flex gap-3 rounded-md bg-sunken px-4 py-3">
          {d.photo ? (
            <span aria-hidden className="inline-grid size-12 shrink-0 place-items-center rounded-md bg-gradient-to-br from-[#5b6b80] to-[#2b3a4f] text-white/80">
              <Camera className="size-5" />
            </span>
          ) : null}
          <p className="text-sm text-text">« {d.note} »</p>
        </div>
        {expiree ? (
          <p className="text-sm text-text-3">Délai dépassé : la demande a été proposée à l’installateur suivant.</p>
        ) : (
          <div className="flex gap-3">
            <Button variant="primary" className="flex-1" onClick={onAccepter}>
              <Check aria-hidden />
              Accepter
            </Button>
            <Button variant="secondary" onClick={onRefuser}>
              <X aria-hidden />
              Refuser
            </Button>
          </div>
        )}
      </div>
    </li>
  );
}

function CarteIntervention({ i, onAvancer }: { i: Intervention; onAvancer: () => void }) {
  const n = ETAPES_INTERVENTION.findIndex((e) => e.id === i.etape);
  const fini = i.etape === "terminee";
  const suivante = ETAPES_INTERVENTION[n + 1];
  return (
    <li className="flex flex-col gap-4 border-t border-line px-6 py-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-semibold text-text">{TYPES_URGENCE[i.type].label}</p>
          <p className="mt-0.5 text-xs text-text-3">{i.id}, acceptée à {i.accepteeA}</p>
        </div>
        <Badge variant={fini ? "success" : "accent"}>{ETAPES_INTERVENTION[n].label}</Badge>
      </div>
      <ol className="grid grid-cols-4 gap-1">
        {ETAPES_INTERVENTION.map((e, k) => (
          <li key={e.id} className="flex flex-col gap-1">
            <span className={cn("h-1 rounded-full", k <= n ? "bg-success" : "bg-sunken")} />
            <span className={cn("text-xs", k <= n ? "font-semibold text-text" : "text-text-3")}>{e.label}</span>
          </li>
        ))}
      </ol>
      <div className="flex flex-col gap-2 rounded-md bg-sunken px-4 py-3 text-sm">
        <span className="flex items-center gap-2 font-semibold text-text"><User aria-hidden className="size-4 text-text-3" />{i.client.nom}</span>
        <span className="flex items-center gap-2 text-text-2"><MapPin aria-hidden className="size-4 text-text-3" />{i.client.adresse}</span>
        <a href={`tel:${i.client.telephone.replace(/\s/g, "")}`} className="flex items-center gap-2 font-medium text-accent hover:underline">
          <Phone aria-hidden className="size-4" />
          {i.client.telephone}
        </a>
      </div>
      {fini ? (
        <p className="flex items-center gap-2 text-sm text-success"><Check aria-hidden className="size-4" />Intervention terminée, la facture et l’avis client sont envoyés.</p>
      ) : (
        <Button variant={i.etape === "acceptee" ? "primary" : "secondary"} onClick={onAvancer}>
          <Clock aria-hidden />
          Passer à l’étape « {suivante?.label} »
        </Button>
      )}
    </li>
  );
}
