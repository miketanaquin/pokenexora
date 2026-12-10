import { Suspense } from "react";
import { Heart } from "lucide-react";
import { Explorer } from "@/features/explorer";
import { PageIntro } from "@/components/ui/sections";
export const metadata = {
  title: "Favorites",
  alternates: { canonical: "/favorites" },
};
export default function Page() {
  return (
    <div className="shell interior">
      <PageIntro
        label="Your collection"
        title="Favorites"
        description="Revisit your saved Pokémon or send them to comparison and team building."
        icon={Heart}
      />
      <Suspense fallback={<p role="status">Loading favorites…</p>}>
        <Explorer favoritesOnly />
      </Suspense>
    </div>
  );
}
