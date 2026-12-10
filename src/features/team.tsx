"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Link2,
  Save,
  ShieldPlus,
  Trash2,
  X,
} from "lucide-react";
import { useState } from "react";
import {
  bySlug,
  dexNumber,
  effectiveness,
  pretty,
  resolveEntries,
  statNames,
  tint,
  types,
} from "@/lib/catalog";
import { blankTeam, useArchive, type Team } from "@/lib/store";
import { Picker } from "@/components/pokemon/picker";
import { Artwork, Types, TypeBadge } from "@/components/pokemon/visuals";
import { copyText } from "./comparison";
import { Empty } from "@/components/ui/sections";
export function TeamBuilder() {
  const params = useSearchParams();
  return (
    <TeamEditor
      imported={
        params.has("team")
          ? {
              name: (params.get("name") || "Shared team").slice(0, 60),
              members: resolveEntries(params.get("team") || "", 6),
            }
          : undefined
      }
    />
  );
}
function TeamEditor({ imported }: { imported?: Team }) {
  const [showImport, setShowImport] = useState(Boolean(imported)),
    [message, setMessage] = useState("");
  const team = useArchive((s) => s.team),
    saved = useArchive((s) => s.saved),
    setTeam = useArchive((s) => s.setTeam),
    save = useArchive((s) => s.save),
    deleteSaved = useArchive((s) => s.deleteSaved),
    ready = useArchive((s) => s.hydrated);
  const active = (showImport && imported) || team;
  const entries = active.members.flatMap((slug) => bySlug.get(slug) ?? []);
  const defensive = entries.map((p) => effectiveness(p.types));
  const coverage = types.map((type) => ({
    type,
    resists: defensive.filter((row) => row[type] > 0 && row[type] < 1).length,
    weak: defensive.filter((row) => row[type] > 1).length,
    immune: defensive.filter((row) => row[type] === 0).length,
    distribution: entries.filter((p) => p.types.includes(type)).length,
  }));
  function update(next: Team) {
    setShowImport(false);
    setTeam(next);
    setMessage("");
    if (imported) window.history.replaceState(null, "", "/team-builder");
  }
  const share = () => {
    const url = new URL("/team-builder", window.location.origin);
    url.searchParams.set("team", active.members.join(","));
    url.searchParams.set("name", active.name || "Untitled team");
    void copyText(url.href).then(
      () => setMessage("Team link copied."),
      () => setMessage(url.href),
    );
  };
  const reorder = (i: number, direction: number) => {
    const members = [...active.members];
    [members[i], members[i + direction]] = [members[i + direction], members[i]];
    update({ ...active, members });
  };
  return (
    <>
      <div className="workspace-bar team-bar">
        <label className="field inline-field">
          <span>Team name</span>
          <input
            placeholder="Untitled team"
            maxLength={60}
            value={active.name}
            onChange={(e) => update({ ...active, name: e.target.value })}
          />
        </label>
        <div className="action-row">
          <button
            className="button quiet"
            disabled={!active.members.length || !ready}
            onClick={() => {
              update(active);
              save();
              setMessage("Team saved.");
            }}
          >
            <Save size={16} /> Save team
          </button>
          <button
            className="button outline"
            disabled={!active.members.length}
            onClick={share}
          >
            <Link2 size={16} /> Share team
          </button>
          <button
            className="button outline"
            disabled={!active.members.length || !ready}
            onClick={() => update(blankTeam)}
          >
            <Trash2 size={16} /> Clear
          </button>
        </div>
      </div>
      {message && (
        <p className="share-message" role="status">
          {message}
        </p>
      )}
      <div className="team-grid">
        {Array.from({ length: 6 }, (_, i) => {
          const p = entries[i];
          return (
            <section
              className="panel team-slot"
              style={tint(p?.types[0])}
              key={i}
            >
              <div className="slot-title">
                <p className="eyebrow">Slot {i + 1}</p>
                {p && (
                  <button
                    className="icon-button"
                    aria-label={"Remove " + p.name}
                    onClick={() =>
                      update({
                        ...active,
                        members: active.members.filter(
                          (member) => member !== p.slug,
                        ),
                      })
                    }
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
              {p ? (
                <>
                  <Link href={"/pokemon/" + p.slug}>
                    <div className="compare-art">
                      <Artwork id={p.id} name={p.name} />
                    </div>
                    <h2>{p.name}</h2>
                    <p className="eyebrow">{dexNumber(p.species)}</p>
                  </Link>
                  <Types types={p.types} />
                  <div className="slot-buttons">
                    <button
                      className="icon-button"
                      aria-label={"Move " + p.name + " earlier"}
                      disabled={i === 0}
                      onClick={() => reorder(i, -1)}
                    >
                      <ArrowLeft size={16} />
                    </button>
                    <button
                      className="icon-button"
                      aria-label={"Move " + p.name + " later"}
                      disabled={i === entries.length - 1}
                      onClick={() => reorder(i, 1)}
                    >
                      <ArrowRight size={16} />
                    </button>
                  </div>
                </>
              ) : (
                <div className="slot-empty">
                  <ShieldPlus size={27} />
                  <p>Empty slot</p>
                </div>
              )}
              <Picker
                label={p ? "Replace " + p.name : "Add Pokémon"}
                selected={active.members}
                onChoose={(slug) => {
                  const members = [...active.members];
                  members[i] = slug;
                  update({ ...active, members: members.filter(Boolean) });
                }}
              />
            </section>
          );
        })}
      </div>
      {entries.length ? (
        <section className="panel team-analysis">
          <h2>Team analysis</h2>
          <p className="panel-description">
            Defensive coverage counts members that resist or are immune to
            incoming attack types. Offensive move coverage depends on the moves
            you choose.
          </p>
          <h3>Type distribution</h3>
          <div className="badges team-distribution">
            {coverage
              .filter((row) => row.distribution)
              .map((row) => (
                <span key={row.type}>
                  <TypeBadge type={row.type} /> ×{row.distribution}
                </span>
              ))}
          </div>
          <div className="detail-columns">
            <div>
              <h3>Average base stats</h3>
              <dl className="facts">
                {statNames.map((stat, i) => (
                  <div key={stat}>
                    <dt>{stat}</dt>
                    <dd>
                      {(
                        entries.reduce((sum, p) => sum + (p.stats[i] ?? 0), 0) /
                        entries.length
                      ).toFixed(1)}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
            <div>
              <h3>Coverage gaps</h3>
              {coverage.some(
                (row) => row.weak > 0 && row.resists + row.immune === 0,
              ) ? (
                <>
                  <p>
                    Consider adding a Pokémon that resists or is immune to one
                    of these attack types.
                  </p>
                  <div className="badges">
                    {coverage
                      .filter(
                        (row) => row.weak > 0 && row.resists + row.immune === 0,
                      )
                      .map((row) => (
                        <TypeBadge key={row.type} type={row.type} />
                      ))}
                  </div>
                </>
              ) : (
                <p>
                  Every attack type this team is weak to has at least one
                  resistance or immunity on the team.
                </p>
              )}
            </div>
          </div>
          <h3>Defensive type coverage</h3>
          <div
            className="table-scroll"
            tabIndex={0}
            role="region"
            aria-label="Team defensive coverage"
          >
            <table>
              <thead>
                <tr>
                  <th>Attack type</th>
                  <th>Weak</th>
                  <th>Resists</th>
                  <th>Immune</th>
                </tr>
              </thead>
              <tbody>
                {coverage.map((row) => (
                  <tr key={row.type}>
                    <th scope="row">
                      <TypeBadge type={row.type} />
                    </th>
                    <td className={row.weak >= 2 ? "table-weak" : undefined}>
                      {row.weak}
                    </td>
                    <td>{row.resists}</td>
                    <td>{row.immune}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="panel-description">
            Two or more members weak to the same attack type are highlighted.
          </p>
        </section>
      ) : (
        <Empty title="Your team starts here" icon={ShieldPlus}>
          Add up to six Pokémon to see shared weaknesses, resistances,
          immunities, and average stats.
        </Empty>
      )}
      <section className="panel saved-teams">
        <h2>Saved teams</h2>
        {saved.length ? (
          saved.map((savedTeam) => (
            <div key={savedTeam.name}>
              <strong>{savedTeam.name}</strong>
              <span>
                {savedTeam.members.length} Pokémon ·{" "}
                {savedTeam.members
                  .map((slug) => bySlug.get(slug)?.name || pretty(slug))
                  .join(", ")}
              </span>
              <button
                className="button outline"
                onClick={() => {
                  update(savedTeam);
                  setMessage("Loaded " + savedTeam.name + ".");
                }}
              >
                Load
              </button>
              <button
                className="icon-button"
                aria-label={"Delete saved team " + savedTeam.name}
                onClick={() => deleteSaved(savedTeam.name)}
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))
        ) : (
          <p>Save a team to find it here later on this device.</p>
        )}
      </section>
    </>
  );
}
