import { Suspense } from "react";
import { Scale } from "lucide-react";
import { Comparison } from "@/features/comparison";
import { PageIntro } from "@/components/ui/sections";
export const metadata = {
  title: "Compare",
  alternates: { canonical: "/compare" },
};
export default function Page() {
  return (
    <div className="shell interior">
      <PageIntro
        label="Comparison lab"
        title="Compare Pokémon"
        description="Compare up to three Pokémon by stats, abilities, and defensive matchups."
        icon={Scale}
      />
      <Suspense fallback={<p role="status">Loading comparison…</p>}>
        <Comparison />
      </Suspense>
    </div>
  );
}
