"use client";
import Image from "next/image";
import { useState } from "react";
import {
  Atom,
  Bird,
  Bug,
  Cloud,
  Diamond,
  Droplet,
  Feather,
  Flame,
  Ghost,
  Leaf,
  Moon,
  Mountain,
  Orbit,
  Shield,
  Snowflake,
  Sparkles,
  Swords,
  Zap,
} from "lucide-react";
import { artwork, tint, type PokemonType, pretty } from "@/lib/presentation";
const icons = {
  normal: Orbit,
  fire: Flame,
  water: Droplet,
  electric: Zap,
  grass: Leaf,
  ice: Snowflake,
  fighting: Swords,
  poison: Atom,
  ground: Mountain,
  flying: Feather,
  psychic: Sparkles,
  bug: Bug,
  rock: Diamond,
  ghost: Ghost,
  dragon: Bird,
  dark: Moon,
  steel: Shield,
  fairy: Cloud,
};

export function TypeIcon({
  type,
  size = 18,
}: {
  type: PokemonType;
  size?: number;
}) {
  const Icon = icons[type];
  return <Icon size={size} strokeWidth={1.8} aria-hidden="true" />;
}
export function TypeBadge({ type }: { type: PokemonType }) {
  return (
    <span className="type-badge" style={tint(type)}>
      <TypeIcon type={type} size={13} />
      {pretty(type)}
    </span>
  );
}
export function Types({ types }: { types: PokemonType[] }) {
  return (
    <div className="badges">
      {types.map((type) => (
        <TypeBadge key={type} type={type} />
      ))}
    </div>
  );
}
export function Artwork({
  id,
  name,
  src,
  fallback,
  priority = false,
  sizes = "(max-width: 600px) 45vw, 270px",
}: {
  id: number;
  name: string;
  src?: string | null;
  fallback?: string | null;
  priority?: boolean;
  sizes?: string;
}) {
  const source = src || artwork(id);
  const [broken, setBroken] = useState<string[]>([]);
  const current =
    [source, artwork(id), fallback || "", "/assets/placeholder.svg"].find(
      (path) => path && !broken.includes(path),
    ) || "/assets/placeholder.svg";
  return (
    <Image
      src={current}
      alt={
        current === "/assets/placeholder.svg"
          ? name + " artwork unavailable"
          : name
      }
      fill
      sizes={sizes}
      preload={priority}
      unoptimized={current.endsWith(".svg")}
      onError={() =>
        setBroken((prev) =>
          prev.includes(current) ? prev : [...prev, current],
        )
      }
    />
  );
}
