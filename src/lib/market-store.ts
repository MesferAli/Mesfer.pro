import { createHash, randomUUID, timingSafeEqual } from 'node:crypto'
import type { Pool, PoolClient } from 'pg'
import { validate, version } from './market-survey'

export const pilotStudy = version
export const productionStudy = pilotStudy
type Queryable = Pick<Pool, 'query'>

export function authorized(header: string | null, secret: string | undefined) {
  if (!secret || secret.length < 32 || secret.length > 512) return false
  const expected = Buffer.from(`Bearer ${secret}`)
  const actual = Buffer.from(header || '')
  return expected.length === actual.length && timingSafeEqual(expected, actual)
}

// Shared database-backed budgets work across processes; no IP/user fingerprint.
export async function rateLimit(db: Queryable, scope: string, maximum: number, seconds = 60) {
  const result = await db.query(
    `INSERT INTO market_rate_limits (scope) VALUES ($1)
     ON CONFLICT (scope) DO UPDATE SET
       requests=CASE WHEN market_rate_limits.window_started <= now()-($2 * interval '1 second')
         THEN 1 ELSE market_rate_limits.requests+1 END,
       window_started=CASE WHEN market_rate_limits.window_started <= now()-($2 * interval '1 second')
         THEN now() ELSE market_rate_limits.window_started END
     RETURNING requests`, [scope, seconds],
  )
  return result.rows[0].requests <= maximum
}

export async function isOpen(db: Queryable, study: string, enabled: boolean) {
  if (!enabled) return false
  const r = await db.query(
    `SELECT 1 FROM market_studies WHERE id=$1 AND collection_open AND privacy_reviewed
      AND contact_verified AND retention_verified
      AND (delete_after IS NULL OR delete_after>now())
      AND (phase IN ('pilot','test') OR
        (report_published_at IS NOT NULL AND report_published_at + interval '90 days'>now()))`, [study],
  )
  return r.rowCount === 1
}

// Call from a reliable scheduler before enabling real collection.
// Also invoked by submit/export; access-time cleanup alone is NOT a scheduler.
export async function purgeExpired(db: Queryable, study?: string) {
  const r = await db.query(
    `DELETE FROM market_studies
      WHERE ($1::text IS NULL OR id=$1)
      AND ((delete_after IS NOT NULL AND delete_after<=now())
        OR (phase='final' AND report_published_at + interval '90 days'<=now()))
      RETURNING id`, [study || null],
  )
  // Cascades remove answers, invitation digests and encrypted invitation material.
  await db.query(`DELETE FROM market_rate_limits WHERE window_started<now()-interval '1 day'`)
  return r.rowCount || 0
}

export async function saveResponse(
  db: Pool, study: string, enabled: boolean, body: unknown,
): Promise<{ status: number; code: string }> {
  if (!enabled) return { status: 503, code: 'closed' }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return { status: 400, code: 'invalid' }
  const b = body as Record<string, unknown>
  const answers = validate(b.answers)
  if (!answers || b.consent !== true || b.version !== version) return { status: 400, code: 'invalid' }
  const invite = typeof b.invite === 'string' ? b.invite.trim().toLowerCase() : ''
  if (!/^[a-f0-9]{32}$/.test(invite)) return { status: 403, code: 'invite' }
  const digest = createHash('sha256').update(invite).digest('hex')
  const client = await db.connect()
  try {
    await client.query('BEGIN')
    // Lock study first: close/purge and concurrent submissions serialize safely.
    const r = await client.query(
      `SELECT * FROM market_studies WHERE id=$1 FOR UPDATE`, [study],
    )
    const s = r.rows[0]
    if (!s || !s.collection_open || !s.privacy_reviewed || !s.contact_verified || !s.retention_verified ||
        (s.delete_after && new Date(s.delete_after).getTime() <= Date.now()) ||
        (s.phase === 'final' && (!s.report_published_at ||
          new Date(s.report_published_at).getTime() + 90 * 86400000 <= Date.now()))) {
      await client.query('ROLLBACK')
      return { status: 503, code: 'closed' }
    }
    const used = await client.query(
      `UPDATE market_invites SET used=true WHERE study_id=$1 AND digest=$2 AND NOT used RETURNING digest`,
      [study, digest],
    )
    if (!used.rowCount) {
      const existing = await client.query(
        'SELECT 1 FROM market_invites WHERE study_id=$1 AND digest=$2', [study, digest],
      )
      await client.query('ROLLBACK')
      return { status: existing.rowCount ? 409 : 403, code: existing.rowCount ? 'used' : 'invite' }
    }
    // Only allowlisted answers. No invitation, digest, IP, email, name or request metadata.
    await client.query(
      'INSERT INTO market_responses (id,study_id,consent,answers) VALUES ($1,$2,true,$3::jsonb)',
      [randomUUID(), study, JSON.stringify(answers)],
    )
    await client.query('COMMIT')
    return { status: 201, code: 'saved' }
  } catch (error) {
    await rollback(client)
    throw error
  } finally { client.release() }
}

async function rollback(client: PoolClient) {
  try { await client.query('ROLLBACK') } catch { /* fail closed */ }
}

export async function exportResponses(db: Queryable, study: string) {
  const result = await db.query(
    'SELECT id,study_id,consent,answers,received_on FROM market_responses WHERE study_id=$1 ORDER BY id',
    [study],
  )
  return result.rows
}
