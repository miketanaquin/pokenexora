"use client";
import { useQuery } from "@tanstack/react-query";
import { ApiError } from "./api";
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
