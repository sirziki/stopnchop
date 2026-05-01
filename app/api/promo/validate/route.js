import { ok, applyPromo, OPTIONS_HANDLER } from '@/lib/api'

export const OPTIONS = OPTIONS_HANDLER

export async function POST(request) {
  const { code, subtotal } = await request.json()
  return ok(applyPromo(code, parseFloat(subtotal) || 0))
}
