"use client";

import { Camera, Check, DoorClosed, KeyRound, LockKeyhole, MapPin, Phone, QrCode, ShieldAlert, Siren, Star } from "lucide-react";
import { cn } from "@/lib/cn";
import { TYPES_URGENCE, type TypeUrgence } from "@/lib/demo/depannage-urgences";

const ICONES: Record<TypeUrgence, typeof DoorClosed> = { claquee: DoorClosed, effraction: Siren, cle_cassee: KeyRound, bloquee: LockKeyhole, securisation: ShieldAlert };

/** Le parcours public du particulier, en trois écrans de téléphone : choisir, préciser, suivre. */
export function CoteParticulier() {
  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-4 rounded-lg border border-line bg-surface p-6 shadow-card md:flex-row md:items-center">
        <span aria-hidden className="inline-grid size-12 shrink-0 place-items-center rounded-lg bg-nav text-cta">
          <QrCode className="size-6" strokeWidth={1.75} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-display text-lg font-semibold text-text">Une demande en moins d’une minute, sans compte</p>
          <p className="mt-0.5 text-sm text-text-2">
            Le formulaire est accessible depuis le site Picard Serrures et par QR code (autocollant sur les portes posées, vitrine des installateurs). La demande part aussitôt vers les installateurs d’astreinte du secteur.
          </p>
        </div>
      </section>

      <div className="grid justify-items-center gap-8 lg:grid-cols-3">
        <Telephone etape="1" titre="Choisir l’urgence">
          <p className="text-sm font-semibold text-[#0b2545]">Quelle est votre urgence ?</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {(Object.keys(TYPES_URGENCE) as TypeUrgence[]).map((t, k) => {
              const Icone = ICONES[t];
              return (
                <div key={t} className={cn("flex flex-col items-start gap-2 rounded-lg border p-3", k === 0 ? "border-[#e3a92b] bg-[#fbf1dc]" : "border-[#e7dfd2] bg-white", k === 4 ? "col-span-2" : "")}>
                  <Icone aria-hidden className="size-5 text-[#0b2545]" />
                  <span className="text-xs font-semibold leading-tight text-[#0b2545]">{TYPES_URGENCE[t].court}</span>
                </div>
              );
            })}
          </div>
          <p className="mt-3 text-xs text-[#5f6f86]">Disponible 7 jours sur 7, de 7 h à 23 h.</p>
        </Telephone>

        <Telephone etape="2" titre="Préciser en quelques secondes">
          <p className="text-sm font-semibold text-[#0b2545]">Porte claquée</p>
          <div className="mt-3 flex flex-col gap-2">
            <Champ icone={MapPin} libelle="Adresse" valeur="14 rue d’Austerlitz, Lyon 4e" />
            <Champ icone={Phone} libelle="Téléphone" valeur="06 12 48 77 30" />
            <div className="flex items-center gap-2 rounded-md border border-dashed border-[#cbbfa9] bg-white px-3 py-2 text-xs text-[#5f6f86]">
              <Camera aria-hidden className="size-4" />
              Ajouter une photo (facultatif)
            </div>
          </div>
          <p className="mt-3 rounded-md bg-[#f6f1e9] px-3 py-2 text-xs text-[#33445c]">Tarif indicatif : 89 à 129 €. Aucun paiement en ligne.</p>
          <div className="mt-3 rounded-md bg-[#e3a92b] py-2 text-center text-sm font-semibold text-[#0b2545]">Envoyer ma demande</div>
        </Telephone>

        <Telephone etape="3" titre="Suivre l’arrivée">
          <p className="text-sm font-semibold text-[#0b2545]">Votre serrurier arrive</p>
          <div className="mt-3 flex items-center gap-3 rounded-lg bg-[#0b2545] p-3 text-white">
            <span aria-hidden className="inline-grid size-10 place-items-center rounded-full bg-[#e3a92b] text-sm font-bold text-[#0b2545]">MF</span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">Martin Fermetures</p>
              <p className="flex items-center gap-1 text-xs text-[#d6deea]">
                <Star aria-hidden className="size-3 fill-[#e3a92b] text-[#e3a92b]" />
                4,8 sur 41 avis, installateur Picard
              </p>
            </div>
          </div>
          <div className="mt-3 text-center">
            <p className="font-display text-3xl font-bold text-[#0b2545]">11 min</p>
            <p className="text-xs text-[#5f6f86]">arrivée estimée à 19 h 07</p>
          </div>
          <ol className="mt-3 flex flex-col gap-2">
            {["Demande reçue", "Acceptée par Martin Fermetures", "En route", "Sur place"].map((e, k) => (
              <li key={e} className="flex items-center gap-2 text-xs">
                <span className={cn("inline-grid size-4 place-items-center rounded-full", k < 3 ? "bg-[#1d7a52] text-white" : "border border-[#cbbfa9] bg-white")}>{k < 3 ? <Check aria-hidden className="size-3" /> : null}</span>
                <span className={k < 3 ? "font-semibold text-[#0b2545]" : "text-[#5f6f86]"}>{e}</span>
              </li>
            ))}
          </ol>
          <div className="mt-3 flex items-center justify-center gap-2 rounded-md border border-[#e7dfd2] bg-white py-2 text-sm font-semibold text-[#0b2545]">
            <Phone aria-hidden className="size-4" />
            Appeler le serrurier
          </div>
        </Telephone>
      </div>
    </div>
  );
}

/** Cadre de téléphone en CSS, aux couleurs fixes de la marque (le parcours public n'a pas de mode sombre). */
function Telephone({ etape, titre, children }: { etape: string; titre: string; children: React.ReactNode }) {
  return (
    <figure className="flex w-full max-w-[280px] flex-col items-center gap-4">
      <div className="w-full rounded-[40px] bg-[#0f1b2b] p-3 shadow-2xl">
        <div className="relative overflow-hidden rounded-[30px] bg-[#fbf8f3]">
          <div className="flex h-8 items-center justify-center">
            <span aria-hidden className="h-4 w-20 rounded-full bg-[#0f1b2b]" />
          </div>
          <div className="flex items-center gap-2 border-b border-[#e7dfd2] px-4 pb-3">
            <span aria-hidden className="grid size-6 grid-cols-2 gap-0.5 p-0.5">
              <span className="bg-[#0b2545]" />
              <span className="bg-[#0b2545]" />
              <span className="bg-[#0b2545]" />
              <span className="bg-[#e3a92b]" />
            </span>
            <span className="text-xs font-bold text-[#0b2545]">Picard Serrures, dépannage</span>
          </div>
          <div className="min-h-[400px] px-4 py-4">{children}</div>
        </div>
      </div>
      <figcaption className="flex items-center gap-2 text-sm font-semibold text-text">
        <span className="inline-grid size-6 place-items-center rounded-full bg-cta text-xs text-cta-text">{etape}</span>
        {titre}
      </figcaption>
    </figure>
  );
}

function Champ({ icone: Icone, libelle, valeur }: { icone: typeof MapPin; libelle: string; valeur: string }) {
  return (
    <div className="rounded-md border border-[#e7dfd2] bg-white px-3 py-2">
      <p className="text-xs font-semibold text-[#5f6f86]">{libelle}</p>
      <p className="flex items-center gap-2 text-xs text-[#0b2545]">
        <Icone aria-hidden className="size-3 text-[#5f6f86]" />
        {valeur}
      </p>
    </div>
  );
}
