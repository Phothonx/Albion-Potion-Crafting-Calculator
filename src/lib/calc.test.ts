import { expect, test } from 'vitest'
import { buyCost, focusCost, potionCost, returnRate, sellNet, splitCost, stationFee } from './calc'
import type { Recipe } from './types'

test('return rate', () => {
  expect(returnRate(18)).toBeCloseTo(0.1525, 4)
  expect(returnRate(18 + 59)).toBeCloseTo(0.435, 3)
})

test('focus halves every 10 000 efficiency', () => {
  expect(focusCost(1000, 0, 40, 0)).toBe(500)
})

test('buy and sell with fees and taxes', () => {
  expect(buyCost(1000, 'instant')).toBe(1000)
  expect(buyCost(800, 'order')).toBeCloseTo(820)
  expect(sellNet(1000, 'order', true)).toBeCloseTo(935)
  expect(sellNet(800, 'instant', false)).toBeCloseTo(736)
  expect(sellNet(NaN, 'instant', true)).toBeNaN()
})

test('potion cost', () => {
  const recipe: Recipe = {
    ...{ id: 'T4_POTION_LAVA', base: 'T4_POTION_LAVA', family: 'POTION_LAVA', tier: 4, enchant: 0, amount: 10, focus: 56 },
    ingredients: [
      { id: 'ARTIFACT', count: 1, artifact: true },
      { id: 'MILK', count: 16, artifact: false },
    ],
  }
  expect(stationFee(recipe, 600)).toBeCloseTo(43.2) // 16 × 4.5 × 600 / 100 / 10 potions, artifact excluded
  const cost = potionCost(recipe, (id) => (id === 'ARTIFACT' ? 10_000 : 100), 0.2, 600)
  // (artifact + milk after 20 % return) / 10 potions + station fee per potion
  expect(cost).toBeCloseTo((10_000 + 1280) / 10 + 43.2)
})

test('station fee matches the game', () => {
  // T7 gigantisme (POTION_REVIVE): 144 resources per craft of 5, fee 670 → 8 683 for 10 potions
  const ingredients = [72, 36, 18, 18].map((count, i) => ({ id: `R${i}`, count, artifact: false }))
  const recipe = { id: 'T7_POTION_REVIVE', base: 'T7_POTION_REVIVE', family: 'POTION_REVIVE', tier: 7, enchant: 0, amount: 5, focus: 1020, ingredients }
  expect(Math.round(10 * stationFee(recipe, 670))).toBe(8683)
})

test('artifact split', () => {
  expect(splitCost(8000, 7, 3)).toBe(2000)
  expect(splitCost(8000, 7, 5)).toBe(4000)
  expect(splitCost(8000, 5, 5)).toBe(8000)
})
