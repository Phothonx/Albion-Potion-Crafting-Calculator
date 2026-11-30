<script lang="ts">
  import { CITIES, SERVERS } from '../lib/api'
  import { returnRate } from '../lib/calc'
  import { BUY, SELL, pct } from '../lib/format'
  import { SPECS, bonus, names, recipes, settings } from '../lib/state.svelte'

  const specName = (s: string) => names[recipes.find((r) => r.family === s)?.base ?? ''] ?? (s === 'ALCOHOL' ? 'Alcool' : s)
</script>

<section class="panel">
  <label>Serveur <select bind:value={settings.server}>{#each Object.keys(SERVERS) as s}<option>{s}</option>{/each}</select></label>
  <label>Ville <select bind:value={settings.city}>{#each CITIES as c}<option>{c}</option>{/each}</select></label>
  <label>Ingrédients <select bind:value={settings.buyMode}>{#each Object.entries(BUY) as [v, l]}<option value={v}>{l}</option>{/each}</select></label>
  <label>Potions <select bind:value={settings.sellMode}>{#each Object.entries(SELL) as [v, l]}<option value={v}>{l}</option>{/each}</select></label>
  <label>Frais de station <input type="number" bind:value={settings.usageFee} /></label>
  <label title="+15 dans une ville avec bonus potions">Bonus ville % <input type="number" bind:value={settings.cityBonus} /></label>
  <label title="+10 ou +20 les jours de bonus">Bonus du jour % <input type="number" bind:value={settings.dailyBonus} /></label>
  <label>Actualisation (min) <input type="number" min="1" bind:value={settings.refreshMinutes} /></label>
  <label class="row"><input type="checkbox" bind:checked={settings.premium} /> Premium</label>
  <span class="muted">Retour : {pct(returnRate(bonus(false)))} · avec focus {pct(returnRate(bonus(true)))}</span>
  <details>
    <summary>Spécialisations (coût du focus)</summary>
    <div>
      <label>Maîtrise alchimiste <input type="number" bind:value={settings.mastery} /></label>
      {#each SPECS as s}<label>{specName(s)} <input type="number" bind:value={settings.specs[s]} /></label>{/each}
    </div>
  </details>
</section>

<style>
  section, details div { display: flex; flex-wrap: wrap; align-items: end; gap: 8px 16px; }
  label { display: flex; flex-direction: column; gap: 2px; color: var(--muted); font-size: 12px; }
  label.row { flex-direction: row; align-items: center; font-size: 14px; }
  details { flex-basis: 100%; }
  summary { cursor: pointer; color: var(--muted); }
  details div { margin-top: 8px; }
</style>
