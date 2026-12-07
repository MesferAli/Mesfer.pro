// Owner-only local CLI. Never deploy as a public route.
import { marketPool } from '../src/lib/market-db'
import { pilotStudy, purgeExpired } from '../src/lib/market-store'
import { invitationBundle, decryptInvitations } from './generate-market-pilot-codes.mjs'

async function main() {
  const action = process.argv[2]
  const db = marketPool()
  try {
    if (action === 'provision') {
      const secret = process.env.SESSION_SECRET
      if (!secret || secret.length < 32) throw new Error('Strong server secret missing')
      const bundle = invitationBundle(secret)
      const c = await db.connect()
      try {
        await c.query('BEGIN')
        const inserted = await c.query(
          `INSERT INTO market_studies (id,phase,delete_after) VALUES ($1,'pilot',now()+interval '30 days')
           ON CONFLICT (id) DO NOTHING RETURNING id`, [pilotStudy],
        )
        if (inserted.rowCount) {
          for (const digest of bundle.digests) await c.query(
            'INSERT INTO market_invites (study_id,digest) VALUES ($1,$2)', [pilotStudy, digest],
          )
          await c.query(
            'INSERT INTO market_invitation_material (study_id,encrypted_bundle) VALUES ($1,$2)',
            [pilotStudy, bundle.encrypted],
          )
        }
        await c.query('COMMIT')
        console.log(inserted.rowCount ? '10 invitations provisioned privately. Collection remains CLOSED.' : 'Pilot already exists; no invitations changed.')
      } catch { await c.query('ROLLBACK'); throw new Error('Private provisioning failed') }
      finally { c.release() }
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
      console.log('Actions: provision | purge | finish-pilot | download-invitations (owner interactive terminal only)')
    }
  } finally { await db.end() }
}
main().catch(() => { console.error('Operation failed; check private configuration. No sensitive details logged.'); process.exitCode = 1 })
