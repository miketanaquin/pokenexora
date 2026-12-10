import Link from "next/link";
import {
  ArrowUpRight,
  Box,
  Compass,
  Dna,
  Layers,
  Map,
  ShieldPlus,
} from "lucide-react";
import { Hero } from "@/components/home/hero";
import { GenerationCard } from "@/components/home/generation-card";
import { RandomButton } from "@/components/home/random";
import { PokemonCard } from "@/components/pokemon/card";
import { Artwork, TypeIcon, Types } from "@/components/pokemon/visuals";
import { SectionHeading } from "@/components/ui/sections";
import { byId, counts, generations, pretty, tint, types } from "@/lib/catalog";
import { descriptions } from "@/lib/descriptions";
export const metadata = { alternates: { canonical: "/" } };
export default function Home() {
  const slides = [6, 150, 384, 25].flatMap((id) => {
    const entry = byId.get(id);
    return entry
      ? [
          {
            entry,
            description: descriptions[id],
            region:
              generations.find((g) => g.id === entry.generation)?.region || "",
          },
        ]
      : [];
  });
  const legendary = byId.get(150);
  const metrics = [
    [counts.species, "Pokémon species", Box],
    [counts.generations, "Generations", Layers],
    [counts.types, "Battle types", Dna],
    [counts.regions, "Regions", Map],
  ] as const;
  return (
    <>
      <Hero slides={slides} />
      <div className="stats-strip">
        <div className="shell stats-inner w">
          {metrics.map(([count, label, Icon]) => (
            <div key={label}>
              <Icon size={22} strokeWidth={1.55} />
              <div>
                <strong>{count.toLocaleString("en-US")}</strong>
                <span>{label}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="shell home-sections">
        <section id="featured">
          <SectionHeading
            label="The archive"
            title="Featured Pokémon"
            href="/pokedex"
            action="View Pokédex"
          />
          <div className="card-grid">
            {[25, 94, 448, 149].map((id) => {
              const p = byId.get(id);
              return p ? <PokemonCard key={id} entry={p} /> : null;
            })}
          </div>
        </section>
        <section>
          <SectionHeading
            label="Type explorer"
            title="Explore by type"
            href="/types"
            action="Type matchups"
          />
          <div className="type-grid">
            {types.map((type) => (
              <Link
                key={type}
                href={"/pokedex?type=" + type}
                style={tint(type)}
              >
                <TypeIcon type={type} />
                <span>{pretty(type)}</span>
                <ArrowUpRight size={13} />
              </Link>
            ))}
          </div>
        </section>
        <section>
          <SectionHeading
            label="Regional index"
            title="Explore generations"
            href="/generations"
            action="All generations"
          />
          <div className="generation-grid">
            {generations.slice(0, 3).map((g) => (
              <GenerationCard key={g.id} generation={g} />
            ))}
          </div>
        </section>
        {legendary && (
          <section className="spotlight" style={tint("psychic")}>
            <div>
              <p className="eyebrow section-label">
                <span /> Legendary spotlight
              </p>
              <h2>
                {legendary.name}
                <b>.</b>
              </h2>
              <Types types={legendary.types} />
              <p>{descriptions[150]}</p>
              <Link className="button outline" href="/pokemon/mewtwo">
                View Mewtwo <ArrowUpRight size={16} />
              </Link>
            </div>
            <div className="spotlight-art">
              <Artwork id={150} name="Mewtwo" />
            </div>
          </section>
        )}
        <div className="promo-grid">
          <section>
            <Compass size={24} />
            <h2>See what you find.</h2>
            <RandomButton />
          </section>
          <section>
            <ShieldPlus size={24} />
            <h2>Build your team.</h2>
            <Link className="button primary" href="/team-builder">
              Open Team Builder <ArrowUpRight size={16} />
            </Link>
          </section>
        </div>
      </div>
    </>
  );
}
