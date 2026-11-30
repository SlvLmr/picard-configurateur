import type { Metadata } from "next";
import { PilotageSav } from "@/components/sav-management/pilotage-sav";

export const metadata: Metadata = { title: "SAV management" };

export default function Page() {
  return <PilotageSav />;
}
