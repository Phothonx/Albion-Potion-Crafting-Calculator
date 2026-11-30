// Rebuilds src/data/recipes.json from the game data dumps: npm run update-recipes
import { writeFileSync } from 'node:fs'
import type { Recipe, RecipeData } from '../src/lib/types.ts'

const DUMPS = 'https://raw.githubusercontent.com/ao-data/ao-bin-dumps/master'
const list = (x: any): any[] => (x == null ? [] : Array.isArray(x) ? x : [x])
const get = async (file: string) => (await fetch(`${DUMPS}/${file}`)).json()

const [items, localized] = await Promise.all([get('items.json'), get('formatted/items.json')])

const toRecipe = (base: string, tier: number, enchant: number, req: any): Recipe => ({
  id: enchant ? `${base}@${enchant}` : base,
  base,
  family: base.slice(3),
  tier,
  enchant,
  amount: Number(req['@amountcrafted'] ?? 1),
  focus: Number(req['@craftingfocus'] ?? 0),
  ingredients: list(req.craftresource).map((r) => ({
    id: r['@uniquename'],
    count: Number(r['@count']),
    artifact: '@maxreturnamount' in r,
  })),
})

const recipes = Object.values(items.items)
  .flatMap(list)
  // T1_ to T8_ only: skips UNIQUE_* prototypes and event items
  .filter((i) => /^T\d_/.test(i?.['@uniquename']) && i['@shopsubcategory1'] === 'potions' && i.craftingrequirements && i['@tradable'] !== 'false')
  .flatMap((i) => [
    toRecipe(i['@uniquename'], Number(i['@tier']), 0, list(i.craftingrequirements)[0]),
    ...list(i.enchantments?.enchantment).map((e) =>
      toRecipe(i['@uniquename'], Number(i['@tier']), Number(e['@enchantmentlevel']), list(e.craftingrequirements)[0]),
    ),
  ])
  .sort((a, b) => a.family.localeCompare(b.family) || a.tier - b.tier || a.enchant - b.enchant)

const ids = new Set([...recipes.flatMap((r) => [r.base, ...r.ingredients.map((i) => i.id)]), 'T1_ALCHEMY_COMMON']) // remains, made from artifacts
const names = Object.fromEntries(
  localized.filter((l: any) => ids.has(l.UniqueName)).map((l: any) => [l.UniqueName, l.LocalizedNames?.['FR-FR'] ?? l.UniqueName]),
)

const data: RecipeData = { updated: new Date().toISOString().slice(0, 10), recipes, names }
writeFileSync(new URL('../src/data/recipes.json', import.meta.url), JSON.stringify(data, null, 1))
console.log(`${recipes.length} recettes, ${ids.size} objets`)
