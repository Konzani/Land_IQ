# Terrafact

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

## Deployment

Production is served at <https://terrafact.alethevis.org> from this repository. It is a Vercel deployment behind
the company site at <https://www.alethevis.org>.

The canonical origin and inbox are compiled-in defaults, so a build is correct without extra configuration.
`src/lib/site.ts` also refuses to publish a retired host or mailbox even if an environment variable still points
at one; `LEGACY_HOSTS` lists those hosts and `src/middleware.ts` sends any request that arrives on one of them to
the canonical origin with a 308.

`/api/report` and `/api/soil` declare `maxDuration` because both can legitimately hold a request open for
longer than a default serverless timeout. Soil samples are capped at four seconds each so a stalled SoilGrids
call degrades to a labelled warning instead of an edge-level 502.

When the domain changes again, update `DEFAULT_ORIGIN` and `DEFAULT_INBOX` in `src/lib/site.ts`, add the old host
to `LEGACY_HOSTS`, and keep the old domain mapped with its redirect for at least a year.

## Analytics

Vercel Web Analytics and Speed Insights are mounted in the root layout (`<Analytics />` and `<SpeedInsights />` in `src/app/layout.tsx`). They are cookieless, carry no personal identifiers and are not used for cross-site tracking; the privacy notice lists the analytics provider and describes exactly what is measured.

Five product events are sent from the client, alongside normal page views:

| Event | Sent when | Properties |
| --- | --- | --- |
| `assessment_started` | a boundary is drawn and the run begins | — |
| `assessment_completed` | the worker finishes | feasibility level, crops screened |
| `assessment_failed` | the worker refuses or fails (water, oversized, no data) | — |
| `report_downloaded` | a PDF export succeeds | feasibility level |
| `contact_submitted` | the contact form is accepted | — |

Collection only starts once **Web Analytics** and **Speed Insights** are enabled for the project in the Vercel dashboard (Project → Analytics, Project → Speed Insights). No environment variables are required.

## Pages

| Route | Purpose |
| --- | --- |
| `/` | The assessment workspace (map + results sheet). |
| `/methodology` | How the assessment is produced: data sources, scoring approach, what it cannot tell you, validation and versioning. |
| `/privacy` | Privacy notice: what leaves the browser, third-party processors, retention, DPA rights. |
| `/terms` | Terms of use: scope, no warranty, acceptable use, ownership, fair use, liability. |
| `/contact` | Contact form, guidance for reporting an inaccurate assessment, direct email. |
| `/dmca` | Copyright, data attribution, takedown and counter-notice procedure. |
| `/robots.txt`, `/sitemap.xml` | Generated from `src/app/robots.ts` and `src/app/sitemap.ts`. |

Legal pages live in the `src/app/(site)` route group, which supplies the header and footer chrome. The
workspace keeps its own full-screen shell.

## Environment

| Variable | Required | Purpose |
| --- | --- | --- |
| `DEEPSEEK_API_KEY` | yes, for the narrative | Streams the interpretation from `/api/report`. Without it the analysis and PDF still work; the narrative panel reports that the service is unconfigured. |
| `DEEPSEEK_MODEL` | no | Defaults to `deepseek-chat`. |
| `NEXT_PUBLIC_SITE_URL` | no | Canonical origin used by metadata, `robots.txt`, the sitemap and structured data. Defaults to `https://terrafact.alethevis.org`; a retired host is ignored. |
| `NEXT_PUBLIC_CONTACT_EMAIL` | no | Address shown on the legal pages and used as the contact-form fallback. Defaults to `contact@alethevis.org`; a `@geodesia.online` value is ignored. |
| `LEGACY_HOSTS` | no | Comma-separated retired hosts that should redirect to the canonical origin. Defaults to `landiq.geodesia.online`. |
| `RESEND_API_KEY` + `CONTACT_TO` | no | Deliver contact-form messages by email through Resend. |
| `CONTACT_FROM` | no | Verified Resend sender. Defaults to Resend's onboarding address. |
| `NEXT_PUBLIC_SUPABASE_URL` | no | Enables the Supabase cache and contact-message storage. |
| `SUPABASE_SERVICE_ROLE_KEY` | no | Same; both must be set or those features are skipped. |
| `REPORT_LIMIT_PER_HOUR` | no | Fair-use ceiling per client address for the paid interpretation call. Default `5`; `0` disables it. |
| `REPORT_LIMIT_PER_DAY` | no | Daily ceiling per client address. Default `15`. |
| `REPORT_LIMIT_GLOBAL_PER_DAY` | no | Absolute daily ceiling across all visitors, protecting the API budget. Default `250`. |

## Fair use

Drawing and measuring are free; the interpretation call is the only part that costs money, so it is the part
that is capped. Counters live in process memory (`src/lib/rate-limit.ts`), keyed by the client address taken
from `cf-connecting-ip` or `x-forwarded-for`. A restart resets the window early, which is acceptable while the
service runs on a single instance; when it scales, move the counters into the `report_requests` table that
`supabase/schema.sql` already provisions.

When a limit is reached `/api/report` answers `429` with a plain-language message and a `Retry-After` header,
and the interface shows that sentence in place of the interpretation.

The contact form degrades honestly: if neither Resend nor Supabase is configured, `/api/contact` returns
503 with the published email address and the form shows it instead of pretending the message was sent.

## How it works

1. `src/components/MapCanvas.tsx` builds the Leaflet map, handles drawing, and emits a `[lon, lat]` ring.
2. `src/components/Workspace.tsx` posts the ring to `src/lib/spatial/analysis-worker.ts`, a Web Worker that derives geometry (`geometry.ts`), samples terrain, then calls `/api/soil` and `/api/climate`. Each source can fail independently; failures surface as labelled "Partial data" warnings rather than aborting the run.
3. `src/lib/agronomy/suitability.ts` scores every crop in the catalogue client-side against the requirement ranges in `src/lib/agronomy/crops/`.
4. `/api/report` streams the DeepSeek interpretation; `src/lib/report/pdf.ts` assembles the export, including `map-image.ts` for the boundary snapshot.

## Crop model

`src/lib/agronomy/crops/` holds **74 crops across 11 groups** — cereals, grain legumes, roots and tubers, oilseeds, fibre, beverages, tree fruit and nuts, vegetables, fodder, spices and industrial crops. Each entry is data only: tolerated and optimum bands for pH, altitude, rainfall and mean temperature, plus a cold limit, slope ceiling, drainage sensitivity, cycle length and (for annuals) seasonal water requirement.

Scoring is deterministic and runs in the browser, so a site is compared against the whole catalogue on every assessment. It uses a limiting-factor weighting — 55 % of the score comes from the weakest factor, 45 % from the mean — so one hard constraint (an acid soil for maize, a slope for wheat) drags the crop down rather than being averaged away. Factors are soil reaction, altitude, slope, annual rainfall, mean temperature, cold exposure, drainage and **seasonal water balance**: the rainfall of the best matching window for the crop's cycle, measured against its water requirement. Perennials skip the seasonal factor and are judged on annual rainfall.

Classes are S1 (80+), S2 (60–79), S3 (40–59) and N (below 40).

## Site sanity checks

Before any crop is scored, the tool establishes whether there is land here and whether cultivation is plausible:

- **Location** — `/api/site` resolves the centroid through OpenStreetMap's Nominatim to a country, region and nearest
  place (cached in process memory; one request per assessment). The written interpretation uses that country and never
  assumes one.
- **Water** — Nominatim answers "Unable to geocode" for open sea, lakes and large rivers. Elevation separates sea level
  from an inland water body. A boundary over water stops with an explanation instead of producing a report.
- **Size** — boundaries over 100,000 ha are refused as a mis-drag or a region, and parcels over 20,000 ha carry a
  warning that the ranking is a regional screen.
- **Feasibility** (`src/lib/spatial/feasibility.ts`) — a deterministic verdict of viable / marginal / not-viable from
  rainfall, heat, frost, slope, acid or alkaline extremes and area. A not-viable site hides the crop ranking, and the
  prompt tells the model to state the impossibility and the conditions that would have to change rather than sell a
  planting plan.

Adding crops costs nothing at runtime. The interpretation prompt carries only the six leading assessments plus the ruled-out summary, so the catalogue can grow without growing the model bill.

`leaflet-draw@1.0.4` is a plain IIFE that expects a global `L`, which webpack's Leaflet build never sets.
`src/lib/leaflet-global.ts` publishes the global and must stay imported before the plugin.

## Data sources

- **Soil** — ISRIC SoilGrids v2.0 (`rest.isric.org`), 0–30 cm mean of five sample points, CC BY 4.0.
- **Climate** — Open-Meteo ERA5 archive, normals over complete calendar years only, CC BY 4.0.
- **Elevation** — Open-Meteo elevation endpoint.
- **Imagery** — Esri World Imagery tiles.
- **Place lookup** — OpenStreetMap Nominatim, one request per assessment.

Soil and climate calls degrade to a labelled warning when the upstream service is unavailable; the report is
still produced from whatever indicators were retrieved. Both routes express that degradation as
`200 { available: false, reason }` rather than a 5xx, because some CDNs replace a 5xx body with their own
error page and the reason would never reach the interface.

## Soil data strategy

Soil is the only indicator with a single upstream source, and that source has had outages. The resolution order in
`/api/soil` is deliberate:

1. **cache** — a reading for the same grid cell younger than 180 days, served immediately;
2. **live** — ISRIC, with a four-second deadline per sample point and samples fetched in parallel;
3. **stale cache** — the last reading for that cell, however old, flagged `stale: true`;
4. **labelled gap** — `available: false` with the reason, so the rest of the assessment proceeds.

Step 3 means that once a cell has been assessed, a repeat assessment keeps working through an outage. Step 1 plus
pre-seeding means it never needs the live service at all. To pre-seed the cache for a region:

```bash
node scripts/prefill-soil.mjs --bbox=33.9,-4.7,41.9,5.0 --step=0.05 --concurrency=2
```

It calls the deployed `/api/soil` route, so cached payloads are byte-for-byte what the app would produce, and every
successful call also writes the cache row. Run it while the provider is healthy; the `/api/health` endpoint reports
`providers.soil` and `providers.climate` so you can see when it is.

A future improvement is a second live soil provider for Africa (30 m resolution). That has not been wired in because
the provider contract could not be verified from here, and shipping unverified soil values into an agronomic product
would be worse than the outage.

## Notes on the written interpretation

The narrative is generated by a language model from the measured values. It is commentary on the numbers,
not a substitute for a field visit. That statement, and a full account of the method and its limits, is published
on `/methodology` (also linked from the results sheet) and referenced on `/privacy`, `/contact`, `/terms` and `/dmca`;
the scoring tables themselves are deterministic.

## Brand

Two names changed, and they are separate things.

The product is **Terrafact**. It was renamed from Land IQ because a US company trading as Land IQ specialises in
crop mapping. The wordmark, favicon, reports, legal pages and reference codes (`TFA-`) all follow
`siteConfig.name` in `src/lib/site.ts`.

The company is **Alethevis**, at <https://www.alethevis.org>, formerly GEODESIA at geodesia.online. The company
name appears as the data controller in the privacy notice, as the owner in the copyright and DMCA pages, as the
publisher in structured data, and in the site footer. `siteConfig.company` is the single switch for it.

The product lives at `terrafact.alethevis.org`. The retired host `landiq.geodesia.online` is listed in
`LEGACY_HOSTS` and permanently redirects to the canonical origin. The old mailbox is refused the same way, so a
stale environment variable cannot republish a dead address.

Before investing further in either name, get a trademark screen in Kenya (KIPI) and in the markets you intend to
sell into.
