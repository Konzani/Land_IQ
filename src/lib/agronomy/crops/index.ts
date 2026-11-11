import { beverages } from './beverages'
import { cereals } from './cereals'
import { fodder } from './fodder'
import { industrial } from './industrial'
import { legumes } from './legumes'
import { oilseeds } from './oilseeds'
import { roots } from './roots'
import { spices } from './spices'
import { treeCrops } from './trees'
import { vegetables } from './vegetables'
import type { Crop } from './types'

/**
 * The screened crop set. Adding entries here costs nothing at runtime: scoring
 * is deterministic and local, and the interpretation prompt only ever carries
 * the leading handful plus the ruled-out list.
 */
export const CROPS: Crop[] = [
  ...cereals,
  ...legumes,
  ...roots,
  ...oilseeds,
  ...industrial,
  ...beverages,
  ...treeCrops,
  ...vegetables,
  ...fodder,
  ...spices,
]

export type { Crop, CropGroup, Range } from './types'
export { GROUP_LABEL } from './types'
