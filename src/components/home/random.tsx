"use client";
import { Shuffle } from "lucide-react";
import { useRouter } from "next/navigation";

export function RandomButton() {
  const router = useRouter();
  return (
    <button
      className="button outline"
      onClick={async () => {
        const { catalog } = await import("@/lib/catalog");
        const species = catalog.filter((p) => p.isDefault);
        const p = species[Math.floor(Math.random() * species.length)];
        router.push("/pokemon/" + p.slug);
      }}
    >
      <Shuffle size={16} /> Discover a random Pokémon
    </button>
  );
}
