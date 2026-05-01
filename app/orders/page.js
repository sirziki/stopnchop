"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Package,
  Clock,
  ChefHat,
  Truck,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Skeleton } from "@/components/ui/skeleton";
import { getAuth, apiFetch } from "@/lib/store";

const STATUS_FLOW = [
  { id: "pending", label: "Order placed", icon: Clock },
  { id: "preparing", label: "Preparing", icon: ChefHat },
  { id: "on-the-way", label: "On the way", icon: Truck },
  { id: "delivered", label: "Delivered", icon: CheckCircle2 },
];

function StatusTimeline({ status }) {
  if (status === "cancelled") {
    return (
      <div className="flex items-center gap-2 text-red-600 bg-red-50 dark:bg-red-950/30 p-3 rounded-2xl">
        <XCircle className="w-5 h-5" />{" "}
        <span className="font-medium">Order cancelled</span>
      </div>
    );
  }
  const currentIdx = STATUS_FLOW.findIndex((s) => s.id === status);
  return (
    <div className="flex items-start gap-2 overflow-x-auto pb-2 scrollbar-hide">
      {STATUS_FLOW.map((s, i) => {
        const done = i <= currentIdx;
        const current = i === currentIdx;
        const Icon = s.icon;
        return (
          <div key={s.id} className="flex items-center shrink-0">
            <div className="flex flex-col items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center transition ${done ? "gradient-orange text-white shadow-lg shadow-orange-500/40" : "bg-gray-100 dark:bg-gray-800 text-gray-400"} ${current ? "animate-pulse ring-4 ring-orange-200 dark:ring-orange-900" : ""}`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <div
                className={`text-xs mt-2 font-medium whitespace-nowrap ${done ? "text-orange-600" : "text-gray-400"}`}
              >
                {s.label}
              </div>
            </div>
            {i < STATUS_FLOW.length - 1 && (
              <div
                className={`h-0.5 w-12 md:w-20 mt-5 mx-1 ${i < currentIdx ? "bg-orange-500" : "bg-gray-200 dark:bg-gray-800"}`}
              ></div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function OrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [auth, setAuth] = useState(null);

  useEffect(() => {
    const a = getAuth();
    if (!a) {
      router.push("/login?redirect=/orders");
      return;
    }
    setAuth(a);
    apiFetch("/orders")
      .then((o) => {
        setOrders(o);
        setLoading(false);
      })
      .catch(() => setLoading(false));
    const t = setInterval(
      () =>
        apiFetch("/orders")
          .then(setOrders)
          .catch(() => {}),
      10000,
    );
    return () => clearInterval(t);
  }, [router]);

  return (
    <div className="min-h-screen bg-orange-50/30 dark:bg-gray-950">
      <Navbar />
      <section className="container mx-auto px-4 py-10">
        <div className="flex items-center gap-3 mb-8">
          <Package className="w-8 h-8 text-orange-600" />
          <h1 className="text-4xl md:text-5xl font-bold dark:text-white">
            My orders
          </h1>
        </div>

        {loading ? (
          <div className="space-y-4">
            {Array(3)
              .fill(0)
              .map((_, i) => (
                <Skeleton key={i} className="h-48 rounded-3xl" />
              ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-white dark:bg-gray-900 rounded-3xl p-16 text-center shadow-sm">
            <Package className="w-16 h-16 mx-auto mb-4 text-orange-300" />
            <h3 className="text-2xl font-bold mb-2 dark:text-white">
              No orders yet
            </h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6">
              Start exploring our delicious menu!
            </p>
            <Link href="/menu">
              <Button className="rounded-full gradient-orange h-12 px-8">
                Browse menu
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            {orders.map((o) => (
              <div
                key={o.id}
                className="bg-white dark:bg-gray-900 rounded-3xl p-6 shadow-sm border border-orange-50 dark:border-gray-800"
              >
                <div className="flex items-start justify-between mb-5 flex-wrap gap-2">
                  <div>
                    <div className="font-bold text-lg dark:text-white">
                      Order #{o.id.slice(0, 8).toUpperCase()}
                    </div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      {new Date(o.createdAt).toLocaleString()}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-orange-600">
                      ₦{o.total.toFixed(2)}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      {o.items.length} items ·{" "}
                      {o.paymentMethod === "card"
                        ? `Card •••• ${o.cardLast4 || ""}`
                        : "Cash"}
                    </div>
                  </div>
                </div>

                <StatusTimeline status={o.status} />

                <div className="mt-5 pt-5 border-t dark:border-gray-800">
                  <div className="flex flex-wrap gap-2 mb-3">
                    {o.items.map((it, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-2 bg-orange-50 dark:bg-gray-800 rounded-full pr-3 pl-1 py-1 text-xs"
                      >
                        <img
                          src={it.image}
                          className="w-6 h-6 rounded-full object-cover"
                          alt=""
                        />
                        <span className="dark:text-gray-200">
                          {it.name} ×{it.quantity}
                        </span>
                      </div>
                    ))}
                  </div>
                  {o.address && (
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      📍 {o.address} {o.phone && <>· 📞 {o.phone}</>}
                    </div>
                  )}
                  {o.promoLabel && (
                    <div className="text-xs text-green-600 mt-1">
                      🏷️ Promo: {o.promoCode} — {o.promoLabel}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
      <Footer />
    </div>
  );
}
