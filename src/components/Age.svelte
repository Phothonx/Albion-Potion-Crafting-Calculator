<script lang="ts">
  import { age } from '../lib/format'

  let { date }: { date?: string } = $props()
  const a = $derived(age(date))
</script>

{#if a}<small class={a.level} title="Âge du prix">{a.text}</small>{/if}
