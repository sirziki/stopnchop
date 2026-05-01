'use client'
import { useEffect, useState, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { Search } from 'lucide-react'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import ProductCard from '@/components/ProductCard'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'

function MenuContent() {
  const searchParams = useSearchParams()
  const initialCategory = searchParams.get('category') || ''
  const [categories, setCategories] = useState([])
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedCat, setSelectedCat] = useState(initialCategory)
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetch('/api/categories').then(r => r.json()).then(setCategories)
  }, [])

  useEffect(() => {
    setLoading(true)
    const params = new URLSearchParams()
    if (selectedCat) params.set('categoryId', selectedCat)
    if (search) params.set('search', search)
    const t = setTimeout(() => {
      fetch(`/api/products?${params}`).then(r => r.json()).then(p => {
        setProducts(p)
        setLoading(false)
      })
    }, 250)
    return () => clearTimeout(t)
  }, [selectedCat, search])

  return (
    <div className="min-h-screen bg-orange-50/30">
      <Navbar />
      <section className="container mx-auto px-4 pt-10 pb-6">
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-bold mb-3">Our Menu</h1>
          <p className="text-gray-600">Browse all our delicious offerings — fresh, hot and made to order.</p>
        </div>

        <div className="relative max-w-xl mb-6">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <Input
            placeholder="Search for dishes..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-12 h-14 rounded-2xl border-orange-100 bg-white shadow-sm focus-visible:ring-orange-500"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          <button
            onClick={() => setSelectedCat('')}
            className={`px-5 py-2.5 rounded-full font-medium text-sm whitespace-nowrap transition ${!selectedCat ? 'gradient-orange text-white shadow-lg shadow-orange-500/30' : 'bg-white border border-orange-100 hover:border-orange-300'}`}
          >
            All
          </button>
          {categories.map(c => (
            <button
              key={c.id}
              onClick={() => setSelectedCat(c.id)}
              className={`px-5 py-2.5 rounded-full font-medium text-sm whitespace-nowrap transition flex items-center gap-2 ${selectedCat === c.id ? 'gradient-orange text-white shadow-lg shadow-orange-500/30' : 'bg-white border border-orange-100 hover:border-orange-300'}`}
            >
              <span>{c.icon}</span> {c.name}
            </button>
          ))}
        </div>
      </section>

      <section className="container mx-auto px-4 pb-20">
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {Array(8).fill(0).map((_, i) => <Skeleton key={i} className="aspect-[4/5] rounded-3xl" />)}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🍽️</div>
            <p className="text-gray-500 text-lg">No dishes found. Try a different search.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {products.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </section>
      <Footer />
    </div>
  )
}

export default function MenuPage() {
  return <Suspense fallback={<div className="min-h-screen bg-orange-50/30"><Navbar /></div>}><MenuContent /></Suspense>
}
