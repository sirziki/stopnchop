import { db, ok, requireAuth, clean, OPTIONS_HANDLER } from '@/lib/api'

export const OPTIONS = OPTIONS_HANDLER

export async function GET(request, { params }) {
  const auth = requireAuth(request); if (auth.error) return auth.error
  const { id } = await params
  const database = await db()
  const order = await database.collection('orders').findOne({ id })
  if (!order) return ok({ error: 'Not found' }, 404)
  if (auth.user.role !== 'admin' && order.userId !== auth.user.id) return ok({ error: 'Forbidden' }, 403)
  return ok(clean(order))
}
