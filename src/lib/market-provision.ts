import type { Pool } from 'pg'
import { invitationBundle } from '../../scripts/generate-market-pilot-codes.mjs'

// DML only: schema changes remain the responsibility of Replit Publish.
// Each environment has a different study id and its own database.
export async function provisionPilot(db: Pool, study: string) {
  const secret = process.env.SESSION_SECRET
  if (!secret || secret.length < 32) throw new Error('Private server configuration missing')
  const bundle = invitationBundle(secret)
  const client = await db.connect()
  try {
    await client.query('BEGIN')
    const inserted = await client.query(
      `INSERT INTO market_studies (id,phase,delete_after) VALUES ($1,'pilot',now()+interval '30 days')
       ON CONFLICT (id) DO NOTHING RETURNING id`, [study],
    )
    if (inserted.rowCount) {
      for (const digest of bundle.digests) await client.query(
        'INSERT INTO market_invites (study_id,digest) VALUES ($1,$2)', [study, digest],
      )
      await client.query(
        'INSERT INTO market_invitation_material (study_id,encrypted_bundle) VALUES ($1,$2)',
        [study, bundle.encrypted],
      )
    }
    await client.query('COMMIT')
    return Boolean(inserted.rowCount)
  } catch {
    await client.query('ROLLBACK')
    throw new Error('Private provisioning failed')
  } finally { client.release() }
}
