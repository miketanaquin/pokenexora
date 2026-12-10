"use client";
import Link from "next/link";
import type { PokemonEntry } from "@/lib/catalog";
import { ArrowUpRight, Heart, Plus, Scale } from "lucide-react";
import { dexNumber, tint } from "@/lib/presentation";
import { useArchive } from "@/lib/store";
import { Artwork, Types } from "./visuals";
export function FavoriteButton({ slug, name }: { slug: string; name: string }) {
  const active = useArchive((s) => s.favorites.includes(slug));
  const favorite = useArchive((s) => s.favorite);
  return (
    <button
      type="button"
      className="icon-button favorite"
      aria-label={
        (active ? "Remove " : "Save ") +
        name +
        (active ? " from favorites" : " to favorites")
      }
      aria-pressed={active}
      onClick={() => favorite(slug)}
    >
      <Heart size={17} fill={active ? "currentColor" : "none"} />
    </button>
  );
}
export function EntryActions({ entry }: { entry: PokemonEntry }) {
  const team = useArchive((s) => s.team.members);
  const compare = useArchive((s) => s.comparison);
  const add = useArchive((s) => s.add);
  const toCompare = useArchive((s) => s.compare);
  const added = team.includes(entry.slug);
  const compared = compare.includes(entry.slug);
  return (
    <div className="action-row">
      <button
        className="button quiet"
        onClick={() => add(entry.slug)}
        disabled={added || team.length >= 6}
      >
        <Plus size={16} />
        {added ? "In team" : team.length >= 6 ? "Team full" : "Add to team"}
      </button>
      {compared ? (
        <Link
          className="button quiet"
          href={"/compare?pokemon=" + compare.join(",")}
        >
          <Scale size={16} />
          Compare
        </Link>
      ) : (
        <button
          className="button quiet"
          onClick={() => toCompare(entry.slug)}
          disabled={compare.length >= 3}
        >
          <Scale size={16} />
          {compare.length >= 3 ? "Compare full" : "Add to compare"}
        </button>
      )}
    </div>
  );
}
export function PokemonCard({
  entry,
  actions = false,
}: {
  entry: PokemonEntry;
  actions?: boolean;
}) {
  return (
    <article className="pokemon-card" style={tint(entry.types[0])}>
      <Link
        className="pokemon-card-link"
        href={"/pokemon/" + entry.slug}
        prefetch={false}
      >
        <span className="card-number">{dexNumber(entry.species)}</span>
        <div className="card-visual" aria-hidden="true">
          <span aria-hidden="true">
            {String(entry.species).padStart(3, "0")}
          </span>
          <div className="card-art">
            <Artwork id={entry.id} name={entry.name} />
          </div>
        </div>
        <div className="card-copy">
          <h3>{entry.name}</h3>
          <Types types={entry.types} />
          <ArrowUpRight className="card-arrow" size={17} aria-hidden="true" />
        </div>
      </Link>
      <FavoriteButton slug={entry.slug} name={entry.name} />
      {actions && <EntryActions entry={entry} />}
    </article>
  );
}
