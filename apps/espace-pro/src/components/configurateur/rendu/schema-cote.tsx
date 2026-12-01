import type { ConfigPorte, Cotes } from "@/lib/configurateur/moteur/moteur";

const f = (n: number) => new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 }).format(n);

/**
 * Schéma technique coté, vue côté extérieur : hors tout, vantail, cote de passage et pourtours,
 * puis coupe du cochonnet et de la feuillure. Même langage que le schéma historique (butées, flèches, étiquettes).
 */
export function SchemaCote({ c, cotes }: { c: ConfigPorte; cotes: Cotes }) {
  const ech = 300 / Math.max(2400, cotes.HHT || 2100);
  const W = (cotes.LHT || 1000) * ech;
  const H = (cotes.HHT || 2140) * ech;
  const lp = (cotes.LP || 900) * ech;
  const hp = (cotes.HP || 2100) * ech;
  const x0 = 70, y0 = 30;
  const droite = c.main === "droite";
  const xv = x0 + (droite ? cotes.PCS : cotes.PCP) * ech;
  const yv = y0 + H - hp;
  const largeur = W + 200;
  const hauteur = H + 130;

  return (
    <svg viewBox={`0 0 ${largeur} ${hauteur}`} className="mx-auto w-full max-w-96" role="img" aria-label="Schéma technique coté">
      <defs>
        <marker id="cote-f" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 1 8 4 0 7z" fill="var(--text-2)" />
        </marker>
      </defs>
      <rect x={x0} y={y0} width={W} height={H} fill="var(--text)" opacity={0.85} rx={2} />
      <rect x={xv} y={yv} width={lp} height={hp} fill="var(--surface)" stroke="var(--line-strong)" />
      {[0.1, 0.5, 0.88].map((p) => (
        <rect key={p} x={droite ? xv + lp - 2 : xv - 3} y={yv + hp * p - 6} width={5} height={12} rx={2} fill="var(--text-2)" />
      ))}
      <circle cx={droite ? xv + 10 : xv + lp - 10} cy={y0 + H - 1050 * ech} r={3} fill="var(--text)" />

      {/* Largeur hors tout */}
      <Cote x1={x0} y1={y0 + H + 28} x2={x0 + W} y2={y0 + H + 28} texte={`Hors tout ${f(cotes.LHT)}`} />
      {/* Largeur vantail */}
      <Cote x1={xv} y1={y0 + H + 62} x2={xv + lp} y2={y0 + H + 62} texte={`Vantail ${f(cotes.LP)}`} />
      {/* Passage */}
      <Cote x1={xv + (lp - (cotes.CP || 0) * ech) / 2} y1={y0 + H + 96} x2={xv + (lp + (cotes.CP || 0) * ech) / 2} y2={y0 + H + 96} texte={`Passage ${f(cotes.CP)}`} />
      {/* Hauteurs */}
      <Cote x1={x0 - 26} y1={y0} x2={x0 - 26} y2={y0 + H} texte={f(cotes.HHT)} vertical />
      <Cote x1={x0 + W + 30} y1={yv} x2={x0 + W + 30} y2={y0 + H} texte={f(cotes.HP)} vertical />

      <g fontSize="10" fill="var(--text-2)">
        <text x={x0 + W + 56} y={y0 + 14}>Pourtours</text>
        <text x={x0 + W + 56} y={y0 + 30}>serrure {f(cotes.PCS)}</text>
        <text x={x0 + W + 56} y={y0 + 44}>paumelles {f(cotes.PCP)}</text>
        <text x={x0 + W + 56} y={y0 + 58}>haut {f(cotes.PPH)}</text>
        <text x={x0 + W + 56} y={y0 + 82}>Feuillure {f(cotes.F)}</text>
        <text x={x0 + W + 56} y={y0 + 96}>Cochonnet {f(cotes.C)}</text>
        <text x={x0 + W + 56} y={y0 + 110}>H. cochonnet {f(cotes.HC)}</text>
      </g>
    </svg>
  );
}

function Cote({ x1, y1, x2, y2, texte, vertical = false }: { x1: number; y1: number; x2: number; y2: number; texte: string; vertical?: boolean }) {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--text-2)" strokeWidth={1} markerStart="url(#cote-f)" markerEnd="url(#cote-f)" />
      <g transform={vertical ? `rotate(-90 ${mx} ${my})` : undefined}>
        <rect x={mx - texte.length * 3.1 - 6} y={my - 8} width={texte.length * 6.2 + 12} height={16} rx={3} fill="var(--surface)" />
        <text x={mx} y={my + 3.5} textAnchor="middle" fontSize="10" fontWeight={600} fill="var(--text)">
          {texte}
        </text>
      </g>
    </g>
  );
}
