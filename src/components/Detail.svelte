<script lang="ts">
  import Age from './Age.svelte'
  import Chart from './Chart.svelte'
  import Prices from './Prices.svelte'
  import { CITIES } from '../lib/api'
  import { returnRate, stationFee, type Mode } from '../lib/calc'
  import { BUY, SELL, fmt, icon, pct, place } from '../lib/format'
  import { analyse, bonus, cheapest, ingredientPrice, label, market, names, price, settings } from '../lib/state.svelte'
  import type { Recipe } from '../lib/types'

  let { recipe, onclose }: { recipe: Recipe; onclose: () => void } = $props()
  let potions = $state(100)
  let useFocus = $state(true)

  const a = $derived(analyse(recipe))
  const history = $derived(market.history[recipe.id]?.slice(-30) ?? [])
  const rrr = $derived(returnRate(bonus(useFocus)))
  const fee = $derived(stationFee(recipe, settings.usageFee))
  const modes = Object.keys(BUY) as Mode[]
</script>

<section class="panel">
  <header>
    <img src={icon(recipe.id)} alt="" />
    <div>
      <h2>{label(recipe)}</h2>
      <span class="muted">
        {fmt(a.focus)} focus / potion · taxe de fabrication {fmt(fee)} / potion (frais {settings.usageFee}) ·
        {recipe.amount} potions par craft
      </span>
    </div>
    <button onclick={onclose} aria-label="Fermer">✕</button>
  </header>

  <div class="columns">
    <div>
      <h3>Ingrédients à {settings.city}</h3>
      <div class="scroll">
        <table>
          <thead>
            <tr><th>Ingrédient</th><th class="num" title="Quantité pour un craft de {recipe.amount} potions">Qté / craft</th><th class="num">Ordre de vente min</th><th class="num">Ordre d'achat max</th><th>Moins cher</th><th>Prix utilisé</th></tr>
          </thead>
          <tbody>
            {#each recipe.ingredients as i}
              {@const p = price(i.id)}
              {@const best = cheapest(i.id)}
              <tr>
                <td><img src={icon(i.id)} alt="" /> {names[i.id] ?? i.id}{#if i.artifact}<small class="muted"> (artefact)</small>{/if}</td>
                <td class="num">{i.count}</td>
                <td class="num">{fmt(p?.sell || NaN)} <Age date={p?.sellDate} /></td>
                <td class="num">{fmt(p?.buy || NaN)} <Age date={p?.buyDate} /></td>
                <td>{fmt(best.v)} <small class="muted">{place(best.place)}</small></td>
                <td><input type="number" placeholder={fmt(ingredientPrice(i.id))} bind:value={settings.overrides[i.id]} /></td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>

      <h3>Profit par potion (sans focus / avec focus)</h3>
      <table>
        <thead><tr><th></th>{#each modes as sell}<th class="num">{SELL[sell]}</th>{/each}</tr></thead>
        <tbody>
          {#each modes as buy}
            <tr>
              <th>{BUY[buy]}</th>
              {#each modes as sell}
                {@const s = analyse(recipe, buy, sell)}
                <td class="num">
                  <span class:good={s.profit > 0} class:bad={s.profit < 0}>{fmt(s.profit)}</span> <small class="muted">{pct(s.margin)}</small> /
                  <span class:good={s.profitFocus > 0} class:bad={s.profitFocus < 0}>{fmt(s.profitFocus)}</span>
                </td>
              {/each}
            </tr>
          {/each}
        </tbody>
      </table>

      <h3>Planificateur</h3>
      <p>
        <label><input type="number" min="1" step={recipe.amount} bind:value={potions} /> potions</label>
        <label><input type="checkbox" bind:checked={useFocus} /> avec focus</label>
        <span class="muted">· retour {pct(rrr)}</span>
      </p>
      <table>
        <thead><tr><th>Ingrédient</th><th class="num">Consommé (moy.)</th><th class="num">Coût</th></tr></thead>
        <tbody>
          {#each recipe.ingredients as i}
            {@const qty = Math.ceil((i.count / recipe.amount) * potions * (i.artifact ? 1 : 1 - rrr))}
            <tr><td>{names[i.id] ?? i.id}</td><td class="num">{fmt(qty)}</td><td class="num">{fmt(qty * ingredientPrice(i.id))}</td></tr>
          {/each}
        </tbody>
      </table>
      <p>
        {fmt(potions)} potions ({Math.ceil(potions / recipe.amount)} crafts) · coût total {fmt(potions * (useFocus ? a.costFocus : a.cost))}
        dont taxe {fmt(potions * fee)} · focus {fmt(useFocus ? potions * a.focus : 0)} ·
        profit estimé <b>{fmt(potions * (useFocus ? a.profitFocus : a.profit))}</b>
      </p>
    </div>

    <div>
      <h3>La potion par ville</h3>
      <Prices id={recipe.id} places={CITIES} />

      {#if history.length}
        <h3>Historique à {settings.city}</h3>
        <Chart
          title="Prix moyen / jour"
          points={history.map((d) => ({ date: d.date, value: d.avg }))}
          refs={[{ label: 'coût', value: a.cost }, { label: 'coût focus', value: a.costFocus }]}
        />
        <Chart title="Quantité vendue / jour" kind="bar" points={history.map((d) => ({ date: d.date, value: d.count }))} />
      {/if}
    </div>
  </div>
</section>

<style>
  header { display: flex; align-items: center; gap: 12px; }
  header img { width: 56px; height: 56px; }
  header button { margin-left: auto; }
  .columns { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(600px, 100%), 1fr)); gap: 0 32px; }
  label { margin-right: 12px; }
</style>
