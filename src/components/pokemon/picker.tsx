"use client";
import { useDeferredValue, useState } from "react";
import { Search } from "lucide-react";
import { catalog, dexNumber, matches } from "@/lib/catalog";
import { Artwork } from "./visuals";
export function Picker({
  label,
  selected,
  onChoose,
}: {
  label: string;
  selected: string[];
  onChoose: (slug: string) => void;
}) {
  const [query, setQuery] = useState(""),
    [open, setOpen] = useState(false);
  const deferred = useDeferredValue(query);
  const results = catalog
    .filter(
      (p) =>
        !selected.includes(p.slug) &&
        matches(p, deferred) &&
        (p.isDefault || deferred.trim()),
    )
    .slice(0, 6);
  return (
    <div
      className="picker"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <label className="search-field">
        <Search size={17} />
        <input
          aria-label={label}
          placeholder={label}
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") setOpen(false);
            if (e.key === "Enter" && results.length) {
              e.preventDefault();
              onChoose(results[0].slug);
              setQuery("");
              setOpen(false);
            }
          }}
        />
      </label>
      {open && (
        <div className="picker-results">
          {results.map((p) => (
            <button
              key={p.slug}
              onClick={() => {
                onChoose(p.slug);
                setQuery("");
                setOpen(false);
              }}
            >
              <span className="mini-art">
                <Artwork id={p.id} name={p.name} sizes="36px" />
              </span>
              <span>{p.name}</span>
              <small>{dexNumber(p.species)}</small>
            </button>
          ))}
          {!results.length && <p role="status">No matches.</p>}
        </div>
      )}
    </div>
  );
}
