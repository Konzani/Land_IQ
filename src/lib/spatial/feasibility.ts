import type { ClimateMetrics, Feasibility, FeasibilityLevel, SiteLocation, SoilMetrics, TerrainMetrics } from './types'
import type { Parcel } from './geometry'

/**
 * Deterministic feasibility check, run before crop scoring.
 *
 * The crop engine assumes a field that could plausibly be cultivated; it will
 * happily rank desert, open water or a mountainside if asked. This layer answers
 * the prior question — is cultivation possible here at all — so the interface
 * and the written interpretation can say so plainly instead of dressing up an
 * impossible site with a crop ranking.
 */

const MAX_VIABLE_AREA_HA = 100_000
const LARGE_AREA_HA = 20_000

export function assessFeasibility(input: {
  parcel: Parcel
  climate: ClimateMetrics | null
  terrain: TerrainMetrics | null
  soil: SoilMetrics | null
  location: SiteLocation | null
}): Feasibility {
  const { parcel, climate, terrain, soil, location } = input
  const reasons: string[] = []
  // A mutable holder keeps TypeScript from narrowing the level to its initial
  // literal once the raise() closure is involved.
  const state: { level: FeasibilityLevel } = { level: 'viable' }

  const raise = (next: FeasibilityLevel) => {
    if (next === 'not-viable') state.level = 'not-viable'
    else if (next === 'marginal' && state.level === 'viable') state.level = 'marginal'
  }

  if (location?.isWater) {
    raise('not-viable')
    reasons.push('The boundary lies over water, not land.')
  }

  if (parcel.areaHa > MAX_VIABLE_AREA_HA) {
    raise('not-viable')
    reasons.push(
      `The parcel covers ${Math.round(parcel.areaHa).toLocaleString('en-GB')} ha, which is far beyond a single farm or estate and cannot be assessed as one management unit.`,
    )
  } else if (parcel.areaHa > LARGE_AREA_HA) {
    raise('marginal')
    reasons.push(
      `The parcel covers ${Math.round(parcel.areaHa).toLocaleString('en-GB')} ha; at this size the ranking is a regional screen rather than a field plan.`,
    )
  }

  if (climate) {
    const rain = climate.annualRainfallMm
    if (rain < 200) {
      raise('not-viable')
      reasons.push(
        `Mean annual rainfall is about ${Math.round(rain)} mm. No rainfed field crop can be grown on that; cultivation would depend entirely on irrigation, and water supply must be proven before anything else is planned.`,
      )
    } else if (rain < 400) {
      raise('marginal')
      reasons.push(
        `Mean annual rainfall is about ${Math.round(rain)} mm — marginal for rainfed cropping. Only short-cycle, drought-tolerant crops are realistic, and supplementary irrigation is advisable.`,
      )
    } else if (rain > 3000) {
      raise('marginal')
      reasons.push(
        `Mean annual rainfall is about ${Math.round(rain)} mm; drainage, erosion control and disease pressure become the limiting factors rather than water supply.`,
      )
    }

    if (climate.meanTMaxC >= 42) {
      raise('not-viable')
      reasons.push(
        `Mean daily maximum temperature is ${climate.meanTMaxC.toFixed(1)} °C, beyond the tolerance of the field crops screened.`,
      )
    } else if (climate.meanTMaxC >= 38) {
      raise('marginal')
      reasons.push(
        `Mean daily maximum temperature is ${climate.meanTMaxC.toFixed(1)} °C; heat stress will cap yields and shade or a cooler season is needed.`,
      )
    }

    if (climate.frostDaysPerYear > 30) {
      raise('marginal')
      reasons.push(
        `Frost occurs on about ${Math.round(climate.frostDaysPerYear)} days a year, which rules out most tropical crops.`,
      )
    }
  }

  if (terrain) {
    const slope = terrain.slopeDeg.mean
    if (slope > 25) {
      raise('not-viable')
      reasons.push(
        `Slopes average ${slope.toFixed(1)}°, steep enough that cultivation would require major earthworks and would carry a high erosion risk.`,
      )
    } else if (slope > 15) {
      raise('marginal')
      reasons.push(
        `Slopes average ${slope.toFixed(1)}°; terracing, contour planting and grass strips are prerequisites, not options.`,
      )
    }
  }

  if (soil?.ph != null) {
    if (soil.ph < 3.8 || soil.ph > 9.5) {
      raise('not-viable')
      reasons.push(`Soil pH is ${soil.ph.toFixed(1)}, outside the range field crops can be managed within.`)
    } else if (soil.ph < 4.5 || soil.ph > 8.5) {
      raise('marginal')
      reasons.push(`Soil pH is ${soil.ph.toFixed(1)}, which needs correction before most crops will perform.`)
    }
  }

  const headline =
    state.level === 'not-viable'
      ? 'Cultivation is not viable on this site as drawn.'
      : state.level === 'marginal'
        ? 'Cultivation is possible only with the constraints below addressed.'
        : 'The site sits inside the physical envelope for cultivation.'

  if (!reasons.length) {
    reasons.push('No hard limit was detected in the measured soil, terrain and climate values.')
  }

  return { level: state.level, headline, reasons: reasons.slice(0, 4) }
}
