"use client";

import { Camera, LifeBuoy, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { Picto } from "@/components/ui/picto";
import { useToast } from "@/components/ui/toast";

export type Reponse = { question: string; oui: boolean };

const zoneTexte = "min-h-24 w-full rounded-md border border-line-strong bg-surface px-3 py-2 text-sm text-text placeholder:text-text-3 focus:border-accent focus:outline-none";

/** Demande SAV préparée à partir du diagnostic : rien n'est enregistré (démonstration). */
export function DemandeSav({ produit, symptome, reponses, solution, onFermer }: { produit: string; symptome: string; reponses: Reponse[]; solution: string | null; onFermer: () => void }) {
  const toast = useToast();
  const [photos, setPhotos] = useState<string[]>([]);
  const fichier = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const touche = (ev: KeyboardEvent) => ev.key === "Escape" && onFermer();
    window.addEventListener("keydown", touche);
    return () => window.removeEventListener("keydown", touche);
  }, [onFermer]);

  const preparer = () => {
    toast("Demande SAV préparée (démonstration)");
    onFermer();
  };

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#071a33]/40 p-4" onMouseDown={onFermer}>
      <div role="dialog" aria-modal="true" aria-label="Demande SAV" onMouseDown={(ev) => ev.stopPropagation()} className="flex max-h-full w-full max-w-2xl flex-col overflow-hidden rounded-lg bg-surface shadow-2xl">
        <header className="flex items-start gap-4 border-b border-line px-6 py-5">
          <Picto icon={LifeBuoy} tone="cta" />
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-lg font-semibold text-text">Demande SAV</h2>
            <p className="mt-0.5 text-sm text-text-3">Votre diagnostic est déjà repris : complétez seulement le chantier et les photos.</p>
          </div>
          <button type="button" aria-label="Fermer" onClick={onFermer} className="rounded-md p-2 text-text-3 hover:bg-sunken hover:text-text">
            <X className="size-4" aria-hidden />
          </button>
        </header>

        <div className="flex flex-col gap-6 overflow-y-auto px-6 py-6">
          <dl className="grid gap-4 rounded-lg bg-sunken p-4 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium text-text-3">Produit</dt>
              <dd className="mt-0.5 font-semibold text-text">{produit}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-text-3">Symptôme</dt>
              <dd className="mt-0.5 font-semibold text-text">{symptome}</dd>
            </div>
            {solution ? (
              <div className="sm:col-span-2">
                <dt className="text-xs font-medium text-text-3">Solution essayée</dt>
                <dd className="mt-0.5 text-sm text-text">{solution}</dd>
              </div>
            ) : null}
            {reponses.length ? (
              <div className="sm:col-span-2">
                <dt className="text-xs font-medium text-text-3">Diagnostic</dt>
                <dd className="mt-1 flex flex-col gap-1">
                  {reponses.map((r) => (
                    <span key={r.question} className="flex items-start gap-2 text-sm text-text-2">
                      <Badge variant={r.oui ? "success" : "neutral"} className="mt-0.5">
                        {r.oui ? "Oui" : "Non"}
                      </Badge>
                      {r.question}
                    </span>
                  ))}
                </dd>
              </div>
            ) : null}
          </dl>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Référence du produit" htmlFor="sav-ref" hint="Gravée sur la têtière ou l’étiquette">
              <Input id="sav-ref" placeholder="Par exemple P3-2050" />
            </Field>
            <Field label="Adresse du chantier" htmlFor="sav-adresse">
              <Input id="sav-adresse" placeholder="Rue, code postal, ville" />
            </Field>
          </div>

          <Field label="Précisions" htmlFor="sav-commentaire">
            <textarea id="sav-commentaire" className={zoneTexte} placeholder="Ce que vous avez déjà tenté, date de pose, disponibilité du client…" />
          </Field>

          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium text-text">Photos</p>
            <button type="button" onClick={() => fichier.current?.click()} className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-line-strong px-6 py-6 text-center text-sm text-text-2 transition-colors hover:border-accent hover:text-text">
              <Camera aria-hidden className="size-6 text-text-3" />
              Ajouter des photos de la têtière, des pênes et de la panne
            </button>
            <input ref={fichier} type="file" accept="image/*" multiple className="sr-only" onChange={(e) => setPhotos(Array.from(e.target.files ?? []).map((f) => f.name))} />
            {photos.length ? <p className="text-xs text-text-3">{photos.length > 1 ? `${photos.length} photos ajoutées` : "1 photo ajoutée"}</p> : null}
          </div>
        </div>

        <footer className="flex items-center justify-end gap-3 border-t border-line px-6 py-4">
          <Button variant="ghost" onClick={onFermer}>
            Annuler
          </Button>
          <Button variant="primary" onClick={preparer}>
            <LifeBuoy aria-hidden />
            Préparer la demande SAV
          </Button>
        </footer>
      </div>
    </div>,
    document.body,
  );
}
