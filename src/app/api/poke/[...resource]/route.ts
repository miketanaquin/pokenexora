import { api, ApiError, type Pokemon } from "@/lib/api";
const allowed = new Set([
  "pokemon",
  "pokemon-abilities",
  "pokemon-species",
  "evolution-chain",
  "ability",
  "move",
  "type",
  "pokemon-form",
]);
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ resource: string[] }> },
) {
  const { resource } = await params;
  const [kind, slug] = resource;
  if (
    resource.length !== 2 ||
    !allowed.has(kind) ||
    !slug ||
    !/^[a-z0-9-]+$/.test(slug)
  )
    return Response.json({ error: "Unknown resource" }, { status: 404 });
  try {
    const payload =
      kind === "pokemon-abilities"
        ? { abilities: (await api<Pokemon>("pokemon/" + slug)).abilities }
        : await api<unknown>(kind + "/" + slug);
    return Response.json(payload, {
      headers: {
        "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=3600",
      },
    });
  } catch (error) {
    const status =
      error instanceof ApiError && error.status === 404 ? 404 : 502;
    return Response.json(
      {
        error:
          status === 404
            ? "Resource not found"
            : "PokéAPI is temporarily unavailable",
      },
      { status },
    );
  }
}
