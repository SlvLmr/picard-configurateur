"use client";

import { useMemo, useState } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { Segmented } from "@/components/ui/segmented";
import type { Plan } from "@/lib/picard2030/calculs";
import { FournisseurBulle, dateCourte } from "./outils";
import { VueAgenda } from "./vue-agenda";
import { VueEnsemble } from "./vue-ensemble";
import { VueGantt } from "./vue-gantt";

type Vue = "ensemble" | "agenda" | "gantt";

/** Picard 2030 : le plan stratégique en lecture seule, en trois vues. */
export function PagePicard2030({ plan }: { plan: Plan }) {
  const [vue, setVue] = useState<Vue>("ensemble");
  const auj = useMemo(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12);
  }, []);
  const [a, m, j] = plan.majLe.split("-").map(Number);
  return (
    <FournisseurBulle>
      <PageHeader
        title="Picard 2030"
        description={`Le plan stratégique de l’entreprise : ambitions, chantiers et échéances, suivis au fil de l’eau. Mise à jour du ${dateCourte(new Date(a, m - 1, j))}.`}
        actions={
          <Segmented<Vue>
            label="Vue"
            value={vue}
            onChange={setVue}
            options={[{ value: "ensemble", label: "Vue d’ensemble" }, { value: "agenda", label: "Agenda" }, { value: "gantt", label: "Gantt" }]}
          />
        }
      />
      {vue === "ensemble" ? <VueEnsemble plan={plan} auj={auj} /> : vue === "agenda" ? <VueAgenda plan={plan} auj={auj} /> : <VueGantt plan={plan} auj={auj} />}
    </FournisseurBulle>
  );
}
