import { pretty, statNames, types, type PokemonType } from "./presentation.ts";
export * from "./presentation.ts";
import data from "../data/catalog.json" with { type: "json" };
type Entry = [
  number,
  string,
  string,
  number,
  number,
  PokemonType[],
  number[],
  number,
  boolean,
  number,
  number,
  number | null,
];
export type PokemonEntry = {
  id: number;
  slug: string;
  name: string;
  species: number;
  generation: number;
  types: PokemonType[];
  stats: number[];
  rarity: number;
  isDefault: boolean;
  height: number;
  weight: number;
  experience: number | null;
};
export const catalog = (data.items as unknown as Entry[]).map(
  ([
    id,
    slug,
    label,
    species,
    generation,
    types,
    stats,
    rarity,
    isDefault,
    height,
    weight,
    experience,
  ]): PokemonEntry => ({
    id,
    slug,
    name: label || pretty(slug),
    species,
    generation,
    types,
    stats,
    rarity,
    isDefault,
    height,
    weight,
    experience,
  }),
);
export const bySlug = new Map(catalog.map((p) => [p.slug, p]));
export const byId = new Map(catalog.map((p) => [p.id, p]));
export const bySpecies = new Map(
  catalog.filter((p) => p.isDefault).map((p) => [p.species, p]),
);
export const generations = (data.generations as [number, string, string][]).map(
  ([id, name, region]) => ({
    id,
    name,
    region,
    count: catalog.filter((p) => p.isDefault && p.generation === id).length,
  }),
);
export const counts = data.counts;
export const chart = data.chart as Record<
  PokemonType,
  Record<PokemonType, number>
>;
export const starterIds = [
  [1, 4, 7],
  [152, 155, 158],
  [252, 255, 258],
  [387, 390, 393],
  [495, 498, 501],
  [650, 653, 656],
  [722, 725, 728],
  [810, 813, 816],
  [906, 909, 912],
];
export const total = (stats: number[]) => stats.reduce((a, b) => a + b, 0);
export function effectiveness(defenders: PokemonType[]) {
  return Object.fromEntries(
    types.map((a) => [
      a,
      defenders.reduce((damage, d) => damage * chart[a][d], 1),
    ]),
  ) as Record<PokemonType, number>;
}
export function resolveEntries(value: string, limit: number) {
  return [...new Set(value.split(",").map((s) => s.trim().toLowerCase()))]
    .filter((s) => bySlug.has(s))
    .slice(0, limit);
}
export function matches(p: PokemonEntry, input: string) {
  const query = input.trim().toLowerCase().replace(/^#/, "");
  if (!query) return true;
  return /^\d+$/.test(query)
    ? p.id === Number(query) || p.species === Number(query)
    : query
        .split(/[\s-]+/)
        .every(
          (word) =>
            p.name.toLowerCase().includes(word) || p.slug.includes(word),
        );
}
export type Filters = {
  query: string;
  type: string;
  generation: string;
  sort: string;
  favorites?: string[];
  forms?: boolean;
};
export function filterCatalog(f: Filters) {
  const results = catalog.filter(
    (p) =>
      (f.forms || p.isDefault || f.favorites?.includes(p.slug)) &&
      matches(p, f.query) &&
      (!f.type || p.types.includes(f.type as PokemonType)) &&
      (!f.generation || p.generation === Number(f.generation)) &&
      (!f.favorites || f.favorites.includes(p.slug)),
  );
  const idx = statNames.findIndex((_, i) => f.sort === "stat-" + i);
  return results.sort((a, b) =>
    f.sort === "name"
      ? a.name.localeCompare(b.name)
      : f.sort === "total"
        ? total(b.stats) - total(a.stats) || a.id - b.id
        : idx >= 0
          ? (b.stats[idx] ?? 0) - (a.stats[idx] ?? 0) || a.id - b.id
          : a.id - b.id,
  );
}
