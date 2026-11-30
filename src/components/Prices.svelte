<script lang="ts">
  import Age from './Age.svelte'
  import { fmt, place } from '../lib/format'
  import { price, settings } from '../lib/state.svelte'

  /** Item prices in each market; markets without any order are hidden when `hideEmpty`. */
  let { id, places, hideEmpty = false }: { id: string; places: readonly string[]; hideEmpty?: boolean } = $props()
  const rows = $derived(places.map((p) => ({ p, price: price(id, p) })).filter((r) => !hideEmpty || r.price?.sell || r.price?.buy))
</script>

<table>
  <thead><tr><th>Lieu</th><th class="num">Ordre de vente min</th><th class="num">Ordre d'achat max</th></tr></thead>
  <tbody>
    {#each rows as { p, price }}
      <tr class:muted={p !== settings.city}>
        <td>{place(p)}</td>
        <td class="num">{fmt(price?.sell || NaN)} <Age date={price?.sellDate} /></td>
        <td class="num">{fmt(price?.buy || NaN)} <Age date={price?.buyDate} /></td>
      </tr>
    {/each}
  </tbody>
</table>
