import type { Metadata } from "next";
import { ChevronLeft } from "lucide-react";
import { AssistanceTechnique } from "@/components/sav/assistance/assistance-technique";
import { ButtonLink } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";

export const metadata: Metadata = { title: "Assistance technique" };

export default function Page() {
  return (
    <>
      <PageHeader
        editable={false}
        title="Assistance technique"
        description="Diagnostiquez une panne en quelques questions. Si elle persiste, le service technique Picard prend le relais."
        actions={
          <ButtonLink href="/sav" variant="ghost">
            <ChevronLeft aria-hidden />
            Retour au SAV
          </ButtonLink>
        }
      />
      <AssistanceTechnique />
    </>
  );
}
