"use client";
import Link from "next/link";
import { Star, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { addToCart } from "@/lib/store";
import { toast } from "sonner";

export default function ProductCard({ product }) {
  const handleAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product);
    toast.success(`${product.name} added to cart!`);
  };
  return (
    <Link href={`/product/${product.id}`} className="group">
      <div className="bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-2xl hover:shadow-orange-200/50 transition-all duration-300 hover:-translate-y-1 border border-orange-50">
        <div className="relative aspect-square overflow-hidden bg-orange-50">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            loading="lazy"
          />
          <div className="absolute top-3 left-3 bg-white/95 backdrop-blur px-2.5 py-1 rounded-full text-xs font-semibold flex items-center gap-1 shadow-sm">
            <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
            {product.rating?.toFixed(1) || "4.5"}
          </div>
          {product.available === false && (
            <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
              <span className="bg-red-600 text-white px-4 py-1 rounded-full text-sm font-semibold">
                Unavailable
              </span>
            </div>
          )}
        </div>
        <div className="p-4">
          <h3 className="font-semibold text-gray-900 mb-1 line-clamp-1 group-hover:text-orange-600 transition">
            {product.name}
          </h3>
          <p className="text-xs text-gray-500 line-clamp-2 mb-3 min-h-[32px]">
            {product.description}
          </p>
          <div className="flex items-center justify-between">
            <div className="font-bold text-lg text-orange-600">
              ₦{product.price?.toFixed(2)}
            </div>
            <Button
              size="icon"
              onClick={handleAdd}
              disabled={product.available === false}
              className="rounded-full gradient-orange hover:opacity-90 shadow-lg shadow-orange-500/30 w-9 h-9"
            >
              <Plus className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </Link>
  );
}
