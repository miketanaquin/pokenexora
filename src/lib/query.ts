"use client";
import { queryOptions, useQuery } from "@tanstack/react-query";
import { ApiError, type Pokemon } from "./api.ts";
export async function queryResource<T>(
  path: string,
  signal?: AbortSignal,
): Promise<T> {
  const response = await fetch("/api/poke/" + path, { signal });
  if (!response.ok) throw new ApiError(response.status, path);
  return response.json() as Promise<T>;
}
export function useResource<T>(path: string, enabled = true) {
  return useQuery({
    queryKey: ["pokeapi", path],
    queryFn: ({ signal }) => queryResource<T>(path, signal),
    enabled,
  });
}

export function pokemonDetailOptions(slug: string) {
  const path = "pokemon/" + slug;
  return queryOptions({
    queryKey: ["pokeapi", path],
    queryFn: async ({ signal }) => {
      const data = await queryResource<Partial<Pokemon> | null>(path, signal);
      if (
        !data?.sprites ||
        typeof data.sprites !== "object" ||
        Array.isArray(data.sprites) ||
        !Array.isArray(data.abilities) ||
        !Array.isArray(data.moves) ||
        !Array.isArray(data.forms)
      ) {
        throw new ApiError(502, path);
      }

      const { sprites, abilities, moves, forms, cries } = data;
      return { sprites, abilities, moves, forms, cries };
    },
  });
}
