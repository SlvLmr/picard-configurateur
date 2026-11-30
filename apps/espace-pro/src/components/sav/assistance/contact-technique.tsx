"use client";

import { Clock, Headset, LifeBuoy, Mail, Phone, Video, X } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { Picto } from "@/components/ui/picto";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/cn";
import type { Reponse } from "./demande-sav";

const zoneTexte = "min-h-32 w-full rounded-md border border-line-strong bg-surface px-3 py-2 text-sm text-text placeholder:text-text-3 focus:border-accent focus:outline-none";
const TELEPHONE = "04 74 92 10 20";
const TEL_LIEN = "tel:+33474921020";

/** Créneaux de visio proposés aujourd'hui et demain, calculés à l'ouverture. */
function creneaux() {
  const maintenant = new Date();
  const jour = (d: Date) => new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long" }).format(d);
  const demain = new Date(maintenant);
  demain.setDate(demain.getDate() + 1);
  const heure = maintenant.getHours();
  const auj = ["10 h 30", "14 h 00", "15 h 30", "17 h 00"].filter((h) => Number(h.split(" ")[0]) > heure);
  return [
    ...(auj.length ? [{ titre: `Aujourd’hui, ${jour(maintenant)}`, heures: auj }] : []),
    { titre: `Demain, ${jour(demain)}`, heures: ["9 h 00", "10 h 30", "14 h 00", "16 h 30"] },
  ];
}

type Mode = "choix" | "email" | "visio";

/**
 * Le diagnostic n'a pas suffi : le service technique interne Picard prend le relais
 * par téléphone, e-mail ou visio, ou une demande SAV pré-remplie est déclarée (démonstration).
 */
export function ContactTechnique({ produit, symptome, reponses, solution, onSav, onFermer }: { produit: string; symptome: string; reponses: Reponse[]; solution: string | null; onSav: () => void; onFermer: () => void }) {
  const toast = useToast();
  const [mode, setMode] = useState<Mode>("choix");
  const [creneau, setCreneau] = useState<string | null>(null);
  const [plages] = useState(creneaux);
  const resume = [`Produit : ${produit}`, `Symptôme : ${symptome}`, ...(solution ? [`Solution essayée : ${solution}`] : []), ...reponses.map((r) => `${r.question} ${r.oui ? "Oui" : "Non"}`)].join("\n");
  const [message, setMessage] = useState(`Bonjour,\n\nLe diagnostic de l’Espace Pro n’a pas suffi à régler la panne.\n\n${resume}\n\nMerci de me recontacter.`);

  useEffect(() => {
    const touche = (ev: KeyboardEvent) => ev.key === "Escape" && onFermer();
    window.addEventListener("keydown", touche);
    return () => window.removeEventListener("keydown", touche);
  }, [onFermer]);

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#071a33]/40 p-4" onMouseDown={onFermer}>
      <div role="dialog" aria-modal="true" aria-label="Contacter le service technique" onMouseDown={(ev) => ev.stopPropagation()} className="flex max-h-full w-full max-w-3xl flex-col overflow-hidden rounded-lg bg-surface shadow-2xl">
        <header className="flex items-start gap-4 border-b border-line px-6 py-5">
          <Picto icon={Headset} tone="accent" />
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-lg font-semibold text-text">Le service technique Picard prend le relais</h2>
            <p className="mt-0.5 text-sm text-text-3">Votre diagnostic est transmis : le technicien sait déjà de quoi il s’agit.</p>
          </div>
          <button type="button" aria-label="Fermer" onClick={onFermer} className="rounded-md p-2 text-text-3 hover:bg-sunken hover:text-text">
            <X className="size-4" aria-hidden />
          </button>
        </header>

        <div className="flex flex-col gap-6 overflow-y-auto px-6 py-6">
          <div className="grid gap-4 md:grid-cols-3">
            <Option icone={Phone} titre="Appeler" detail={TELEPHONE} note="En semaine, de 8 h à 18 h" actif={false}>
              <a href={TEL_LIEN} className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-cta px-4 text-sm font-medium text-cta-text shadow-cta transition-colors hover:bg-cta-hover">
                <Phone aria-hidden className="size-4" />
                Appeler
              </a>
            </Option>
            <Option icone={Mail} titre="Envoyer un e-mail" detail="Réponse sous 4 heures ouvrées" note="Le diagnostic est déjà rédigé" actif={mode === "email"}>
              <Button variant={mode === "email" ? "primary" : "secondary"} className="w-full" onClick={() => setMode("email")}>
                <Mail aria-hidden />
                Rédiger
              </Button>
            </Option>
            <Option icone={Video} titre="Visio avec un technicien" detail="15 minutes, caméra du téléphone" note="Montrez la panne en direct" actif={mode === "visio"}>
              <Button variant={mode === "visio" ? "primary" : "secondary"} className="w-full" onClick={() => setMode("visio")}>
                <Video aria-hidden />
                Choisir un créneau
              </Button>
            </Option>
          </div>

          {mode === "email" ? (
            <section className="flex flex-col gap-4 rounded-lg border border-line bg-sunken/50 p-6">
              <Field label="Objet" htmlFor="ct-objet">
                <Input id="ct-objet" defaultValue={`Assistance technique : ${produit}, ${symptome.toLowerCase()}`} />
              </Field>
              <Field label="Message" htmlFor="ct-message">
                <textarea id="ct-message" className={zoneTexte} value={message} onChange={(e) => setMessage(e.target.value)} />
              </Field>
              <div className="flex justify-end">
                <Button
                  variant="primary"
                  onClick={() => {
                    toast("E-mail envoyé au service technique (démonstration)");
                    onFermer();
                  }}
                >
                  <Mail aria-hidden />
                  Envoyer
                </Button>
              </div>
            </section>
          ) : null}

          {mode === "visio" ? (
            <section className="flex flex-col gap-4 rounded-lg border border-line bg-sunken/50 p-6">
              {plages.map((p) => (
                <div key={p.titre}>
                  <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-text">
                    <Clock aria-hidden className="size-4 text-text-3" />
                    {p.titre}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {p.heures.map((h) => {
                      const cle = `${p.titre} à ${h}`;
                      return (
                        <button
                          key={cle}
                          type="button"
                          aria-pressed={creneau === cle}
                          onClick={() => setCreneau(cle)}
                          className={cn("h-10 rounded-full border px-4 text-sm font-semibold transition-colors", creneau === cle ? "border-text bg-text text-surface" : "border-line-strong bg-surface text-text-2 hover:border-text-2")}
                        >
                          {h}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
              <div className="flex justify-end">
                <Button
                  variant="primary"
                  disabled={!creneau}
                  onClick={() => {
                    toast(`Visio réservée ${creneau?.replace(/^./, (c) => c.toLowerCase())} (démonstration)`);
                    onFermer();
                  }}
                >
                  <Video aria-hidden />
                  Réserver la visio
                </Button>
              </div>
            </section>
          ) : null}
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-6 py-4">
          <p className="text-sm text-text-3">Une pièce à changer ou une intervention à prévoir ?</p>
          <Button variant="secondary" onClick={onSav}>
            <LifeBuoy aria-hidden />
            Déclarer une demande SAV pré-remplie
          </Button>
        </footer>
      </div>
    </div>,
    document.body,
  );
}

function Option({ icone: Icone, titre, detail, note, actif, children }: { icone: typeof Phone; titre: string; detail: string; note: string; actif: boolean; children: React.ReactNode }) {
  return (
    <div className={cn("flex flex-col gap-4 rounded-lg border bg-surface p-6 transition-colors", actif ? "border-cta shadow-card" : "border-line")}>
      <Picto icon={Icone} tone="cta" />
      <div className="flex-1">
        <p className="font-semibold text-text">{titre}</p>
        <p className="mt-1 text-sm font-medium text-text-2">{detail}</p>
        <p className="mt-1 text-xs text-text-3">{note}</p>
      </div>
      {children}
    </div>
  );
}
