import test from 'node:test'
import assert from 'node:assert/strict'
import { randomBytes, createHash } from 'node:crypto'
import { NextRequest } from 'next/server'
import { marketPool } from '../src/lib/market-db'
import { authorized, exportResponses, isOpen, purgeExpired, rateLimit, saveResponse } from '../src/lib/market-store'
import { questions, version } from '../src/lib/market-survey'
import { GET, POST } from '../src/app/api/research/digital-market-2029/route'
import { POST as maintenance } from '../src/app/api/research/digital-market-2029/maintenance/route'
import { marketAuthorized, marketCapability, marketStudyId } from '../src/lib/market-access'
import { provisionPilot } from '../src/lib/market-provision'

test('isolated PostgreSQL integration checks (test batch deleted in finally)', async (t) => {
  assert.notEqual(process.env.NODE_ENV, 'production', 'Never run integration tests against production')
  assert.notEqual(process.env.REPLIT_DEPLOYMENT, '1', 'Never run integration tests in a deployment')
  const db = marketPool()
  const study = 'test-' + randomBytes(12).toString('hex')
  const code = randomBytes(16).toString('hex')
  const digest = createHash('sha256').update(code).digest('hex')
  const answers = Object.fromEntries(questions.filter(q => q.options).map(q => [q.id, q.max ? [q.options![0]] : q.options![0]]))
  const body = { answers, consent: true, version, invite: code }
  const admin = randomBytes(32).toString('hex')
  const oldOpen = process.env.SURVEY_COLLECTION_OPEN
  const oldAdmin = process.env.SURVEY_ADMIN_TOKEN
  try {
    await db.query(
      `INSERT INTO market_studies (id,phase,collection_open,privacy_reviewed,contact_verified,retention_verified,delete_after)
       VALUES ($1,'test',true,true,true,true,now()+interval '1 hour')`, [study],
    )
    await db.query('INSERT INTO market_invites (study_id,digest) VALUES ($1,$2)', [study, digest])
    await t.test('invalid invitation rejected without storing a response', async () => {
      assert.equal((await saveResponse(db, study, true, { ...body, invite: randomBytes(16).toString('hex') })).status, 403)
      assert.equal((await exportResponses(db, study)).length, 0)
    })
    await t.test('atomic one-time save under 12 concurrent requests', async () => {
      const results = await Promise.all(Array.from({ length: 12 }, () => saveResponse(db, study, true, body)))
      assert.equal(results.filter(r => r.status === 201).length, 1)
      assert.equal(results.filter(r => r.status === 409).length, 11)
      assert.equal((await exportResponses(db, study)).length, 1)
    })
    await t.test('reused invitation rejected', async () => {
      assert.equal((await saveResponse(db, study, true, body)).status, 409)
    })
    await t.test('no invitation code/hash or identity metadata stored with response', async () => {
      const rows = await exportResponses(db, study)
      assert.equal(rows.length, 1)
      const serialized = JSON.stringify(rows)
      assert.ok(!serialized.includes(code))
      assert.ok(!serialized.includes(digest))
      assert.deepEqual(Object.keys(rows[0]).sort(), ['answers','consent','id','received_on','study_id'].sort())
      assert.deepEqual(Object.keys(rows[0].answers).sort(), questions.map(q => q.id).sort())
    })
    await t.test('export endpoint denies missing and invalid authorization', async () => {
      process.env.SURVEY_ADMIN_TOKEN = admin
      const noAuth = await GET(new NextRequest('https://mesfer.pro/api/research/digital-market-2029'))
      const badAuth = await GET(new NextRequest('https://mesfer.pro/api/research/digital-market-2029', { headers: { authorization: 'Bearer incorrect' } }))
      assert.equal(noAuth.status, 401)
      assert.equal(badAuth.status, 401)
      assert.equal(authorized('Bearer incorrect', admin), false)
      assert.equal(authorized('Bearer ' + admin, admin), true)
      assert.equal(authorized('Bearer tiny', 'tiny'), false)
    })
    await t.test('closure rejects saves and leaves both responses and invitation use unchanged', async () => {
      const other = randomBytes(16).toString('hex')
      const hash = createHash('sha256').update(other).digest('hex')
      await db.query('INSERT INTO market_invites (study_id,digest) VALUES ($1,$2)', [study, hash])
      await db.query('UPDATE market_studies SET collection_open=false WHERE id=$1', [study])
      assert.equal(await isOpen(db, study, true), false)
      assert.equal((await saveResponse(db, study, true, { ...body, invite: other })).status, 503)
      assert.equal((await saveResponse(db, study, false, body)).status, 503)
      const inv = await db.query('SELECT used FROM market_invites WHERE study_id=$1 AND digest=$2', [study, hash])
      assert.equal(inv.rows[0].used, false)
      assert.equal((await exportResponses(db, study)).length, 1)
      process.env.SURVEY_COLLECTION_OPEN = 'false'
      const response = await POST(new NextRequest('https://mesfer.pro/api/research/digital-market-2029', {
        method: 'POST', headers: { origin: 'https://mesfer.pro', 'content-type': 'application/json' }, body: JSON.stringify(body),
      }))
      assert.equal(response.status, 503)
      assert.equal((await exportResponses(db, study)).length, 1)
    })
    await t.test('privacy, contact and retention approvals each fail closed', async () => {
      for (const flag of ['privacy_reviewed', 'contact_verified', 'retention_verified']) {
        // Strict internal identifier allowlist; no user input used in SQL identifiers.
        await db.query(`UPDATE market_studies SET collection_open=true, ${flag}=false WHERE id=$1`, [study])
        assert.equal(await isOpen(db, study, true), false)
        assert.equal((await saveResponse(db, study, true, body)).status, 503)
        await db.query(`UPDATE market_studies SET ${flag}=true WHERE id=$1`, [study])
      }
    })
    await t.test('database rate limits enforce quota across concurrent calls', async () => {
      const checks = await Promise.all(Array.from({ length: 12 }, () => rateLimit(db, study, 4)))
      assert.equal(checks.filter(Boolean).length, 4)
    })
    await t.test('expired batch purge really destroys its responses and invitation digests', async () => {
      await db.query('UPDATE market_studies SET delete_after=now()-interval \'1 second\' WHERE id=$1', [study])
      assert.equal((await saveResponse(db, study, true, body)).status, 503)
      assert.equal(await purgeExpired(db, study), 1)
      assert.equal((await exportResponses(db, study)).length, 0)
      assert.equal((await db.query('SELECT 1 FROM market_invites WHERE study_id=$1', [study])).rowCount, 0)
    })
    await t.test('final collection may precede the report; purge after 90 days from publication', async () => {
      await db.query(
        `INSERT INTO market_studies (id,phase,collection_open,privacy_reviewed,contact_verified,retention_verified)
         VALUES ($1,'final',true,true,true,true)`, [study],
      )
      await db.query('INSERT INTO market_invites (study_id,digest) VALUES ($1,$2)', [study, digest])
      assert.equal(await isOpen(db, study, true), true)
      assert.equal((await saveResponse(db, study, true, body)).status, 201)
      await db.query('UPDATE market_studies SET report_published_at=now()-interval \'91 days\' WHERE id=$1', [study])
      assert.equal(await isOpen(db, study, true), false)
      assert.equal((await saveResponse(db, study, true, body)).status, 503)
      assert.equal(await purgeExpired(db, study), 1)
      assert.equal((await exportResponses(db, study)).length, 0)
    })
    await t.test('private capabilities are scoped by environment and purpose, never public', () => {
      const saved = process.env.SURVEY_ADMIN_TOKEN
      delete process.env.SURVEY_ADMIN_TOKEN
      try {
        const token = marketCapability('export', 'preview')
        assert.ok(token && token.length === 64)
        assert.equal(marketAuthorized('Bearer ' + token, 'export'), true)
        assert.equal(marketAuthorized('Bearer ' + token, 'maintenance'), false)
        assert.notEqual(token, marketCapability('export', 'production'))
        assert.notEqual(token, marketCapability('maintenance', 'preview'))
        assert.equal(marketStudyId(), version)
      } finally {
        if (saved === undefined) delete process.env.SURVEY_ADMIN_TOKEN
        else process.env.SURVEY_ADMIN_TOKEN = saved
      }
    })
    await t.test('maintenance denies missing, incorrect and export-only credentials without writes', async () => {
      const before = await db.query('SELECT count(*)::int n FROM market_studies')
      for (const authorization of ['', 'Bearer wrong', 'Bearer ' + marketCapability('export')]) {
        const result = await maintenance(new NextRequest('https://mesfer.pro/api/research/digital-market-2029/maintenance?action=purge', {
          method: 'POST', headers: { authorization },
        }))
        assert.equal(result.status, 401)
      }
      assert.equal((await db.query('SELECT count(*)::int n FROM market_studies')).rows[0].n, before.rows[0].n)
    })
    await t.test('authenticated export succeeds without leaking capabilities or invitations', async () => {
      // A normal export creates only a rate counter. Remove it only if this test created it.
      const before = await db.query('SELECT 1 FROM market_rate_limits WHERE scope=$1', ['market:export:global'])
      try {
        const result = await GET(new NextRequest('https://mesfer.pro/api/research/digital-market-2029', {
          headers: { authorization: 'Bearer ' + marketCapability('export') },
        }))
        assert.equal(result.status, 200)
        const payload = JSON.stringify(await result.json())
        assert.ok(!payload.includes(admin))
        assert.ok(!payload.includes(code))
        assert.equal(result.headers.get('cache-control'), 'no-store')
      } finally {
        if (!before.rowCount) await db.query('DELETE FROM market_rate_limits WHERE scope=$1', ['market:export:global'])
      }
    })
    await t.test('private provisioning is idempotent and isolated, creates ten unused invitations and stays closed', async () => {
      assert.equal(await provisionPilot(db, study), true)
      assert.equal(await provisionPilot(db, study), false)
      const batch = (await db.query('SELECT * FROM market_studies WHERE id=$1', [study])).rows[0]
      assert.equal(batch.collection_open, false)
      assert.equal(batch.privacy_reviewed, false)
      assert.equal(batch.retention_verified, false)
      assert.equal(await isOpen(db, study, true), false)
      assert.equal((await db.query('SELECT 1 FROM market_invites WHERE study_id=$1 AND NOT used', [study])).rowCount, 10)
      const encrypted = (await db.query('SELECT encrypted_bundle FROM market_invitation_material WHERE study_id=$1', [study])).rows[0].encrypted_bundle
      assert.equal(encrypted.split('.').length, 3)
      await db.query('UPDATE market_studies SET delete_after=now()-interval \'1 second\' WHERE id=$1', [study])
      assert.equal(await purgeExpired(db, study), 1)
      assert.equal((await db.query('SELECT 1 FROM market_invitation_material WHERE study_id=$1', [study])).rowCount, 0)
    })
  } finally {
    if (oldOpen === undefined) delete process.env.SURVEY_COLLECTION_OPEN
    else process.env.SURVEY_COLLECTION_OPEN = oldOpen
    if (oldAdmin === undefined) delete process.env.SURVEY_ADMIN_TOKEN
    else process.env.SURVEY_ADMIN_TOKEN = oldAdmin
    await db.query('DELETE FROM market_studies WHERE id=$1', [study])
    await db.query('DELETE FROM market_rate_limits WHERE scope=$1', [study])
    const left = await db.query('SELECT 1 FROM market_responses WHERE study_id=$1', [study])
    assert.equal(left.rowCount, 0)
    await db.end()
  }
})
