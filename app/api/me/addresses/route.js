import { db, ok, requireAuth, uuidv4, OPTIONS_HANDLER } from '@/lib/api'

export const OPTIONS = OPTIONS_HANDLER

export async function GET(request) {
  const auth = requireAuth(request); if (auth.error) return auth.error
  const database = await db()
  const user = await database.collection('users').findOne({ id: auth.user.id })
  return ok(user?.addresses || [])
}

export async function POST(request) {
  const auth = requireAuth(request); if (auth.error) return auth.error
  const body = await request.json()
  const addr = { id: uuidv4(), label: body.label || 'Home', address: body.address, phone: body.phone || '', createdAt: new Date() }
  const database = await db()
  await database.collection('users').updateOne({ id: auth.user.id }, { $push: { addresses: addr } })
  return ok(addr)
}
