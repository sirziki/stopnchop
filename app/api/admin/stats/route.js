import { db, ok, requireAdmin, clean, OPTIONS_HANDLER } from '@/lib/api'

export const OPTIONS = OPTIONS_HANDLER

export async function GET(request) {
  const auth = requireAdmin(request); if (auth.error) return auth.error
  const database = await db()
  const totalOrders = await database.collection('orders').countDocuments()
  const totalUsers = await database.collection('users').countDocuments()
  const totalProducts = await database.collection('products').countDocuments()
  const orders = await database.collection('orders').find({}).toArray()
  const totalRevenue = orders.reduce((sum, o) => sum + (o.total || 0), 0)
  const now = new Date()
  const days = []
  for (let i = 6; i >= 0; i--) {
    const day = new Date(now)
    day.setDate(now.getDate() - i)
    day.setHours(0, 0, 0, 0)
    const next = new Date(day)
    next.setDate(day.getDate() + 1)
    const dayOrders = orders.filter(o => new Date(o.createdAt) >= day && new Date(o.createdAt) < next)
    days.push({
      date: day.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      revenue: Number(dayOrders.reduce((s, o) => s + (o.total || 0), 0).toFixed(2)),
      orders: dayOrders.length
    })
  }
  const recentOrders = orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5)
  return ok({ totalOrders, totalUsers, totalProducts, totalRevenue, salesByDay: days, recentOrders: clean(recentOrders) })
}
