import { useId } from "react";
import { aOption, garniture, panneau, type ConfigPorte, type Cotes } from "@/lib/configurateur/moteur/moteur";
import { ral } from "@/lib/configurateur/moteur/ral";
import type { Finition, Gamme, Garniture } from "@/lib/configurateur/moteur/types";
import { MotifPanneau } from "./motif-panneau";

export type Vue = "ext" | "int";

const METAL: Record<Finition, { clair: string; fonce: string; base: string }> = {
  chrome: { clair: "#f4f6f8", base: "#c3c8ce", fonce: "#7d848c" },
  chrome_mat: { clair: "#d7dade", base: "#a8adb3", fonce: "#6f757c" },
  laiton: { clair: "#f6e2a3", base: "#c9a24b", fonce: "#8a6a24" },
};

const teinteRal = (code: string, autre: string) => (code === "autre" ? (/^#[0-9a-f]{6}$/i.test(autre) ? autre : "#5d6166") : ral(code)?.hex ?? "#383e42");

/**
 * Rendu de la porte à l'échelle : toutes les coordonnées sont en millimètres.
 * Vue extérieure : paumelles à droite pour une porte droite ; la vue intérieure est le miroir.
 */
export function RenduPorte({ gamme, c, cotes, vue, pointsInteret = false, className }: { gamme: Gamme; c: ConfigPorte; cotes: Cotes | null; vue: Vue; pointsInteret?: boolean; className?: string }) {
  const uid = useId().replace(/:/g, "");
  const LP = finite(cotes?.LP, 900), HP = finite(cotes?.HP, 2100);
  const PCS = finite(cotes?.PCS, 40), PCP = finite(cotes?.PCP, 40), PPH = finite(cotes?.PPH, 40);
  const imposte = aOption(c, "imposte") && c.bati === "tub" ? Math.max(150, c.hauteurImposte) : 0;
  const traverse = imposte ? 60 : 0;
  const W = LP + PCS + PCP;
  const H = HP + PPH + imposte + traverse;
  const paumellesADroite = (c.main === "droite") === (vue === "ext");
  const xv = paumellesADroite ? PCS : PCP;
  const yv = PPH + imposte + traverse;
  const xSerrure = paumellesADroite ? xv + 72 : xv + LP - 72;
  const sensLevier = paumellesADroite ? 1 : -1; // la béquille pointe vers les paumelles
  const yPoignee = H - 1050;
  const bati = vue === "int" && c.bicolore ? teinteRal(c.ralBatiInt, "") : teinteRal(c.ralBati, c.autreRal);
  const pan = panneau(gamme, vue === "ext" ? c.panneauExt : c.panneauInt);
  const garni = garniture(gamme, vue === "ext" ? c.garnitureExt : c.garnitureInt);
  const marge = 180;

  return (
    <svg viewBox={`${-marge} ${-marge} ${W + 2 * marge} ${H + 2 * marge}`} className={className} role="img" aria-label={`Porte vue ${vue === "ext" ? "extérieure" : "intérieure"}, ${Math.round(LP)} par ${Math.round(HP)} millimètres`}>
      <defs>
        <linearGradient id="reflet-metal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.28" />
          <stop offset="0.45" stopColor="#ffffff" stopOpacity="0.04" />
          <stop offset="1" stopColor="#000000" stopOpacity="0.14" />
        </linearGradient>
        <linearGradient id={`lumiere-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.16" />
          <stop offset="0.6" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="1" stopColor="#000000" stopOpacity="0.16" />
        </linearGradient>
        <clipPath id={`vantail-${uid}`}>
          <rect x={xv} y={yv} width={LP} height={HP} />
        </clipPath>
        <clipPath id={`imposte-${uid}`}>
          <rect x={xv} y={PPH} width={LP} height={imposte} />
        </clipPath>
        <filter id={`ombre-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="10" stdDeviation="9" floodOpacity="0.35" />
        </filter>
      </defs>

      {/* Bâti */}
      <rect x={0} y={0} width={W} height={H} rx={6} fill={bati} filter={`url(#ombre-${uid})`} />
      <rect x={0} y={0} width={W} height={H} rx={6} fill={`url(#lumiere-${uid})`} />
      <rect x={xv - 4} y={PPH - 4} width={LP + 8} height={H - PPH + 4} fill="#000000" opacity={0.35} />

      {/* Imposte */}
      {imposte ? (
        <g>
          <g clipPath={`url(#imposte-${uid})`}>
            <MotifPanneau x={xv} y={PPH} w={LP} h={imposte} panneau={pan} />
          </g>
          <rect x={xv} y={PPH} width={LP} height={imposte} fill="none" stroke="#000000" strokeOpacity={0.25} strokeWidth={4} />
          <rect x={xv - 4} y={PPH + imposte} width={LP + 8} height={traverse} fill={bati} />
        </g>
      ) : null}

      {/* Vantail et panneau */}
      <g clipPath={`url(#vantail-${uid})`}>
        <MotifPanneau x={xv} y={yv} w={LP} h={HP} panneau={pan} />
        <rect x={xv} y={yv} width={LP} height={HP} fill={`url(#lumiere-${uid})`} />
      </g>
      <rect x={xv} y={yv} width={LP} height={HP} fill="none" stroke="#000000" strokeOpacity={0.3} strokeWidth={4} />

      {/* Paumelles */}
      {[0.1, 0.5, 0.88].map((p) => {
        const xp = paumellesADroite ? xv + LP - 4 : xv - 12;
        return <rect key={p} x={xp} y={yv + HP * p - 60} width={16} height={120} rx={6} fill={vue === "int" ? "#8a8f96" : "#6d7279"} opacity={vue === "int" ? 1 : 0.85} />;
      })}

      {/* Microviseur */}
      {aOption(c, "microviseur_optique") || aOption(c, "microviseur_numerique") ? (
        <g>
          <circle cx={xv + LP / 2} cy={H - 1550} r={vue === "ext" ? 11 : 18} fill={METAL.chrome.base} stroke={METAL.chrome.fonce} strokeWidth={3} />
          <circle cx={xv + LP / 2} cy={H - 1550} r={5} fill="#1b2430" />
          {aOption(c, "microviseur_numerique") && vue === "int" ? <rect x={xv + LP / 2 - 55} y={H - 1550 + 30} width={110} height={70} rx={8} fill="#1b2430" stroke="#5f6670" strokeWidth={3} /> : null}
        </g>
      ) : null}

      {/* Pommeau extérieur */}
      {vue === "ext" && aOption(c, "pommeau") ? <Bouton cx={xv + LP / 2} cy={H - 1100} r={34} f={garni?.finition ?? "chrome"} /> : null}

      {/* Garniture */}
      {garni ? <DessinGarniture g={garni} x={xSerrure} y={yPoignee} sens={sensLevier} vue={vue} /> : <Repere x={xSerrure} y={yPoignee} />}

      {/* Équipements côté intérieur */}
      {vue === "int" && aOption(c, "etb") ? (
        <g>
          <rect x={paumellesADroite ? xv + 30 : xv + LP - 70} y={yPoignee - 330} width={40} height={90} rx={6} fill={METAL.chrome.base} stroke={METAL.chrome.fonce} strokeWidth={3} />
          <rect x={paumellesADroite ? xv - 30 : xv + LP + 10} y={yPoignee - 310} width={20} height={50} rx={4} fill={METAL.chrome.fonce} />
        </g>
      ) : null}
      {vue === "int" && aOption(c, "gache") ? (
        <rect x={paumellesADroite ? xv - (PCS - 8) : xv + LP + 8} y={yPoignee - 70} width={Math.max(14, (paumellesADroite ? PCS : PCS) - 16)} height={140} rx={4} fill="#2b3036" stroke="#c3c8ce" strokeWidth={2} />
      ) : null}
      {vue === "int" && aOption(c, "pene_hb")
        ? [yv + 8, yv + HP - 44].map((y) => <rect key={y} x={xSerrure - 18} y={y} width={36} height={36} rx={4} fill={METAL.chrome_mat.base} stroke={METAL.chrome_mat.fonce} strokeWidth={2} />)
        : null}

      {/* Points d'intérêt */}
      {pointsInteret ? (
        <g>
          <Point x={xSerrure + (garni?.forme === "plaque" ? 60 : 50) * -sensLevier} y={yPoignee - 140} n={1} titre="Serrure et garniture" />
          <Point x={paumellesADroite ? xv + LP + 40 : xv - 40} y={yv + HP * 0.5} n={2} titre="Trois paumelles sur roulement à billes" />
          <Point x={xv + LP / 2} y={yv + HP * 0.72} n={3} titre="Structure acier, panneau décoratif" />
        </g>
      ) : null}
    </svg>
  );
}

const finite = (v: number | undefined, defaut: number) => (typeof v === "number" && Number.isFinite(v) && v > 0 ? v : defaut);

function Repere({ x, y }: { x: number; y: number }) {
  return <circle cx={x} cy={y} r={22} fill="none" stroke="#ffffff" strokeOpacity={0.7} strokeWidth={4} strokeDasharray="10 8" />;
}

function Bouton({ cx, cy, r, f }: { cx: number; cy: number; r: number; f: Finition }) {
  const m = METAL[f];
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={m.base} stroke={m.fonce} strokeWidth={3} />
      <circle cx={cx - r * 0.25} cy={cy - r * 0.25} r={r * 0.45} fill={m.clair} opacity={0.7} />
    </g>
  );
}

function Cylindre({ x, y, m }: { x: number; y: number; m: (typeof METAL)[Finition] }) {
  return (
    <g>
      <circle cx={x} cy={y} r={20} fill={m.base} stroke={m.fonce} strokeWidth={3} />
      <rect x={x - 3.5} y={y - 11} width={7} height={22} rx={3} fill="#1b2430" />
    </g>
  );
}

function Levier({ x, y, sens, type, m }: { x: number; y: number; sens: number; type: "verona" | "genova"; m: (typeof METAL)[Finition] }) {
  const L = 138;
  const d =
    type === "verona"
      ? `M${x} ${y - 10} H${x + sens * (L - 12)} A12 12 0 0 1 ${x + sens * (L - 12)} ${y + 12} H${x} Z`
      : `M${x} ${y - 9} C${x + sens * 60} ${y - 11} ${x + sens * 100} ${y - 4} ${x + sens * L} ${y + 6} L${x + sens * (L - 4)} ${y + 22} C${x + sens * 96} ${y + 13} ${x + sens * 58} ${y + 11} ${x} ${y + 11} Z`;
  return (
    <g>
      <path d={d} fill={m.base} stroke={m.fonce} strokeWidth={2.5} />
      <path d={`M${x + sens * 14} ${y - 4} H${x + sens * (L - 30)}`} stroke={m.clair} strokeWidth={3} strokeLinecap="round" opacity={0.8} />
    </g>
  );
}

function DessinGarniture({ g, x, y, sens, vue }: { g: Garniture; x: number; y: number; sens: number; vue: Vue }) {
  const m = METAL[g.finition];
  const yCyl = y + 92;
  const cylindreVisible = vue === "ext" && g.poignee !== "borgne";
  const poignee =
    g.poignee === "verona" || g.poignee === "genova" ? (
      <Levier x={x} y={y} sens={sens} type={g.poignee} m={m} />
    ) : g.poignee === "tirage" ? (
      <g>
        <rect x={x - 14} y={y - 110} width={28} height={220} rx={14} fill={m.base} stroke={m.fonce} strokeWidth={2.5} />
        <rect x={x - 5} y={y - 96} width={8} height={190} rx={4} fill={m.clair} opacity={0.6} />
      </g>
    ) : null;

  if (g.forme === "plaque") {
    return (
      <g>
        <rect x={x - 30} y={y - 150} width={60} height={290} rx={14} fill={m.base} stroke={m.fonce} strokeWidth={3} />
        <rect x={x - 22} y={y - 140} width={18} height={270} rx={9} fill={m.clair} opacity={0.45} />
        {poignee}
        {cylindreVisible ? <Cylindre x={x} y={yCyl} m={m} /> : null}
      </g>
    );
  }
  return (
    <g>
      {g.poignee !== "cylindre" ? <circle cx={x} cy={y} r={28} fill={m.base} stroke={m.fonce} strokeWidth={3} /> : null}
      {poignee}
      {cylindreVisible || g.poignee === "cylindre" ? (
        <g>
          <circle cx={x} cy={yCyl} r={28} fill={m.base} stroke={m.fonce} strokeWidth={3} />
          <Cylindre x={x} y={yCyl} m={m} />
        </g>
      ) : null}
    </g>
  );
}

function Point({ x, y, n, titre }: { x: number; y: number; n: number; titre: string }) {
  return (
    <g style={{ cursor: "help" }}>
      <title>{titre}</title>
      <circle cx={x} cy={y} r={48} fill="#e3a92b" stroke="#ffffff" strokeWidth={8} />
      <text x={x} y={y + 18} textAnchor="middle" fontSize={52} fontWeight={700} fill="#0b2545">
        {n}
      </text>
    </g>
  );
}
