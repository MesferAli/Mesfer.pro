import { NextRequest, NextResponse } from 'next/server'
import { marketPool } from '@/lib/market-db'
import { exportResponses, isOpen, purgeExpired, rateLimit, saveResponse } from '@/lib/market-store'
import { marketAuthorized, marketCapability, marketStudyId } from '@/lib/market-access'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
const json = (value: unknown, status = 200) => NextResponse.json(value, {
  status, headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' },
})
const enabled = () => process.env.SURVEY_COLLECTION_OPEN === 'true'
  && Boolean(marketCapability('export'))

export async function POST(req: NextRequest) {
  if (!enabled()) return json({ error: 'closed' }, 503)
  const origin = req.headers.get('origin')
  if (!origin || ![new URL(req.url).origin, 'https://mesfer.pro', 'https://www.mesfer.pro'].includes(origin)) {
    return json({ error: 'origin' }, 403)
  }
  if (!req.headers.get('content-type')?.startsWith('application/json')) return json({ error: 'invalid' }, 415)
  try {
    const productionStudy = marketStudyId()
    const db = marketPool()
    if (!await rateLimit(db, 'market:submit:global', 60)) return json({ error: 'limited' }, 429)
    await purgeExpired(db, productionStudy)
    if (!await isOpen(db, productionStudy, true)) return json({ error: 'closed' }, 503)
    // Read with an actual byte bound, not only Content-Length or string length.
    const reader = req.body?.getReader()
    if (!reader) return json({ error: 'invalid' }, 400)
    const chunks: Uint8Array[] = []
    let size = 0
    for (;;) {
      const { value, done } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > 20000) { await reader.cancel(); return json({ error: 'size' }, 413) }
      chunks.push(value)
    }
    let body: unknown
    try { body = JSON.parse(Buffer.concat(chunks).toString('utf8')) } catch { return json({ error: 'invalid' }, 400) }
    const result = await saveResponse(db, productionStudy, true, body)
    return json(result.status === 201 ? { saved: true } : { error: result.code }, result.status)
  } catch { return json({ error: 'unavailable' }, 503) }
}

export async function GET(req: NextRequest) {
  // Require credentials before touching the database; never return private rows publicly.
  if (!marketAuthorized(req.headers.get('authorization'), 'export')) {
    return json({ error: 'unauthorized' }, 401)
  }
  try {
    const productionStudy = marketStudyId()
    const db = marketPool()
    if (!await rateLimit(db, 'market:export:global', 5)) return json({ error: 'limited' }, 429)
    await purgeExpired(db, productionStudy)
    return json({ version: productionStudy, responses: await exportResponses(db, productionStudy) })
  } catch { return json({ error: 'unavailable' }, 503) }
}
