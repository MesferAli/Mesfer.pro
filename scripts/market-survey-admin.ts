// Owner-only local CLI. Never deploy as a public route.
import { marketPool } from '../src/lib/market-db'
import { purgeExpired } from '../src/lib/market-store'
import { decryptInvitations } from './generate-market-pilot-codes.mjs'
import { marketCapability, marketScope, marketStudyId } from '../src/lib/market-access'
import { provisionPilot } from '../src/lib/market-provision'

async function main() {
  const action = process.argv[2]
  // Capabilities are only ever displayed in an explicit owner-operated TTY.
  if (action === 'researcher-token' || action === 'maintenance-token') {
    if (!process.stdout.isTTY) throw new Error('Owner interactive terminal required')
    const scope = process.argv.includes('--production') ? 'production' : marketScope()
    const token = marketCapability(action === 'researcher-token' ? 'export' : 'maintenance', scope)
    if (!token) throw new Error('Private server configuration missing')
    process.stdout.write(token + '\n')
    return
  }
  const pilotStudy = marketStudyId()
  const db = marketPool()
  try {
    if (action === 'provision') {
      const created = await provisionPilot(db, pilotStudy)
      console.log(created ? '10 invitations provisioned privately. Collection remains CLOSED.' : 'Pilot already exists; no invitations changed.')
    } else if (action === 'purge') {
      const n = await purgeExpired(db)
      console.log(`Expired study batches removed: ${n}. No response content logged.`)
    } else if (action === 'finish-pilot') {
      // Explicit owner action after pilot evaluation. Cascades destroy pilot answers and codes.
      await db.query('DELETE FROM market_studies WHERE id=$1 AND phase=$2', [pilotStudy, 'pilot'])
      console.log('Pilot batch destroyed.')
    } else if (action === 'download-invitations') {
      if (!process.stdout.isTTY) throw new Error('Owner interactive terminal required; never run via agent/log capture')
      const result = await db.query(
        'SELECT encrypted_bundle FROM market_invitation_material WHERE study_id=$1', [pilotStudy],
      )
      if (!result.rowCount) throw new Error('No invitation material available')
      const codes = decryptInvitations(process.env.SESSION_SECRET, result.rows[0].encrypted_bundle)
      // Only an owner running this explicitly in their interactive private terminal sees codes.
      process.stdout.write(codes.join('\n') + '\n')
    } else {
      console.log('Actions: provision | purge | finish-pilot | download-invitations | researcher-token | maintenance-token (tokens: owner interactive terminal only; --production selects production token only, never a database)')
    }
  } finally { await db.end() }
}
main().catch(() => { console.error('Operation failed; check private configuration. No sensitive details logged.'); process.exitCode = 1 })
