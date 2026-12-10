import { notFound, permanentRedirect } from "next/navigation";
import type { Metadata } from "next";
import {
  artwork,
  byId,
  bySlug,
  bySpecies,
  catalog,
  dexNumber,
} from "@/lib/catalog";
import { descriptions } from "@/lib/descriptions";
import { Detail } from "@/features/detail";
type Props = { params: Promise<{ slug: string }> };
function find(slug: string) {
  return /^\d+$/.test(slug)
    ? byId.get(Number(slug))
    : bySlug.get(slug.toLowerCase());
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = find((await params).slug);
  if (!p) return { title: "Pokémon unavailable", robots: { index: false } };
  const description =
    descriptions[p.species] ||
    "Explore the stats, evolution, moves, and type matchups of " + p.name + ".";
  const url = "/pokemon/" + p.slug;
  return {
    title: p.name + " " + dexNumber(p.species),
    description,
    alternates: { canonical: url },
    openGraph: {
      title: p.name + " " + dexNumber(p.species),
      description,
      url,
      images: [artwork(p.id)],
    },
    twitter: {
      card: "summary_large_image",
      title: p.name,
      description,
      images: [artwork(p.id)],
    },
  };
}
export function generateStaticParams() {
  return catalog
    .filter(
      (p) => p.isDefault && [6, 25, 94, 133, 149, 150, 384, 448].includes(p.id),
    )
    .map((p) => ({ slug: p.slug }));
}
export default async function Page({ params }: Props) {
  const { slug } = await params,
    p = find(slug);
  if (!p) notFound();
  if (slug !== p.slug) permanentRedirect("/pokemon/" + p.slug);
  return (
    <Detail
      key={p.slug}
      entry={p}
      description={descriptions[p.species] || ""}
      previous={bySpecies.get(p.species - 1)}
      next={bySpecies.get(p.species + 1)}
    />
  );
}
