import { db, ok, requireAdmin, clean, uuidv4, OPTIONS_HANDLER } from '@/lib/api'

export const OPTIONS = OPTIONS_HANDLER

export async function GET(request) {
  const { searchParams } = new URL(request.url)
  const categoryId = searchParams.get('categoryId')
  const search = searchParams.get('search')
  const filter = {}
  if (categoryId) filter.categoryId = categoryId
  if (search) filter.name = { $regex: search, $options: 'i' }
  const database = await db()
  const products = await database.collection('products').find(filter).toArray()
  return ok(clean(products))
}

export async function POST(request) {
  const auth = requireAdmin(request); if (auth.error) return auth.error
  const body = await request.json()
  const product = {
    id: uuidv4(),
    name: body.name,
    description: body.description || '',
    price: parseFloat(body.price) || 0,
    image: body.image || '',
    categoryId: body.categoryId,
    rating: body.rating || 4.5,
    available: body.available !== false,
    createdAt: new Date()
  }
  const database = await db()
  await database.collection('products').insertOne(product)
  return ok(clean(product))
}
