import data from '../data/recipes.json'
import { CITIES, DENS, fetchHistory, fetchPrices, key, type City, type Day, type Price, type Server } from './api'
import { buyCost, focusCost, potionCost, returnRate, sellNet, type Mode } from './calc'
import type { Recipe, RecipeData } from './types'

export const { recipes, names } = data as RecipeData
/** Specialization nodes of the alchemist tree: one per potion family, plus alcohol. */
export const SPECS = [...new Set(recipes.map((r) => r.family)), 'ALCOHOL']

const defaults = {
  server: 'Europe' as Server,
  city: 'Lymhurst' as City,
  buyMode: 'instant' as Mode,
  sellMode: 'order' as Mode,
  premium: true,
  usageFee: 600,
  cityBonus: 0, // +15 in a city with a potion crafting bonus
  dailyBonus: 0, // +10 or +20 on bonus days
  refreshMinutes: 15,
  tab: 'potions' as 'potions' | 'artifacts',
  mastery: 100,
  specs: {
    ALCOHOL: 55, POTION_ACID: 43, POTION_BERSERK: 31, POTION_CLEANSE: 53, POTION_CLEANSE2: 53, POTION_COOLDOWN: 64,
    POTION_ENERGY: 50, POTION_GATHER: 60, POTION_HEAL: 58, POTION_LAVA: 100, POTION_MOB_RESET: 35, POTION_REVIVE: 100,
    POTION_SLOWFIELD: 35, POTION_STONESKIN: 76, POTION_TORNADO: 45,
  } as Record<string, number>,
  overrides: {} as Record<string, number | null>, // manual ingredient prices
}

const STORAGE = 'albion-potions:settings'
const load = (): typeof defaults => {
  try {
    return { ...defaults, ...JSON.parse(localStorage.getItem(STORAGE) ?? '{}') }
  } catch {
    return defaults
  }
}
export const settings = $state(load())
$effect.root(() => {
  $effect(() => localStorage.setItem(STORAGE, JSON.stringify(settings)))
})

const itemIds = [...new Set(recipes.flatMap((r) => [r.id, ...r.ingredients.map((i) => i.id)]))]

/** Artifacts that split and turn into remains: T3/T5/T7 rare animal parts (dragon blood is T4/T6/T8). */
export const ARTIFACTS = itemIds.filter((id) => /^T[357]_ALCHEMY_RARE_/.test(id)).sort()
export const REMAINS_ID = 'T1_ALCHEMY_COMMON'
export const EXTRACTS = [1, 2, 3].map((level) => `T1_ALCHEMY_EXTRACT_LEVEL${level}`)
const alchemyIds = [...ARTIFACTS, REMAINS_ID, ...EXTRACTS]

class Market {
  prices = $state.raw<Record<string, Price>>({})
  places = $state.raw<string[]>([]) // cities, then smugglers' dens with alchemy prices
  history = $state.raw<Record<string, Day[]>>({}) // in settings.city
  updated = $state<Date>()
  loading = $state(false)
  error = $state('')

  async refresh() {
    this.loading = true
    try {
      const { server, city } = settings
      const [prices, alchemy, history] = await Promise.all([
        fetchPrices(server, itemIds),
        fetchPrices(server, alchemyIds, [...CITIES, DENS]),
        fetchHistory(server, city, itemIds),
      ])
      this.prices = { ...prices, ...alchemy }
      this.places = [...new Set(Object.keys(this.prices).map((k) => k.slice(0, k.lastIndexOf('/'))))]
      this.history = history
      this.updated = new Date()
      this.error = ''
    } catch (e) {
      this.error = `Échec de l'actualisation : ${e}`
    } finally {
      this.loading = false
    }
  }
}
export const market = new Market()

export const label = (r: Recipe) => `T${r.tier}.${r.enchant} ${names[r.base] ?? r.base}`
export const price = (id: string, city: string = settings.city): Price | undefined => market.prices[key(city, id)]
export const bonus = (focus: boolean) => 18 + settings.cityBonus + settings.dailyBonus + (focus ? 59 : 0)
const lastWeek = (id: string) => market.history[id]?.slice(-7) ?? []

/**
 * Price of an item on one order side in settings.city. Falls back to last week's average
 * when the price is missing or more than 3× off it (troll orders).
 */
export function marketPrice(id: string, side: 'sell' | 'buy') {
  const raw = price(id)?.[side] || NaN
  const days = lastWeek(id)
  const avg = days.reduce((s, d) => s + d.avg * d.count, 0) / days.reduce((s, d) => s + d.count, 0)
  const value = Number.isFinite(avg) && !(raw <= 3 * avg && raw >= avg / 3) ? avg : raw
  return { value, estimated: value !== raw && Number.isFinite(value) }
}

/** Ingredient unit cost: manual price, else market price (buying directly takes sell orders). */
export const ingredientPrice = (id: string, mode = settings.buyMode) =>
  settings.overrides[id] || buyCost(marketPrice(id, mode === 'instant' ? 'sell' : 'buy').value, mode)

/** Cheapest unit cost of an item over every market, raw prices without the troll filter. */
export function cheapest(id: string, mode = settings.buyMode) {
  const side = mode === 'instant' ? 'sell' : 'buy'
  const offers = market.places.map((place) => ({ place, v: buyCost(price(id, place)?.[side] || NaN, mode) })).filter((o) => o.v)
  return offers.sort((a, b) => a.v - b.v)[0] ?? { place: '', v: NaN }
}

/** Every number shown for a recipe, per potion. */
export function analyse(r: Recipe, buyMode = settings.buyMode, sellMode = settings.sellMode) {
  const cost = (focus: boolean) => potionCost(r, (id) => ingredientPrice(id, buyMode), returnRate(bonus(focus)), settings.usageFee)
  const allSpecs = SPECS.reduce((sum, s) => sum + (settings.specs[s] || 0), 0)
  const sale = marketPrice(r.id, sellMode === 'order' ? 'sell' : 'buy') // selling directly fills buy orders
  const sell = sellNet(sale.value, sellMode, settings.premium)
  const [costNoFocus, costFocus] = [cost(false), cost(true)]
  const focus = focusCost(r.focus, settings.mastery, settings.specs[r.family] || 0, allSpecs)
  const days = lastWeek(r.id)
  const p = price(r.id)
  return {
    sell,
    cost: costNoFocus,
    profit: sell - costNoFocus,
    margin: (sell - costNoFocus) / costNoFocus,
    costFocus,
    profitFocus: sell - costFocus,
    focus,
    silverPerFocus: (sell - costFocus) / focus,
    volume: days.reduce((n, d) => n + d.count, 0) / days.length, // per day over the last week
    date: sellMode === 'order' ? p?.sellDate : p?.buyDate,
    estimated: sale.estimated,
  }
}
export type Analysis = ReturnType<typeof analyse>
