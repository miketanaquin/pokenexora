import type { CSSProperties } from "react";
export const typeColors = {
  normal: "#A8A77A",
  fire: "#F97316",
  water: "#3B82F6",
  electric: "#EAB308",
  grass: "#22C55E",
  ice: "#67E8F9",
  fighting: "#DC2626",
  poison: "#A855F7",
  ground: "#CA8A04",
  flying: "#818CF8",
  psychic: "#EC4899",
  bug: "#84CC16",
  rock: "#A16207",
  ghost: "#8B5CF6",
  dragon: "#6366F1",
  dark: "#64748B",
  steel: "#94A3B8",
  fairy: "#F9A8D4",
} as const;
export type PokemonType = keyof typeof typeColors;
export const tint = (type: PokemonType | undefined) =>
  ({ "--tint": type ? typeColors[type] : "#FFCB05" }) as CSSProperties;
export const types = Object.keys(typeColors) as PokemonType[];
export const statNames = [
  "HP",
  "Attack",
  "Defense",
  "Sp. Attack",
  "Sp. Defense",
  "Speed",
];
export const pretty = (name: string) =>
  name
    .split("-")
    .filter(Boolean)
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join(" ");
export const dexNumber = (id: number) => "#" + String(id).padStart(3, "0");
const localArt = new Set([
  6, 150, 384, 25, 1, 4, 7, 152, 155, 158, 252, 255, 258, 387, 390, 393, 495,
  498, 501, 650, 653, 656, 722, 725, 728, 810, 813, 816, 906, 909, 912, 94, 448,
  133, 149,
]);
export const artwork = (id: number) =>
  localArt.has(id)
    ? "/art/" + id + ".png"
    : "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/" +
      id +
      ".png";
