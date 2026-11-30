export type Ingredient = { id: string; count: number; artifact: boolean }

export type Recipe = {
  id: string // T6_POTION_HEAL@2
  base: string // T6_POTION_HEAL
  family: string // POTION_HEAL, also the specialization key
  tier: number
  enchant: number
  amount: number // potions per craft
  focus: number // focus per potion before specializations
  ingredients: Ingredient[] // counts per craft
}

export type RecipeData = { updated: string; recipes: Recipe[]; names: Record<string, string> }
