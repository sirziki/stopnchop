import { db, ok, bcrypt, jwt, uuidv4, JWT_SECRET, OPTIONS_HANDLER } from '@/lib/api'

export const OPTIONS = OPTIONS_HANDLER

export async function POST(request) {
  try {
    const { name, email, password } = await request.json()
    if (!name || !email || !password) return ok({ error: 'Missing fields' }, 400)
    const database = await db()
    const existing = await database.collection('users').findOne({ email })
    if (existing) return ok({ error: 'Email already registered' }, 400)
    const hash = await bcrypt.hash(password, 10)
    const user = { id: uuidv4(), name, email, password: hash, role: 'user', addresses: [], createdAt: new Date() }
    await database.collection('users').insertOne(user)
    const token = jwt.sign({ id: user.id, email, role: user.role, name }, JWT_SECRET, { expiresIn: '7d' })
    return ok({ token, user: { id: user.id, name, email, role: 'user' } })
  } catch (e) { return ok({ error: e.message }, 500) }
}
