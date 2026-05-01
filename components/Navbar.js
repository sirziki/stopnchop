'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { ShoppingCart, Menu, LogOut, LayoutDashboard, Package } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cartCount, getAuth, logout } from '@/lib/store'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel
} from '@/components/ui/dropdown-menu'
import { useRouter } from 'next/navigation'
import ThemeToggle from '@/components/ThemeToggle'

export default function Navbar() {
  const [count, setCount] = useState(0)
  const [auth, setAuthState] = useState(null)
  const router = useRouter()

  useEffect(() => {
    const update = () => { setCount(cartCount()); setAuthState(getAuth()) }
    update()
    window.addEventListener('cart-updated', update)
    window.addEventListener('auth-updated', update)
    window.addEventListener('storage', update)
    return () => {
      window.removeEventListener('cart-updated', update)
      window.removeEventListener('auth-updated', update)
      window.removeEventListener('storage', update)
    }
  }, [])

  const links = [
    { href: '/', label: 'Home' },
    { href: '/menu', label: 'Menu' },
    { href: '/orders', label: 'My Orders' },
    { href: '/#about', label: 'About' }
  ]

  return (
    <header className="sticky top-0 z-50 glass dark:bg-gray-900/80 dark:backdrop-blur border-b border-orange-100 dark:border-gray-800">
      <nav className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-10 h-10 rounded-2xl gradient-orange flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-orange-500/30 group-hover:scale-110 transition">
            🍴
          </div>
          <div className="font-bold text-xl tracking-tight dark:text-white">
            Stop <span className="text-orange-600">n</span> Chop
          </div>
        </Link>

        <div className="hidden md:flex items-center gap-8">
          {links.map(l => (
            <Link key={l.href} href={l.href} className="text-sm font-medium text-gray-700 dark:text-gray-200 hover:text-orange-600 dark:hover:text-orange-500 transition relative group">
              {l.label}
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-orange-600 group-hover:w-full transition-all"></span>
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-1">
          <ThemeToggle />
          <Link href="/cart">
            <Button variant="ghost" size="icon" className="relative rounded-full hover:bg-orange-50 dark:hover:bg-gray-800">
              <ShoppingCart className="w-5 h-5" />
              {count > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-orange-600 text-white text-xs font-bold flex items-center justify-center animate-in zoom-in">
                  {count}
                </span>
              )}
            </Button>
          </Link>

          {auth ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full hover:bg-orange-50 dark:hover:bg-gray-800">
                  <div className="w-8 h-8 rounded-full gradient-orange text-white flex items-center justify-center font-semibold text-sm">
                    {auth.user.name?.[0]?.toUpperCase() || 'U'}
                  </div>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 rounded-xl">
                <DropdownMenuLabel>
                  <div className="font-medium">{auth.user.name}</div>
                  <div className="text-xs text-muted-foreground font-normal">{auth.user.email}</div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {auth.user.role === 'admin' && (
                  <DropdownMenuItem onClick={() => router.push('/admin')}>
                    <LayoutDashboard className="w-4 h-4 mr-2" /> Admin Dashboard
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem onClick={() => router.push('/orders')}>
                  <Package className="w-4 h-4 mr-2" /> My Orders
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => router.push('/cart')}>
                  <ShoppingCart className="w-4 h-4 mr-2" /> My Cart
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => { logout(); router.push('/') }}>
                  <LogOut className="w-4 h-4 mr-2" /> Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Link href="/login" className="hidden sm:block">
              <Button className="rounded-full gradient-orange hover:opacity-90 shadow-lg shadow-orange-500/30 ml-1">
                Sign In
              </Button>
            </Link>
          )}

          <Sheet>
            <SheetTrigger asChild className="md:hidden">
              <Button variant="ghost" size="icon" className="rounded-full"><Menu className="w-5 h-5" /></Button>
            </SheetTrigger>
            <SheetContent>
              <div className="flex flex-col gap-4 mt-8">
                {links.map(l => (
                  <Link key={l.href} href={l.href} className="text-lg font-medium hover:text-orange-600">
                    {l.label}
                  </Link>
                ))}
                {!auth && <Link href="/login"><Button className="w-full gradient-orange rounded-full">Sign In</Button></Link>}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </header>
  )
}
