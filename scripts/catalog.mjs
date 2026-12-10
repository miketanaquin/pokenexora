import { readFile, mkdir, writeFile } from "node:fs/promises";
const tables = [
  "pokemon",
  "pokemon_species",
  "pokemon_types",
  "pokemon_stats",
  "pokemon_species_names",
  "generations",
  "regions",
  "types",
  "type_efficacy",
  "generation_names",
  "region_names",
  "pokemon_species_flavor_text",
];
function parse(csv) {
  const rows = [[]];
  let field = "",
    quoted = false;
  for (let i = 0; i < csv.length; i++) {
    const ch = csv[i];
    if (ch === '"') {
      if (quoted && csv[i + 1] === '"') {
        field += '"';
        i++;
      } else quoted = !quoted;
    } else if (!quoted && (ch === "," || ch === "\n")) {
      rows.at(-1).push(field.replace(/\r$/, ""));
      field = "";
      if (ch === "\n") rows.push([]);
    } else field += ch;
  }
  if (field || rows.at(-1).length) rows.at(-1).push(field.replace(/\r$/, ""));
  const headers = rows.shift();
  return rows
    .filter((r) => r.length === headers.length)
    .map((r) => Object.fromEntries(headers.map((k, i) => [k, r[i]])));
}
const d = Object.fromEntries(
  await Promise.all(
    tables.map(async (name) => {
      if (process.argv.includes("--from-cache")) {
        return [
          name,
          parse(await readFile(".pokeapi-source/" + name + ".csv", "utf8")),
        ];
      }
      const response = await fetch(
        "https://raw.githubusercontent.com/PokeAPI/pokeapi/master/data/v2/csv/" +
          name +
          ".csv",
        { signal: AbortSignal.timeout(20000) },
      );
      if (!response.ok) throw Error(name + " " + response.status);
      return [name, parse(await response.text())];
    }),
  ),
);
const localized = (rows, key) =>
  new Map(
    rows
      .filter((r) => r.local_language_id === "9")
      .map((r) => [r[key], r.name]),
  );
const names = localized(d.pokemon_species_names, "pokemon_species_id");
const gn = localized(d.generation_names, "generation_id"),
  rn = localized(d.region_names, "region_id");
const types = d.types.filter((r) => +r.id <= 18).map((r) => r.identifier);
const species = new Map(d.pokemon_species.map((r) => [r.id, r]));
const slots = Object.groupBy(d.pokemon_types, (r) => r.pokemon_id),
  stats = Object.groupBy(d.pokemon_stats, (r) => r.pokemon_id);
const flavors = new Map();
for (const row of d.pokemon_species_flavor_text) {
  if (row.language_id === "9")
    flavors.set(row.species_id, row.flavor_text.replace(/\s+/g, " ").trim());
}
const items = d.pokemon
  .filter((r) => species.has(r.species_id))
  .map((r) => {
    const s = species.get(r.species_id);
    return [
      +r.id,
      r.identifier,
      r.is_default === "1" ? names.get(s.id) || r.identifier : "",
      +s.id,
      +s.generation_id,
      (slots[r.id] || [])
        .sort((a, b) => +a.slot - +b.slot)
        .map((t) => types[+t.type_id - 1])
        .filter(Boolean),
      (stats[r.id] || [])
        .sort((a, b) => +a.stat_id - +b.stat_id)
        .map((t) => +t.base_stat),
      (s.is_legendary === "1" ? 1 : 0) + (s.is_mythical === "1" ? 2 : 0),
      r.is_default === "1",
      +r.height,
      +r.weight,
      r.base_experience ? +r.base_experience : null,
    ];
  });
const generations = d.generations.map((r) => [
  +r.id,
  gn.get(r.id) || r.identifier,
  rn.get(r.main_region_id) || "",
]);
const chart = Object.fromEntries(
  types.map((a, i) => [
    a,
    Object.fromEntries(
      types.map((b, j) => [
        b,
        +(
          d.type_efficacy.find(
            (r) => +r.damage_type_id === i + 1 && +r.target_type_id === j + 1,
          )?.damage_factor ?? 100
        ) / 100,
      ]),
    ),
  ]),
);
const descriptions = Object.fromEntries(flavors);
await mkdir("src/data", { recursive: true });
await writeFile(
  "src/data/descriptions.json",
  JSON.stringify(descriptions) + "\n",
);
await writeFile(
  "src/data/catalog.json",
  JSON.stringify({
    items,
    generations,
    chart,
    counts: {
      species: species.size,
      generations: generations.length,
      regions: d.regions.length,
      types: types.length,
    },
  }) + "\n",
);
console.log(
  "Indexed " +
    items.length +
    " Pokémon entries across " +
    species.size +
    " species",
);
