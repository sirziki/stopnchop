"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Star,
  Plus,
  Minus,
  ArrowLeft,
  ShoppingCart,
  MessageSquare,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { addToCart, getAuth, apiFetch } from "@/lib/store";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";

function StarRating({ value, onChange, size = "w-5 h-5", readonly = false }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          disabled={readonly}
          onClick={() => !readonly && onChange?.(n)}
          className={readonly ? "" : "hover:scale-110 transition"}
        >
          <Star
            className={`${size} ${n <= value ? "fill-yellow-400 text-yellow-400" : "text-gray-300 dark:text-gray-600"}`}
          />
        </button>
      ))}
    </div>
  );
}

export default function ProductPage() {
  const { id } = useParams();
  const router = useRouter();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [auth, setAuth] = useState(null);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: "" });
  const [submitting, setSubmitting] = useState(false);

  const refresh = () => {
    Promise.all([
      fetch(`/api/products/${id}`).then((r) => r.json()),
      fetch(`/api/products/${id}/reviews`).then((r) => r.json()),
    ]).then(([p, r]) => {
      if (p && p.id) setProduct(p);
      setReviews(Array.isArray(r) ? r : []);
      setLoading(false);
    });
  };

  useEffect(() => {
    refresh();
    setAuth(getAuth());
  }, [id]);

  const handleAdd = () => {
    addToCart(product, qty);
    toast.success(`${qty} × ${product.name} added to cart!`, {
      description: "Tap cart to checkout",
    });
  };

  const submitReview = async (e) => {
    e.preventDefault();
    if (!auth) {
      toast.error("Login to review");
      router.push("/login");
      return;
    }
    setSubmitting(true);
    try {
      await apiFetch(`/products/${id}/reviews`, {
        method: "POST",
        body: JSON.stringify(reviewForm),
      });
      toast.success("Review posted!");
      setReviewForm({ rating: 5, comment: "" });
      refresh();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
      : product?.rating?.toFixed(1) || "4.5";

  return (
    <div className="min-h-screen bg-orange-50/30 dark:bg-gray-950">
      <Navbar />
      <section className="container mx-auto px-4 py-10">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-gray-600 dark:text-gray-300 hover:text-orange-600 mb-6"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
        {loading ? (
          <div className="grid md:grid-cols-2 gap-10">
            <Skeleton className="aspect-square rounded-[2rem]" />
            <div className="space-y-4">
              <Skeleton className="h-12 w-3/4" />
              <Skeleton className="h-5 w-1/2" />
              <Skeleton className="h-32 w-full" />
            </div>
          </div>
        ) : !product ? (
          <div className="text-center py-20 dark:text-white">
            Product not found
          </div>
        ) : (
          <>
            <div className="grid md:grid-cols-2 gap-10">
              <div className="relative aspect-square rounded-[2rem] overflow-hidden bg-white dark:bg-gray-900 shadow-xl">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <div className="flex items-center gap-1 mb-3">
                  <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                  <span className="font-semibold dark:text-white">
                    {avgRating}
                  </span>
                  <span className="text-gray-500 dark:text-gray-400">
                    · {reviews.length}{" "}
                    {reviews.length === 1 ? "review" : "reviews"}
                  </span>
                </div>
                <h1 className="text-4xl md:text-5xl font-bold mb-4 dark:text-white">
                  {product.name}
                </h1>
                <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-6">
                  {product.description}
                </p>
                <div className="text-4xl font-bold text-orange-600 mb-8">
                  ₦{product.price?.toFixed(2)}
                </div>
                <div className="flex items-center gap-4 mb-8">
                  <div className="text-sm font-medium dark:text-gray-200">
                    Quantity
                  </div>
                  <div className="flex items-center gap-3 bg-white dark:bg-gray-900 rounded-full border border-orange-100 dark:border-gray-800 p-1">
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => setQty(Math.max(1, qty - 1))}
                      className="rounded-full h-9 w-9"
                    >
                      <Minus className="w-4 h-4" />
                    </Button>
                    <span className="w-8 text-center font-semibold dark:text-white">
                      {qty}
                    </span>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => setQty(qty + 1)}
                      className="rounded-full h-9 w-9"
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <Button
                  onClick={handleAdd}
                  disabled={product.available === false}
                  size="lg"
                  className="w-full rounded-full gradient-orange h-14 text-base shadow-xl shadow-orange-500/40"
                >
                  <ShoppingCart className="w-5 h-5 mr-2" /> Add to cart · ₦
                  {(product.price * qty).toFixed(2)}
                </Button>
              </div>
            </div>

            {/* Reviews section */}
            <div className="mt-16">
              <div className="flex items-center gap-2 mb-6">
                <MessageSquare className="w-6 h-6 text-orange-600" />
                <h2 className="text-2xl font-bold dark:text-white">
                  Reviews ({reviews.length})
                </h2>
              </div>

              {/* Review form */}
              <div className="bg-white dark:bg-gray-900 rounded-3xl p-6 shadow-sm border border-orange-50 dark:border-gray-800 mb-6">
                {auth ? (
                  <form onSubmit={submitReview}>
                    <div className="font-semibold mb-3 dark:text-white">
                      Share your experience
                    </div>
                    <StarRating
                      value={reviewForm.rating}
                      onChange={(r) =>
                        setReviewForm({ ...reviewForm, rating: r })
                      }
                      size="w-7 h-7"
                    />
                    <Textarea
                      placeholder="How was the food? Was delivery fast?"
                      value={reviewForm.comment}
                      onChange={(e) =>
                        setReviewForm({
                          ...reviewForm,
                          comment: e.target.value,
                        })
                      }
                      className="rounded-2xl mt-4"
                      required
                    />
                    <Button
                      disabled={submitting}
                      type="submit"
                      className="rounded-full gradient-orange mt-3"
                    >
                      {submitting ? "Posting..." : "Post review"}
                    </Button>
                  </form>
                ) : (
                  <div className="text-center py-4 text-gray-600 dark:text-gray-300">
                    <a
                      href="/login"
                      className="text-orange-600 font-semibold underline"
                    >
                      Login
                    </a>{" "}
                    to leave a review
                  </div>
                )}
              </div>

              {/* Reviews list */}
              {reviews.length === 0 ? (
                <div className="text-center py-10 text-gray-500 dark:text-gray-400">
                  No reviews yet. Be the first!
                </div>
              ) : (
                <div className="space-y-3">
                  {reviews.map((r) => (
                    <div
                      key={r.id}
                      className="bg-white dark:bg-gray-900 rounded-3xl p-5 shadow-sm border border-orange-50 dark:border-gray-800"
                    >
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-full gradient-orange text-white flex items-center justify-center font-bold">
                          {r.userName?.[0]?.toUpperCase() || "U"}
                        </div>
                        <div>
                          <div className="font-semibold dark:text-white">
                            {r.userName}
                          </div>
                          <div className="text-xs text-gray-500">
                            {new Date(r.createdAt).toLocaleDateString()}
                          </div>
                        </div>
                        <div className="ml-auto">
                          <StarRating
                            value={r.rating}
                            readonly
                            size="w-4 h-4"
                          />
                        </div>
                      </div>
                      <p className="text-gray-700 dark:text-gray-300">
                        {r.comment}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </section>
      <Footer />
    </div>
  );
}
