"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Minus, Trash2, ArrowRight, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getCart, updateQty, removeFromCart, cartTotal } from "@/lib/store";

export default function CartPage() {
  const [items, setItems] = useState([]);
  const router = useRouter();

  useEffect(() => {
    const refresh = () => setItems(getCart());
    refresh();
    window.addEventListener("cart-updated", refresh);
    return () => window.removeEventListener("cart-updated", refresh);
  }, []);

  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const delivery = subtotal > 30 || subtotal === 0 ? 0 : 3.99;
  const total = subtotal + delivery;

  return (
    <div className="min-h-screen bg-orange-50/30">
      <Navbar />
      <section className="container mx-auto px-4 py-10">
        <h1 className="text-4xl md:text-5xl font-bold mb-8">Your cart</h1>
        {items.length === 0 ? (
          <div className="bg-white rounded-3xl p-16 text-center shadow-sm">
            <ShoppingBag className="w-16 h-16 mx-auto mb-4 text-orange-300" />
            <h3 className="text-2xl font-bold mb-2">Your cart is empty</h3>
            <p className="text-gray-500 mb-6">
              Add some delicious dishes to get started!
            </p>
            <Link href="/menu">
              <Button className="rounded-full gradient-orange h-12 px-8">
                Browse menu
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-3">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-3xl p-4 flex items-center gap-4 shadow-sm border border-orange-50"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-20 h-20 md:w-24 md:h-24 rounded-2xl object-cover"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold truncate">{item.name}</div>
                    <div className="text-orange-600 font-bold mt-1">
                      ₦{item.price.toFixed(2)}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 bg-orange-50 rounded-full p-1">
                    <Button
                      size="icon"
                      variant="ghost"
                      className="rounded-full h-8 w-8"
                      onClick={() => updateQty(item.id, item.quantity - 1)}
                    >
                      <Minus className="w-3 h-3" />
                    </Button>
                    <span className="w-6 text-center font-semibold text-sm">
                      {item.quantity}
                    </span>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="rounded-full h-8 w-8"
                      onClick={() => updateQty(item.id, item.quantity + 1)}
                    >
                      <Plus className="w-3 h-3" />
                    </Button>
                  </div>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="rounded-full text-red-500 hover:bg-red-50"
                    onClick={() => removeFromCart(item.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
            <div className="bg-white rounded-3xl p-6 shadow-sm h-fit sticky top-24 border border-orange-50">
              <h3 className="font-bold text-lg mb-4">Order summary</h3>
              <div className="space-y-2 text-sm pb-4 border-b">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>₦{subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Delivery fee</span>
                  <span>
                    {delivery === 0 ? "Free" : `₦${delivery.toFixed(2)}`}
                  </span>
                </div>
              </div>
              <div className="flex justify-between font-bold text-lg my-4">
                <span>Total</span>
                <span className="text-orange-600">₦{total.toFixed(2)}</span>
              </div>
              <Button
                onClick={() => router.push("/checkout")}
                className="w-full rounded-full gradient-orange h-12 shadow-lg shadow-orange-500/30"
              >
                Checkout <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
              {subtotal < 30 && (
                <p className="text-xs text-orange-600 mt-3 text-center">
                  Add ${(30 - subtotal).toFixed(2)} more for free delivery!
                </p>
              )}
            </div>
          </div>
        )}
      </section>
      <Footer />
    </div>
  );
}
