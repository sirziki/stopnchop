import { db, ok, requireAdmin, clean, OPTIONS_HANDLER } from '@/lib/api'

export const OPTIONS = OPTIONS_HANDLER

export async function GET(request, { params }) {
  const { id } = await params
  const database = await db()
  const product = await database.collection('products').findOne({ id })
  if (!product) return ok({ error: 'Not found' }, 404)
  return ok(clean(product))
}

export async function PUT(request, { params }) {
  const auth = requireAdmin(request); if (auth.error) return auth.error
  const { id } = await params
  const body = await request.json()
  const updates = { ...body }
  if (updates.price !== undefined) updates.price = parseFloat(updates.price)
  delete updates.id; delete updates._id
  const database = await db()
  await database.collection('products').updateOne({ id }, { $set: updates })
  return ok({ success: true })
}

export async function DELETE(request, { params }) {
  const auth = requireAdmin(request); if (auth.error) return auth.error
  const { id } = await params
  const database = await db()
  await database.collection('products').deleteOne({ id })
  return ok({ success: true })
}
