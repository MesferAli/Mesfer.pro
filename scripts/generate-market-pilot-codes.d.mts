export function invitationBundle(secret: string, count?: number): { digests: string[]; encrypted: string }
export function decryptInvitations(secret: string | undefined, encrypted: string): string[]
