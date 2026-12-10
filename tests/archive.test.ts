import assert from "node:assert/strict";
import { test } from "node:test";
import { QueryClient } from "@tanstack/react-query";
import {
  api,
  ApiError,
  evolutionStages,
  type EvolutionNode,
} from "../src/lib/api.ts";
import {
  bySlug,
  counts,
  effectiveness,
  filterCatalog,
  resolveEntries,
} from "../src/lib/catalog.ts";
import { pokemonDetailOptions } from "../src/lib/query.ts";

test("catalog filters search all species by name and number", () => {
  const defaults = { query: "", type: "", generation: "", sort: "" };
  assert.equal(filterCatalog(defaults).length, counts.species);
  assert.deepEqual(
    filterCatalog({
      ...defaults,
      query: "#006",
      type: "fire",
      generation: "1",
    }).map((p) => p.slug),
    ["charizard"],
  );
  assert.deepEqual(
    filterCatalog({ ...defaults, query: "charizard", type: "water" }),
    [],
  );
  assert.deepEqual(
    filterCatalog({ ...defaults, query: "charizard", favorites: ["pikachu"] }),
    [],
  );
  assert.ok(
    filterCatalog({ ...defaults, query: "#906" }).some(
      (p) => p.slug === "sprigatito",
    ),
  );
  assert.ok(
    filterCatalog({ ...defaults, forms: true, query: "mega-charizard" }).some(
      (p) => p.slug === "charizard-mega-x",
    ),
  );
});
test("dual-type effectiveness multiplies weaknesses, resistances, and immunities", () => {
  const fireFlying = effectiveness(["fire", "flying"]);
  assert.equal(fireFlying.rock, 4);
  assert.equal(fireFlying.grass, 0.25);
  assert.equal(fireFlying.ground, 0);
  assert.equal(fireFlying.ice, 1);
  assert.equal(effectiveness(["water"]).electric, 2);
});
test("evolution parsing retains branch depths", () => {
  const node = (
    name: string,
    evolves_to: EvolutionNode[] = [],
  ): EvolutionNode => ({
    species: { name, url: "" },
    evolution_details: [],
    evolves_to,
  });
  const tree = node("root", [
    node("branch-a", [node("leaf")]),
    node("branch-b"),
  ]);
  assert.deepEqual(
    evolutionStages(tree).map(({ node, depth }) => [node.species.name, depth]),
    [
      ["root", 0],
      ["branch-a", 1],
      ["leaf", 2],
      ["branch-b", 1],
    ],
  );
});
test("comparison resolves valid unique selections in order and caps at three", () => {
  assert.deepEqual(
    resolveEntries("pikachu,invalid, charizard ,pikachu,mewtwo,eevee", 3),
    ["pikachu", "charizard", "mewtwo"],
  );
  assert.equal(bySlug.get("mewtwo")?.stats.length, 6);
});
test("team limit and favorites persist across hydration", async () => {
  const storage = new Map<string, string>();
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: {
      localStorage: {
        getItem: (key: string) => storage.get(key) ?? null,
        setItem: (key: string, value: string) => storage.set(key, value),
        removeItem: (key: string) => storage.delete(key),
      },
    },
  });
  const { useArchive } = await import("../src/lib/store.ts");
  await useArchive.persist.rehydrate();
  for (const slug of [
    "bulbasaur",
    "charmander",
    "squirtle",
    "pikachu",
    "mewtwo",
    "eevee",
    "ditto",
    "pikachu",
  ])
    useArchive.getState().add(slug);
  assert.deepEqual(useArchive.getState().team.members, [
    "bulbasaur",
    "charmander",
    "squirtle",
    "pikachu",
    "mewtwo",
    "eevee",
  ]);
  useArchive.getState().favorite("pikachu");
  assert.deepEqual(
    JSON.parse(storage.get("pokeverse-archive-v1")!).state.favorites,
    ["pikachu"],
  );
  storage.set(
    "pokeverse-archive-v1",
    JSON.stringify({ state: { favorites: ["ditto"] }, version: 0 }),
  );
  await useArchive.persist.rehydrate();
  assert.equal(useArchive.getState().hydrated, true);
  assert.deepEqual(useArchive.getState().favorites, ["ditto"]);
  useArchive.getState().favorite("ditto");
  assert.deepEqual(useArchive.getState().favorites, []);
});
test("API preserves upstream HTTP distinctions and JSON payloads", async (context) => {
  const fetchMock = context.mock.method(
    globalThis,
    "fetch",
    async () => new Response(null, { status: 404 }),
  );
  await assert.rejects(
    api("pokemon/missing"),
    (error: unknown) => error instanceof ApiError && error.status === 404,
  );
  fetchMock.mock.mockImplementationOnce(
    async () => new Response(null, { status: 503 }),
  );
  await assert.rejects(
    api("pokemon/pikachu"),
    (error: unknown) => error instanceof ApiError && error.status === 503,
  );
  fetchMock.mock.mockImplementationOnce(async () => Response.json({ id: 25 }));
  assert.deepEqual(await api("pokemon/pikachu"), { id: 25 });
});

test("Pokémon detail rejects a cached abilities summary and recovers on retry", async (context) => {
  const abilities = [
    { ability: { name: "overgrow", url: "" }, is_hidden: false },
  ];
  const full = {
    abilities,
    sprites: { front_default: null },
    moves: [],
    forms: [],
  };
  const fetchMock = context.mock.method(globalThis, "fetch", async () =>
    Response.json(full),
  );
  fetchMock.mock.mockImplementationOnce(async () =>
    Response.json({ abilities }),
  );

  const client = new QueryClient();
  const options = pokemonDetailOptions("bulbasaur");
  await assert.rejects(
    client.fetchQuery(options),
    (error: unknown) => error instanceof ApiError && error.status === 502,
  );
  assert.equal(client.getQueryState(options.queryKey)?.status, "error");
  assert.equal(client.getQueryData(options.queryKey), undefined);

  assert.deepEqual(await client.fetchQuery(options), {
    ...full,
    cries: undefined,
  });
  assert.equal(client.getQueryState(options.queryKey)?.status, "success");
  assert.equal(
    fetchMock.mock.calls[0].arguments[0],
    "/api/poke/pokemon/bulbasaur",
  );
});
