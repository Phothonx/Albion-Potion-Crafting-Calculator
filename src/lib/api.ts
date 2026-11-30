// Albion Online Data Project API: https://www.albion-online-data.com/
export const CITIES = ['Lymhurst', 'Bridgewatch', 'Martlock', 'Thetford', 'Fort Sterling', 'Caerleon', 'Brecilien'] as const
export type City = (typeof CITIES)[number]
export const SERVERS = { Europe: 'europe', Amériques: 'west', Asie: 'east' } as const
export type Server = keyof typeof SERVERS

/** Cheapest sell order and highest buy order of an item in a city, 0 when unknown. */
export type Price = { sell: number; sellDate: string; buy: number; buyDate: string }
export type Day = { date: string; avg: number; count: number }

export const key = (city: string, id: string) => `${city}/${id}`

const CHUNK = 80 // item ids per request, keeps URLs short

async function get(server: Server, path: string, ids: string[], query: string): Promise<any[]> {
  const chunks = Array.from({ length: Math.ceil(ids.length / CHUNK) }, (_, i) => ids.slice(i * CHUNK, (i + 1) * CHUNK))
  const pages = await Promise.all(
    chunks.map(async (chunk) => {
      const res = await fetch(`https://${SERVERS[server]}.albion-online-data.com/api/v2/stats/${path}/${chunk}.json?qualities=1&${query}`)
      if (!res.ok) throw new Error(`API ${res.status}`)
      return res.json()
    }),
  )
  return pages.flat()
}

/** Every smugglers' den market, one location per den named "<zone> Smugglers Network". */
export const DENS = 'Smugglers Network'

export async function fetchPrices(server: Server, ids: string[], locations: string[] = [...CITIES]): Promise<Record<string, Price>> {
  const rows = await get(server, 'prices', ids, `locations=${locations}`)
  return Object.fromEntries(
    rows.map((r) => [key(r.city, r.item_id), { sell: r.sell_price_min, sellDate: r.sell_price_min_date, buy: r.buy_price_max, buyDate: r.buy_price_max_date }]),
  )
}

/** Daily average price and volume in one city. */
export async function fetchHistory(server: Server, city: City, ids: string[]): Promise<Record<string, Day[]>> {
  const rows = await get(server, 'history', ids, `locations=${city}&time-scale=24`)
  return Object.fromEntries(rows.map((r) => [r.item_id, r.data.map((d: any) => ({ date: d.timestamp, avg: d.avg_price, count: d.item_count }))]))
}
