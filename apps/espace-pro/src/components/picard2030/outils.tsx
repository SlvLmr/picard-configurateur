"use client";

import { createContext, useCallback, useContext, useState } from "react";
import { cn } from "@/lib/cn";
import {
  METEO, attenduLineaire, attenduTheme, avancementTheme, meteoAction, meteoTheme, plageAction, plageTheme,
  type Action, type Meteo, type Theme,
} from "@/lib/picard2030/calculs";

/* ───────── Couleurs ───────── */
export const COULEUR_RUBRIQUE: Record<string, string> = { commerce: "var(--cta)", production: "var(--accent)" };
export const couleurRubrique = (id: string) => COULEUR_RUBRIQUE[id] ?? "var(--text-3)";
export const COULEUR_METEO: Record<Meteo, string> = {
  ok: "var(--success)",
  vigilance: "var(--warning)",
  retard: "var(--danger)",
  termine: "var(--accent)",
  a_venir: "var(--line-strong)",
};

const MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
export const dateCourte = (d: Date) => `${d.getDate()} ${MOIS[d.getMonth()]} ${d.getFullYear()}`;
export const moisAnnee = (d: Date) => `${MOIS[d.getMonth()]} ${d.getFullYear()}`;
export const moisCourt = (d: Date) => MOIS[d.getMonth()];

/* ───────── Anneau d'avancement, avec repère de l'attendu ───────── */
export function Anneau({ valeur, attendu, couleur, taille = 64, epaisseur = 6, children }: {
  valeur: number; attendu?: number; couleur: string; taille?: number; epaisseur?: number; children?: React.ReactNode;
}) {
  const r = (taille - epaisseur) / 2;
  const c = 2 * Math.PI * r;
  const angle = ((attendu ?? 0) / 100) * 2 * Math.PI - Math.PI / 2;
  return (
    <span className="relative inline-grid shrink-0 place-items-center" style={{ width: taille, height: taille }}>
      <svg viewBox={`0 0 ${taille} ${taille}`} className="absolute inset-0" aria-hidden>
        <circle cx={taille / 2} cy={taille / 2} r={r} fill="none" stroke="var(--surface-sunken)" strokeWidth={epaisseur} />
        <circle
          cx={taille / 2} cy={taille / 2} r={r} fill="none" stroke={couleur} strokeWidth={epaisseur} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - Math.max(0, Math.min(100, valeur)) / 100)}
          transform={`rotate(-90 ${taille / 2} ${taille / 2})`}
          style={{ transition: "stroke-dashoffset 900ms cubic-bezier(0.2, 0.8, 0.2, 1)" }}
        />
        {attendu !== undefined && attendu > 0 ? (
          <circle cx={taille / 2 + Math.cos(angle) * r} cy={taille / 2 + Math.sin(angle) * r} r={Math.max(3, epaisseur / 2 + 1)} fill="var(--text)" stroke="var(--surface)" strokeWidth={2} />
        ) : null}
      </svg>
      <span className="relative text-center">{children}</span>
    </span>
  );
}

export function PastilleMeteo({ meteo, className }: { meteo: Meteo; className?: string }) {
  return (
    <span className={cn("inline-flex h-6 items-center gap-2 whitespace-nowrap rounded-full border border-line px-2 text-xs font-medium text-text-2", className)}>
      <span aria-hidden className="size-2 rounded-full" style={{ background: COULEUR_METEO[meteo] }} />
      {METEO[meteo].label}
    </span>
  );
}

export function Barre({ valeur, couleur, className }: { valeur: number; couleur: string; className?: string }) {
  return (
    <span className={cn("block h-1 overflow-hidden rounded-full bg-sunken", className)}>
      <span className="block h-full rounded-full" style={{ width: `${Math.max(0, Math.min(100, valeur))}%`, background: couleur }} />
    </span>
  );
}

/* ───────── Info-bulle unique, positionnée au survol ───────── */
type Bulle = { x: number; y: number; contenu: React.ReactNode } | null;
const Contexte = createContext<{ montrer: (e: React.MouseEvent | React.FocusEvent, contenu: React.ReactNode) => void; cacher: () => void }>({ montrer: () => {}, cacher: () => {} });

export function FournisseurBulle({ children }: { children: React.ReactNode }) {
  const [bulle, setBulle] = useState<Bulle>(null);
  const montrer = useCallback((e: React.MouseEvent | React.FocusEvent, contenu: React.ReactNode) => {
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    setBulle({ x: Math.min(Math.max(r.left + r.width / 2, 160), window.innerWidth - 160), y: r.top, contenu });
  }, []);
  const cacher = useCallback(() => setBulle(null), []);
  return (
    <Contexte.Provider value={{ montrer, cacher }}>
      {children}
      {bulle ? (
        <div
          role="tooltip"
          className="pointer-events-none fixed z-50 w-80 -translate-x-1/2 -translate-y-full rounded-md border border-line bg-surface p-4 text-sm shadow-card"
          style={{ left: bulle.x, top: bulle.y - 8 }}
        >
          {bulle.contenu}
        </div>
      ) : null}
    </Contexte.Provider>
  );
}

export function useBulle(contenu: () => React.ReactNode) {
  const { montrer, cacher } = useContext(Contexte);
  return {
    onMouseEnter: (e: React.MouseEvent) => montrer(e, contenu()),
    onMouseLeave: cacher,
    onFocus: (e: React.FocusEvent) => montrer(e, contenu()),
    onBlur: cacher,
  };
}

/* ───────── Contenu des info-bulles ───────── */
function LignesBulle({ titre, sur, debut, fin, avancement, attendu, meteo, note, estimee }: {
  titre: string; sur?: string; debut: Date; fin: Date; avancement: number; attendu: number; meteo: Meteo; note?: string; estimee?: boolean;
}) {
  return (
    <>
      {sur ? <p className="text-xs text-text-3">{sur}</p> : null}
      <p className="font-semibold text-text">{titre}</p>
      <p className="mt-1 text-xs text-text-2">
        {debut.getTime() === fin.getTime() ? dateCourte(debut) : `Du ${dateCourte(debut)} au ${dateCourte(fin)}`}
        {estimee ? ", date estimée" : ""}
      </p>
      <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
        <span><span className="block text-text-3">Réalisé</span><b className="tabular text-text">{avancement} %</b></span>
        <span><span className="block text-text-3">Attendu</span><b className="tabular text-text">{attendu} %</b></span>
        <span><span className="block text-text-3">Météo</span><b style={{ color: COULEUR_METEO[meteo] }}>{METEO[meteo].label}</b></span>
      </div>
      {note ? <p className="mt-3 border-t border-line pt-2 text-xs leading-5 text-text-2">{note}</p> : null}
    </>
  );
}

export function BulleAction({ a, theme, auj }: { a: Action; theme: Theme; auj: Date }) {
  const p = plageAction(a);
  return <LignesBulle titre={a.nom} sur={theme.nom} debut={p.debut} fin={p.fin} avancement={a.avancement} attendu={attenduLineaire(p.debut, p.fin, auj)} meteo={meteoAction(a, auj)} note={a.note} estimee={a.estimee} />;
}

export function BulleTheme({ t, auj }: { t: Theme; auj: Date }) {
  const p = plageTheme(t, auj);
  return <LignesBulle titre={t.nom} sur={`${t.actions.length} actions`} debut={p.debut} fin={p.fin} avancement={avancementTheme(t)} attendu={attenduTheme(t, auj)} meteo={meteoTheme(t, auj)} note={t.note} />;
}
