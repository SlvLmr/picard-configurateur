import "server-only";
import type { Gamme } from "@/lib/configurateur/moteur/types";
import { supabaseServeur } from "@/lib/supabase/server";

/** Gamme technique du configurateur, lue en base (lecture réservée aux utilisateurs du configurateur). */
export async function gammeConfigurateur(id = "diamant-10"): Promise<Gamme | null> {
  const { data } = await supabaseServeur().from("ep_cfg_gammes").select("donnees").eq("id", id).maybeSingle();
  return (data?.donnees as Gamme | undefined) ?? null;
}
