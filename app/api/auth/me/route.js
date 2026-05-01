import { ok, getUser, OPTIONS_HANDLER } from '@/lib/api'

export const OPTIONS = OPTIONS_HANDLER

export async function GET(request) {
  const u = getUser(request)
  if (!u) return ok({ error: 'Not authenticated' }, 401)
  return ok({ user: u })
}
