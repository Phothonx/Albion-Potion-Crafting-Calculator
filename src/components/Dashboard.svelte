<script lang="ts">
  import Age from './Age.svelte'
  import { fmt, icon, pct } from '../lib/format'
  import { analyse, label, recipes, type Analysis } from '../lib/state.svelte'

  let { selected = $bindable() }: { selected?: string } = $props()

  type Col = Exclude<keyof Analysis, 'date' | 'estimated'>
  const cols: [Col, string, (n: number) => string, string][] = [
    ['sell', 'Vente nette', fmt, 'Silver reçu par potion vendue, après taxe de vente (et frais d’ordre en ordre de vente). ≈ = moyenne de la semaine'],
    ['cost', 'Coût', fmt, 'Coût d’une potion sans focus : ingrédients moins le retour, artefact plein tarif, plus frais de station'],
    ['profit', 'Profit', fmt, 'Vente nette − coût, par potion'],
    ['margin', 'Marge', pct, 'Profit / coût'],
    ['costFocus', 'Coût focus', fmt, 'Coût d’une potion en utilisant le focus (retour plus élevé)'],
    ['profitFocus', 'Profit focus', fmt, 'Vente nette − coût focus, par potion'],
    ['focus', 'Focus / potion', fmt, 'Points de focus consommés par potion, après spécialisations'],
    ['silverPerFocus', 'Silver / focus', fmt, 'Profit focus d’une potion divisé par son coût en focus'],
    ['volume', 'Vendus / jour', fmt, 'Quantité moyenne vendue par jour dans ta ville sur la dernière semaine'],
  ]

  let search = $state('')
  let minVolume = $state(0)
  let sort = $state<Col>('profit')
  let desc = $state(true)

  const rows = $derived.by(() => {
    const val = (n: number) => (Number.isFinite(n) ? n : desc ? -Infinity : Infinity) // missing values last
    return recipes
      .filter((r) => label(r).toLowerCase().includes(search.toLowerCase()))
      .map((r) => ({ r, a: analyse(r) }))
      .filter(({ a }) => !minVolume || a.volume >= minVolume)
      .sort((x, y) => (val(x.a[sort]) - val(y.a[sort])) * (desc ? -1 : 1))
  })

  const toggle = (c: Col) => {
    desc = sort !== c || !desc
    sort = c
  }
</script>

<section class="panel">
  <input type="search" placeholder="Filtrer : T8, soin, .3…" bind:value={search} />
  <label>Vendus / jour min <input type="number" min="0" bind:value={minVolume} /></label>
  <div class="scroll">
    <table>
      <thead>
        <tr>
          <th>Potion</th>
          <th>Âge</th>
          {#each cols as [c, title, , help]}
            <th class="num" title={help}><button onclick={() => toggle(c)}>{title}{sort === c ? (desc ? ' ▾' : ' ▴') : ''}</button></th>
          {/each}
        </tr>
      </thead>
      <tbody>
        {#each rows as { r, a } (r.id)}
          <tr class:selected={r.id === selected}>
            <td><button onclick={() => ((selected = r.id), scrollTo({ top: 0, behavior: 'smooth' }))}><img src={icon(r.id)} alt="" loading="lazy" />{label(r)}</button></td>
            <td><Age date={a.date} /></td>
            {#each cols as [c, , format]}
              {@const signed = c.startsWith('profit') || c === 'margin' || c === 'silverPerFocus'}
              <td class="num" class:good={signed && a[c] > 0} class:bad={signed && a[c] < 0}>
                {#if c === 'sell' && a.estimated}<span class="old" title="Prix du marché absent ou aberrant : moyenne de la semaine">≈</span>{/if}
                {format(a[c])}
              </td>
            {/each}
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
</section>

<style>
  label { margin-left: 16px; }
  td button, th button { background: none; border: 0; padding: 0; color: inherit; }
  td button { display: flex; align-items: center; gap: 6px; text-align: left; }
  tr.selected { background: color-mix(in srgb, var(--accent) 18%, transparent); }
  tbody tr:hover { background: color-mix(in srgb, var(--accent) 8%, transparent); }
</style>
