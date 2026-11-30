<script lang="ts">
  import Artifacts from './components/Artifacts.svelte'
  import Dashboard from './components/Dashboard.svelte'
  import Detail from './components/Detail.svelte'
  import Settings from './components/Settings.svelte'
  import { market, recipes, settings } from './lib/state.svelte'

  const TABS = { potions: 'Potions', artifacts: 'Artefacts' }
  let selected = $state<string>()
  const recipe = $derived(recipes.find((r) => r.id === selected))

  // refresh() reads settings.server/city synchronously, so this re-runs when they change.
  $effect(() => {
    market.refresh()
    const timer = setInterval(() => market.refresh(), Math.max(1, settings.refreshMinutes || 15) * 60_000)
    return () => clearInterval(timer)
  })
</script>

<header>
  <h1>Potions Albion</h1>
  <nav>
    {#each Object.entries(TABS) as [tab, title]}
      <button class:active={settings.tab === tab} onclick={() => (settings.tab = tab as keyof typeof TABS)}>{title}</button>
    {/each}
  </nav>
  {#if market.error}<span class="bad">{market.error}</span>{/if}
  <span class="muted">{market.updated ? `Prix du ${market.updated.toLocaleTimeString('fr-FR')}` : 'Chargement des prix…'}</span>
  <button onclick={() => market.refresh()} disabled={market.loading}>{market.loading ? 'Actualisation…' : 'Actualiser'}</button>
</header>
<Settings />
<main>
  {#if settings.tab === 'artifacts'}
    <Artifacts />
  {:else}
    {#if recipe}<Detail {recipe} onclose={() => (selected = undefined)} />{/if}
    <Dashboard bind:selected />
  {/if}
</main>

<style>
  header { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }
  h1 { font-size: 20px; }
  nav { display: flex; gap: 4px; margin-right: auto; }
  nav .active { border-color: var(--accent); background: color-mix(in srgb, var(--accent) 18%, transparent); }
</style>
