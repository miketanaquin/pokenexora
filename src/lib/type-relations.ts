import type { TypeResource } from "./api";
import { types, type PokemonType } from "./presentation";

export function damageMap(resource: TypeResource, direction: "from" | "to") {
  const relations = resource.damage_relations;
  const sets = (
    [
      [relations[`no_damage_${direction}`], 0],
      [relations[`half_damage_${direction}`], 0.5],
      [relations[`double_damage_${direction}`], 2],
    ] as const
  ).flatMap(([list, value]) => list.map(({ name }) => [name, value] as const));
  const overrides = new Map<string, number>(sets);
  return Object.fromEntries(
    types.map((type) => [type, overrides.get(type) ?? 1]),
  ) as Record<PokemonType, number>;
}
