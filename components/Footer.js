import Link from 'next/link'
import { Facebook, Instagram, Twitter } from 'lucide-react'

export default function Footer() {
  return (
    <footer id="contact" className="bg-gray-950 text-gray-300 mt-20">
      <div className="container mx-auto px-4 py-16 grid md:grid-cols-4 gap-10">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-10 h-10 rounded-2xl gradient-orange flex items-center justify-center text-white font-bold text-xl">🍴</div>
            <div className="font-bold text-xl text-white">Stop <span className="text-orange-500">n</span> Chop</div>
          </div>
          <p className="text-sm text-gray-400 leading-relaxed">Premium food delivered to your door, hot and fresh — every single time.</p>
          <div className="flex gap-3 mt-4">
            <a className="w-9 h-9 rounded-full bg-gray-800 hover:bg-orange-600 transition flex items-center justify-center"><Facebook className="w-4 h-4" /></a>
            <a className="w-9 h-9 rounded-full bg-gray-800 hover:bg-orange-600 transition flex items-center justify-center"><Instagram className="w-4 h-4" /></a>
            <a className="w-9 h-9 rounded-full bg-gray-800 hover:bg-orange-600 transition flex items-center justify-center"><Twitter className="w-4 h-4" /></a>
          </div>
        </div>
        <div>
          <h4 className="font-semibold text-white mb-4">Quick Links</h4>
          <ul className="space-y-2 text-sm">
            <li><Link href="/" className="hover:text-orange-500">Home</Link></li>
            <li><Link href="/menu" className="hover:text-orange-500">Menu</Link></li>
            <li><Link href="/cart" className="hover:text-orange-500">Cart</Link></li>
            <li><Link href="/login" className="hover:text-orange-500">Sign In</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-white mb-4">Categories</h4>
          <ul className="space-y-2 text-sm">
            <li>Grills</li><li>Local Dishes</li><li>Fast Food</li><li>Drinks</li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-white mb-4">Contact</h4>
          <ul className="space-y-2 text-sm text-gray-400">
            <li>📍 123 Food Street, Lagos</li>
            <li>📞 +234 800 STOP CHOP</li>
            <li>✉️ hello@stopnchop.com</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-gray-800 py-6 text-center text-sm text-gray-500">© 2025 Stop n Chop. All rights reserved.</div>
    </footer>
  )
}
