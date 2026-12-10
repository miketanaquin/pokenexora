export type Resource = { name: string; url: string };
export type Localized = { language: Resource };
type Flavor = Localized & { flavor_text: string };
export type TypeResource = {
  name: string;
  damage_relations: Record<
    `${"double" | "half" | "no"}_damage_${"from" | "to"}`,
    Resource[]
  >;
};
export type Species = {
  id: number;
  genera: (Localized & { genus: string })[];
  flavor_text_entries: Flavor[];
  evolution_chain: { url: string } | null;
  capture_rate: number;
  base_happiness: number | null;
  gender_rate: number;
  habitat: Resource | null;
  egg_groups: Resource[];
  growth_rate: Resource;
  is_legendary: boolean;
  is_mythical: boolean;
  varieties: { is_default: boolean; pokemon: Resource }[];
};
export type Pokemon = {
  id: number;
  name: string;
  height: number;
  weight: number;
  base_experience: number | null;
  species: Resource;
  types: { slot: number; type: Resource }[];
  forms: Resource[];
  abilities: { ability: Resource; is_hidden: boolean }[];
  sprites: {
    front_default: string | null;
    other?: {
      "official-artwork"?: {
        front_default: string | null;
        front_shiny: string | null;
      };
    };
  };
  cries?: { latest: string | null; legacy: string | null };
  moves: {
    move: Resource;
    version_group_details: {
      level_learned_at: number;
      move_learn_method: Resource;
      version_group: Resource;
    }[];
  }[];
};
export type PokemonForm = {
  name: string;
  form_name: string;
  form_names: (Localized & { name: string })[];
  sprites: { front_default: string | null; front_shiny: string | null };
};
export type EvolutionRequirement = {
  trigger: Resource;
  item: Resource | null;
  held_item: Resource | null;
  known_move: Resource | null;
  known_move_type: Resource | null;
  location: Resource | null;
  min_level: number | null;
  min_happiness: number | null;
  min_affection: number | null;
  min_beauty: number | null;
  time_of_day: string;
  relative_physical_stats: number | null;
  gender: number | null;
  needs_overworld_rain: boolean;
  turn_upside_down: boolean;
  party_species: Resource | null;
  party_type: Resource | null;
  trade_species: Resource | null;
};
export type EvolutionNode = {
  species: Resource;
  evolution_details: EvolutionRequirement[];
  evolves_to: EvolutionNode[];
};
export type Evolution = { chain: EvolutionNode };
export type Ability = {
  effect_entries: (Localized & { short_effect: string })[];
  flavor_text_entries: Flavor[];
};
export type Move = {
  type: Resource;
  damage_class: Resource;
  power: number | null;
  accuracy: number | null;
  pp: number | null;
};
export class ApiError extends Error {
  readonly status: number;
  constructor(status: number, path: string) {
    super("PokéAPI returned " + status + " for " + path);
    this.status = status;
  }
}
const root = "https://pokeapi.co/api/v2/";
export async function api<T>(path: string, signal?: AbortSignal): Promise<T> {
  const url = path.startsWith(root)
    ? path
    : root + path.replace(/^\//, "").replace(/\/$/, "") + "/";
  const timeout = AbortSignal.timeout(9500);
  const response = await fetch(url, {
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    next: { revalidate: 86400 },
  });
  if (!response.ok) throw new ApiError(response.status, path);
  return response.json() as Promise<T>;
}
export const english = <T extends Localized>(items: T[]) =>
  items.findLast((row) => row.language.name === "en");
export const clean = (value: string) => value.replace(/\s+/g, " ").trim();
export function evolutionStages(
  node: EvolutionNode,
  depth = 0,
): { node: EvolutionNode; depth: number }[] {
  return [
    { node, depth },
    ...node.evolves_to.flatMap((child) => evolutionStages(child, depth + 1)),
  ];
}
