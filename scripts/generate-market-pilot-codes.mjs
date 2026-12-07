// Never prints invitation codes or administrative secrets.
// The owner retrieves the encrypted bundle with the private local admin command.
import { randomBytes, createHash, createCipheriv, createDecipheriv } from 'node:crypto'

export function invitationBundle(secret, count = 10) {
  if (!secret || secret.length < 32) throw new Error('Strong server secret required')
  if (count !== 10) throw new Error('The pilot requires exactly 10 invitations')
  const codes = Array.from({ length: count }, () => randomBytes(16).toString('hex'))
  const digests = codes.map(code => createHash('sha256').update(code).digest('hex'))
  const iv = randomBytes(12)
  const key = createHash('sha256').update('market-invitation-v1:' + secret).digest()
  const cipher = createCipheriv('aes-256-gcm', key, iv)
  const ciphertext = Buffer.concat([cipher.update(JSON.stringify(codes)), cipher.final()])
  const encrypted = [iv, cipher.getAuthTag(), ciphertext].map(b => b.toString('base64')).join('.')
  return { digests, encrypted }
}

export function decryptInvitations(secret, encrypted) {
  const [iv, tag, ciphertext] = encrypted.split('.').map(s => Buffer.from(s, 'base64'))
  const key = createHash('sha256').update('market-invitation-v1:' + secret).digest()
  const decipher = createDecipheriv('aes-256-gcm', key, iv)
  decipher.setAuthTag(tag)
  return JSON.parse(Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString('utf8'))
}
