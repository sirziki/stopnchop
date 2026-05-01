"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  CreditCard,
  Wallet,
  Truck,
  Check,
  MapPin,
  Plus,
  Tag,
  X,
  Lock,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getCart, clearCart, getAuth, apiFetch } from "@/lib/store";
import { toast } from "sonner";

export default function CheckoutPage() {
  const router = useRouter();
  const [items, setItems] = useState([]);
  const [auth, setAuth] = useState(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(null);
  const [addresses, setAddresses] = useState([]);
  const [selectedAddrId, setSelectedAddrId] = useState("");
  const [addrDialogOpen, setAddrDialogOpen] = useState(false);
  const [newAddr, setNewAddr] = useState({
    label: "Home",
    address: "",
    phone: "",
  });
  const [promoCode, setPromoCode] = useState("");
  const [promoApplied, setPromoApplied] = useState(null);
  const [card, setCard] = useState({ number: "", exp: "", cvc: "", name: "" });
  const [form, setForm] = useState({
    name: "",
    phone: "",
    address: "",
    notes: "",
    paymentMethod: "card",
  });

  useEffect(() => {
    setItems(getCart());
    const a = getAuth();
    setAuth(a);
    if (a?.user) {
      setForm((f) => ({ ...f, name: a.user.name }));
      apiFetch("/me/addresses")
        .then((addrs) => {
          setAddresses(addrs);
          if (addrs.length > 0) {
            setSelectedAddrId(addrs[0].id);
            setForm((f) => ({
              ...f,
              address: addrs[0].address,
              phone: addrs[0].phone,
            }));
          }
        })
        .catch(() => {});
    }
  }, []);

  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const discount = promoApplied?.discount || 0;
  const baseDelivery = subtotal > 30 ? 0 : 3.99;
  const delivery = promoApplied?.freeShipping ? 0 : baseDelivery;
  const total = Math.max(0, subtotal - discount + delivery);

  const applyPromo = async () => {
    if (!promoCode.trim()) return;
    try {
      const r = await apiFetch("/promo/validate", {
        method: "POST",
        body: JSON.stringify({ code: promoCode, subtotal }),
      });
      if (r.valid) {
        setPromoApplied({ ...r, code: promoCode.toUpperCase() });
        toast.success(`Promo applied: ${r.label}`);
      } else {
        toast.error(r.message);
        setPromoApplied(null);
      }
    } catch (err) {
      toast.error(err.message);
    }
  };

  const removePromo = () => {
    setPromoApplied(null);
    setPromoCode("");
  };

  const selectAddress = (a) => {
    setSelectedAddrId(a.id);
    setForm((f) => ({ ...f, address: a.address, phone: a.phone }));
  };

  const saveNewAddress = async (e) => {
    e.preventDefault();
    try {
      const a = await apiFetch("/me/addresses", {
        method: "POST",
        body: JSON.stringify(newAddr),
      });
      setAddresses([...addresses, a]);
      selectAddress(a);
      setAddrDialogOpen(false);
      setNewAddr({ label: "Home", address: "", phone: "" });
      toast.success("Address saved");
    } catch (err) {
      toast.error(err.message);
    }
  };

  const deleteAddr = async (id) => {
    await apiFetch(`/me/addresses/${id}`, { method: "DELETE" });
    setAddresses(addresses.filter((a) => a.id !== id));
    if (selectedAddrId === id) setSelectedAddrId("");
  };

  const formatCardNumber = (v) =>
    v
      .replace(/\D/g, "")
      .slice(0, 16)
      .replace(/(\d{4})/g, "$1 ")
      .trim();
  const formatExp = (v) => {
    const x = v.replace(/\D/g, "").slice(0, 4);
    return x.length >= 3 ? `${x.slice(0, 2)}/${x.slice(2)}` : x;
  };

  const submitOrder = async (e) => {
    e.preventDefault();
    if (!auth) {
      toast.error("Please login to place order");
      router.push("/login?redirect=/checkout");
      return;
    }
    if (items.length === 0) {
      toast.error("Cart is empty");
      return;
    }
    if (!form.address || !form.phone) {
      toast.error("Please add a delivery address");
      return;
    }

    if (form.paymentMethod === "card") {
      const digits = card.number.replace(/\s/g, "");
      if (digits.length < 13) {
        toast.error("Invalid card number");
        return;
      }
      if (!/^\d{2}\/\d{2}$/.test(card.exp)) {
        toast.error("Invalid expiry");
        return;
      }
      if (card.cvc.length < 3) {
        toast.error("Invalid CVC");
        return;
      }
    }
    setLoading(true);
    try {
      // Simulate Stripe processing for card payments
      if (form.paymentMethod === "card") {
        await new Promise((r) => setTimeout(r, 1500));
      }
      const order = await apiFetch("/orders", {
        method: "POST",
        body: JSON.stringify({
          items: items.map((i) => ({
            productId: i.id,
            name: i.name,
            price: i.price,
            quantity: i.quantity,
            image: i.image,
          })),
          subtotal,
          deliveryFee: delivery,
          total,
          promoCode: promoApplied?.code || null,
          address: form.address,
          phone: form.phone,
          paymentMethod: form.paymentMethod,
          cardLast4:
            form.paymentMethod === "card"
              ? card.number.replace(/\s/g, "").slice(-4)
              : null,
          notes: form.notes,
        }),
      });
      clearCart();
      setSuccess(order);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-orange-50/30 dark:bg-gray-950">
        <Navbar />
        <section className="container mx-auto px-4 py-20 max-w-2xl text-center">
          <div className="bg-white dark:bg-gray-900 rounded-[2rem] p-12 shadow-xl border border-orange-50 dark:border-gray-800">
            <div className="w-20 h-20 rounded-full gradient-orange mx-auto flex items-center justify-center mb-6 animate-bounce">
              <Check className="w-10 h-10 text-white" strokeWidth={3} />
            </div>
            <h1 className="text-4xl font-bold mb-3 dark:text-white">
              Order placed! 🎉
            </h1>
            <p className="text-gray-600 dark:text-gray-300 mb-2">
              Thanks for your order. We're cooking now!
            </p>
            <p className="text-sm text-gray-500 mb-1">Order ID</p>
            <p className="font-mono text-xs bg-orange-50 dark:bg-gray-800 inline-block px-3 py-1 rounded-full mb-6">
              {success.id}
            </p>
            <div className="text-3xl font-bold text-orange-600 mb-8">
              ₦{success.total.toFixed(2)}
            </div>
            <div className="flex gap-3 justify-center flex-wrap">
              <Button
                onClick={() => router.push(`/orders`)}
                variant="outline"
                className="rounded-full"
              >
                Track order
              </Button>
              <Button
                onClick={() => router.push("/menu")}
                className="rounded-full gradient-orange"
              >
                Order more
              </Button>
            </div>
          </div>
        </section>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-orange-50/30 dark:bg-gray-950">
      <Navbar />
      <section className="container mx-auto px-4 py-10">
        <h1 className="text-4xl md:text-5xl font-bold mb-8 dark:text-white">
          Checkout
        </h1>
        <form onSubmit={submitOrder} className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {/* Saved Addresses */}
            {auth && (
              <div className="bg-white dark:bg-gray-900 rounded-3xl p-6 shadow-sm border border-orange-50 dark:border-gray-800">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold flex items-center gap-2 dark:text-white">
                    <MapPin className="w-5 h-5 text-orange-600" /> Saved
                    addresses
                  </h3>
                  <Dialog
                    open={addrDialogOpen}
                    onOpenChange={setAddrDialogOpen}
                  >
                    <DialogTrigger asChild>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="rounded-full"
                      >
                        <Plus className="w-3 h-3 mr-1" /> Add new
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="rounded-3xl">
                      <DialogHeader>
                        <DialogTitle>New address</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-3">
                        <div>
                          <Label>Label</Label>
                          <Input
                            value={newAddr.label}
                            onChange={(e) =>
                              setNewAddr({ ...newAddr, label: e.target.value })
                            }
                            placeholder="Home, Office, etc."
                            className="rounded-xl mt-1"
                          />
                        </div>
                        <div>
                          <Label>Phone</Label>
                          <Input
                            value={newAddr.phone}
                            onChange={(e) =>
                              setNewAddr({ ...newAddr, phone: e.target.value })
                            }
                            className="rounded-xl mt-1"
                          />
                        </div>
                        <div>
                          <Label>Address</Label>
                          <Textarea
                            value={newAddr.address}
                            onChange={(e) =>
                              setNewAddr({
                                ...newAddr,
                                address: e.target.value,
                              })
                            }
                            className="rounded-xl mt-1"
                          />
                        </div>
                      </div>
                      <DialogFooter>
                        <Button
                          type="button"
                          onClick={saveNewAddress}
                          className="rounded-full gradient-orange"
                        >
                          Save
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
                {addresses.length === 0 ? (
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    No saved addresses. Add one or fill the form below.
                  </p>
                ) : (
                  <div className="grid sm:grid-cols-2 gap-2">
                    {addresses.map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => selectAddress(a)}
                        className={`group p-3 rounded-2xl border-2 text-left transition relative ${selectedAddrId === a.id ? "border-orange-500 bg-orange-50 dark:bg-orange-950/30" : "border-gray-100 dark:border-gray-800 hover:border-orange-200"}`}
                      >
                        <div className="font-semibold text-sm flex items-center gap-2">
                          {a.label}{" "}
                          {selectedAddrId === a.id && (
                            <Check className="w-3 h-3 text-orange-600" />
                          )}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 mt-1">
                          {a.address}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          {a.phone}
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteAddr(a.id);
                          }}
                          className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 text-red-500"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Delivery Form */}
            <div className="bg-white dark:bg-gray-900 rounded-3xl p-6 shadow-sm border border-orange-50 dark:border-gray-800">
              <h3 className="font-bold mb-4 flex items-center gap-2 dark:text-white">
                <Truck className="w-5 h-5 text-orange-600" /> Delivery details
              </h3>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Label>Full name</Label>
                  <Input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="rounded-xl mt-1"
                  />
                </div>
                <div>
                  <Label>Phone</Label>
                  <Input
                    required
                    value={form.phone}
                    onChange={(e) =>
                      setForm({ ...form, phone: e.target.value })
                    }
                    className="rounded-xl mt-1"
                    placeholder="+234..."
                  />
                </div>
                <div className="sm:col-span-2">
                  <Label>Delivery address</Label>
                  <Textarea
                    required
                    value={form.address}
                    onChange={(e) =>
                      setForm({ ...form, address: e.target.value })
                    }
                    className="rounded-xl mt-1"
                    placeholder="Street, city, landmark..."
                  />
                </div>
                <div className="sm:col-span-2">
                  <Label>Notes (optional)</Label>
                  <Textarea
                    value={form.notes}
                    onChange={(e) =>
                      setForm({ ...form, notes: e.target.value })
                    }
                    className="rounded-xl mt-1"
                    placeholder="Allergies, special requests..."
                  />
                </div>
              </div>
            </div>

            {/* Payment */}
            <div className="bg-white dark:bg-gray-900 rounded-3xl p-6 shadow-sm border border-orange-50 dark:border-gray-800">
              <h3 className="font-bold mb-4 flex items-center gap-2 dark:text-white">
                <CreditCard className="w-5 h-5 text-orange-600" /> Payment
                method
              </h3>
              <div className="grid sm:grid-cols-2 gap-3 mb-4">
                {[
                  { id: "card", label: "Card", icon: CreditCard },
                  { id: "cash", label: "Cash on delivery", icon: Wallet },
                ].map(({ id, label, icon: Icon }) => (
                  <label
                    key={id}
                    className={`flex items-center gap-3 p-4 rounded-2xl border-2 cursor-pointer transition ${form.paymentMethod === id ? "border-orange-500 bg-orange-50 dark:bg-orange-950/30" : "border-gray-100 dark:border-gray-800 hover:border-orange-200"}`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value={id}
                      checked={form.paymentMethod === id}
                      onChange={(e) =>
                        setForm({ ...form, paymentMethod: e.target.value })
                      }
                      className="hidden"
                    />
                    <Icon className="w-5 h-5" />
                    <span className="font-medium">{label}</span>
                    {form.paymentMethod === id && (
                      <Check className="w-5 h-5 ml-auto text-orange-600" />
                    )}
                  </label>
                ))}
              </div>
              {form.paymentMethod === "card" && (
                <div className="space-y-3 p-4 rounded-2xl bg-gradient-to-br from-gray-50 to-orange-50/50 dark:from-gray-800 dark:to-gray-800 border border-orange-100 dark:border-gray-700">
                  <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-300 mb-1">
                    <Lock className="w-3 h-3" /> Secured by Stripe (DEMO MODE —
                    use 4242 4242 4242 4242)
                  </div>
                  <div>
                    <Label>Cardholder name</Label>
                    <Input
                      value={card.name}
                      onChange={(e) =>
                        setCard({ ...card, name: e.target.value })
                      }
                      className="rounded-xl mt-1"
                      placeholder="John Doe"
                    />
                  </div>
                  <div>
                    <Label>Card number</Label>
                    <Input
                      value={card.number}
                      onChange={(e) =>
                        setCard({
                          ...card,
                          number: formatCardNumber(e.target.value),
                        })
                      }
                      className="rounded-xl mt-1 font-mono"
                      placeholder="4242 4242 4242 4242"
                      maxLength={19}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label>Expiry</Label>
                      <Input
                        value={card.exp}
                        onChange={(e) =>
                          setCard({ ...card, exp: formatExp(e.target.value) })
                        }
                        className="rounded-xl mt-1 font-mono"
                        placeholder="MM/YY"
                        maxLength={5}
                      />
                    </div>
                    <div>
                      <Label>CVC</Label>
                      <Input
                        value={card.cvc}
                        onChange={(e) =>
                          setCard({
                            ...card,
                            cvc: e.target.value.replace(/\D/g, "").slice(0, 4),
                          })
                        }
                        className="rounded-xl mt-1 font-mono"
                        placeholder="123"
                        maxLength={4}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Summary sidebar */}
          <div className="bg-white dark:bg-gray-900 rounded-3xl p-6 shadow-sm h-fit border border-orange-50 dark:border-gray-800 sticky top-24">
            <h3 className="font-bold mb-4 dark:text-white">Order summary</h3>
            <div className="space-y-2 mb-4 max-h-48 overflow-y-auto">
              {items.map((i) => (
                <div key={i.id} className="flex items-center gap-3 text-sm">
                  <img
                    src={i.image}
                    className="w-12 h-12 rounded-xl object-cover"
                    alt=""
                  />
                  <div className="flex-1 min-w-0">
                    <div className="truncate font-medium dark:text-white">
                      {i.name}
                    </div>
                    <div className="text-gray-500 dark:text-gray-400">
                      ×{i.quantity}
                    </div>
                  </div>
                  <div className="font-semibold dark:text-white">
                    ₦{(i.price * i.quantity).toFixed(2)}
                  </div>
                </div>
              ))}
            </div>

            {/* Promo code */}
            <div className="py-3 border-t dark:border-gray-800">
              {promoApplied ? (
                <div className="flex items-center justify-between bg-green-50 dark:bg-green-950/30 text-green-800 dark:text-green-300 rounded-xl px-3 py-2 text-sm">
                  <span className="flex items-center gap-2">
                    <Tag className="w-3 h-3" /> {promoApplied.code} applied
                  </span>
                  <button type="button" onClick={removePromo}>
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <Input
                    placeholder="Promo code"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    className="rounded-full h-9"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={applyPromo}
                    className="rounded-full"
                  >
                    Apply
                  </Button>
                </div>
              )}
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                Try <span className="font-mono font-semibold">CHOP30</span>,{" "}
                <span className="font-mono font-semibold">WELCOME10</span> or{" "}
                <span className="font-mono font-semibold">FREESHIP</span>
              </p>
            </div>

            <div className="space-y-1 text-sm border-t dark:border-gray-800 pt-4">
              <div className="flex justify-between dark:text-gray-200">
                <span>Subtotal</span>
                <span>₦{subtotal.toFixed(2)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Discount</span>
                  <span>−₦{discount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between dark:text-gray-200">
                <span>Delivery</span>
                <span>
                  {delivery === 0 ? "Free" : `₦${delivery.toFixed(2)}`}
                </span>
              </div>
            </div>
            <div className="flex justify-between font-bold text-lg mt-3 pt-3 border-t dark:border-gray-800 dark:text-white">
              <span>Total</span>
              <span className="text-orange-600">₦{total.toFixed(2)}</span>
            </div>
            <Button
              type="submit"
              disabled={loading || items.length === 0}
              className="w-full rounded-full gradient-orange h-12 mt-6 shadow-lg shadow-orange-500/30"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Processing
                  payment...
                </>
              ) : (
                `Pay ₦${total.toFixed(2)}`
              )}
            </Button>
            <p className="text-xs text-gray-500 dark:text-gray-400 text-center mt-3">
              🔒 Secure checkout · Demo Stripe
            </p>
          </div>
        </form>
      </section>
      <Footer />
    </div>
  );
}
