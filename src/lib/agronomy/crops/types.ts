/**
 * Crop requirement model.
 *
 * Ranges are the tolerated (absMin/absMax) envelope and the optimum
 * (optMin/optMax) band. They are indicative agronomic envelopes for Kenyan
 * growing conditions, drawn from published crop requirement tables; they are
 * not variety-level prescriptions. The engine scores a site against them
 * deterministically, so adding crops costs nothing at runtime or in model tokens.
 */

export interface Range {
  absMin: number
  optMin: number
  optMax: number
  absMax: number
}

export type CropGroup =
  | 'cereal'
  | 'legume'
  | 'tuber'
  | 'oilseed'
  | 'fibre'
  | 'beverage'
  | 'tree'
  | 'horticulture'
  | 'fodder'
  | 'spice'
  | 'industrial'

export const GROUP_LABEL: Record<CropGroup, string> = {
  cereal: 'Cereals',
  legume: 'Grain legumes',
  tuber: 'Roots and tubers',
  oilseed: 'Oilseeds',
  fibre: 'Fibre and industrial',
  beverage: 'Beverages',
  tree: 'Tree fruit and nuts',
  horticulture: 'Vegetables and fresh produce',
  fodder: 'Fodder',
  spice: 'Spices',
  industrial: 'Industrial',
}

export interface Crop {
  id: string
  name: string
  botanical: string
  group: CropGroup
  ph: Range
  altitudeM: Range
  rainfallMm: Range
  meanTempC: Range
  coldLimitC: number
  maxSlopeDeg: number
  drainageSensitivity: 'low' | 'moderate' | 'high'
  cycleDays: [number, number]
  /**
   * Water the crop needs across one cycle, in mm. Used for the seasonal water
   * balance against the rainfall of the best matching window. Omitted for
   * perennials, whose envelope is judged on annual rainfall.
   */
  waterNeedMm?: number
  perennial?: boolean
  note: string
}

export const r = (absMin: number, optMin: number, optMax: number, absMax: number): Range => ({
  absMin,
  optMin,
  optMax,
  absMax,
})
