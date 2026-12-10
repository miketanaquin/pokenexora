"use client";
import {
  Heart,
  LayoutGrid,
  List,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  filterCatalog,
  generations,
  pretty,
  statNames,
  types,
} from "@/lib/catalog";
import { useArchive } from "@/lib/store";
import { PokemonCard } from "@/components/pokemon/card";
import { Empty } from "@/components/ui/sections";
const chunk = 24;
export function Explorer({
  favoritesOnly = false,
}: {
  favoritesOnly?: boolean;
}) {
  const params = useSearchParams(),
    pathname = usePathname();
  const favorites = useArchive((s) => s.favorites),
    ready = useArchive((s) => s.hydrated);
  const input = params.get("q") || "",
    type = params.get("type") || "",
    generation = params.get("gen") || "",
    sort = params.get("sort") || "number";
  const forms = params.get("forms") === "1",
    saved = favoritesOnly || params.get("favorites") === "1",
    list = params.get("view") === "list";
  const [draft, setDraft] = useState(input),
    [limit, setLimit] = useState(chunk);
  const update = (key: string, value: string) => {
    const next = new URLSearchParams(window.location.search);
    if (value) next.set(key, value);
    else next.delete(key);
    window.history.replaceState(
      null,
      "",
      pathname + (next.size ? "?" + next : ""),
    );
    setLimit(chunk);
  };
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const next = new URLSearchParams(window.location.search);
      if (draft.trim() === (next.get("q") || "")) return;
      if (draft.trim()) next.set("q", draft.trim());
      else next.delete("q");
      window.history.replaceState(
        null,
        "",
        pathname + (next.size ? "?" + next : ""),
      );
      setLimit(chunk);
    }, 220);
    return () => window.clearTimeout(timer);
  }, [draft, pathname]);
  useEffect(() => {
    function sync() {
      setDraft(new URLSearchParams(window.location.search).get("q") || "");
      setLimit(chunk);
    }
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);
  const results = useMemo(
    () =>
      filterCatalog({
        query: input,
        type,
        generation,
        sort,
        forms,
        favorites: saved ? favorites : undefined,
      }),
    [input, type, generation, sort, forms, saved, favorites],
  );
  return (
    <>
      <div className="explorer-toolbar">
        <label className="search-field">
          <Search size={18} />
          <input
            aria-label="Search by name or Pokédex number"
            placeholder="Search by name or number"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
          />
        </label>
        <details className="filter-drawer" open>
          <summary>
            <SlidersHorizontal size={16} /> Filters
          </summary>
          <div className="filter-controls">
            <label>
              <span>Type</span>
              <select
                value={type}
                onChange={(e) => update("type", e.target.value)}
              >
                <option value="">All types</option>
                {types.map((t) => (
                  <option value={t} key={t}>
                    {pretty(t)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>Generation</span>
              <select
                value={generation}
                onChange={(e) => update("gen", e.target.value)}
              >
                <option value="">All generations</option>
                {generations.map((g) => (
                  <option value={g.id} key={g.id}>
                    {g.region || g.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>Sort</span>
              <select
                value={sort}
                onChange={(e) =>
                  update(
                    "sort",
                    e.target.value === "number" ? "" : e.target.value,
                  )
                }
              >
                <option value="number">Pokédex number</option>
                <option value="name">Name A–Z</option>
                <option value="total">Total base stats</option>
                {statNames.map((n, i) => (
                  <option value={"stat-" + i} key={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
            {!favoritesOnly && (
              <>
                <label className="check-field">
                  <input
                    type="checkbox"
                    checked={saved}
                    onChange={(e) =>
                      update("favorites", e.target.checked ? "1" : "")
                    }
                  />{" "}
                  Favorites
                </label>
                <label className="check-field">
                  <input
                    type="checkbox"
                    checked={forms}
                    onChange={(e) =>
                      update("forms", e.target.checked ? "1" : "")
                    }
                  />{" "}
                  Include forms
                </label>
              </>
            )}
          </div>
        </details>
      </div>
      <div className="result-bar">
        <p role="status">
          {saved && !ready
            ? "Loading favorites…"
            : results.length.toLocaleString() + " Pokémon"}
        </p>
        <button
          className="text-link"
          onClick={() => {
            setDraft("");
            setLimit(chunk);
            window.history.replaceState(null, "", pathname);
          }}
        >
          Clear filters
        </button>
        <div className="view-switch">
          <button
            className="icon-button"
            aria-label="Grid view"
            aria-pressed={!list}
            onClick={() => update("view", "")}
          >
            <LayoutGrid size={17} />
          </button>
          <button
            className="icon-button"
            aria-label="List view"
            aria-pressed={list}
            onClick={() => update("view", "list")}
          >
            <List size={18} />
          </button>
        </div>
      </div>
      {saved && !ready ? (
        <div className="card-grid skeletons" aria-busy="true">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} />
          ))}
        </div>
      ) : results.length ? (
        <div className={"card-grid" + (list ? " list-view" : "")}>
          {results.slice(0, limit).map((entry) => (
            <PokemonCard
              key={entry.slug}
              entry={entry}
              actions={favoritesOnly}
            />
          ))}
        </div>
      ) : (
        <Empty
          title={
            favoritesOnly && !favorites.length
              ? "Your collection is empty"
              : "No matching Pokémon"
          }
          icon={favoritesOnly ? Heart : Search}
        >
          {favoritesOnly && !favorites.length
            ? "Use the heart on any Pokémon to save it here."
            : "Try another search or clear your filters."}
        </Empty>
      )}
      {results.length > limit && (
        <div className="load-more">
          <button
            className="button outline"
            onClick={() => setLimit(limit + chunk)}
          >
            Load more Pokémon
          </button>
          <p>
            Showing {Math.min(limit, results.length)} of {results.length}
          </p>
        </div>
      )}
    </>
  );
}
