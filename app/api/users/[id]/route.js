import { db, ok, requireAdmin, OPTIONS_HANDLER } from '@/lib/api'

export const OPTIONS = OPTIONS_HANDLER

export async function DELETE(request, { params }) {
  const auth = requireAdmin(request); if (auth.error) return auth.error
  const { id } = await params
  const database = await db()
  await database.collection('users').deleteOne({ id })
  return ok({ success: true })
}
