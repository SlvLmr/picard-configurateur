import type { Metadata } from "next";
import { CommandeSerrures } from "@/components/commandes/commande-serrures";

export const metadata: Metadata = { title: "Commande serrures" };

export default function Page() {
  return <CommandeSerrures />;
}
