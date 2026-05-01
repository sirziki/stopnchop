'use client'
import { useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { setAuth } from '@/lib/store'
import { toast } from 'sonner'

function LoginContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirect = searchParams.get('redirect') || '/'
  const [tab, setTab] = useState('login')
  const [loading, setLoading] = useState(false)
  const [login, setLogin] = useState({ email: '', password: '' })
  const [reg, setReg] = useState({ name: '', email: '', password: '' })

  const submit = async (e, isRegister) => {
    e.preventDefault()
    setLoading(true)
    try {
      const url = isRegister ? '/api/auth/register' : '/api/auth/login'
      const body = isRegister ? reg : login
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed')
      setAuth(data)
      toast.success(`Welcome, ${data.user.name}!`)
      if (data.user.role === 'admin') {
        router.push('/admin')
      } else {
        router.push(redirect)
      }
    } catch (err) {
      toast.error(err.message)
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-orange-50 via-white to-red-50">
      <div className="w-full max-w-md">
        <Link href="/" className="flex items-center gap-2 justify-center mb-8">
          <div className="w-12 h-12 rounded-2xl gradient-orange flex items-center justify-center text-white font-bold text-2xl shadow-xl shadow-orange-500/40">🍴</div>
          <div className="font-bold text-2xl">Stop <span className="text-orange-600">n</span> Chop</div>
        </Link>
        <div className="bg-white rounded-[2rem] p-8 shadow-2xl shadow-orange-200/50 border border-orange-50">
          <Tabs value={tab} onValueChange={setTab} className="w-full">
            <TabsList className="grid grid-cols-2 mb-6 rounded-full bg-orange-50 p-1 h-12">
              <TabsTrigger value="login" className="rounded-full data-[state=active]:gradient-orange data-[state=active]:text-white">Login</TabsTrigger>
              <TabsTrigger value="register" className="rounded-full data-[state=active]:gradient-orange data-[state=active]:text-white">Register</TabsTrigger>
            </TabsList>
            <TabsContent value="login">
              <form onSubmit={e => submit(e, false)} className="space-y-4">
                <div>
                  <Label>Email</Label>
                  <Input required type="email" value={login.email} onChange={e => setLogin({ ...login, email: e.target.value })} className="rounded-xl mt-1 h-11" placeholder="you@example.com" />
                </div>
                <div>
                  <Label>Password</Label>
                  <Input required type="password" value={login.password} onChange={e => setLogin({ ...login, password: e.target.value })} className="rounded-xl mt-1 h-11" />
                </div>
                <Button disabled={loading} className="w-full rounded-full gradient-orange h-12 shadow-lg shadow-orange-500/30">
                  {loading ? 'Signing in...' : 'Sign in'}
                </Button>
              </form>
              <div className="mt-4 p-3 bg-orange-50 rounded-2xl text-xs text-orange-900 border border-orange-100">
                <strong>Demo admin:</strong> admin@stopnchop.com / admin123
              </div>
            </TabsContent>
            <TabsContent value="register">
              <form onSubmit={e => submit(e, true)} className="space-y-4">
                <div>
                  <Label>Full name</Label>
                  <Input required value={reg.name} onChange={e => setReg({ ...reg, name: e.target.value })} className="rounded-xl mt-1 h-11" />
                </div>
                <div>
                  <Label>Email</Label>
                  <Input required type="email" value={reg.email} onChange={e => setReg({ ...reg, email: e.target.value })} className="rounded-xl mt-1 h-11" />
                </div>
                <div>
                  <Label>Password</Label>
                  <Input required type="password" minLength={6} value={reg.password} onChange={e => setReg({ ...reg, password: e.target.value })} className="rounded-xl mt-1 h-11" />
                </div>
                <Button disabled={loading} className="w-full rounded-full gradient-orange h-12 shadow-lg shadow-orange-500/30">
                  {loading ? 'Creating...' : 'Create account'}
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return <Suspense fallback={<div />}><LoginContent /></Suspense>
}
