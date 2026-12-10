import { useQueries } from "@tanstack/react-query";
import { queryResource } from "@/lib/query";
import type { TypeResource } from "@/lib/api";
import { damageMap } from "@/lib/type-relations";
import { effectiveness, types, type PokemonType } from "@/lib/catalog";
import { TypeBadge } from "./visuals";
export const multipliers = [4, 2, 1, 0.5, 0.25, 0];
export const multiplication = (factor: number) =>
  factor === 0.5 ? "½×" : factor === 0.25 ? "¼×" : factor + "×";
export function Matchups({
  defenders,
  onlyNonNeutral = false,
  live = false,
}: {
  defenders: PokemonType[];
  onlyNonNeutral?: boolean;
  live?: boolean;
}) {
  const queries = useQueries({
    queries: live
      ? defenders.map((type) => ({
          queryKey: ["pokeapi", "type/" + type],
          queryFn: ({ signal }: { signal: AbortSignal }) =>
            queryResource<TypeResource>("type/" + type, signal),
        }))
      : [],
  });
  const relations = queries.flatMap((q) =>
    q.data ? [damageMap(q.data, "from")] : [],
  );
  const damage =
    live && relations.length === defenders.length && relations.length
      ? Object.fromEntries(
          types.map((type) => [
            type,
            relations.reduce((factor, relation) => factor * relation[type], 1),
          ]),
        )
      : effectiveness(defenders);
  return (
    <div className="matchups">
      {multipliers
        .filter((n) => !onlyNonNeutral || n !== 1)
        .map((n) => {
          const list = types.filter((t) => damage[t] === n);
          return (
            <div key={n}>
              <strong>{multiplication(n)}</strong>
              <div className="badges">
                {list.length ? (
                  list.map((t) => <TypeBadge key={t} type={t} />)
                ) : (
                  <span className="muted">None</span>
                )}
              </div>
            </div>
          );
        })}
    </div>
  );
}
