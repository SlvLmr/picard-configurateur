"use client";

import { ImagePlus, Minus, Plus, RotateCcw, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

/**
 * Mise en scène du rendu : fond studio, ou photo de la façade du client sur laquelle
 * on place la porte en la glissant et en ajustant sa taille. La photo reste dans le navigateur.
 */
export function ScenePorte({ children, outils }: { children: React.ReactNode; outils?: React.ReactNode }) {
  const [photo, setPhoto] = useState<string | null>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [echelle, setEchelle] = useState(1);
  const glisse = useRef<{ x: number; y: number; bx: number; by: number } | null>(null);
  const entree = useRef<HTMLInputElement>(null);

  useEffect(() => () => (photo ? URL.revokeObjectURL(photo) : undefined), [photo]);

  const charger = (f: File | undefined) => {
    if (!f || !f.type.startsWith("image/")) return;
    setPhoto(URL.createObjectURL(f));
    setPos({ x: 0, y: 0 });
    setEchelle(0.7);
  };

  return (
    <div className="relative isolate overflow-hidden rounded-lg border border-line">
      {photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photo} alt="Façade du client" className="absolute inset-0 h-full w-full object-cover" />
      ) : (
        <div aria-hidden className="absolute inset-0 bg-[#f3f1ec]">
          <div className="absolute inset-0" style={{ backgroundImage: "radial-gradient(circle, rgba(11,37,69,0.07) 1px, transparent 1px)", backgroundSize: "24px 24px" }} />
          <div className="absolute inset-x-0 bottom-0 h-1/3" style={{ background: "radial-gradient(ellipse at 50% 100%, rgba(11,37,69,0.14), transparent 65%)" }} />
        </div>
      )}

      <div
        className={cn("relative flex aspect-[4/5] items-center justify-center px-4 pb-6 pt-14", photo && "cursor-move touch-none")}
        onPointerDown={(e) => {
          if (!photo) return;
          glisse.current = { x: e.clientX, y: e.clientY, bx: pos.x, by: pos.y };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!glisse.current) return;
          setPos({ x: glisse.current.bx + e.clientX - glisse.current.x, y: glisse.current.by + e.clientY - glisse.current.y });
        }}
        onPointerUp={() => (glisse.current = null)}
        onPointerCancel={() => (glisse.current = null)}
      >
        <div className="h-full w-full" style={{ transform: `translate(${pos.x}px, ${pos.y}px) scale(${echelle})`, transition: glisse.current ? "none" : "transform 150ms ease-out" }}>
          {children}
        </div>
      </div>

      <div className="absolute left-4 top-4 flex flex-wrap gap-2">{outils}</div>

      {photo ? (
        <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full border border-line bg-surface/90 px-2 py-1 shadow-card backdrop-blur">
          <BoutonRond label="Réduire la porte" onClick={() => setEchelle((s) => Math.max(0.3, +(s - 0.05).toFixed(2)))}>
            <Minus className="size-4" />
          </BoutonRond>
          <span className="tabular w-12 text-center text-xs font-medium text-text-2">{Math.round(echelle * 100)} %</span>
          <BoutonRond label="Agrandir la porte" onClick={() => setEchelle((s) => Math.min(1.6, +(s + 0.05).toFixed(2)))}>
            <Plus className="size-4" />
          </BoutonRond>
          <BoutonRond label="Recentrer" onClick={() => { setPos({ x: 0, y: 0 }); setEchelle(0.7); }}>
            <RotateCcw className="size-4" />
          </BoutonRond>
          <BoutonRond label="Retirer la photo" onClick={() => { setPhoto(null); setPos({ x: 0, y: 0 }); setEchelle(1); }}>
            <X className="size-4" />
          </BoutonRond>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => entree.current?.click()}
          title="Voir sur une photo de la façade"
          className="absolute right-4 top-4 flex items-center gap-2 rounded-full border border-line bg-surface/90 px-3 py-1 text-xs font-medium text-text-2 shadow-card backdrop-blur hover:text-text"
        >
          <ImagePlus className="size-4" aria-hidden />
          Photo de façade
        </button>
      )}
      <input ref={entree} type="file" accept="image/*" className="sr-only" onChange={(e) => charger(e.target.files?.[0])} />
    </div>
  );
}

function BoutonRond({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-label={label} title={label} onClick={onClick} className="rounded-full p-2 text-text-2 transition-colors hover:bg-sunken hover:text-text">
      {children}
    </button>
  );
}
