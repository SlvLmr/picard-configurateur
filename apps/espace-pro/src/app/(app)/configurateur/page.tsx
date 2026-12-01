import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ConfigurateurPorte, type ContexteConfigurateur } from "@/components/configurateur/porte/configurateur-porte";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { activiteDuCompte } from "@/lib/configurateur/moteur/moteur";
import { gammeConfigurateur } from "@/lib/data/configurateur";
import { profilCourant } from "@/lib/data/session";
import { supabaseServeur } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Configurateur" };

const UUID = /^[0-9a-f-]{36}$/i;

export default async function Page({ searchParams }: { searchParams: { lead?: string } }) {
  const profil = await profilCourant();
  if (!profil) redirect("/connexion");
  const supabase = supabaseServeur();

  const [gamme, compte] = await Promise.all([
    gammeConfigurateur(),
    profil.compteId ? supabase.from("ep_comptes").select("type").eq("id", profil.compteId).maybeSingle() : Promise.resolve({ data: null }),
  ]);

  if (!gamme) {
    return (
      <>
        <PageHeader editable={false} title="Configurateur" />
        <EmptyState title="Gamme indisponible">Les données techniques de la gamme ne sont pas encore chargées, ou votre profil n’y a pas accès.</EmptyState>
      </>
    );
  }

  // Pré-remplissage depuis un lead : la référence chantier reprend le client et la ville
  const contexte: ContexteConfigurateur = {};
  const idLead = typeof searchParams.lead === "string" && UUID.test(searchParams.lead) ? searchParams.lead : null;
  if (idLead) {
    const { data } = await supabase.from("ep_leads").select("id, reference, ville").eq("id", idLead).maybeSingle();
    if (data) {
      const { data: coords } = await supabase.rpc("ep_leads_coordonnees", { p_ids: [data.id] });
      const contact = ((coords ?? []) as { contact_nom: string | null }[])[0]?.contact_nom ?? "Client";
      contexte.lead = { id: data.id, reference: data.reference };
      contexte.reference = `${contact}${data.ville ? `, ${data.ville}` : ""}`;
      contexte.clientFinal = contact;
    }
  }

  const typeCompte = (compte.data as { type: string } | null)?.type ?? null;
  return <ConfigurateurPorte gamme={gamme} activite={activiteDuCompte(typeCompte)} contexte={contexte} />;
}
