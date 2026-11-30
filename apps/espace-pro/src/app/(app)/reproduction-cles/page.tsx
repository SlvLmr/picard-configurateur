import type { Metadata } from "next";
import { ReproductionCles } from "@/components/cles/reproduction-cles";

export const metadata: Metadata = { title: "Reproduction de clés" };

export default function Page() {
  return <ReproductionCles />;
}
