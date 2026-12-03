import type { Parcel, ZonalStats } from './geometry'

export interface TerrainMetrics {
  elevation: ZonalStats
  slopeDeg: ZonalStats
  relief: number
  dominantAspect: string
  samples: number
  source: string
}

export interface SoilMetrics {
  ph: number | null
  organicCarbonPct: number | null
  clayPct: number | null
  sandPct: number | null
  siltPct: number | null
  nitrogenPct: number | null
  cec: number | null
  textureClass: string | null
  drainage: 'poor' | 'moderate' | 'good' | null
  samples: number
  source: string
  /** True when the value comes from an earlier reading because the source was down. */
  stale?: boolean
}

export interface MonthlyClimate {
  month: number
  rainfallMm: number
  tMaxC: number
  tMinC: number
}

export interface ClimateMetrics {
  annualRainfallMm: number
  meanTempC: number
  meanTMaxC: number
  meanTMinC: number
  absMinTempC: number
  frostDaysPerYear: number
  gddBase10: number
  dryMonths: number
  wettestMonth: number
  longRainsMm: number
  shortRainsMm: number
  rainfallPattern: 'bimodal' | 'unimodal' | 'aseasonal'
  monthly: MonthlyClimate[]
  yearsAnalysed: number
  source: string
  /** True when the value comes from an earlier reading because the source was down. */
  stale?: boolean
}

/** Where the parcel is, resolved from its centroid. */
export interface SiteLocation {
  resolved: boolean
  country: string | null
  countryCode: string | null
  admin1: string | null
  place: string | null
  isWater: boolean
  waterNote: string | null
}

export type FeasibilityLevel = 'viable' | 'marginal' | 'not-viable'

/** Deterministic pre-check of whether cultivation is plausible at all. */
export interface Feasibility {
  level: FeasibilityLevel
  headline: string
  reasons: string[]
}

export interface ParcelAnalysis {
  parcel: Parcel
  terrain: TerrainMetrics | null
  soil: SoilMetrics | null
  climate: ClimateMetrics | null
  location: SiteLocation | null
  feasibility: Feasibility
  generatedAt: string
  reference: string
}

export type WorkerStage = 'geometry' | 'terrain' | 'soil' | 'climate' | 'scoring'

/** A degraded data source, kept with its stage so the UI can label it. */
export interface AnalysisWarning {
  stage: WorkerStage
  message: string
}

export type WorkerMessage =
  | { type: 'progress'; stage: WorkerStage; label: string }
  | { type: 'measured'; stage: WorkerStage; detail: string }
  | { type: 'warning'; stage: WorkerStage; message: string }
  | { type: 'complete'; analysis: ParcelAnalysis }
  | { type: 'failed'; message: string }
