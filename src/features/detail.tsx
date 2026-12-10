"use client";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  FlaskConical,
  Sparkles,
  Volume2,
} from "lucide-react";
import { useQueries, useQuery } from "@tanstack/react-query";
import { useRef, useState } from "react";
import {
  bySlug,
  catalog,
  dexNumber,
  pretty,
  tint,
  type PokemonEntry,
} from "@/lib/catalog";
import {
  clean,
  english,
  type Ability,
  type Evolution,
  type EvolutionNode,
  type EvolutionRequirement,
  type Move,
  type Pokemon,
  type PokemonForm,
  type Resource,
  type Species,
} from "@/lib/api";
import { pokemonDetailOptions, queryResource, useResource } from "@/lib/query";
import { Artwork, Types } from "@/components/pokemon/visuals";
import { EntryActions, FavoriteButton } from "@/components/pokemon/card";
import { Stats } from "@/components/charts/stats";
import { Matchups } from "@/components/pokemon/matchups";

function RequestState({
  pending,
  error,
  retry,
}: {
  pending: boolean;
  error: boolean;
  retry: () => void;
}) {
  if (pending)
    return (
      <div className="skeleton-line" role="status">
        Loading PokéAPI data…
      </div>
    );
  if (error)
    return (
      <div className="request-error" role="alert">
        <p>PokéAPI data is temporarily unavailable.</p>
        <button className="button outline" onClick={retry}>
          Retry
        </button>
      </div>
    );
  return null;
}
function requirement(r: EvolutionRequirement) {
  const labels = [
    pretty(r.trigger.name),
    r.min_level !== null && "level " + r.min_level,
    r.item && pretty(r.item.name),
    r.held_item && "hold " + pretty(r.held_item.name),
    r.known_move && "know " + pretty(r.known_move.name),
    r.known_move_type && "know a " + pretty(r.known_move_type.name) + " move",
    r.location && "at " + pretty(r.location.name),
    r.min_happiness !== null && r.min_happiness + " happiness",
    r.min_affection !== null && r.min_affection + " affection",
    r.min_beauty !== null && r.min_beauty + " beauty",
    r.time_of_day && "during " + r.time_of_day,
    r.gender === 1 && "female",
    r.gender === 2 && "male",
    r.relative_physical_stats !== null &&
      ["Attack < Defense", "Attack = Defense", "Attack > Defense"][
        r.relative_physical_stats + 1
      ],
    r.needs_overworld_rain && "in rain",
    r.turn_upside_down && "device upside down",
    r.party_species && pretty(r.party_species.name) + " in party",
    r.party_type && pretty(r.party_type.name) + " type in party",
    r.trade_species && "trade for " + pretty(r.trade_species.name),
  ];
  return labels.filter(Boolean).join(" · ");
}
function EvolutionTree({
  node,
  current,
}: {
  node: EvolutionNode;
  current: string;
}) {
  const p =
    bySlug.get(node.species.name) ??
    catalog.find(
      (entry) =>
        entry.isDefault &&
        entry.species ===
          Number(node.species.url.split("/").filter(Boolean).at(-1)),
    );
  return (
    <li>
      <div className="evolution-node">
        {p ? (
          <Link
            href={"/pokemon/" + p.slug}
            aria-current={p.slug === current ? "page" : undefined}
          >
            <div className="evolution-art" aria-hidden="true">
              <Artwork id={p.id} name={p.name} />
            </div>
            <strong>{p.name}</strong>
          </Link>
        ) : (
          <strong>{pretty(node.species.name)}</strong>
        )}
        {node.evolution_details.length > 0 && (
          <p>{node.evolution_details.map(requirement).join(" / ")}</p>
        )}
      </div>
      {node.evolves_to.length > 0 && (
        <ul>
          {node.evolves_to.map((child) => (
            <EvolutionTree
              key={child.species.name}
              node={child}
              current={current}
            />
          ))}
        </ul>
      )}
    </li>
  );
}
function Evolutions({ url, current }: { url: string; current: string }) {
  const id = url.split("/").filter(Boolean).at(-1) || "";
  const result = useResource<Evolution>("evolution-chain/" + id);
  return result.data ? (
    <ul className="evolution-tree">
      <EvolutionTree node={result.data.chain} current={current} />
    </ul>
  ) : (
    <RequestState
      pending={result.isPending}
      error={result.isError}
      retry={() => void result.refetch()}
    />
  );
}
function AbilityInfo({ name, hidden }: { name: string; hidden: boolean }) {
  const q = useResource<Ability>("ability/" + name);
  const effect =
    q.data &&
    (english(q.data.effect_entries)?.short_effect ||
      english(q.data.flavor_text_entries)?.flavor_text);
  return (
    <div className="ability">
      <strong>{pretty(name)}</strong>
      {hidden && <small>Hidden ability</small>}
      {effect && <p>{clean(effect)}</p>}
      <RequestState
        pending={q.isPending}
        error={q.isError}
        retry={() => void q.refetch()}
      />
    </div>
  );
}
function MoveList({ moves }: { moves: Pokemon["moves"] }) {
  const versionGroups = new Map(
    moves.flatMap(({ version_group_details }) =>
      version_group_details.map(({ version_group }) => [
        version_group.name,
        version_group.url,
      ]),
    ),
  );
  const groupNumber = (url: string) =>
    Number(url.split("/").filter(Boolean).at(-1)) || 0;
  const versions = [...versionGroups.entries()]
    .sort((a, b) => groupNumber(b[1]) - groupNumber(a[1]))
    .map(([name]) => name);
  const [version, setVersion] = useState(""),
    [page, setPage] = useState(0);
  const selected = version || versions[0] || "";
  const rows = moves
    .flatMap((m) => {
      const methods = m.version_group_details.filter(
        (v) => v.version_group.name === selected,
      );
      return methods.length ? [{ ...m, methods }] : [];
    })
    .sort((a, b) => a.move.name.localeCompare(b.move.name));
  const size = 6;
  const visible = rows.slice(page * size, (page + 1) * size);
  const queries = useQueries({
    queries: visible.map(({ move }) => ({
      queryKey: ["pokeapi", "move/" + move.name],
      queryFn: ({ signal }: { signal: AbortSignal }) =>
        queryResource<Move>("move/" + move.name, signal),
    })),
  });
  if (!rows.length) return <p>No moves are listed for this Pokémon.</p>;
  return (
    <>
      <p className="panel-description">
        The game version filters learn methods. Move attributes reflect the
        current PokéAPI entry.
      </p>
      <label className="field inline-field">
        <span>Game version</span>
        <select
          value={selected}
          onChange={(e) => {
            setVersion(e.target.value);
            setPage(0);
          }}
        >
          {versions.map((v) => (
            <option key={v} value={v}>
              {pretty(v)}
            </option>
          ))}
        </select>
      </label>
      <div
        className="table-scroll"
        tabIndex={0}
        role="region"
        aria-label="Learnable moves"
      >
        <table>
          <thead>
            <tr>
              {[
                "Move",
                "Type",
                "Power",
                "Accuracy",
                "PP",
                "Category",
                "Learn method",
              ].map((heading) => (
                <th key={heading}>{heading}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.map(({ move, methods }, i) => {
              const query = queries[i],
                data = query.data;
              return (
                <tr key={move.name}>
                  <th scope="row">
                    {pretty(move.name)}
                    {query.isPending && <small> Loading…</small>}
                    {query.isError && (
                      <button
                        className="text-link"
                        onClick={() => void query.refetch()}
                      >
                        Retry
                      </button>
                    )}
                  </th>
                  <td>{data ? pretty(data.type.name) : "—"}</td>
                  <td>{data?.power ?? "—"}</td>
                  <td>{data?.accuracy == null ? "—" : data.accuracy + "%"}</td>
                  <td>{data?.pp ?? "—"}</td>
                  <td>{data ? pretty(data.damage_class.name) : "—"}</td>
                  <td>
                    {methods
                      .map(
                        (m) =>
                          pretty(m.move_learn_method.name) +
                          (m.level_learned_at ? " " + m.level_learned_at : ""),
                      )
                      .join(" / ")}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="pager">
        <button
          className="icon-button"
          aria-label="Previous moves"
          disabled={page <= 0}
          onClick={() => setPage(page - 1)}
        >
          <ArrowLeft size={17} />
        </button>
        <span>
          {page * size + 1}–{Math.min((page + 1) * size, rows.length)} of{" "}
          {rows.length}
        </span>
        <button
          className="icon-button"
          aria-label="Next moves"
          disabled={(page + 1) * size >= rows.length}
          onClick={() => setPage(page + 1)}
        >
          <ArrowRight size={17} />
        </button>
      </div>
    </>
  );
}
function FormGallery({
  entry,
  forms,
}: {
  entry: PokemonEntry;
  forms: Resource[];
}) {
  const [selection, setSelection] = useState("");
  const form = useResource<PokemonForm>(
    "pokemon-form/" + selection,
    Boolean(selection),
  );
  const data = form.data;
  const label = data
    ? english(data.form_names)?.name || pretty(data.form_name || data.name)
    : "";
  return (
    <section className="panel">
      <h2>Visual forms</h2>
      <label className="field inline-field">
        <span>Form</span>
        <select
          value={selection}
          onChange={(event) => setSelection(event.target.value)}
        >
          <option value="">Select a form</option>
          {forms.map(({ name }) => (
            <option key={name} value={name}>
              {pretty(name)}
            </option>
          ))}
        </select>
      </label>
      {selection && (
        <RequestState
          pending={form.isPending}
          error={form.isError}
          retry={() => void form.refetch()}
        />
      )}
      {data && (
        <div className="form-chip form-preview">
          {data.sprites.front_default && (
            <span className="mini-art">
              <Artwork
                id={entry.id}
                name={label}
                src={data.sprites.front_default}
                sizes="44px"
              />
            </span>
          )}
          {label}
        </div>
      )}
    </section>
  );
}
export function Detail({
  entry,
  description,
  previous,
  next,
}: {
  entry: PokemonEntry;
  description: string;
  previous?: PokemonEntry;
  next?: PokemonEntry;
}) {
  const pokemon = useQuery(pokemonDetailOptions(entry.slug)),
    species = useResource<Species>("pokemon-species/" + entry.species);
  const p = pokemon.data,
    s = species.data;
  const [shiny, setShiny] = useState(false),
    [soundError, setSoundError] = useState(false);
  const audio = useRef<HTMLAudioElement | null>(null);
  const sprites = p?.sprites.other?.["official-artwork"],
    cry = p?.cries?.latest || p?.cries?.legacy;
  const dex = dexNumber(entry.species),
    genus = s && english(s.genera)?.genus;
  const summary = s && english(s.flavor_text_entries)?.flavor_text;
  const female = s && s.gender_rate >= 0 ? (s.gender_rate / 8) * 100 : null;
  const facts: [string, string | number][] = [
    ["Height", (entry.height / 10).toLocaleString("en-US") + " m"],
    ["Weight", (entry.weight / 10).toLocaleString("en-US") + " kg"],
    ["Base experience", entry.experience ?? "—"],
  ];
  if (s)
    facts.push(
      ["Capture rate", s.capture_rate],
      ["Base happiness", s.base_happiness ?? "—"],
      [
        "Gender ratio",
        female === null
          ? "Genderless"
          : female + "% female · " + (100 - female) + "% male",
      ],
      [
        "Egg groups",
        s.egg_groups.map((group) => pretty(group.name)).join(", ") || "—",
      ],
      ["Growth rate", pretty(s.growth_rate.name)],
      [
        "Classification",
        s.is_legendary ? "Legendary" : s.is_mythical ? "Mythical" : "Standard",
      ],
    );
  if (s?.habitat) facts.push(["Habitat", pretty(s.habitat.name)]);
  return (
    <div className="shell interior detail" style={tint(entry.types[0])}>
      <nav className="detail-nav" aria-label="Pokédex entries">
        <Link className="text-link" href="/pokedex">
          <ArrowLeft size={16} /> Pokédex
        </Link>
        <div>
          {previous && (
            <Link href={"/pokemon/" + previous.slug}>
              <ArrowLeft size={14} />
              {previous.name}
            </Link>
          )}
          {next && (
            <Link href={"/pokemon/" + next.slug}>
              {next.name}
              <ArrowRight size={14} />
            </Link>
          )}
        </div>
      </nav>
      <section className="detail-hero">
        <div className="detail-copy">
          <p className="eyebrow section-label">
            <FlaskConical size={16} /> National Dex {dex}
          </p>
          <h1>
            {entry.name}
            <b>.</b>
          </h1>
          {genus && <p className="genus">{genus}</p>}
          <Types types={entry.types} />
          <p>{summary ? clean(summary) : description}</p>
          <div className="action-row">
            <FavoriteButton slug={entry.slug} name={entry.name} />
            <EntryActions entry={entry} />
          </div>
        </div>
        <div className="detail-display">
          <div className="detail-watermark" aria-hidden="true">
            {dex}
          </div>
          <div className="detail-image">
            <Artwork
              id={entry.id}
              name={entry.name + (shiny ? " (shiny)" : "")}
              src={shiny ? sprites?.front_shiny : sprites?.front_default}
              fallback={p?.sprites.front_default}
              priority
              sizes="(max-width: 700px) 75vw, 470px"
            />
          </div>
          <div className="image-actions">
            {sprites?.front_shiny && (
              <button
                className="button quiet"
                aria-pressed={shiny}
                onClick={() => setShiny(!shiny)}
              >
                <Sparkles size={16} />
                {shiny ? "Show regular" : "Show shiny"}
              </button>
            )}
            {cry && (
              <button
                className="button quiet"
                onClick={() => {
                  setSoundError(false);
                  audio.current ??= new Audio(cry);
                  audio.current.currentTime = 0;
                  void audio.current.play().catch(() => setSoundError(true));
                }}
              >
                <Volume2 size={16} /> Play cry
              </button>
            )}
            {soundError && <span role="status">Cry unavailable</span>}
          </div>
        </div>
      </section>
      <div className="detail-columns">
        <section className="panel">
          <h2>Base stats</h2>
          <Stats name={entry.name} stats={entry.stats} type={entry.types[0]} />
        </section>
        <section className="panel">
          <h2>Species profile</h2>
          <dl className="facts">
            {facts.map(([name, value]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <RequestState
            pending={species.isPending}
            error={species.isError}
            retry={() => void species.refetch()}
          />
        </section>
      </div>
      <section className="panel">
        <h2>Evolution chain</h2>
        {s?.evolution_chain ? (
          <Evolutions url={s.evolution_chain.url} current={entry.slug} />
        ) : s ? (
          <p>No evolution chain is listed.</p>
        ) : (
          <RequestState
            pending={species.isPending}
            error={species.isError}
            retry={() => void species.refetch()}
          />
        )}
      </section>
      <section className="panel">
        <h2>Defensive matchups</h2>
        <p className="panel-description">
          Incoming damage multipliers from type alone. Abilities, items, and
          special battle mechanics can change damage.
        </p>
        <Matchups live defenders={entry.types} />
      </section>
      {p ? (
        <>
          <section className="panel">
            <h2>Abilities</h2>
            <div className="ability-grid">
              {p.abilities.map(({ ability, is_hidden }) => (
                <AbilityInfo
                  key={ability.name}
                  name={ability.name}
                  hidden={is_hidden}
                />
              ))}
            </div>
          </section>
          <section className="panel">
            <h2>Move library</h2>
            <MoveList moves={p.moves} />
          </section>
        </>
      ) : (
        <section className="panel">
          <h2>Moves, abilities & artwork options</h2>
          <RequestState
            pending={pokemon.isPending}
            error={pokemon.isError}
            retry={() => void pokemon.refetch()}
          />
        </section>
      )}
      {p && p.forms.length > 1 && <FormGallery entry={entry} forms={p.forms} />}
      {s && s.varieties.length > 1 && (
        <section className="panel">
          <h2>Forms and varieties</h2>
          <div className="form-grid">
            {s.varieties.map(({ pokemon }) => {
              const variant = bySlug.get(pokemon.name);
              return variant ? (
                <Link
                  className="form-chip"
                  key={variant.slug}
                  href={"/pokemon/" + variant.slug}
                  aria-current={
                    variant.slug === entry.slug ? "page" : undefined
                  }
                >
                  <span className="mini-art">
                    <Artwork id={variant.id} name={variant.name} sizes="48px" />
                  </span>
                  {variant.name}
                </Link>
              ) : null;
            })}
          </div>
        </section>
      )}
    </div>
  );
}
