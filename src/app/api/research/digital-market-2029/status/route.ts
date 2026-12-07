import { NextResponse } from 'next/server'
import { marketPool } from '@/lib/market-db'
import { isOpen } from '@/lib/market-store'
import { marketCapability, marketStudyId } from '@/lib/market-access'
export const dynamic = 'force-dynamic'
export async function GET() {
  let open = false
  if (process.env.SURVEY_COLLECTION_OPEN === 'true' && marketCapability('export')) {
    try { open = await isOpen(marketPool(), marketStudyId(), true) } catch { /* closed */ }
  }
  return NextResponse.json({ open }, { headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } })
}
