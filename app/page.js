"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Star, Truck, Clock, Award, ChefHat } from "lucide-react";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import { Skeleton } from "@/components/ui/skeleton";

export default function HomePage() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviews, setReviews] = useState([]);
  useEffect(() => {
    Promise.all([
      fetch("/api/categories").then((r) => r.json()),
      fetch("/api/products").then((r) => r.json()),
      fetch("/api/reviews").then((r) => r.json()),
    ])
      .then(([c, p, r]) => {
        setCategories(c);
        setProducts(p);

        // Randomly pick max 3 reviews
        const selected = [...r]
          .sort(() => 0.5 - Math.random())
          .slice(0, 3)
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        setReviews(selected);

        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);
  const defaultTestimonials = [
    {
      name: "Sarah O.",
      text: "The jollof rice is unreal — tastes just like home.",
      avatar: "S",
      rating: 5,
    },
    {
      name: "James K.",
      text: "Best burgers in town. Period.",
      avatar: "J",
      rating: 5,
    },
    {
      name: "Amaka N.",
      text: "Suya skewers are fire 🔥.",
      avatar: "A",
      rating: 4,
    },
  ];
  const dbTestimonials = reviews.map((r) => ({
    name: r.userName,
    text: r.comment,
    avatar: r.userName?.[0] || "?",
    rating: r.rating || 5,
  }));

  const testimonialsToShow = [...dbTestimonials, ...defaultTestimonials].slice(
    0,
    10,
  );
  return (
    <div className="min-h-screen bg-orange-50/30">
      <Navbar />

      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="container mx-auto px-4 pt-12 pb-20 md:pt-20 md:pb-32 grid md:grid-cols-2 gap-12 items-center">
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 bg-orange-100 text-orange-700 px-4 py-2 rounded-full text-sm font-semibold mb-6">
              <span className="animate-pulse">🔥</span> #1 Food Delivery in Town
            </div>
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 leading-[1.05]">
              Hot meals,
              <br />
              <span className="bg-gradient-to-r from-orange-500 to-red-600 bg-clip-text text-transparent">
                delivered fast.
              </span>
            </h1>
            <p className="text-lg text-gray-600 mb-8 max-w-md leading-relaxed">
              From sizzling grills to comforting local dishes — order your
              favorites and we'll bring them right to your door in 30 minutes or
              less.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/menu">
                <Button
                  size="lg"
                  className="rounded-full gradient-orange hover:opacity-90 text-base h-14 px-8 shadow-xl shadow-orange-500/40"
                >
                  Order Now <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
              <Link href="/menu">
                <Button
                  size="lg"
                  variant="outline"
                  className="rounded-full text-base h-14 px-8 border-2 hover:bg-orange-50"
                >
                  View Menu
                </Button>
              </Link>
            </div>
            <div className="flex gap-8 mt-12">
              <div>
                <div className="text-3xl font-bold">10K+</div>
                <div className="text-sm text-gray-500">Happy Customers</div>
              </div>
              <div className="w-px bg-gray-200"></div>
              <div>
                <div className="text-3xl font-bold">200+</div>
                <div className="text-sm text-gray-500">Tasty Dishes</div>
              </div>
              <div className="w-px bg-gray-200"></div>
              <div>
                <div className="text-3xl font-bold flex items-center gap-1">
                  4.9{" "}
                  <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                </div>
                <div className="text-sm text-gray-500">App Rating</div>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-4 bg-gradient-to-br from-orange-300 to-red-500 rounded-full blur-3xl opacity-30 animate-pulse"></div>
            <div className="relative animate-float">
              <img
                src="https://images.unsplash.com/photo-1550547660-d9450f859349?w=800"
                alt="Hero"
                className="rounded-[2.5rem] shadow-2xl w-full aspect-square object-cover"
              />
              <div className="absolute -bottom-6 -left-6 bg-white rounded-2xl shadow-xl p-4 flex items-center gap-3 border border-orange-100">
                <div className="w-12 h-12 rounded-full gradient-orange flex items-center justify-center text-white">
                  <Truck className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-xs text-gray-500">Delivery in</div>
                  <div className="font-bold">~25 min</div>
                </div>
              </div>
              <div className="absolute -top-4 -right-4 bg-white rounded-2xl shadow-xl p-4 flex items-center gap-3 border border-orange-100">
                <div className="w-12 h-12 rounded-full bg-yellow-100 flex items-center justify-center text-yellow-600">
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-xs text-gray-500">Quality</div>
                  <div className="font-bold">Premium</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES STRIP */}
      <section className="bg-white border-y border-orange-100">
        <div className="container mx-auto px-4 py-8 grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { icon: Truck, title: "Free delivery", desc: "On orders over $30" },
            {
              icon: Clock,
              title: "30-min promise",
              desc: "Or your meal is free",
            },
            { icon: ChefHat, title: "Top chefs", desc: "Quality guaranteed" },
            { icon: Award, title: "Best price", desc: "Pay less, eat more" },
          ].map(({ icon: Icon, title, desc }, i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-orange-100 flex items-center justify-center text-orange-600 shrink-0">
                <Icon className="w-6 h-6" />
              </div>
              <div>
                <div className="font-semibold text-sm">{title}</div>
                <div className="text-xs text-gray-500">{desc}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="container mx-auto px-4 py-20">
        <div className="flex items-end justify-between mb-10">
          <div>
            <div className="text-sm font-semibold text-orange-600 mb-2">
              Categories
            </div>
            <h2 className="text-3xl md:text-4xl font-bold">
              What's your craving?
            </h2>
          </div>
          <Link
            href="/menu"
            className="text-orange-600 font-medium hover:underline hidden md:block"
          >
            View all →
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {loading
            ? Array(4)
                .fill(0)
                .map((_, i) => (
                  <Skeleton key={i} className="aspect-[4/5] rounded-3xl" />
                ))
            : categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/menu?category=${cat.id}`}
                  className="group relative aspect-[4/5] rounded-3xl overflow-hidden shadow-md hover:shadow-2xl transition-all hover:-translate-y-1"
                >
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent"></div>
                  <div className="absolute bottom-0 left-0 right-0 p-5">
                    <div className="text-3xl mb-1">{cat.icon}</div>
                    <div className="text-white font-bold text-xl">
                      {cat.name}
                    </div>
                  </div>
                </Link>
              ))}
        </div>
      </section>

      {/* POPULAR DISHES */}
      <section className="container mx-auto px-4 pb-20">
        <div className="flex items-end justify-between mb-10">
          <div>
            <div className="text-sm font-semibold text-orange-600 mb-2">
              Most Loved
            </div>
            <h2 className="text-3xl md:text-4xl font-bold">
              Popular dishes 🔥
            </h2>
          </div>
          <Link
            href="/menu"
            className="text-orange-600 font-medium hover:underline hidden md:block"
          >
            See full menu →
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {loading
            ? Array(8)
                .fill(0)
                .map((_, i) => (
                  <Skeleton key={i} className="aspect-[4/5] rounded-3xl" />
                ))
            : products
                .slice(0, 8)
                .map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      {/* PROMO BANNER */}
      <section className="container mx-auto px-4 pb-20">
        <div className="relative overflow-hidden rounded-[2rem] gradient-orange p-10 md:p-16 grid md:grid-cols-2 gap-8 items-center text-white shadow-2xl shadow-orange-500/40">
          <div className="absolute -top-20 -right-20 w-64 h-64 bg-white/20 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-10 -left-10 w-48 h-48 bg-yellow-300/30 rounded-full blur-2xl"></div>
          <div className="relative z-10">
            <div className="inline-block bg-white/20 backdrop-blur px-3 py-1 rounded-full text-xs font-semibold mb-4">
              LIMITED TIME OFFER
            </div>
            <h3 className="text-3xl md:text-5xl font-bold mb-4 leading-tight">
              Get 30% OFF
              <br />
              on your first order!
            </h3>
            <p className="text-white/90 mb-6 max-w-md">
              Use code{" "}
              <span className="font-bold bg-white/20 px-2 py-0.5 rounded">
                CHOP30
              </span>{" "}
              at checkout. Valid on orders above $20.
            </p>
            <Link href="/menu">
              <Button
                size="lg"
                className="bg-white text-orange-600 hover:bg-orange-50 rounded-full h-14 px-8 font-bold"
              >
                Claim Offer <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
          </div>
          <div className="relative z-10 hidden md:block">
            <img
              src="https://images.pexels.com/photos/29368033/pexels-photo-29368033.jpeg?w=600"
              alt=""
              className="rounded-3xl shadow-2xl w-full aspect-square object-cover animate-float"
            />
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section id="about" className="container mx-auto px-4 pb-20">
        <div className="text-center mb-12">
          <div className="text-sm font-semibold text-orange-600 mb-2">
            Testimonials
          </div>
          <h2 className="text-3xl md:text-4xl font-bold">
            What our customers say
          </h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {testimonialsToShow.map((t, i) => (
            <div
              key={i}
              className="bg-white rounded-3xl p-6 shadow-sm border border-orange-50 hover:shadow-xl transition"
            >
              {/* Dynamic stars */}
              <div className="flex gap-1 mb-4">
                {Array(5)
                  .fill(0)
                  .map((_, j) => (
                    <Star
                      key={j}
                      className={`w-5 h-5 ${
                        j < t.rating
                          ? "fill-yellow-400 text-yellow-400"
                          : "text-gray-300"
                      }`}
                    />
                  ))}
              </div>

              <p className="text-gray-700 mb-6 leading-relaxed">"{t.text}"</p>

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full gradient-orange text-white flex items-center justify-center font-bold">
                  {t.avatar}
                </div>
                <div className="font-semibold">{t.name}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="container mx-auto px-4 pb-20">
        <div className="text-center bg-white rounded-[2rem] p-10 md:p-16 shadow-sm border border-orange-100">
          <h2 className="text-3xl md:text-5xl font-bold mb-4">Hungry yet?</h2>
          <p className="text-gray-600 mb-8 max-w-md mx-auto">
            Order now and let us bring the goodness right to your doorstep.
          </p>
          <Link href="/menu">
            <Button
              size="lg"
              className="rounded-full gradient-orange hover:opacity-90 h-14 px-10 text-base shadow-xl shadow-orange-500/40"
            >
              Start Ordering <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
