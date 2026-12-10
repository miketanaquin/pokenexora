"use client";
import { useResource } from "@/lib/query";
import { damageMap } from "@/lib/type-relations";
import type { TypeResource } from "@/lib/api";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useState } from "react";
import {
  catalog,
  chart,
  pretty,
  tint,
  types,
  type PokemonType,
} from "@/lib/catalog";
import { Matchups, multiplication } from "@/components/pokemon/matchups";
import { TypeBadge, TypeIcon } from "@/components/pokemon/visuals";
import { PokemonCard } from "@/components/pokemon/card";
const descriptions: Record<PokemonType, string> = {
  normal:
    "Normal moves have few special matchups and cannot hit Ghost Pokémon.",
  fire: "Fire moves are strong against Grass, Ice, Bug, and Steel.",
  water: "Water moves are strong against Fire, Ground, and Rock.",
  electric:
    "Electric moves are strong against Water and Flying. Ground is immune.",
  grass: "Grass moves hit Water, Ground, and Rock for double damage.",
  ice: "Ice moves are strong against Grass, Ground, Flying, and Dragon.",
  fighting:
    "Fighting moves are strong against Normal, Ice, Rock, Dark, and Steel.",
  poison: "Poison moves are strong against Grass and Fairy. Steel is immune.",
  ground: "Ground moves are strong against five types. Flying is immune.",
  flying: "Flying moves are strong against Grass, Fighting, and Bug.",
  psychic:
    "Psychic moves are strong against Fighting and Poison. Dark is immune.",
  bug: "Bug moves are strong against Grass, Psychic, and Dark.",
  rock: "Rock moves are strong against Fire, Ice, Flying, and Bug.",
  ghost: "Ghost moves are strong against Psychic and Ghost. Normal is immune.",
  dragon: "Dragon moves are strong against Dragon. Fairy is immune.",
  dark: "Dark moves are strong against Psychic and Ghost.",
  steel: "Steel moves are strong against Ice, Rock, and Fairy.",
  fairy: "Fairy moves are strong against Fighting, Dragon, and Dark.",
};
export function TypeExplorer() {
  const [type, setType] = useState<PokemonType>("fire"),
    [second, setSecond] = useState<PokemonType | "">(""),
    [attack, setAttack] = useState<PokemonType | null>(null),
    [defense, setDefense] = useState<PokemonType | null>(null);
  const members = catalog.filter((p) => p.isDefault && p.types.includes(type));
  const selectedType = useResource<TypeResource>("type/" + type);
  const outgoing = selectedType.data
    ? damageMap(selectedType.data, "to")
    : chart[type];
  return (
    <>
      <div
        className="type-grid type-selector"
        aria-label="Select a Pokémon type"
      >
        {types.map((t) => (
          <button
            key={t}
            style={tint(t)}
            aria-pressed={type === t}
            onClick={() => {
              setType(t);
              if (second === t) setSecond("");
            }}
          >
            <TypeIcon type={t} />
            {pretty(t)}
          </button>
        ))}
      </div>
      <div className="detail-columns">
        <section className="panel type-profile" style={tint(type)}>
          <h2>
            <TypeIcon type={type} size={23} />
            {pretty(type)}
          </h2>
          <p className="panel-description">{descriptions[type]}</p>
          <h3>Offensive matchups</h3>
          <div className="matchups">
            {[2, 0.5, 0].map((factor) => (
              <div key={factor}>
                <strong>{multiplication(factor)}</strong>
                <div className="badges">
                  {types.some((t) => outgoing[t] === factor) ? (
                    types
                      .filter((t) => outgoing[t] === factor)
                      .map((t) => <TypeBadge type={t} key={t} />)
                  ) : (
                    <span className="muted">None</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
        <section className="panel">
          <h2>Defensive calculator</h2>
          <p className="panel-description">
            Select one or two defending types. Values represent incoming damage
            from type interactions.
          </p>
          <div className="filter-controls">
            <label>
              <span>Primary type</span>
              <select
                value={type}
                onChange={(e) => {
                  const value = e.target.value as PokemonType;
                  setType(value);
                  if (second === value) setSecond("");
                }}
              >
                {types.map((t) => (
                  <option value={t} key={t}>
                    {pretty(t)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>Secondary type</span>
              <select
                value={second}
                onChange={(e) => setSecond(e.target.value as PokemonType | "")}
              >
                <option value="">None</option>
                {types
                  .filter((t) => t !== type)
                  .map((t) => (
                    <option value={t} key={t}>
                      {pretty(t)}
                    </option>
                  ))}
              </select>
            </label>
          </div>
          <Matchups live defenders={second ? [type, second] : [type]} />
        </section>
      </div>
      <section className="panel matrix">
        <h2>Type effectiveness matrix</h2>
        <p className="panel-description">
          Attacking types run down the left. Select an attack or defense heading
          to highlight its matchups.
        </p>
        <p className="matrix-selection" role="status">
          {attack && defense
            ? pretty(attack) +
              " → " +
              pretty(defense) +
              " · " +
              multiplication(chart[attack][defense])
            : [
                attack && "Attack: " + pretty(attack),
                defense && "Defense: " + pretty(defense),
              ]
                .filter(Boolean)
                .join(" · ") || "All matchups"}
        </p>
        <div
          className="table-scroll"
          tabIndex={0}
          role="region"
          aria-label="Type effectiveness matrix"
        >
          <table>
            <thead>
              <tr>
                <th scope="col">Attack / Defense</th>
                {types.map((t) => (
                  <th scope="col" key={t}>
                    <button
                      aria-pressed={defense === t}
                      onClick={() => setDefense(defense === t ? null : t)}
                      title={pretty(t)}
                    >
                      <TypeIcon type={t} size={15} />
                      <span>{pretty(t)}</span>
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {types.map((a) => (
                <tr key={a}>
                  <th scope="row">
                    <button
                      aria-pressed={attack === a}
                      onClick={() => setAttack(attack === a ? null : a)}
                    >
                      <TypeIcon type={a} size={15} />
                      {pretty(a)}
                    </button>
                  </th>
                  {types.map((d) => (
                    <td
                      key={d}
                      data-factor={chart[a][d]}
                      data-highlight={attack === a || defense === d}
                    >
                      {multiplication(chart[a][d])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section>
        <div className="section-heading">
          <h2>{pretty(type)} Pokémon</h2>
          <Link className="text-link" href={"/pokedex?type=" + type}>
            View all {members.length} <ArrowUpRight size={15} />
          </Link>
        </div>
        <div className="card-grid">
          {members.slice(0, 4).map((p) => (
            <PokemonCard key={p.slug} entry={p} />
          ))}
        </div>
      </section>
    </>
  );
}
