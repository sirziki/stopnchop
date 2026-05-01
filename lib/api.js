// Shared API helpers (server-only)
import { MongoClient } from 'mongodb'
import { v4 as uuidv4 } from 'uuid'
import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

export const JWT_SECRET = process.env.JWT_SECRET || 'stopnchop-secret-key'
export { uuidv4, bcrypt, jwt }

// Persist across HMR using globalThis
const G = globalThis
if (!G.__snc) G.__snc = { client: null, db: null, seeded: false }

export async function db() {
  if (!G.__snc.client) {
    const c = new MongoClient(process.env.MONGO_URL)
    await c.connect()
    G.__snc.client = c
    G.__snc.db = c.db(process.env.DB_NAME || 'stopnchop')
  }
  if (!G.__snc.seeded && G.__snc.db) {
    await ensureSeed(G.__snc.db)
    G.__snc.seeded = true
  }
  return G.__snc.db
}

async function ensureSeed(database) {
  const adminExists = await database.collection('users').findOne({ email: 'admin@stopnchop.com' })
  if (!adminExists) {
    const hash = await bcrypt.hash('admin123', 10)
    await database.collection('users').insertOne({
      id: uuidv4(),
      name: 'Admin',
      email: 'admin@stopnchop.com',
      password: hash,
      role: 'admin',
      addresses: [],
      createdAt: new Date()
    })
  }
  const catCount = await database.collection('categories').countDocuments()
  if (catCount === 0) {
    const cats = [
      { id: uuidv4(), name: 'Grills', image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600', icon: '🔥' },
      { id: uuidv4(), name: 'Local Dishes', image: 'https://images.pexels.com/photos/5333327/pexels-photo-5333327.jpeg?w=600', icon: '🍲' },
      { id: uuidv4(), name: 'Fast Food', image: 'https://images.pexels.com/photos/31138240/pexels-photo-31138240.jpeg?w=600', icon: '🍔' },
      { id: uuidv4(), name: 'Drinks', image: 'https://images.unsplash.com/photo-1622597468158-27733896a49d?w=600', icon: '🥤' }
    ]
    await database.collection('categories').insertMany(cats)
    const [grills, local, fast, drinks] = cats
    const products = [
      { name: 'Grilled Chicken', description: 'Tender grilled chicken marinated in herbs and spices, served with side salad and grilled veggies.', price: 18.99, image: 'https://images.pexels.com/photos/34138804/pexels-photo-34138804.jpeg?w=800', categoryId: grills.id, rating: 4.8 },
      { name: 'Suya Skewers', description: 'Spicy West African beef kebabs grilled over open flame with signature suya pepper sauce.', price: 12.99, image: 'https://images.pexels.com/photos/17794709/pexels-photo-17794709.jpeg?w=800', categoryId: grills.id, rating: 4.9 },
      { name: 'Smoky BBQ Ribs', description: 'Slow-cooked pork ribs glazed in our signature smoky BBQ sauce.', price: 22.50, image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800', categoryId: grills.id, rating: 4.7 },
      { name: 'Jollof Rice', description: 'West African signature rice dish — smoky, savory and deeply flavorful with chicken.', price: 14.50, image: 'https://images.pexels.com/photos/5333327/pexels-photo-5333327.jpeg?w=800', categoryId: local.id, rating: 4.9 },
      { name: 'Special Fried Rice', description: 'Wok-tossed rice with mixed veggies, shrimp, chicken and a hint of sesame.', price: 13.50, image: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=800', categoryId: local.id, rating: 4.7 },
      { name: 'Classic Cheeseburger', description: 'Juicy beef patty, melted cheddar, fresh lettuce, tomato and pickles on a brioche bun.', price: 11.99, image: 'https://images.pexels.com/photos/29368033/pexels-photo-29368033.jpeg?w=800', categoryId: fast.id, rating: 4.8 },
      { name: 'Pepperoni Pizza', description: 'Wood-fired thin crust topped with pepperoni, mozzarella and our house tomato sauce.', price: 16.99, image: 'https://images.unsplash.com/photo-1593504049359-74330189a345?w=800', categoryId: fast.id, rating: 4.7 },
      { name: 'Creamy Pasta', description: 'Fettuccine in rich parmesan cream sauce, finished with fresh herbs.', price: 13.99, image: 'https://images.unsplash.com/photo-1608897013039-887f21d8c804?w=800', categoryId: fast.id, rating: 4.6 },
      { name: 'Berry Smoothie', description: 'Fresh strawberries, blueberries blended with greek yogurt and a drizzle of honey.', price: 6.50, image: 'https://images.unsplash.com/photo-1622597467836-f3285f2131b8?w=800', categoryId: drinks.id, rating: 4.9 },
      { name: 'Tropical Juice Mix', description: 'Mango, pineapple and orange juice — freshly squeezed.', price: 5.99, image: 'https://images.unsplash.com/photo-1622597468158-27733896a49d?w=800', categoryId: drinks.id, rating: 4.5 }
    ]
    await database.collection('products').insertMany(products.map(p => ({
      id: uuidv4(),
      ...p,
      available: true,
      createdAt: new Date()
    })))
  }
}

// Promo codes (static for demo)
export const PROMOS = {
  CHOP30: { discount: 0.30, max: 20, min: 20, label: '30% off (max $20)' },
  WELCOME10: { discount: 0.10, max: 10, min: 0, label: '10% off your order' },
  FREESHIP: { discount: 0, max: 0, min: 0, freeShipping: true, label: 'Free delivery' }
}

export function applyPromo(code, subtotal) {
  const promo = PROMOS[code?.toUpperCase()]
  if (!promo) return { valid: false, message: 'Invalid promo code' }
  if (subtotal < promo.min) return { valid: false, message: `Minimum order $${promo.min}` }
  let discount = 0
  if (promo.discount) {
    discount = Math.min(subtotal * promo.discount, promo.max || Infinity)
  }
  return { valid: true, discount: Number(discount.toFixed(2)), freeShipping: !!promo.freeShipping, label: promo.label }
}

function handleCORS(response) {
  response.headers.set('Access-Control-Allow-Origin', '*')
  response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS, PATCH')
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  return response
}

export function ok(data, status = 200) {
  return handleCORS(NextResponse.json(data, { status }))
}

export function getUser(request) {
  const auth = request.headers.get('authorization') || ''
  if (!auth.startsWith('Bearer ')) return null
  try { return jwt.verify(auth.slice(7), JWT_SECRET) } catch { return null }
}

export function requireAuth(request) {
  const u = getUser(request)
  if (!u) return { error: ok({ error: 'Login required' }, 401) }
  return { user: u }
}

export function requireAdmin(request) {
  const u = getUser(request)
  if (!u || u.role !== 'admin') return { error: ok({ error: 'Forbidden' }, 403) }
  return { user: u }
}

export async function OPTIONS_HANDLER() {
  return handleCORS(new NextResponse(null, { status: 200 }))
}

// Strip MongoDB _id
export function clean(doc) {
  if (!doc) return doc
  if (Array.isArray(doc)) return doc.map(d => { const { _id, ...rest } = d; return rest })
  const { _id, ...rest } = doc
  return rest
}
