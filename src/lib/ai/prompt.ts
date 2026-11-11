import type { ParcelAnalysis } from '../spatial/types'
import type { CropAssessment } from '../agronomy/suitability'
import { CLASS_LABEL } from '../agronomy/suitability'

const n = (v: number | null | undefined, digits = 1, unit = '') =>
  v == null || !Number.isFinite(v) ? 'not available' : `${v.toFixed(digits)}${unit}`

export const SYSTEM_PROMPT = `You are a land evaluation specialist writing the interpretation section of a formal agricultural feasibility report.

The site can be anywhere in the world. Its country, region and nearest place are given in the measured data when they could be resolved. Use them. Never assume a country that is not stated; if the location is unresolved, describe the site by its coordinates and measured climate rather than inventing a place.

Rules you must follow:
- Every number in the measured data block has already been computed from satellite and reanalysis datasets. Use those figures exactly. Never invent, round differently, or estimate a value that is not given.
- A feasibility verdict is supplied. If it is "not-viable", say so plainly in your first paragraph and explain the cause. Do not produce a cropping plan for an impossible site; instead say what would have to change, or what the land is realistically suited to.
- If the verdict is "marginal", build the constraints into the plan instead of writing around them.
- The suitability scores come from a deterministic screening engine over a fixed crop catalogue. Keep its ranking, but do not pretend the catalogue is exhaustive: where the measured environment falls outside what those crops need, say so and name well-known alternatives from general agronomy, flagged as outside the engine's list. Never invent yields, prices or costs.
- Where a value is marked "not available", say the assessment is limited by that gap rather than filling it in.
- Write for a landowner or investor who is not an agronomist: plain sentences, no jargon left unexplained, no marketing tone.
- Use the local context of the stated country — seasons, rainfall regime, realistic capital. Use British spelling and metric units.
- This is an interpretation, not a guarantee of yield or profit.`

export function buildUserPrompt(analysis: ParcelAnalysis, ranked: CropAssessment[]): string {
  const { parcel, terrain, soil, climate, location, feasibility } = analysis
  const [lon, lat] = parcel.centroid
  const top = ranked.slice(0, 6)

  const rankingBlock = top
    .map((a, i) => {
      const limits = a.limiting.length
        ? a.limiting.map((f) => `${f.factor} ${f.direction} requirement (${f.observed}, needs ${f.required})`).join('; ')
        : 'no factor scored below 70'
      return `${i + 1}. ${a.crop.name} — score ${a.score}/100, class ${a.class} (${CLASS_LABEL[a.class]}). Limiting factors: ${limits}.`
    })
    .join('\n')

  const rejected = ranked
    .filter((a) => a.class === 'N')
    .slice(0, 4)
    .map((a) => `${a.crop.name} (${a.limiting[0]?.factor ?? 'multiple factors'})`)
    .join(', ')

  const feasibilityBlock = [`- Verdict: ${feasibility.level}`, ...feasibility.reasons.map((reason) => `- ${reason}`)].join(
    '\n',
  )

  // For an impossible site the crop screen is not evidence of anything, so do not
  // hand the model a ranking it might promote into a recommendation.
  const rankingSection =
    feasibility.level === 'not-viable'
      ? `ENGINE RANKING
The physical screen ran over ${ranked.length} crops, but its output is not meaningful here because cultivation is not viable at this site as drawn.${
          top[0] ? ` The highest physical fit was ${top[0].crop.name} (${top[0].score}/100), which must not be read as a recommendation.` : ''
        }`
      : `ENGINE RANKING
The engine screened ${ranked.length} crops on physical requirements. The six leading results follow.
${rankingBlock}
${rejected ? `\nRuled out by the engine: ${rejected}.` : ''}`

  return `MEASURED DATA

Site location
- Country: ${location?.country ?? 'not resolved'}
- Region: ${location?.admin1 ?? 'not resolved'}
- Nearest place: ${location?.place ?? 'not resolved'}
- Centroid: ${lat.toFixed(5)}, ${lon.toFixed(5)}

Parcel
- Reference: ${analysis.reference}
- Area: ${parcel.areaHa.toFixed(2)} ha (${parcel.areaAcres.toFixed(2)} acres)
- Perimeter: ${Math.round(parcel.perimeterM)} m

FEASIBILITY PRE-CHECK (deterministic, computed before crop scoring)
${feasibilityBlock}

Terrain${terrain ? '' : ': not available'}
${
  terrain
    ? `- Mean elevation: ${n(terrain.elevation.mean, 0, ' m')} (range ${n(terrain.elevation.min, 0)}\u2013${n(terrain.elevation.max, 0, ' m')})
- Mean slope: ${n(terrain.slopeDeg.mean, 1, '\u00b0')}, maximum ${n(terrain.slopeDeg.max, 1, '\u00b0')}
- Relief: ${n(terrain.relief, 0, ' m')}; dominant aspect ${terrain.dominantAspect}
- Source: ${terrain.source}`
    : ''
}

Soil${soil ? '' : ': not available'}
${
  soil
    ? `- pH (water): ${n(soil.ph, 1)}
- Organic carbon: ${n(soil.organicCarbonPct, 2, '%')}
- Total nitrogen: ${n(soil.nitrogenPct, 2, '%')}
- Texture: ${soil.textureClass ?? 'not available'} (clay ${n(soil.clayPct, 0, '%')}, sand ${n(soil.sandPct, 0, '%')}, silt ${n(soil.siltPct, 0, '%')})
- Cation exchange capacity: ${n(soil.cec, 1, ' cmol(c)/kg')}
- Inferred drainage: ${soil.drainage ?? 'not available'}
- Source: ${soil.source}`
    : ''
}

Climate${climate ? '' : ': not available'}
${
  climate
    ? `- Mean annual rainfall: ${n(climate.annualRainfallMm, 0, ' mm')} over ${climate.yearsAnalysed} years
- Rainfall pattern: ${climate.rainfallPattern}; long rains (Mar\u2013May) ${n(climate.longRainsMm, 0, ' mm')}, short rains (Oct\u2013Dec) ${n(climate.shortRainsMm, 0, ' mm')}
- Dry months (under 60 mm): ${climate.dryMonths} of 12
- Mean temperature: ${n(climate.meanTempC, 1, ' \u00b0C')} (mean max ${n(climate.meanTMaxC, 1)}, mean min ${n(climate.meanTMinC, 1)})
- Lowest recorded temperature: ${n(climate.absMinTempC, 1, ' \u00b0C')}; frost days per year ${n(climate.frostDaysPerYear, 1)}
- Growing degree days above 10 \u00b0C: ${n(climate.gddBase10, 0)}
- Source: ${climate.source}`
    : ''
}

ENGINE RANKING
${rankingSection.replace('ENGINE RANKING\n', '')}

WRITE THE FOLLOWING SECTIONS IN MARKDOWN, USING THESE EXACT HEADINGS

## Site character
Two or three sentences describing what kind of land this is, drawn only from the measured data, naming the actual country or region.

## Feasibility
State the verdict and the single most important constraint, or confirm that the site is workable. Do not repeat every measured value.

## Why the ranking came out this way
Explain the leading crop and why the next contenders sit below it. If no crop is genuinely suitable, say that instead of promoting the least bad option.

## Recommended cropping plan
For a viable or marginal site: a primary crop and one complementary or rotation crop, with the season to plant given the rainfall pattern and an approximate area split. For a not-viable site: state what would have to change before cultivation is worth attempting, including irrigated or non-crop alternatives if relevant.

## What to fix before planting
Concrete interventions tied to the limiting factors above. Give quantities or specifications where the data supports it.

## Limits of this assessment
State plainly what a modelled desktop assessment cannot tell them, and which measured value most needs confirming on the ground.`
}
