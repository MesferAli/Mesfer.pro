import { NextResponse } from 'next/server'
import { marketPool } from '@/lib/market-db'
import { isOpen, productionStudy } from '@/lib/market-store'
export const dynamic = 'force-dynamic'
export async function GET() {
  let open = false
  if (process.env.SURVEY_COLLECTION_OPEN === 'true' && (process.env.SURVEY_ADMIN_TOKEN || '').length >= 32) {
    try { open = await isOpen(marketPool(), productionStudy, true) } catch { /* closed */ }
  }
  return NextResponse.json({ open }, { headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } })
}
