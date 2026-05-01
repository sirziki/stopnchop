import { db, ok, requireAdmin, OPTIONS_HANDLER } from '@/lib/api'

export const OPTIONS = OPTIONS_HANDLER

export async function PUT(request, { params }) {
  const auth = requireAdmin(request); if (auth.error) return auth.error
  const { id } = await params
  const { status } = await request.json()
  const database = await db()
  await database.collection('orders').updateOne(
    { id },
    { $set: { status }, $push: { statusHistory: { status, at: new Date() } } }
  )
  return ok({ success: true })
}
