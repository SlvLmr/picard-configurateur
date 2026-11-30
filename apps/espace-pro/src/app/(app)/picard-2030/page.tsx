import type { Metadata } from "next";
import { PagePicard2030 } from "@/components/picard2030/page-picard2030";
import { PLAN_PICARD_2030 } from "@/lib/picard2030/donnees";

export const metadata: Metadata = { title: "Picard 2030" };

export default function Page() {
  return <PagePicard2030 plan={PLAN_PICARD_2030} />;
}
