<script lang="ts">
  import Prices from './Prices.svelte'
  import { EXTRACT_REMAINS, REMAINS, splitCost } from '../lib/calc'
  import { BUY, fmt, icon, place } from '../lib/format'
  import { ARTIFACTS, EXTRACTS, REMAINS_ID, cheapest, market, names, recipes, settings } from '../lib/state.svelte'

  const TIERS = [3, 5, 7]
  const families = [...new Set(ARTIFACTS.map((id) => id.slice(3)))]
  const tierOf = (id: string) => Number(id[1])
  const finite = (v: number) => (Number.isFinite(v) ? v : Infinity)
  const byValue = <T extends { v: number }>(a: T, b: T) => finite(a.v) - finite(b.v) || 0 // missing prices last
  const potion = (family: string) => names[recipes.find((r) => r.ingredients.some((i) => i.id.endsWith(family)))?.base ?? '']

  let selected = $state(REMAINS_ID)

  /** Cheapest way to get one artifact: bought as is or split from a higher tier. */
  const artifact = (family: string, tier: number) =>
    TIERS.filter((from) => from >= tier)
      .map((from) => {
        const c = cheapest(`T${from}_${family}`)
        return { from, place: c.place, v: splitCost(c.v, from, tier) }
      })
      .sort(byValue)[0]

  // Splitting never pays for remains: 1 T7 gives 25, its 4 T3 only 20.
  const sources = $derived(
    [
      ...ARTIFACTS.map((id) => ({ id, n: REMAINS[tierOf(id)], ...cheapest(id) })),
      { id: REMAINS_ID, n: 1, ...cheapest(REMAINS_ID) },
    ]
      .map((s) => ({ ...s, price: s.v, v: s.v / s.n }))
      .sort(byValue),
  )
</script>

<section class="panel">
  <p class="muted">
    Prix les moins chers sur toutes les villes et les antres de contrebandiers en {BUY[settings.buyMode].toLowerCase()}. Les antres
    sont hors frais du réseau (4 % par zone). Diviser, faire des restes et des extraits est gratuit.
  </p>
  <div class="columns">
    <div>
      <h3>Artefacts</h3>
      <div class="scroll">
        <table>
          <thead><tr><th>Artefact</th>{#each TIERS as t}<th class="num">T{t}</th>{/each}</tr></thead>
          <tbody>
            {#each families as f}
              <tr>
                <td><img src={icon(`T3_${f}`)} alt="" /> {names[`T3_${f}`] ?? f} <small class="muted">{potion(f)}</small></td>
                {#each TIERS as t}
                  {@const best = artifact(f, t)}
                  {@const id = `T${t}_${f}`}
                  <td class="num" class:selected={selected === id}>
                    <button onclick={() => (selected = id)} title="Prix par lieu">
                      {fmt(best.v)}
                      {#if best.from > t}<b class="good" title="Moins cher en divisant un T{best.from}">÷ T{best.from}</b>{/if}
                      <br /><small class="muted">{place(best.place)}</small>
                    </button>
                  </td>
                {/each}
              </tr>
            {/each}
          </tbody>
        </table>
      </div>

      <h3>Restes d'animaux rares : meilleures sources</h3>
      <div class="scroll">
        <table>
          <thead><tr><th>Source</th><th class="num">Prix</th><th>Lieu</th><th class="num">Restes</th><th class="num">Silver / reste</th></tr></thead>
          <tbody>
            {#each sources as s, i (s.id)}
              <tr class:selected={selected === s.id}>
                <td><button onclick={() => (selected = s.id)}><img src={icon(s.id)} alt="" /> {names[s.id] ?? s.id}</button></td>
                <td class="num">{fmt(s.price)}</td>
                <td>{place(s.place)}</td>
                <td class="num">{s.n}</td>
                <td class="num" class:good={i === 0}>{fmt(s.v)}</td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>

      <h3>Extraits arcaniques : fabriquer ou acheter</h3>
      <div class="scroll">
        <table>
          <thead><tr><th>Extrait</th><th class="num">Marché</th><th>Lieu</th><th class="num">Fabriqué</th><th class="num">Économie</th><th>Conseil</th></tr></thead>
          <tbody>
            {#each EXTRACTS as id, i}
              {@const buy = cheapest(id)}
              {@const n = EXTRACT_REMAINS[i + 1]}
              {@const craft = n * sources[0].v}
              {@const make = finite(craft) < finite(buy.v)}
              <tr class:selected={selected === id}>
                <td><button onclick={() => (selected = id)}><img src={icon(id)} alt="" /> {names[id] ?? id} <small class="muted">.{i + 1}</small></button></td>
                <td class="num">{fmt(buy.v)}</td>
                <td>{place(buy.place)}</td>
                <td class="num" title="{n} restes × {fmt(sources[0].v)}">{fmt(craft)}</td>
                <td class="num">{fmt(buy.v - craft)}</td>
                <td>
                  {#if make}<span class="good">Fabriquer avec {names[sources[0].id]}</span>{:else if Number.isFinite(buy.v)}Acheter{:else}—{/if}
                </td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    </div>

    <div>
      <h3>{names[selected] ?? selected} par lieu</h3>
      <Prices id={selected} places={market.places} hideEmpty />
    </div>
  </div>
</section>

<style>
  .columns { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(560px, 100%), 1fr)); gap: 0 32px; align-items: start; }
  button { background: none; border: 0; padding: 0; color: inherit; text-align: inherit; }
  td button { display: inline-flex; align-items: center; gap: 6px; }
  td.num button { display: inline-block; }
  .selected { background: color-mix(in srgb, var(--accent) 18%, transparent); }
  p { margin: 0; }
</style>
