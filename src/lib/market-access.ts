import { createHmac } from 'node:crypto'
import { authorized } from './market-store'
import { version } from './market-survey'

export type MarketScope = 'preview' | 'production'
export const marketScope = (): MarketScope => process.env.NODE_ENV === 'production' ? 'production' : 'preview'

// Separate, non-public capabilities. Never include these values in logs or URLs.
// An explicit export secret can override the derived export capability.
export function marketCapability(purpose: 'export' | 'maintenance', scope = marketScope()) {
  if (purpose === 'export' && process.env.SURVEY_ADMIN_TOKEN) {
    const token = process.env.SURVEY_ADMIN_TOKEN
    return token.length >= 32 && token.length <= 512 ? token : undefined
  }
  const secret = process.env.SESSION_SECRET
  if (!secret || secret.length < 32) return undefined
  return createHmac('sha256', secret).update(`mesfer:market:capability:v1:${scope}:${purpose}`).digest('hex')
}

export function marketAuthorized(header: string | null, purpose: 'export' | 'maintenance') {
  return authorized(header, marketCapability(purpose))
}

export const marketStudyId = () => process.env.NODE_ENV === 'production'
  ? `${version}:production-pilot`
  : version
