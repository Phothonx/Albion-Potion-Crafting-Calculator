<script lang="ts">
  import { fmt } from '../lib/format'

  type Point = { date: string; value: number }
  type Ref = { label: string; value: number }
  let { title, points, kind = 'line', refs = [] }: { title: string; points: Point[]; kind?: 'line' | 'bar'; refs?: Ref[] } = $props()

  const [W, H, L, R, T, B] = [600, 200, 60, 80, 10, 22]
  let hover = $state<number>()

  const shownRefs = $derived(refs.filter((r) => Number.isFinite(r.value)))
  const values = $derived([...points.map((p) => p.value), ...shownRefs.map((r) => r.value)])
  const min = $derived(kind === 'bar' ? 0 : Math.min(...values) * 0.95)
  const max = $derived(Math.max(...values) * 1.05)
  const step = $derived((W - L - R) / points.length)
  const x = (i: number) => L + (i + 0.5) * step
  const y = (v: number) => T + (1 - (v - min) / (max - min || 1)) * (H - T - B)
  const day = (d: string) => new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })

  function move(e: MouseEvent) {
    const box = (e.currentTarget as Element).getBoundingClientRect()
    const i = Math.floor(((e.clientX - box.left) * (W / box.width) - L) / step)
    hover = i >= 0 && i < points.length ? i : undefined
  }
</script>

<figure>
  <figcaption>{title}</figcaption>
  <div class="chart">
    <svg viewBox="0 0 {W} {H}" role="img" aria-label={title} onmousemove={move} onmouseleave={() => (hover = undefined)}>
      {#each [min, (min + max) / 2, max] as t}
        <line class="grid" x1={L} x2={W - R} y1={y(t)} y2={y(t)} />
        <text x={L - 6} y={y(t)} text-anchor="end" dominant-baseline="middle">{fmt(t)}</text>
      {/each}
      <text x={L} y={H - 4}>{day(points[0].date)}</text>
      <text x={W - R} y={H - 4} text-anchor="end">{day(points[points.length - 1].date)}</text>
      {#if kind === 'bar'}
        {#each points as p, i}<rect x={x(i) - step * 0.4} y={y(p.value)} width={step * 0.8} height={y(0) - y(p.value)} />{/each}
      {:else}
        <polyline points={points.map((p, i) => `${x(i)},${y(p.value)}`).join(' ')} />
      {/if}
      {#each shownRefs as r}
        <line class="ref" x1={L} x2={W - R} y1={y(r.value)} y2={y(r.value)} />
        <text x={W - R + 4} y={y(r.value)} dominant-baseline="middle">{r.label}</text>
      {/each}
      {#if hover !== undefined}
        <line class="grid" x1={x(hover)} x2={x(hover)} y1={T} y2={H - B} />
        {#if kind === 'line'}<circle cx={x(hover)} cy={y(points[hover].value)} r="4" />{/if}
      {/if}
    </svg>
    {#if hover !== undefined}
      <div class="tip" style:left="{(x(hover) / W) * 100}%">{day(points[hover].date)} · <b>{fmt(points[hover].value)}</b></div>
    {/if}
  </div>
</figure>

<style>
  figure { margin: 0 0 12px; }
  figcaption { color: var(--muted); }
  .chart { position: relative; max-width: 720px; }
  svg { width: 100%; height: auto; display: block; }
  text { fill: var(--muted); font-size: 11px; }
  .grid { stroke: var(--line); }
  .ref { stroke: var(--muted); stroke-dasharray: 4 4; }
  polyline { fill: none; stroke: var(--accent); stroke-width: 2; }
  rect, circle { fill: var(--accent); }
  circle { stroke: var(--panel); stroke-width: 2; }
  .tip { position: absolute; top: 0; transform: translateX(-50%); pointer-events: none; white-space: nowrap; background: var(--bg); border: 1px solid var(--line); border-radius: 4px; padding: 2px 6px; font-size: 12px; }
</style>
