// Pure crafting math. Missing prices are NaN and propagate to every result.
import type { Recipe } from './types'

export type Mode = 'instant' | 'order'

const ORDER_FEE = 0.025 // setup fee of buy and sell orders
const salesTax = (premium: boolean) => (premium ? 0.04 : 0.08)

/** Production bonus in % (18 city, +15 city specialty, +59 focus, +10/20 daily) to return rate. */
export const returnRate = (bonus: number) => bonus / (100 + bonus)

/**
 * Focus per potion: every 10 000 focus cost efficiency halves it. Efficiency = mastery × 30
 * + own spec × 268 + other specs × 18, written here as own × 250 + all specs × 18 (same model as albioncodex.com).
 */
export const focusCost = (base: number, mastery: number, spec: number, allSpecs: number) =>
  base * 0.5 ** ((mastery * 30 + spec * 250 + allSpecs * 18) / 10_000)

/** Unit cost of an item bought at a market price: directly, or with a buy order. */
export const buyCost = (price: number, mode: Mode) => price * (mode === 'order' ? 1 + ORDER_FEE : 1)

/** Silver received per unit sold at a market price: with a sell order, or directly to buy orders. */
export const sellNet = (price: number, mode: Mode, premium: boolean) =>
  price * (1 - salesTax(premium) - (mode === 'order' ? ORDER_FEE : 0))

// Recipes list resources per craft (5 or 10 potions): everything below is split per potion.

/**
 * Station fee per potion: item value × 0.1125 nutrition × fee / 100, where a potion is worth
 * its resources (40 each, artifacts excluded). Checked in game: T7 gigantisme, fee 670, 10 potions = 8 683.
 */
export const stationFee = (r: Recipe, usageFee: number) =>
  (r.ingredients.reduce((n, i) => n + (i.artifact ? 0 : i.count), 0) * 40 * 0.1125 * usageFee) / 100 / r.amount

/** Cost of one potion. Artifacts are never returned. */
export const potionCost = (r: Recipe, price: (id: string) => number, rrr: number, usageFee: number) =>
  r.ingredients.reduce((sum, i) => sum + price(i.id) * i.count * (i.artifact ? 1 : 1 - rrr), 0) / r.amount + stationFee(r, usageFee)

// Artifacts (rare animal parts, T3/T5/T7) convert for free and without return.

/** Rare animal remains given by one artifact of tier 3, 5 or 7. */
export const REMAINS: Record<number, number> = { 3: 5, 5: 10, 7: 25 }

/** Remains per arcane extract of level 1, 2, 3, the enchantment of the potion it is used in. */
export const EXTRACT_REMAINS = [0, 1, 3, 9]

/** Cost of one artifact of `tier` split from one of tier `from`: T7 → 2 T5 → 4 T3. */
export const splitCost = (price: number, from: number, tier: number) => price / 2 ** ((from - tier) / 2)
