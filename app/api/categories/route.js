import { db, ok, requireAdmin, clean, uuidv4, OPTIONS_HANDLER } from '@/lib/api'

export const OPTIONS = OPTIONS_HANDLER

export async function GET() {
  const database = await db()
  const cats = await database.collection('categories').find({}).toArray()
  return ok(clean(cats))
}

export async function POST(request) {
  const auth = requireAdmin(request); if (auth.error) return auth.error
  const body = await request.json()
  const cat = { id: uuidv4(), name: body.name, image: body.image || '', icon: body.icon || '🍽️' }
  const database = await db()
  await database.collection('categories').insertOne(cat)
  return ok(cat)
}
