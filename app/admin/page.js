"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  ShoppingBag,
  Tags,
  Package,
  Users,
  Star,
  DollarSign,
  TrendingUp,
  Plus,
  Edit,
  Trash2,
  LogOut,
  Home,
  ArrowLeft,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { getAuth, logout, apiFetch } from "@/lib/store";
import { toast } from "sonner";
import {
  LineChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  BarChart,
  Bar,
  CartesianGrid,
} from "recharts";

const NAV = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "orders", label: "Orders", icon: ShoppingBag },
  { id: "products", label: "Products", icon: Package },
  { id: "categories", label: "Categories", icon: Tags },
  { id: "users", label: "Users", icon: Users },
  { id: "reviews", label: "Reviews", icon: Star },
];

export default function AdminPage() {
  const router = useRouter();
  const [tab, setTab] = useState("dashboard");
  const [auth, setAuthState] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  useEffect(() => {
    const a = getAuth();
    if (!a) {
      router.push("/login");
      return;
    }
    if (a.user.role !== "admin") {
      toast.error("Admin only");
      router.push("/");
      return;
    }
    setAuthState(a);
    setLoading(false);
  }, [router]);

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    );

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside
        className={`
    fixed lg:static z-50 top-0 left-0 h-screen w-64 bg-white border-r border-orange-100 flex flex-col
    transform transition-transform duration-300
    ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
    lg:translate-x-0
  `}
      >
        <div className="p-5 border-b border-orange-100">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-2xl gradient-orange flex items-center justify-center text-white font-bold text-xl">
              🍴
            </div>
            <div>
              <div className="font-bold tracking-tight">
                Stop <span className="text-orange-600">n</span> Chop
              </div>
              <div className="text-xs text-gray-500">Admin panel</div>
            </div>
          </Link>
          <button
            className="lg:hidden text-xl"
            onClick={() => setSidebarOpen(false)}
          >
            ✕
          </button>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {NAV.map((n) => (
            <button
              key={n.id}
              onClick={() => setTab(n.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition ${tab === n.id ? "gradient-orange text-white shadow-lg shadow-orange-500/30" : "text-gray-700 hover:bg-orange-50"}`}
            >
              <n.icon className="w-4 h-4" /> {n.label}
            </button>
          ))}
        </nav>
        <div className="p-3 border-t border-orange-100">
          <Link href="/">
            <Button
              variant="ghost"
              className="w-full justify-start rounded-xl mb-1"
            >
              <Home className="w-4 h-4 mr-2" /> View site
            </Button>
          </Link>
          <Button
            variant="ghost"
            className="w-full justify-start rounded-xl text-red-600"
            onClick={() => {
              logout();
              router.push("/");
            }}
          >
            <LogOut className="w-4 h-4 mr-2" /> Logout
          </Button>
        </div>
      </aside>
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <main className="flex-1 p-8 overflow-x-hidden">
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-3">
            {/* MOBILE MENU BUTTON */}
            <button
              className="lg:hidden p-2 rounded-xl border border-orange-200"
              onClick={() => setSidebarOpen(true)}
            >
              ☰
            </button>

            <div>
              <h1 className="text-3xl font-bold capitalize">{tab}</h1>
              <p className="text-gray-500 text-sm mt-1">
                Welcome back, {auth.user.name} 👋
              </p>
            </div>
          </div>
        </div>
        {tab === "dashboard" && <Dashboard />}
        {tab === "orders" && <Orders />}
        {tab === "products" && <Products />}
        {tab === "categories" && <Categories />}
        {tab === "users" && <UsersTab />}
        {tab === "reviews" && <ReviewsTab />}
      </main>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="bg-white rounded-3xl p-6 shadow-sm border border-orange-50">
      <div className="flex items-center justify-between mb-4">
        <div
          className={`w-12 h-12 rounded-2xl flex items-center justify-center ${color}`}
        >
          <Icon className="w-6 h-6 text-white" />
        </div>
        <TrendingUp className="w-4 h-4 text-green-500" />
      </div>
      <div className="text-3xl font-bold">{value}</div>
      <div className="text-sm text-gray-500 mt-1">{label}</div>
    </div>
  );
}

function Dashboard() {
  const [stats, setStats] = useState(null);
  useEffect(() => {
    apiFetch("/admin/stats")
      .then(setStats)
      .catch((e) => toast.error(e.message));
  }, []);
  if (!stats)
    return (
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {Array(4)
          .fill(0)
          .map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-3xl" />
          ))}
      </div>
    );
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          icon={DollarSign}
          label="Total Revenue"
          value={`₦${stats.totalRevenue.toFixed(2)}`}
          color="bg-gradient-to-br from-orange-500 to-red-500"
        />
        <StatCard
          icon={ShoppingBag}
          label="Total Orders"
          value={stats.totalOrders}
          color="bg-gradient-to-br from-blue-500 to-cyan-500"
        />
        <StatCard
          icon={Users}
          label="Total Users"
          value={stats.totalUsers}
          color="bg-gradient-to-br from-green-500 to-emerald-500"
        />
        <StatCard
          icon={Package}
          label="Total Products"
          value={stats.totalProducts}
          color="bg-gradient-to-br from-purple-500 to-pink-500"
        />
      </div>
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-orange-50">
          <h3 className="font-bold mb-4">Revenue (last 7 days)</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={stats.salesByDay}>
              <CartesianGrid strokeDasharray="3 3" stroke="#fed7aa" />
              <XAxis dataKey="date" stroke="#9ca3af" fontSize={12} />
              <YAxis stroke="#9ca3af" fontSize={12} />
              <Tooltip
                contentStyle={{ borderRadius: 12, border: "1px solid #fed7aa" }}
              />
              <Line
                type="monotone"
                dataKey="revenue"
                stroke="#ea580c"
                strokeWidth={3}
                dot={{ fill: "#ea580c", r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-orange-50">
          <h3 className="font-bold mb-4">Orders (last 7 days)</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={stats.salesByDay}>
              <CartesianGrid strokeDasharray="3 3" stroke="#fed7aa" />
              <XAxis dataKey="date" stroke="#9ca3af" fontSize={12} />
              <YAxis stroke="#9ca3af" fontSize={12} />
              <Tooltip
                contentStyle={{ borderRadius: 12, border: "1px solid #fed7aa" }}
              />
              <Bar dataKey="orders" fill="#fb923c" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-orange-50">
        <h3 className="font-bold mb-4">Recent Orders</h3>
        {stats.recentOrders.length === 0 ? (
          <p className="text-gray-500 text-sm">No orders yet</p>
        ) : (
          <div className="space-y-2">
            {stats.recentOrders.map((o) => (
              <div
                key={o.id}
                className="flex items-center justify-between p-3 rounded-2xl hover:bg-orange-50 transition"
              >
                <div>
                  <div className="font-medium">{o.userName}</div>
                  <div className="text-xs text-gray-500">
                    {o.items.length} items ·{" "}
                    {new Date(o.createdAt).toLocaleString()}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Badge
                    variant={o.status === "delivered" ? "default" : "secondary"}
                    className="capitalize"
                  >
                    {o.status}
                  </Badge>
                  <div className="font-bold text-orange-600">
                    ₦{o.total.toFixed(2)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const refresh = () =>
    apiFetch("/orders").then((o) => {
      setOrders(o);
      setLoading(false);
    });
  useEffect(() => {
    refresh();
  }, []);
  const updateStatus = async (id, status) => {
    await apiFetch(`/orders/${id}/status`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    });
    toast.success("Status updated");
    refresh();
  };
  if (loading) return <Skeleton className="h-96 rounded-3xl" />;
  return (
    <div className="bg-white rounded-3xl p-6 shadow-sm border border-orange-50">
      {orders.length === 0 ? (
        <p className="text-gray-500">No orders yet.</p>
      ) : (
        <div className="space-y-3">
          {orders.map((o) => (
            <div
              key={o.id}
              className="border border-orange-50 rounded-2xl p-4 hover:shadow-md transition"
            >
              <div className="flex items-center justify-between mb-3">
                <div>
                  <div className="font-semibold">
                    {o.userName}{" "}
                    <span className="text-gray-400 text-sm">
                      · {o.userEmail}
                    </span>
                  </div>
                  <div className="text-xs text-gray-500">
                    {new Date(o.createdAt).toLocaleString()} · ID:{" "}
                    {o.id.slice(0, 8)}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Select
                    value={o.status}
                    onValueChange={(v) => updateStatus(o.id, v)}
                  >
                    <SelectTrigger className="w-36 rounded-full h-9">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="preparing">Preparing</SelectItem>
                      <SelectItem value="on-the-way">On the way</SelectItem>
                      <SelectItem value="delivered">Delivered</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                  <div className="font-bold text-orange-600 text-lg">
                    ₦{o.total.toFixed(2)}
                  </div>
                </div>
              </div>
              <div className="flex gap-2 flex-wrap">
                {o.items.map((it, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-2 bg-orange-50 rounded-full pr-3 pl-1 py-1 text-xs"
                  >
                    <img
                      src={it.image}
                      className="w-6 h-6 rounded-full object-cover"
                      alt=""
                    />
                    <span>
                      {it.name} ×{it.quantity}
                    </span>
                  </div>
                ))}
              </div>
              {o.address && (
                <div className="text-xs text-gray-500 mt-2">
                  📍 {o.address} · 📞 {o.phone}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [open, setOpen] = useState(false);
  const refresh = async () => {
    const [p, c] = await Promise.all([
      apiFetch("/products"),
      apiFetch("/categories"),
    ]);
    setProducts(p);
    setCategories(c);
    setLoading(false);
  };
  useEffect(() => {
    refresh();
  }, []);

  const blank = {
    name: "",
    description: "",
    price: "",
    image: "",
    categoryId: "",
    rating: 4.5,
    available: true,
  };
  const [form, setForm] = useState(blank);

  const openNew = () => {
    setEditing(null);
    setForm(blank);
    setOpen(true);
  };
  const openEdit = (p) => {
    setEditing(p);
    setForm(p);
    setOpen(true);
  };
  const handleImage = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () =>
      setForm((prev) => ({ ...prev, image: reader.result }));
    reader.readAsDataURL(f);
  };
  const save = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await apiFetch(`/products/${editing.id}`, {
          method: "PUT",
          body: JSON.stringify(form),
        });
        toast.success("Updated");
      } else {
        await apiFetch("/products", {
          method: "POST",
          body: JSON.stringify(form),
        });
        toast.success("Created");
      }
      setOpen(false);
      refresh();
    } catch (err) {
      toast.error(err.message);
    }
  };
  const del = async (id) => {
    if (!confirm("Delete this product?")) return;
    await apiFetch(`/products/${id}`, { method: "DELETE" });
    toast.success("Deleted");
    refresh();
  };
  const toggleAvail = async (p) => {
    await apiFetch(`/products/${p.id}`, {
      method: "PUT",
      body: JSON.stringify({ available: !p.available }),
    });
    refresh();
  };
  if (loading) return <Skeleton className="h-96 rounded-3xl" />;
  return (
    <div className="bg-white rounded-3xl p-6 shadow-sm border border-orange-50">
      <div className="flex justify-between items-center mb-4">
        <div className="text-sm text-gray-500">{products.length} products</div>
        <Dialog open={open} onOpenChange={setOpen}>
          <Button
            onClick={openNew}
            className="rounded-full gradient-orange shadow-lg shadow-orange-500/30"
          >
            <Plus className="w-4 h-4 mr-2" /> New product
          </Button>
          <DialogContent className="rounded-3xl max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editing ? "Edit" : "New"} product</DialogTitle>
            </DialogHeader>
            <form onSubmit={save} className="space-y-3">
              <div>
                <Label>Name</Label>
                <Input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="rounded-xl mt-1"
                />
              </div>
              <div>
                <Label>Description</Label>
                <Textarea
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  className="rounded-xl mt-1"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Price (₦)</Label>
                  <Input
                    required
                    type="number"
                    step="0.01"
                    value={form.price}
                    onChange={(e) =>
                      setForm({ ...form, price: e.target.value })
                    }
                    className="rounded-xl mt-1"
                  />
                </div>
                <div>
                  <Label>Rating</Label>
                  <Input
                    type="number"
                    step="0.1"
                    min="0"
                    max="5"
                    value={form.rating}
                    onChange={(e) =>
                      setForm({ ...form, rating: parseFloat(e.target.value) })
                    }
                    className="rounded-xl mt-1"
                  />
                </div>
              </div>
              <div>
                <Label>Category</Label>
                <Select
                  value={form.categoryId}
                  onValueChange={(v) => setForm({ ...form, categoryId: v })}
                >
                  <SelectTrigger className="rounded-xl mt-1">
                    <SelectValue placeholder="Choose..." />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.icon} {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Image</Label>
                <div className="flex gap-2 mt-1">
                  <Input
                    placeholder="Image URL or upload"
                    value={
                      form.image?.startsWith("data:")
                        ? "(uploaded)"
                        : form.image
                    }
                    onChange={(e) =>
                      setForm({ ...form, image: e.target.value })
                    }
                    className="rounded-xl"
                  />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImage}
                    className="hidden"
                    id="img-up"
                  />
                  <label htmlFor="img-up">
                    <Button
                      type="button"
                      variant="outline"
                      className="rounded-xl"
                      asChild
                    >
                      <span>Upload</span>
                    </Button>
                  </label>
                </div>
                {form.image && (
                  <img
                    src={form.image}
                    alt=""
                    className="mt-2 w-24 h-24 rounded-xl object-cover"
                  />
                )}
              </div>
              <div className="flex items-center justify-between pt-2">
                <Label>Available</Label>
                <Switch
                  checked={form.available}
                  onCheckedChange={(v) => setForm({ ...form, available: v })}
                />
              </div>
              <DialogFooter>
                <Button type="submit" className="rounded-full gradient-orange">
                  {editing ? "Update" : "Create"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {products.map((p) => (
          <div
            key={p.id}
            className="border border-orange-50 rounded-2xl p-3 hover:shadow-md transition"
          >
            <div className="flex gap-3">
              <img
                src={p.image}
                className="w-20 h-20 rounded-xl object-cover"
                alt=""
              />
              <div className="flex-1 min-w-0">
                <div className="font-semibold truncate">{p.name}</div>
                <div className="text-orange-600 font-bold">
                  ₦{p.price.toFixed(2)}
                </div>
                <div className="flex items-center gap-1 mt-1">
                  <Switch
                    checked={p.available}
                    onCheckedChange={() => toggleAvail(p)}
                  />
                  <span className="text-xs text-gray-500">
                    {p.available ? "Available" : "Hidden"}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex gap-2 mt-3">
              <Button
                size="sm"
                variant="outline"
                className="flex-1 rounded-full"
                onClick={() => openEdit(p)}
              >
                <Edit className="w-3 h-3 mr-1" /> Edit
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="rounded-full text-red-600"
                onClick={() => del(p.id)}
              >
                <Trash2 className="w-3 h-3" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Categories() {
  const [cats, setCats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: "", icon: "🍽️", image: "" });
  const refresh = () =>
    apiFetch("/categories").then((c) => {
      setCats(c);
      setLoading(false);
    });
  useEffect(() => {
    refresh();
  }, []);
  const openNew = () => {
    setEditing(null);
    setForm({ name: "", icon: "🍽️", image: "" });
    setOpen(true);
  };
  const openEdit = (c) => {
    setEditing(c);
    setForm(c);
    setOpen(true);
  };
  const save = async (e) => {
    e.preventDefault();
    try {
      if (editing)
        await apiFetch(`/categories/${editing.id}`, {
          method: "PUT",
          body: JSON.stringify(form),
        });
      else
        await apiFetch("/categories", {
          method: "POST",
          body: JSON.stringify(form),
        });
      toast.success("Saved");
      setOpen(false);
      refresh();
    } catch (err) {
      toast.error(err.message);
    }
  };
  const del = async (id) => {
    if (!confirm("Delete category?")) return;
    await apiFetch(`/categories/${id}`, { method: "DELETE" });
    toast.success("Deleted");
    refresh();
  };
  if (loading) return <Skeleton className="h-96 rounded-3xl" />;
  return (
    <div className="bg-white rounded-3xl p-6 shadow-sm border border-orange-50">
      <div className="flex justify-end mb-4">
        <Dialog open={open} onOpenChange={setOpen}>
          <Button onClick={openNew} className="rounded-full gradient-orange">
            <Plus className="w-4 h-4 mr-2" /> New
          </Button>
          <DialogContent className="rounded-3xl">
            <DialogHeader>
              <DialogTitle>{editing ? "Edit" : "New"} category</DialogTitle>
            </DialogHeader>
            <form onSubmit={save} className="space-y-3">
              <div>
                <Label>Name</Label>
                <Input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="rounded-xl mt-1"
                />
              </div>
              <div>
                <Label>Icon (emoji)</Label>
                <Input
                  value={form.icon}
                  onChange={(e) => setForm({ ...form, icon: e.target.value })}
                  className="rounded-xl mt-1"
                />
              </div>
              <div>
                <Label>Image URL</Label>
                <Input
                  value={form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                  className="rounded-xl mt-1"
                />
              </div>
              <DialogFooter>
                <Button type="submit" className="rounded-full gradient-orange">
                  Save
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {cats.map((c) => (
          <div
            key={c.id}
            className="border border-orange-50 rounded-2xl overflow-hidden hover:shadow-md transition"
          >
            {c.image && (
              <img src={c.image} className="w-full h-32 object-cover" alt="" />
            )}
            <div className="p-3">
              <div className="font-semibold flex items-center gap-2">
                <span>{c.icon}</span> {c.name}
              </div>
              <div className="flex gap-1 mt-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1 rounded-full"
                  onClick={() => openEdit(c)}
                >
                  <Edit className="w-3 h-3" />
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="rounded-full text-red-600"
                  onClick={() => del(c.id)}
                >
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function UsersTab() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    apiFetch("/users").then((u) => {
      setUsers(u);
      setLoading(false);
    });
  }, []);
  if (loading) return <Skeleton className="h-96 rounded-3xl" />;
  return (
    <div className="bg-white rounded-3xl p-6 shadow-sm border border-orange-50 overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="text-left text-gray-500 text-xs uppercase">
          <tr>
            <th className="p-3">Name</th>
            <th className="p-3">Email</th>
            <th className="p-3">Role</th>
            <th className="p-3">Joined</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr
              key={u.id}
              className="border-t border-orange-50 hover:bg-orange-50/50"
            >
              <td className="p-3 font-medium flex items-center gap-2">
                <div className="w-9 h-9 rounded-full gradient-orange text-white flex items-center justify-center font-semibold">
                  {u.name?.[0]}
                </div>
                {u.name}
              </td>
              <td className="p-3 text-gray-600">{u.email}</td>
              <td className="p-3">
                <Badge
                  variant={u.role === "admin" ? "default" : "secondary"}
                  className="capitalize"
                >
                  {u.role}
                </Badge>
              </td>
              <td className="p-3 text-gray-500">
                {new Date(u.createdAt).toLocaleDateString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ReviewsTab() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    userName: "",
    rating: 5,
    comment: "",
  });
  const refresh = () =>
    apiFetch("/reviews").then((r) => {
      setReviews(r);
      setLoading(false);
    });

  useEffect(() => {
    refresh();
  }, []);

  const openEdit = (r) => {
    setEditing(r);
    setForm({ rating: r.rating, comment: r.comment });
  };

  const save = async () => {
    await apiFetch("/reviews", {
      method: "PUT",
      body: JSON.stringify({
        id: editing.id,
        ...form,
      }),
    });
    toast.success("Review updated");
    setEditing(null);
    refresh();
  };

  const del = async (id) => {
    if (!confirm("Delete this review?")) return;
    await apiFetch(`/reviews?id=${id}`, { method: "DELETE" });
    toast.success("Deleted");
    refresh();
  };
  const createReview = async (e) => {
    e.preventDefault();

    await apiFetch("/review_admin", {
      method: "POST",
      body: JSON.stringify({
        userName: form.userName,
        rating: form.rating,
        comment: form.comment,
      }),
    });

    toast.success("Review created");
    setOpen(false);
    setForm({ userName: "", rating: 5, comment: "" });
    refresh();
  };
  if (loading) return <Skeleton className="h-96 rounded-3xl" />;

  return (
    <div className="bg-white rounded-3xl p-6 shadow-sm border border-orange-50">
      <div className="flex justify-between items-center mb-4">
        <h2 className="font-bold text-lg">Customer Reviews</h2>

        <Button
          onClick={() => setOpen(true)}
          className="rounded-full gradient-orange"
        >
          <Plus className="w-4 h-4 mr-2" />
          New Review
        </Button>
      </div>

      {open && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
          <div className="bg-white p-6 rounded-2xl w-full max-w-md">
            <h3 className="font-bold mb-4">Add New Review</h3>

            <form onSubmit={createReview} className="space-y-3">
              <div>
                <Label>Name</Label>
                <Input
                  required
                  value={form.userName}
                  onChange={(e) =>
                    setForm({ ...form, userName: e.target.value })
                  }
                  className="rounded-xl"
                />
              </div>

              <div>
                <Label>Rating</Label>

                <div className="flex gap-1 mt-2">
                  {Array(5)
                    .fill(0)
                    .map((_, i) => (
                      <Star
                        key={i}
                        onClick={() => setForm({ ...form, rating: i + 1 })}
                        className={`w-6 h-6 cursor-pointer transition ${
                          i < form.rating
                            ? "text-yellow-400 fill-yellow-400"
                            : "text-gray-300"
                        }`}
                      />
                    ))}
                </div>
              </div>

              <div>
                <Label>Comment</Label>
                <Textarea
                  value={form.comment}
                  onChange={(e) =>
                    setForm({ ...form, comment: e.target.value })
                  }
                  className="rounded-xl"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setOpen(false)}
                >
                  Cancel
                </Button>

                <Button type="submit" className="gradient-orange">
                  Save
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {reviews.length === 0 ? (
        <p className="text-gray-500">No reviews yet</p>
      ) : (
        <div className="space-y-3">
          {reviews.map((r) => (
            <div key={r.id} className="border border-orange-50 rounded-2xl p-4">
              <div className="flex justify-between mb-2">
                <div>
                  <div className="font-semibold">{r.userName}</div>
                  <div className="text-xs text-gray-500">
                    {new Date(r.createdAt).toLocaleString()}
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => openEdit(r)}
                  >
                    <Edit className="w-3 h-3" />
                  </Button>

                  <Button
                    size="sm"
                    variant="outline"
                    className="text-red-600"
                    onClick={() => del(r.id)}
                  >
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              </div>

              {/* stars */}
              <div className="flex mb-2">
                {Array(5)
                  .fill(0)
                  .map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < r.rating
                          ? "text-yellow-400 fill-yellow-400"
                          : "text-gray-300"
                      }`}
                    />
                  ))}
              </div>

              <p className="text-gray-700 text-sm">{r.comment}</p>
            </div>
          ))}
        </div>
      )}

      {/* EDIT MODAL */}
      {editing && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
          <div className="bg-white p-6 rounded-2xl w-full max-w-md">
            <h3 className="font-bold mb-3">Edit Review</h3>

            <div className="space-y-3">
              <div>
                <Label>Rating</Label>
                <div className="flex gap-1">
                  {Array(5)
                    .fill(0)
                    .map((_, i) => (
                      <Star
                        key={i}
                        onClick={() => setForm({ ...form, rating: i + 1 })}
                        className={`w-6 h-6 cursor-pointer ${
                          i < form.rating
                            ? "text-yellow-400 fill-yellow-400"
                            : "text-gray-300"
                        }`}
                      />
                    ))}
                </div>
              </div>

              <div>
                <Label>Comment</Label>
                <Textarea
                  value={form.comment}
                  onChange={(e) =>
                    setForm({ ...form, comment: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 mt-4">
              <Button variant="outline" onClick={() => setEditing(null)}>
                Cancel
              </Button>
              <Button onClick={save} className="gradient-orange">
                Save
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
