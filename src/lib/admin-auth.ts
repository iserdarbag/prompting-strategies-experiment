import { createHash, timingSafeEqual } from 'node:crypto'

const digest = (value: string) => createHash('sha256').update(value).digest()

/** Checks an HTTP Basic header. Access is refused when no password is configured. */
export function isAdmin(authorization: string | null, password = process.env.ADMIN_PASSWORD): boolean {
  if (!password || !authorization?.startsWith('Basic ')) return false
  const credentials = Buffer.from(authorization.slice(6), 'base64').toString('utf8')
  const given = credentials.slice(credentials.indexOf(':') + 1)
  return timingSafeEqual(digest(given), digest(password))
}
