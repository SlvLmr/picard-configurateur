"use client";

import { useState } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { Segmented } from "@/components/ui/segmented";
import { CoteParticulier } from "./cote-particulier";
import { SuiviReseau } from "./suivi-reseau";
import { Urgences } from "./urgences";

type Onglet = "urgences" | "reseau" | "particulier";

/**
 * Dépannage d'urgence : le particulier envoie une demande en ligne (porte claquée, effraction…),
 * les installateurs d'astreinte du secteur l'acceptent ou la refusent, Picard suit le réseau en direct.
 */
export function Depannage() {
  const [onglet, setOnglet] = useState<Onglet>("urgences");
  return (
    <>
      <PageHeader
        title="Dépannage"
        description="Porte claquée, effraction, clé cassée : le particulier envoie sa demande en ligne et l’installateur d’astreinte le plus proche l’accepte en un clic."
        actions={
          <Segmented
            label="Vue"
            value={onglet}
            onChange={setOnglet}
            options={[
              { value: "urgences", label: "Urgences" },
              { value: "reseau", label: "Suivi réseau" },
              { value: "particulier", label: "Côté particulier" },
            ]}
          />
        }
      />
      {onglet === "urgences" ? <Urgences /> : onglet === "reseau" ? <SuiviReseau /> : <CoteParticulier />}
    </>
  );
}
