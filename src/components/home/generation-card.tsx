import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { byId, generations, starterIds } from "@/lib/catalog";
import { Artwork } from "@/components/pokemon/visuals";
const roman = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"];
export function GenerationCard({
  generation: g,
}: {
  generation: (typeof generations)[number];
}) {
  return (
    <Link className="generation-card" href={"/pokedex?gen=" + g.id}>
      <span className="eyebrow">Generation {roman[g.id - 1] || g.id}</span>
      <ArrowUpRight size={20} />
      <div className="generation-art">
        {(starterIds[g.id - 1] || []).map((id) => {
          const p = byId.get(id);
          return p ? (
            <div key={id}>
              <Artwork id={id} name={p.name} sizes="135px" />
            </div>
          ) : null;
        })}
      </div>
      <div className="generation-label">
        <h3>{g.region || g.name}</h3>
        <span>{g.count} species</span>
      </div>
    </Link>
  );
}
