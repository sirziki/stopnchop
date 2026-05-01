import { db, ok, bcrypt, jwt, JWT_SECRET, OPTIONS_HANDLER } from '@/lib/api'

export const OPTIONS = OPTIONS_HANDLER

export async function POST(request) {
  try {
    const { email, password } = await request.json()
    const database = await db()
    const user = await database.collection('users').findOne({ email })
    if (!user) return ok({ error: 'Invalid credentials' }, 401)
    const valid = await bcrypt.compare(password, user.password)
    if (!valid) return ok({ error: 'Invalid credentials' }, 401)
    const token = jwt.sign({ id: user.id, email, role: user.role, name: user.name }, JWT_SECRET, { expiresIn: '7d' })
    return ok({ token, user: { id: user.id, name: user.name, email, role: user.role } })
  } catch (e) { return ok({ error: e.message }, 500) }
}
