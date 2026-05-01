import { db, ok, requireAuth, clean, uuidv4, OPTIONS_HANDLER } from '@/lib/api'

export const OPTIONS = OPTIONS_HANDLER

export async function GET(request, { params }) {
  const { id: productId } = await params
  const database = await db()
  const reviews = await database.collection('reviews').find({ productId }).sort({ createdAt: -1 }).toArray()
  return ok(clean(reviews))
}

export async function POST(request, { params }) {
  const auth = requireAuth(request); if (auth.error) return auth.error
  const { id: productId } = await params
  const body = await request.json()
  const review = {
    id: uuidv4(),
    productId,
    userId: auth.user.id,
    userName: auth.user.name,
    rating: Math.max(1, Math.min(5, parseInt(body.rating) || 5)),
    comment: body.comment || '',
    createdAt: new Date()
  }
  const database = await db()
  await database.collection('reviews').insertOne(review)
  return ok(clean(review))
}
