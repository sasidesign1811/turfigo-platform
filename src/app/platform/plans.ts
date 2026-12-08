import type { PlanConfig } from './types'

/** Fallback shown before the first load. The live values come from the `plans` table. */
export const DEFAULT_PLANS: PlanConfig[] = [
  { key: 'free', name: 'Starter', monthlyPrice: 0, commissionRate: 12 },
  { key: 'pro', name: 'Pro', monthlyPrice: 1999, commissionRate: 6 },
  { key: 'enterprise', name: 'Enterprise', monthlyPrice: 4999, commissionRate: 3 },
]
