import type { MetadataRoute } from "next";
import { catalog } from "@/lib/catalog";
export default function sitemap(): MetadataRoute.Sitemap {
  const origin = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const paths = [
    "/",
    "/pokedex",
    "/generations",
    "/types",
    "/compare",
    "/team-builder",
    "/favorites",
    ...catalog.map((p) => "/pokemon/" + p.slug),
  ];
  return paths.map((path) => ({ url: new URL(path, origin).href }));
}
