'use client'

// Cart helpers (localStorage-based)
const CART_KEY = 'snc_cart'
const AUTH_KEY = 'snc_auth'

export function getCart() {
  if (typeof window === 'undefined') return []
  try { return JSON.parse(localStorage.getItem(CART_KEY) || '[]') } catch { return [] }
}

export function setCart(items) {
  if (typeof window === 'undefined') return
  localStorage.setItem(CART_KEY, JSON.stringify(items))
  window.dispatchEvent(new Event('cart-updated'))
}

export function addToCart(product, qty = 1) {
  const cart = getCart()
  const existing = cart.find(i => i.id === product.id)
  if (existing) {
    existing.quantity += qty
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      quantity: qty
    })
  }
  setCart(cart)
}

export function updateQty(id, qty) {
  const cart = getCart().map(i => i.id === id ? { ...i, quantity: qty } : i).filter(i => i.quantity > 0)
  setCart(cart)
}

export function removeFromCart(id) {
  setCart(getCart().filter(i => i.id !== id))
}

export function clearCart() { setCart([]) }

export function cartTotal() {
  return getCart().reduce((sum, i) => sum + i.price * i.quantity, 0)
}

export function cartCount() {
  return getCart().reduce((sum, i) => sum + i.quantity, 0)
}

// Auth helpers
export function getAuth() {
  if (typeof window === 'undefined') return null
  try { return JSON.parse(localStorage.getItem(AUTH_KEY) || 'null') } catch { return null }
}

export function setAuth(data) {
  if (typeof window === 'undefined') return
  if (data) localStorage.setItem(AUTH_KEY, JSON.stringify(data))
  else localStorage.removeItem(AUTH_KEY)
  window.dispatchEvent(new Event('auth-updated'))
}

export function getToken() {
  const a = getAuth()
  return a?.token || null
}

export function logout() { setAuth(null) }

export async function apiFetch(path, opts = {}) {
  const token = getToken()
  const headers = { 'Content-Type': 'application/json', ...(opts.headers || {}) }
  if (token) headers['Authorization'] = `Bearer ${token}`
  const res = await fetch(`/api${path}`, { ...opts, headers })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || 'Request failed')
  return data
}
