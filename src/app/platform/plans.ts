import type { PlanConfig } from './types'

/** Fallback shown before the first load. The live values come from the `plans` table. */
export const DEFAULT_PLANS: PlanConfig[] = [
  { key: 'lite', name: 'Lite', monthlyPrice: 999, commissionRate: 8, locationsIncluded: 1, extraLocationPrice: 999 },
  { key: 'pro', name: 'Pro', monthlyPrice: 2499, commissionRate: 5, locationsIncluded: 1, extraLocationPrice: 1499 },
  { key: 'scale', name: 'Scale', monthlyPrice: 7999, commissionRate: 3, locationsIncluded: 5, extraLocationPrice: 999 },
]
