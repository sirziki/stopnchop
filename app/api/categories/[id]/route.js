import { db, ok, requireAdmin, OPTIONS_HANDLER } from '@/lib/api'

export const OPTIONS = OPTIONS_HANDLER

export async function PUT(request, { params }) {
  const auth = requireAdmin(request); if (auth.error) return auth.error
  const { id } = await params
  const body = await request.json()
  const updates = {}
  if (body.name !== undefined) updates.name = body.name
  if (body.image !== undefined) updates.image = body.image
  if (body.icon !== undefined) updates.icon = body.icon
  const database = await db()
  await database.collection('categories').updateOne({ id }, { $set: updates })
  return ok({ success: true })
}

export async function DELETE(request, { params }) {
  const auth = requireAdmin(request); if (auth.error) return auth.error
  const { id } = await params
  const database = await db()
  await database.collection('categories').deleteOne({ id })
  return ok({ success: true })
}
