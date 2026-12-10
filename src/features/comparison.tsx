"use client";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import { Link2, Scale, X } from "lucide-react";
import {
  bySlug,
  dexNumber,
  pretty,
  resolveEntries,
  statNames,
  tint,
  total,
  type PokemonEntry,
} from "@/lib/catalog";
import { useArchive } from "@/lib/store";
import { Picker } from "@/components/pokemon/picker";
import { Artwork, Types } from "@/components/pokemon/visuals";
import { Radar } from "@/components/charts/stats";
import { Matchups } from "@/components/pokemon/matchups";
import { Empty } from "@/components/ui/sections";
import { useResource } from "@/lib/query";
import type { Pokemon } from "@/lib/api";
export async function copyText(text: string) {
  await navigator.clipboard.writeText(text);
}
function Abilities({ slug }: { slug: string }) {
  const result = useResource<Pick<Pokemon, "abilities">>(
    "pokemon/" + slug + "?view=abilities",
  );
  return result.data ? (
    result.data.abilities
      .map((a) => pretty(a.ability.name) + (a.is_hidden ? " (hidden)" : ""))
      .join(", ") || "—"
  ) : result.isPending ? (
    "Loading…"
  ) : (
    <button className="text-link" onClick={() => void result.refetch()}>
      Retry abilities
    </button>
  );
}
export function Comparison() {
  const params = useSearchParams(),
    stored = useArchive((s) => s.comparison),
    setStored = useArchive.setState;
  const slugs = params.has("pokemon")
    ? resolveEntries(params.get("pokemon") || "", 3)
    : stored;
  const entries = slugs.flatMap((slug) => bySlug.get(slug) ?? []);
  const [message, setMessage] = useState("");
  function update(next: string[]) {
    setStored({ comparison: next });
    window.history.replaceState(null, "", "/compare?pokemon=" + next.join(","));
    setMessage("");
  }
  return (
    <>
      <div className="workspace-bar">
        <p>
          <strong>{entries.length} / 3</strong> selected
        </p>
        <button
          className="button outline"
          disabled={!entries.length}
          onClick={() => {
            const url = new URL(
              "/compare?pokemon=" + slugs.join(","),
              window.location.origin,
            );
            void copyText(url.href).then(
              () => setMessage("Comparison link copied."),
              () => setMessage(url.href),
            );
          }}
        >
          <Link2 size={16} /> Share comparison
        </button>
      </div>
      {message && (
        <p className="share-message" role="status">
          {message}
        </p>
      )}
      <div className="compare-grid">
        {Array.from({ length: 3 }, (_, i) => {
          const p = entries[i];
          function choose(slug: string) {
            const next = [...slugs];
            next[i] = slug;
            update(next.filter(Boolean));
          }
          return (
            <section
              className="panel compare-slot"
              key={i}
              style={tint(p?.types[0])}
            >
              {p ? (
                <>
                  <button
                    className="icon-button remove"
                    onClick={() =>
                      update(slugs.filter((slug) => slug !== p.slug))
                    }
                    aria-label={"Remove " + p.name}
                  >
                    <X size={17} />
                  </button>
                  <Link href={"/pokemon/" + p.slug}>
                    <p className="eyebrow">{dexNumber(p.species)}</p>
                    <div className="compare-art">
                      <Artwork id={p.id} name={p.name} />
                    </div>
                    <h2>{p.name}</h2>
                  </Link>
                  <Types types={p.types} />
                </>
              ) : (
                <div className="slot-empty">
                  <Scale size={25} />
                  <p>Comparison slot {i + 1}</p>
                </div>
              )}
              <Picker
                label={p ? "Replace " + p.name : "Add Pokémon"}
                selected={slugs}
                onChoose={choose}
              />
            </section>
          );
        })}
      </div>
      {entries.length < 2 ? (
        <Empty icon={Scale} title="Select two Pokémon">
          Add a second Pokémon to compare stats, abilities, and type matchups
          side by side.
        </Empty>
      ) : (
        <>
          <section className="panel compare-analysis">
            <h2>Base stat comparison</h2>
            <p className="panel-description">
              Highlighted values mark the highest stat in each row. The chart
              uses a fixed 0–255 scale.
            </p>
            <Radar
              series={entries.map((p) => ({ name: p.name, stats: p.stats }))}
            />
            <div
              className="table-scroll"
              tabIndex={0}
              role="region"
              aria-label="Comparison statistics"
            >
              <table>
                <thead>
                  <tr>
                    <th>Attribute</th>
                    {entries.map((p) => (
                      <th key={p.slug}>{p.name}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[...statNames, "Total base stats"].map((label, i) => {
                    const values = entries.map((p) =>
                        i === 6 ? total(p.stats) : (p.stats[i] ?? 0),
                      ),
                      max = Math.max(...values);
                    return (
                      <tr key={label}>
                        <th scope="row">{label}</th>
                        {values.map((value, j) => (
                          <td
                            key={entries[j].slug}
                            className={value === max ? "table-best" : undefined}
                          >
                            {value}
                            {value === max && (
                              <span className="sr-only">, highest in row</span>
                            )}
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                  {(
                    [
                      ["Height", (p: PokemonEntry) => p.height / 10 + " m"],
                      ["Weight", (p: PokemonEntry) => p.weight / 10 + " kg"],
                    ] as const
                  ).map(([label, format]) => (
                    <tr key={label}>
                      <th scope="row">{label}</th>
                      {entries.map((p) => (
                        <td key={p.slug}>{format(p)}</td>
                      ))}
                    </tr>
                  ))}
                  <tr>
                    <th scope="row">Abilities</th>
                    {entries.map((p) => (
                      <td key={p.slug}>
                        <Abilities slug={p.slug} />
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
          <section className="panel">
            <h2>Defensive matchups</h2>
            <div className="compare-grid">
              {entries.map((p) => (
                <div key={p.slug}>
                  <h3 className="comparison-name">{p.name}</h3>
                  <Matchups defenders={p.types} onlyNonNeutral />
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </>
  );
}
