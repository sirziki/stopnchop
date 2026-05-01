import { db, ok, requireAdmin, OPTIONS_HANDLER } from '@/lib/api'

export const OPTIONS = OPTIONS_HANDLER

export async function GET(request) {
  const auth = requireAdmin(request); if (auth.error) return auth.error
  const database = await db()
  const users = await database.collection('users').find({}).toArray()
  return ok(users.map(({ _id, password, ...rest }) => rest))
}
