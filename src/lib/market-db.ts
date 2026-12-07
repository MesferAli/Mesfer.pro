import { Pool } from 'pg'

const globalDb = globalThis as unknown as { marketPool?: Pool }
export function marketPool() {
  if (!process.env.DATABASE_URL) throw new Error('Database not configured')
  if (!globalDb.marketPool) {
    globalDb.marketPool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 4,
      connectionTimeoutMillis: 5000,
      idleTimeoutMillis: 20000,
      statement_timeout: 8000,
    })
    // Do not log SQL, connection credentials, response data or requests.
    globalDb.marketPool.on('error', () => {})
  }
  return globalDb.marketPool
}
