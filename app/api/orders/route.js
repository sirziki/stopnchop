import { db, ok, requireAuth, clean, applyPromo, uuidv4, OPTIONS_HANDLER } from '@/lib/api'

export const OPTIONS = OPTIONS_HANDLER

export async function POST(request) {
  const auth = requireAuth(request); if (auth.error) return auth.error
  const body = await request.json()
  let discount = 0, promoLabel = null
  if (body.promoCode) {
    const subtotal = body.items.reduce((s, i) => s + i.price * i.quantity, 0)
    const r = applyPromo(body.promoCode, subtotal)
    if (r.valid) { discount = r.discount; promoLabel = r.label }
  }
  const order = {
    id: uuidv4(),
    userId: auth.user.id,
    userName: auth.user.name,
    userEmail: auth.user.email,
    items: body.items,
    subtotal: body.subtotal,
    discount,
    deliveryFee: body.deliveryFee || 0,
    total: body.total,
    promoCode: body.promoCode || null,
    promoLabel,
    address: body.address || '',
    phone: body.phone || '',
    notes: body.notes || '',
    paymentMethod: body.paymentMethod || 'card',
    paymentStatus: body.paymentMethod === 'cash' ? 'pending' : 'paid',
    cardLast4: body.cardLast4 || null,
    status: 'pending',
    statusHistory: [{ status: 'pending', at: new Date() }],
    createdAt: new Date()
  }
  const database = await db()
  await database.collection('orders').insertOne(order)
  return ok(clean(order))
}

export async function GET(request) {
  const auth = requireAuth(request); if (auth.error) return auth.error
  const filter = auth.user.role === 'admin' ? {} : { userId: auth.user.id }
  const database = await db()
  const orders = await database.collection('orders').find(filter).sort({ createdAt: -1 }).toArray()
  return ok(clean(orders))
}
