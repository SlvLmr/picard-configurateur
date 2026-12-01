import type { Panneau } from "@/lib/configurateur/moteur/types";

/** Nombre pseudo-aléatoire stable, tiré du code du décor : un même décor se dessine toujours pareil. */
function hache(texte: string) {
  let h = 2166136261;
  for (let i = 0; i < texte.length; i++) h = Math.imul(h ^ texte.charCodeAt(i), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

function nuance(hex: string, delta: number) {
  const n = parseInt(hex.replace("#", ""), 16);
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v + delta * 255)));
  const r = c((n >> 16) & 255), g = c((n >> 8) & 255), b = c(n & 255);
  return `rgb(${r} ${g} ${b})`;
}
const estGris = (hex: string) => {
  const n = parseInt(hex.replace("#", ""), 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return Math.max(r, g, b) - Math.min(r, g, b) < 14;
};

function Veinage({ x, y, w, h, teinte, alea, densite = 1 }: { x: number; y: number; w: number; h: number; teinte: string; alea: () => number; densite?: number }) {
  const n = Math.round((w / 18) * densite);
  return (
    <g opacity={0.9}>
      {Array.from({ length: n }, (_, i) => {
        const x0 = x + (i + alea() * 0.8) * (w / n);
        const a = 1.5 + alea() * 4;
        const pas = h / 9;
        let d = `M${x0} ${y}`;
        for (let k = 1; k <= 9; k++) d += ` Q${x0 + (k % 2 ? a : -a)} ${y + pas * (k - 0.5)} ${x0 + (alea() - 0.5) * 4} ${y + pas * k}`;
        return <path key={i} d={d} fill="none" stroke={nuance(teinte, alea() > 0.5 ? -0.09 : 0.06)} strokeWidth={1 + alea() * 2.4} opacity={0.35 + alea() * 0.4} />;
      })}
    </g>
  );
}

function Moulure({ x, y, w, h, teinte, cintre = false }: { x: number; y: number; w: number; h: number; teinte: string; cintre?: boolean }) {
  const r = Math.min(w / 2, 90);
  const d = cintre
    ? `M${x} ${y + h} V${y + r} A${w / 2} ${r} 0 0 1 ${x + w} ${y + r} V${y + h} Z`
    : `M${x} ${y} H${x + w} V${y + h} H${x} Z`;
  return (
    <g>
      <path d={d} fill={nuance(teinte, 0.03)} stroke={nuance(teinte, -0.16)} strokeWidth={7} />
      <path d={d} fill="none" stroke="#ffffff" strokeOpacity={0.55} strokeWidth={3} transform="translate(-3 -3)" />
      {cintre ? null : <rect x={x + 22} y={y + 22} width={Math.max(0, w - 44)} height={Math.max(0, h - 44)} fill="none" stroke={nuance(teinte, -0.1)} strokeWidth={2} />}
    </g>
  );
}

/** Dessin générique d'un décor de panneau, par famille, en attendant les visuels réels. */
export function MotifPanneau({ x, y, w, h, panneau }: { x: number; y: number; w: number; h: number; panneau: Panneau | null }) {
  const teinte = panneau?.teinte ?? "#d8d2c6";
  const alea = hache(panneau?.code ?? "neutre");
  const fond = <rect x={x} y={y} width={w} height={h} fill={teinte} />;
  if (!panneau) return fond;

  switch (panneau.famille) {
    case "melamine":
      return (
        <g>
          {fond}
          <Veinage x={x} y={y} w={w} h={h} teinte={teinte} alea={alea} densite={estGris(teinte) ? 0.35 : 1} />
        </g>
      );
    case "estampe": {
      const variante = Math.floor(alea() * 3);
      const mx = w * 0.14;
      return (
        <g>
          {fond}
          {variante === 0 ? (
            <>
              <Moulure x={x + mx} y={y + h * 0.07} w={w - 2 * mx} h={h * 0.38} teinte={teinte} />
              <Moulure x={x + mx} y={y + h * 0.52} w={w - 2 * mx} h={h * 0.4} teinte={teinte} />
            </>
          ) : variante === 1 ? (
            <>
              <Moulure x={x + mx} y={y + h * 0.07} w={w - 2 * mx} h={h * 0.5} teinte={teinte} cintre />
              <Moulure x={x + mx} y={y + h * 0.63} w={w - 2 * mx} h={h * 0.29} teinte={teinte} />
            </>
          ) : (
            [0, 1, 2].map((i) => <Moulure key={i} x={x + mx} y={y + h * (0.06 + i * 0.3)} w={w - 2 * mx} h={h * 0.25} teinte={teinte} />)
          )}
        </g>
      );
    }
    case "haussmannien": {
      const cols = 2, rows = 3, m = w * 0.1, g = w * 0.06;
      const cw = (w - 2 * m - g) / cols, ch = (h - 2 * m - g * (rows - 1)) / rows;
      return (
        <g>
          {fond}
          <Veinage x={x} y={y} w={w} h={h} teinte={teinte} alea={alea} densite={0.7} />
          {Array.from({ length: rows * cols }, (_, i) => {
            const cx = x + m + (i % cols) * (cw + g), cy = y + m + Math.floor(i / cols) * (ch + g);
            return (
              <g key={i}>
                <rect x={cx} y={cy} width={cw} height={ch} fill={nuance(teinte, -0.05)} stroke={nuance(teinte, -0.2)} strokeWidth={6} />
                <rect x={cx + 14} y={cy + 14} width={cw - 28} height={ch - 28} fill={nuance(teinte, 0.03)} stroke="#ffffff" strokeOpacity={0.35} strokeWidth={3} />
              </g>
            );
          })}
        </g>
      );
    }
    case "contemporain": {
      const variante = Math.floor(alea() * 4);
      const n = 3 + Math.floor(alea() * 5);
      const rainure = (k: string, x1: number, y1: number, x2: number, y2: number) => (
        <g key={k}>
          <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={nuance(teinte, -0.22)} strokeWidth={6} />
          <line x1={x1 + 3} y1={y1 + 3} x2={x2 + 3} y2={y2 + 3} stroke="#ffffff" strokeOpacity={0.5} strokeWidth={2} />
        </g>
      );
      return (
        <g>
          {fond}
          {variante === 0 && Array.from({ length: n }, (_, i) => rainure(`h${i}`, x + w * 0.12, y + h * ((i + 1) / (n + 1)), x + w * 0.88, y + h * ((i + 1) / (n + 1))))}
          {variante === 1 && Array.from({ length: Math.min(n, 4) }, (_, i) => rainure(`v${i}`, x + w * ((i + 1) / (Math.min(n, 4) + 1)), y + h * 0.08, x + w * ((i + 1) / (Math.min(n, 4) + 1)), y + h * 0.92))}
          {variante === 2 && (
            <>
              <rect x={x + w * 0.28} y={y + h * 0.08} width={14} height={h * 0.84} fill="#c9ccd1" stroke="#8f949a" strokeWidth={2} />
              {rainure("a", x + w * 0.42, y + h * 0.35, x + w * 0.86, y + h * 0.35)}
              {rainure("b", x + w * 0.42, y + h * 0.65, x + w * 0.86, y + h * 0.65)}
            </>
          )}
          {variante === 3 &&
            [0, 1, 2, 3].map((i) => (
              <rect key={i} x={x + w * 0.3} y={y + h * (0.12 + i * 0.2)} width={w * 0.4} height={h * 0.12} fill="none" stroke={nuance(teinte, -0.2)} strokeWidth={6} />
            ))}
        </g>
      );
    }
    case "alu":
    case "acier":
      return (
        <g>
          <rect x={x} y={y} width={w} height={h} fill={teinte} />
          {estGris(teinte) ? null : <Veinage x={x} y={y} w={w} h={h} teinte={teinte} alea={alea} densite={0.6} />}
          <rect x={x} y={y} width={w} height={h} fill="url(#reflet-metal)" />
        </g>
      );
    case "pierre":
      return (
        <g>
          {fond}
          {Array.from({ length: 260 }, (_, i) => (
            <circle key={i} cx={x + alea() * w} cy={y + alea() * h} r={2 + alea() * 9} fill={nuance(teinte, (alea() - 0.5) * 0.25)} opacity={0.5} />
          ))}
        </g>
      );
    default:
      return fond;
  }
}
