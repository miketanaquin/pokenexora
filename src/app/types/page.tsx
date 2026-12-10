import { Dna } from "lucide-react";
import { PageIntro } from "@/components/ui/sections";
import { TypeExplorer } from "@/features/type-explorer";
export const metadata = {
  title: "Type Explorer",
  alternates: { canonical: "/types" },
};
export default function Page() {
  return (
    <div className="shell interior type-page">
      <PageIntro
        label="Battle research"
        title="Type Explorer"
        description="Explore all 18 battle types, inspect matchups, and calculate dual-type defenses."
        icon={Dna}
      />
      <TypeExplorer />
    </div>
  );
}
