/**
 * Évaluateur d'expressions arithmétiques pour les formules de cotes stockées avec la gamme.
 * Grammaire volontairement réduite, sans accès au code :
 *   nombres, variables, + - * /, parenthèses, comparaisons (< <= > >= ==), ternaire a ? b : c,
 *   fonctions min(a, b, …) et max(a, b, …). Le séparateur décimal accepté est le point ou la virgule.
 */

type Jeton = { t: "nb"; v: number } | { t: "id"; v: string } | { t: "op"; v: string };

function decouper(source: string): Jeton[] {
  const jetons: Jeton[] = [];
  let i = 0;
  while (i < source.length) {
    const c = source[i];
    if (/\s/.test(c)) {
      i++;
    } else if (/[0-9]/.test(c)) {
      let j = i;
      while (j < source.length && /[0-9.,]/.test(source[j]) && !(source[j] === "," && !/[0-9]/.test(source[j + 1] ?? ""))) j++;
      jetons.push({ t: "nb", v: Number(source.slice(i, j).replace(",", ".")) });
      i = j;
    } else if (/[A-Za-z_]/.test(c)) {
      let j = i;
      while (j < source.length && /[A-Za-z0-9_]/.test(source[j])) j++;
      jetons.push({ t: "id", v: source.slice(i, j) });
      i = j;
    } else {
      const deux = source.slice(i, i + 2);
      if (["<=", ">=", "=="].includes(deux)) {
        jetons.push({ t: "op", v: deux });
        i += 2;
      } else if ("+-*/()?:<>,".includes(c)) {
        jetons.push({ t: "op", v: c });
        i++;
      } else {
        throw new Error(`Caractère inattendu « ${c} »`);
      }
    }
  }
  return jetons;
}

export function evaluer(source: string, variables: Record<string, number>): number {
  const jetons = decouper(source);
  let p = 0;
  const voir = () => jetons[p];
  const est = (op: string) => voir()?.t === "op" && voir()?.v === op;
  const attendre = (op: string) => {
    if (!est(op)) throw new Error(`« ${op} » attendu`);
    p++;
  };

  const ternaire = (): number => {
    const condition = comparaison();
    if (est("?")) {
      p++;
      const oui = ternaire();
      attendre(":");
      const non = ternaire();
      return condition ? oui : non;
    }
    return condition;
  };
  const comparaison = (): number => {
    let g = somme();
    while (voir()?.t === "op" && ["<", "<=", ">", ">=", "=="].includes(voir()!.v as string)) {
      const op = (jetons[p++] as { v: string }).v;
      const d = somme();
      g = op === "<" ? +(g < d) : op === "<=" ? +(g <= d) : op === ">" ? +(g > d) : op === ">=" ? +(g >= d) : +(g === d);
    }
    return g;
  };
  const somme = (): number => {
    let g = produit();
    while (est("+") || est("-")) {
      const op = (jetons[p++] as { v: string }).v;
      const d = produit();
      g = op === "+" ? g + d : g - d;
    }
    return g;
  };
  const produit = (): number => {
    let g = unaire();
    while (est("*") || est("/")) {
      const op = (jetons[p++] as { v: string }).v;
      const d = unaire();
      g = op === "*" ? g * d : g / d;
    }
    return g;
  };
  const unaire = (): number => {
    if (est("-")) {
      p++;
      return -unaire();
    }
    return primaire();
  };
  const primaire = (): number => {
    const j = jetons[p++];
    if (!j) throw new Error("Expression incomplète");
    if (j.t === "nb") return j.v;
    if (j.t === "op" && j.v === "(") {
      const v = ternaire();
      attendre(")");
      return v;
    }
    if (j.t === "id") {
      if (est("(")) {
        p++;
        const args: number[] = [ternaire()];
        while (est(",")) {
          p++;
          args.push(ternaire());
        }
        attendre(")");
        if (j.v === "min") return Math.min(...args);
        if (j.v === "max") return Math.max(...args);
        throw new Error(`Fonction inconnue « ${j.v} »`);
      }
      return variables[j.v] ?? 0;
    }
    throw new Error("Expression invalide");
  };

  const resultat = ternaire();
  if (p < jetons.length) throw new Error("Expression invalide");
  return resultat;
}

/** Évalue une formule sans jamais lever d'erreur : NaN si elle est invalide. */
export function evaluerSur(source: string | undefined, variables: Record<string, number>): number {
  if (!source) return Number.NaN;
  try {
    return evaluer(source, variables);
  } catch {
    return Number.NaN;
  }
}
