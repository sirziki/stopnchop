import { db, ok, requireAuth, OPTIONS_HANDLER } from '@/lib/api'

export const OPTIONS = OPTIONS_HANDLER

export async function DELETE(request, { params }) {
  const auth = requireAuth(request); if (auth.error) return auth.error
  const { id } = await params
  const database = await db()
  await database.collection('users').updateOne({ id: auth.user.id }, { $pull: { addresses: { id } } })
  return ok({ success: true })
}
