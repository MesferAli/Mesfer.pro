import { NextRequest, NextResponse } from 'next/server'
import { marketAuthorized, marketStudyId } from '@/lib/market-access'
import { marketPool } from '@/lib/market-db'
import { provisionPilot } from '@/lib/market-provision'
import { purgeExpired, rateLimit } from '@/lib/market-store'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
const json = (value: unknown, status = 200) => NextResponse.json(value, {
  status, headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' },
})

// No public scheduler, no timers, no DDL and no action to open collection.
// A separately configured reliable scheduler may invoke ?action=purge.
export async function POST(req: NextRequest) {
  if (!marketAuthorized(req.headers.get('authorization'), 'maintenance')) {
    return json({ error: 'unauthorized' }, 401)
  }
  const action = req.nextUrl.searchParams.get('action')
  if (!['purge', 'provision-pilot'].includes(action || '')) return json({ error: 'invalid' }, 400)
  try {
    const db = marketPool()
    if (!await rateLimit(db, 'market:maintenance:global', 5)) return json({ error: 'limited' }, 429)
    if (action === 'purge') return json({ removed: await purgeExpired(db) })
    const created = await provisionPilot(db, marketStudyId())
    return json({ created, collectionUnchanged: true })
  } catch { return json({ error: 'unavailable' }, 503) }
}
