export const BUY = { instant: 'Achat direct', order: "Ordre d'achat" }
export const SELL = { order: 'Ordre de vente', instant: 'Vente directe' }

export const fmt = (n?: number) => (Number.isFinite(n) ? Math.round(n!).toLocaleString('fr-FR') : '—')
export const pct = (n?: number) => (Number.isFinite(n) ? `${Math.round(n! * 100)} %` : '—')
export const icon = (id: string) => `https://render.albiononline.com/v1/item/${id}.png?size=64`

/** Age of a market price (API dates are UTC) with a freshness level used as CSS class. */
export function age(date?: string) {
  const min = date && !date.startsWith('0001') ? (Date.now() - Date.parse(`${date}Z`)) / 60_000 : NaN
  if (!Number.isFinite(min)) return undefined
  const text = min < 60 ? `${Math.round(min)} min` : min < 1440 ? `${Math.round(min / 60)} h` : `${Math.round(min / 1440)} j`
  return { text, level: min < 60 ? 'fresh' : min < 360 ? 'old' : 'stale' }
}

/** Market name: dens are "<zone> Smugglers Network" in the API. */
export const place = (loc: string) => loc.replace(/ Smugglers Network$/, ' (antre)')
