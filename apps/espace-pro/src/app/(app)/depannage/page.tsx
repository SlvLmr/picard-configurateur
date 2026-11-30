import type { Metadata } from "next";
import { Depannage } from "@/components/depannage/depannage";

export const metadata: Metadata = { title: "Dépannage" };

export default function Page() {
  return <Depannage />;
}
