# Land_IQ

AI-powered crop suitability analyzer that lets users draw a field polygon on a map, extracts soil, climate, and terrain indicators from public datasets, and uses DeepSeek to generate a ranked crop suitability report with recommendations, limiting factors, and PDF export.

## Stack

Next.js 14 (App Router) · TypeScript · Tailwind CSS · Leaflet + leaflet-draw · pdf-lib · DeepSeek via the OpenAI-compatible SDK.

## Run locally

```bash
npm install
cp .env.example .env.local   # then set DEEPSEEK_API_KEY
npm run dev
```

Open http://localhost:3000, press **Draw boundary**, place at least three corners, and close on the first point. The sheet fills in when the worker reports back.

```bash
npm run typecheck   # tsc --noEmit
npm run build       # production build
npm start           # serve the production build
```

## Environment

| Variable | Required | Purpose |
| --- | --- | --- |
| `DEEPSEEK_API_KEY` | yes, for the narrative | Streams the interpretation from `/api/report`. Without it the analysis and PDF still work; the narrative panel reports that the service is unconfigured. |
| `DEEPSEEK_MODEL` | no | Defaults to `deepseek-chat`. |
| `NEXT_PUBLIC_SUPABASE_URL` | no | Enables the Supabase cache and the hourly report rate limit. |
| `SUPABASE_SERVICE_ROLE_KEY` | no | Same; both must be set or caching and rate limiting are skipped. |

## How it works

1. `src/components/MapCanvas.tsx` builds the Leaflet map, handles drawing, and emits a `[lon, lat]` ring.
2. `src/components/Workspace.tsx` posts the ring to `src/lib/spatial/analysis-worker.ts`, a Web Worker that derives geometry (`geometry.ts`), samples terrain, then calls `/api/soil` and `/api/climate`.
3. `src/lib/agronomy/suitability.ts` scores the crops client-side against requirement ranges in `crops.ts`.
4. `/api/report` streams the DeepSeek interpretation; `src/lib/report/pdf.ts` assembles the export, including `map-image.ts` for the boundary snapshot.

## Data sources

- **Soil** — ISRIC SoilGrids v2.0 (`rest.isric.org`), 0–30 cm mean of five sample points.
- **Climate** — Open-Meteo ERA5 archive, normals over complete calendar years only.
- **Elevation** — Open-Meteo elevation endpoint.
- **Imagery** — Esri World Imagery tiles.

Both soil and climate calls degrade to a warning in the UI when the upstream service is unavailable; the report is still produced from whatever indicators were retrieved.
