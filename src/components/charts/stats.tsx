"use client";
import { m } from "motion/react";
import { statNames, tint, type PokemonType } from "@/lib/presentation";

const palette = ["#e5a711", "#60a5fa", "#e879f9"];
const scale = 255;
const point = (i: number, r: number) => [
  130 + Math.sin((i * Math.PI) / 3) * r,
  130 - Math.cos((i * Math.PI) / 3) * r,
];
const vertices = (values: number[]) =>
  statNames
    .map((_, i) => point(i, 91 * ((values[i] ?? 0) / scale)).join(","))
    .join(" ");
export function Radar({
  series,
}: {
  series: { name: string; stats: number[] }[];
}) {
  return (
    <figure className="radar">
      <svg
        viewBox="0 0 260 260"
        role="img"
        aria-label={
          "Base stats radar chart. " +
          series
            .map(
              (s) =>
                s.name +
                ": " +
                statNames.map((n, i) => n + " " + (s.stats[i] ?? 0)).join(", "),
            )
            .join(". ")
        }
      >
        {[0.25, 0.5, 0.75, 1].map((r) => (
          <polygon
            key={r}
            points={statNames
              .map((_, i) => point(i, 91 * r).join(","))
              .join(" ")}
            fill="none"
            stroke="var(--line)"
          />
        ))}
        {statNames.map((name, i) => {
          const [x, y] = point(i, 91),
            [lx, ly] = point(i, 113);
          return (
            <g key={name}>
              <line x1="130" y1="130" x2={x} y2={y} stroke="var(--line)" />
              <text
                x={lx}
                y={ly}
                textAnchor="middle"
                dominantBaseline="central"
                fill="var(--muted)"
                fontSize="9"
              >
                {name}
              </text>
            </g>
          );
        })}
        {series.map((s, i) => (
          <polygon
            key={s.name}
            points={vertices(s.stats)}
            fill={palette[i]}
            fillOpacity=".18"
            stroke={palette[i]}
            strokeWidth="2"
          />
        ))}
      </svg>
      {series.length > 1 && (
        <figcaption>
          {series.map((s, i) => (
            <span key={s.name}>
              <i style={{ background: palette[i] }} />
              {s.name}
            </span>
          ))}
        </figcaption>
      )}
    </figure>
  );
}
export function Stats({
  name,
  stats,
  type,
}: {
  name: string;
  stats: number[];
  type?: PokemonType;
}) {
  return (
    <div className="stats-content" style={tint(type)}>
      <div>
        {statNames.map((label, i) => (
          <div className="stat-row" key={label}>
            <span>{label}</span>
            <div className="stat-track">
              <m.span
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true }}
                style={{ width: (100 * (stats[i] ?? 0)) / scale + "%" }}
              />
            </div>
            <strong>{stats[i] ?? "—"}</strong>
          </div>
        ))}
        <div className="stat-row total">
          <span>Total base stats</span>
          <strong>{stats.reduce((sum, stat) => sum + stat, 0)}</strong>
        </div>
      </div>
      <Radar series={[{ name, stats }]} />
    </div>
  );
}
