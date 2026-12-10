# PokéNexora

Discover. Explore. Evolve.

PokéNexora is an unofficial Pokémon field archive and a non-commercial frontend portfolio project. Browse the National Pokédex, trace evolution branches, inspect battle types, compare up to three Pokémon, and save teams of up to six on your device.

## Getting started

Use Node.js 24 and npm. No API key, paid service, account, or database is required.

```sh
npm ci
npm run dev
```

Open http://localhost:3000.

| Command             | Purpose                                          |
| ------------------- | ------------------------------------------------ |
| `npm run lint`      | Run the Next.js ESLint checks                    |
| `npm run typecheck` | Run strict TypeScript checks                     |
| `npm test`          | Run tests for the archive, state, and API client |
| `npm run build`     | Create the production bundle                     |
| `npm start`         | Serve the production bundle                      |
| `npm run format`    | Apply Prettier                                   |
| `npm run catalog`   | Regenerate the searchable data snapshot          |

## Features

- Search the entire indexed collection by name or number and combine generation, type, favorites, and sort controls.
- Open species profiles for stats, evolution requirements, learnsets by version, cries, and shiny artwork where available.
- Compare entries with a fixed-scale radar chart, preserve selections in a link, and build teams with defensive coverage analysis.
- Browse the regional timeline or use the type matrix and dual-type defensive calculator.
- Save favorites and teams in browser storage. Open the search dialog with Ctrl+K or Cmd+K.

## Architecture and data

**Stack.** Next.js App Router, React, strict TypeScript, Tailwind CSS, Motion, TanStack Query, Zustand, Lucide, SVG charts, and Next.js Image.

| Path             | Responsibility                                                              |
| ---------------- | --------------------------------------------------------------------------- |
| `src/app`        | Routes, metadata, social image, sitemap, and cached PokéAPI proxy           |
| `src/components` | Navigation, artwork, cards, shared layout, and charts                       |
| `src/features`   | Explorer, profiles, comparison, team builder, and Type Explorer             |
| `src/lib`        | Typed data adapters, calculations, query conventions, and persisted state   |
| `src/data`       | Generated catalog and English species text                                  |
| `public`         | Original brand assets, atmospheric background, and selected PokéAPI artwork |

The catalog generator derives search metadata, current type effectiveness, base stats, and regional counts from [PokéAPI's source tables](https://github.com/PokeAPI/pokeapi/tree/master/data/v2/csv). A local snapshot keeps filtering collection-wide without individual network requests. Regional starter groups are curated in `src/lib/catalog.ts`. Species counts exclude alternate Pokémon varieties.

Live data comes from the [PokéAPI v2 REST API](https://pokeapi.co/docs/v2), through the application's allowlisted `/api/poke/:resource/:identifier` route. Next.js caches upstream responses for 24 hours. TanStack Query uses `["pokeapi", resourcePath]` keys, deduplicates active requests, and retries transient failures once. Move metadata loads six entries at a time. Most artwork uses the [PokéAPI sprite repository](https://github.com/PokeAPI/sprites). Featured artwork is stored locally and optimized by Next.js.

## Deploying to Vercel

Import the repository as a Next.js project and select Node.js 24. Set `NEXT_PUBLIC_SITE_URL` to the public HTTPS origin so canonical URLs, the sitemap, and social metadata resolve correctly. The standard `npm run build` command works without secrets. For a local production preview, run `npm run build` followed by `npm start`.

## Verification

The production build, ESLint, strict type checking, and six automated tests pass. Desktop and mobile Chrome checks covered navigation, keyboard search, live Pokémon details, URL filters, favorites persistence, comparison sharing, team editing, and missing routes. The homepage was audited with Lighthouse on the local production server.

## Screenshots

[Desktop homepage](docs/screenshots/home.png) · [Mobile homepage](docs/screenshots/mobile.png) · [Charizard profile](docs/screenshots/charizard.png)

## Known limitations

- The search catalog reflects its latest refresh. Run `npm run catalog` to incorporate upstream additions.
- Some varieties do not have official artwork, shiny artwork, cries, or complete move data.
- Type calculations use the current type chart. Historical type rules, abilities, held items, special battle mechanics, and offensive team movesets are outside the calculation.
- Favorites and saved teams stay in the current browser profile. Share links carry the selected lineup and team name.
- Move version filters apply to learnsets. Move attributes use present-day PokéAPI values.
- PokéAPI availability affects live sections of a profile. Indexed artwork references, base stats, and type information remain available.

## Credits

Developed by Mike Tanaquin.

Pokémon names, characters, and official artwork belong to their respective rights holders. Data and sprite resources are provided by PokéAPI and its contributors. The PokéNexora identity, layout, and interface assets were created for this project. The atmospheric backdrop was generated with OpenAI ImageGen.
