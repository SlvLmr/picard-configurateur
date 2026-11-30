import type { Metadata } from "next";
import { GestionOperations } from "@/components/gestion-operations/gestion-operations";

export const metadata: Metadata = { title: "Gestion opérations" };

export default function Page() {
  return <GestionOperations />;
}
