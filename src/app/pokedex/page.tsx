import { Suspense } from "react";
import { ScanLine } from "lucide-react";
import { Explorer } from "@/features/explorer";
import { PageIntro } from "@/components/ui/sections";
export const metadata = {
  title: "Pokédex",
  alternates: { canonical: "/pokedex" },
};
export default function Page() {
  return (
    <div className="shell interior">
      <PageIntro
        label="National Pokédex"
        title="Pokédex"
        description="Search the archive by name, number, type, or generation."
        icon={ScanLine}
      />
      <Suspense fallback={<p role="status">Loading the Pokédex…</p>}>
        <Explorer />
      </Suspense>
    </div>
  );
}
