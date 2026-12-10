import Link from "next/link";
import { ArrowUpRight, Map } from "lucide-react";
import { PageIntro } from "@/components/ui/sections";
import { GenerationCard } from "@/components/home/generation-card";
import { catalog, generations, byId, starterIds } from "@/lib/catalog";
export const metadata = {
  title: "Generations",
  alternates: { canonical: "/generations" },
};
export default function Page() {
  return (
    <div className="shell interior">
      <PageIntro
        label="Regional index"
        title="Generations"
        description="Travel through the regions and meet the Pokémon introduced in each generation."
        icon={Map}
      />
      <div className="timeline">
        {generations.map((g) => {
          const species = catalog.filter(
            (p) => p.isDefault && p.generation === g.id,
          );
          const legendary = species.filter((p) => p.rarity === 1),
            mythical = species.filter((p) => p.rarity === 2);
          return (
            <section className="timeline-entry" key={g.id}>
              <GenerationCard generation={g} />
              <div>
                <h2>
                  {g.name} · {g.region}
                </h2>
                <p>{g.count} introduced Pokémon species</p>
                <p>
                  <strong>First-partner Pokémon</strong>{" "}
                  {(starterIds[g.id - 1] || [])
                    .map((id) => byId.get(id)?.name)
                    .filter(Boolean)
                    .join(", ")}
                </p>
                {(
                  [
                    ["Legendary", legendary],
                    ["Mythical", mythical],
                  ] as const
                ).map(([label, items]) =>
                  items.length ? (
                    <details key={label}>
                      <summary>
                        {label} Pokémon ({items.length})
                      </summary>
                      <div className="form-grid">
                        {items.map((p) => (
                          <Link
                            className="form-chip"
                            key={p.slug}
                            href={"/pokemon/" + p.slug}
                          >
                            {p.name}
                          </Link>
                        ))}
                      </div>
                    </details>
                  ) : null,
                )}
                <Link className="text-link" href={"/pokedex?gen=" + g.id}>
                  Explore {g.region} <ArrowUpRight size={15} />
                </Link>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
