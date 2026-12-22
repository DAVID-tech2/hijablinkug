import React, { useState, useMemo } from 'react';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Settings,
  LogOut,
  Plus,
  Pencil,
  Trash2,
  AlertTriangle,
  TrendingUp,
  MessageCircle,
  Database,
  ShieldCheck,
  X,
  ArrowLeft,
  Star,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { useStore } from '../context/StoreContext';
import { isFirebaseConfigured } from '../services/firebase';
import { CATEGORIES } from '../data/store';
import { buildWhatsAppLink, formatUGX } from '../lib/format';
import type { DepartmentId, OrderStatus, Product, StoreSettings } from '../types';

type AdminTab = 'overview' | 'products' | 'orders' | 'settings';

export const AdminPage: React.FC = () => {
  const {
    products,
    orders,
    settings,
    isAdminAuthenticated,
    isDemoAdmin,
    loginAdmin,
    loginDemoAdmin,
    logoutAdmin,
    saveProduct,
    deleteProduct,
    seedDatabase,
    updateOrderStatus,
    updateSettings,
    navigate,
  } = useStore();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [orderFilter, setOrderFilter] = useState<'all' | OrderStatus>('all');
  const [productSearch, setProductSearch] = useState('');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isProductFormOpen, setProductFormOpen] = useState(false);
  const [settingsDraft, setSettingsDraft] = useState<StoreSettings>(settings);

  // KPI metrics
  const totalRevenue = useMemo(
    () => orders.filter((o) => o.status !== 'cancelled').reduce((s, o) => s + o.total, 0),
    [orders]
  );
  const pendingOrdersCount = orders.filter((o) => o.status === 'pending').length;
  const lowStockProducts = products.filter((p) => p.stock <= 4);

  const chartData = useMemo(
    () =>
      CATEGORIES.map((c) => {
        const items = products.filter((p) => p.category === c.id);
        const avgPrice = items.length
          ? Math.round(items.reduce((s, p) => s + p.price, 0) / items.length / 1000)
          : 0;
        return {
          name: c.title.split(' ')[0],
          items: items.length,
          avgK: avgPrice,
        };
      }),
    [products]
  );

  // Auth Login Screen
  if (!isAdminAuthenticated) {
    const handleLogin = async (e: React.FormEvent) => {
      e.preventDefault();
      setAuthError('');
      const res = await loginAdmin(email, password);
      if (!res.ok) setAuthError(res.error || 'Sign-in failed');
    };

    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md bg-white rounded-3xl border border-[#EAE6DF] shadow-xl p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 mx-auto rounded-full bg-[#0F0F0F] border-2 border-[#C9A227] flex items-center justify-center">
              <ShieldCheck className="w-7 h-7 text-[#E5B80B]" />
            </div>
            <h1 className="font-display text-2xl font-semibold text-[#0F0F0F]">
              Hijab Link UG Admin Studio
            </h1>
            <p className="text-xs text-[#6B645A]">
              Manage inventory, verify Mobile Money orders, and update boutique settings.
            </p>
          </div>

          {!isFirebaseConfigured && (
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-900 leading-relaxed">
              <strong>Firebase Auth Notice:</strong> Add your <code>VITE_FIREBASE_*</code> keys in{' '}
              <code>.env</code> and create an admin user under <em>Firebase Console → Authentication → Email/Password</em>. Meanwhile, you can explore the full studio in local preview mode below.
            </div>
          )}

          {authError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
              {authError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#4B453E] mb-1">Admin Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@hijablinkug.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAE6DF] bg-[#FAF9F6] text-sm focus:border-[#C9A227] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4B453E] mb-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAE6DF] bg-[#FAF9F6] text-sm focus:border-[#C9A227] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#0F0F0F] hover:bg-[#2A2622] text-white text-sm font-semibold transition cursor-pointer"
            >
              Sign In with Firebase Auth
            </button>
          </form>

          <div className="relative text-center">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#EAE6DF]" />
            </div>
            <span className="relative bg-white px-3 text-[10px] uppercase tracking-widest text-[#8C8478]">
              Or
            </span>
          </div>

          <button
            type="button"
            onClick={loginDemoAdmin}
            className="w-full py-3 rounded-xl gold-gradient text-[#0F0F0F] text-sm font-bold shadow-sm hover:brightness-105 transition cursor-pointer"
          >
            Enter Admin Preview Mode
          </button>

          <button
            type="button"
            onClick={() => navigate('store')}
            className="w-full inline-flex items-center justify-center gap-1.5 text-xs font-medium text-[#6B645A] hover:text-[#0F0F0F] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Storefront
          </button>
        </div>
      </div>
    );
  }

  const openNewProduct = () => {
    setEditingProduct({
      id: `hl-${Date.now().toString().slice(-4)}`,
      name: '',
      category: 'abayas',
      price: 120000,
      compareAtPrice: undefined,
      description: '',
      fabricOrNotes: 'Premium breathable boutique fabric',
      image: '/images/products/abayas/elite-black-abaya.jpg',
      sizes: ['S', 'M', 'L', 'XL'],
      colors: [{ name: 'Obsidian Black', hex: '#0F0F0F' }],
      stock: 10,
      featured: false,
      isNew: true,
      rating: 4.8,
      reviewsCount: 1,
    });
    setProductFormOpen(true);
  };

  const handleSaveProductForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct || !editingProduct.name.trim()) return;
    await saveProduct(editingProduct);
    setProductFormOpen(false);
    setEditingProduct(null);
  };

  const filteredAdminProducts = products.filter(
    (p) =>
      !productSearch.trim() ||
      p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
      p.category.toLowerCase().includes(productSearch.toLowerCase())
  );

  const filteredOrders =
    orderFilter === 'all' ? orders : orders.filter((o) => o.status === orderFilter);

  const statusBadge = (status: OrderStatus) => {
    const map: Record<OrderStatus, string> = {
      pending: 'bg-amber-50 text-amber-800 border-amber-200',
      paid: 'bg-blue-50 text-blue-800 border-blue-200',
      dispatched: 'bg-purple-50 text-purple-800 border-purple-200',
      completed: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      cancelled: 'bg-red-50 text-red-700 border-red-200',
    };
    return `px-2.5 py-0.5 rounded-full border text-[11px] font-semibold uppercase ${map[status]}`;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 min-h-screen">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#EAE6DF]">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-[#0F0F0F] text-[#E5B80B] text-[10px] font-bold uppercase tracking-wider">
              {isDemoAdmin ? 'Preview Mode' : 'Live Firebase'}
            </span>
            <span className="text-xs text-[#7D766A]">65 Main Street, Jinja</span>
          </div>
          <h1 className="font-display text-3xl font-semibold text-[#0F0F0F] mt-1">
            Boutique Admin Studio
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={seedDatabase}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-[#EAE6DF] hover:border-[#C9A227] text-xs font-semibold cursor-pointer"
          >
            <Database className="w-3.5 h-3.5 text-[#C9A227]" />
            Seed 40 Products
          </button>
          <button
            type="button"
            onClick={() => navigate('store')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-[#EAE6DF] text-xs font-semibold cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Storefront
          </button>
          <button
            type="button"
            onClick={logoutAdmin}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F0F0F] text-white text-xs font-semibold cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5 text-[#E5B80B]" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto py-5">
        {[
          { id: 'overview', label: 'Overview', icon: LayoutDashboard },
          { id: 'products', label: `Products (${products.length})`, icon: Package },
          { id: 'orders', label: `Orders (${orders.length})`, icon: ShoppingCart },
          { id: 'settings', label: 'Store Settings', icon: Settings },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              if (t.id === 'settings') setSettingsDraft(settings);
              setTab(t.id as AdminTab);
            }}
            className={`shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
              tab === t.id
                ? 'bg-[#0F0F0F] text-[#E5B80B] border-[#0F0F0F]'
                : 'bg-white text-[#4B453E] border-[#EAE6DF] hover:border-[#C9A227]'
            }`}
          >
            <t.icon className="w-4 h-4" />
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB: OVERVIEW */}
      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl border border-[#EAE6DF] p-5">
              <div className="text-xs text-[#7D766A] flex items-center justify-between">
                <span>Total Revenue</span>
                <TrendingUp className="w-4 h-4 text-[#C9A227]" />
              </div>
              <div className="font-display text-2xl font-bold text-[#0F0F0F] mt-2">
                {formatUGX(totalRevenue)}
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-[#EAE6DF] p-5">
              <div className="text-xs text-[#7D766A] flex items-center justify-between">
                <span>Total Orders</span>
                <ShoppingCart className="w-4 h-4 text-[#C9A227]" />
              </div>
              <div className="font-display text-2xl font-bold text-[#0F0F0F] mt-2">
                {orders.length}
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-[#EAE6DF] p-5">
              <div className="text-xs text-[#7D766A] flex items-center justify-between">
                <span>Pending Verification</span>
                <ShieldCheck className="w-4 h-4 text-amber-500" />
              </div>
              <div className="font-display text-2xl font-bold text-amber-700 mt-2">
                {pendingOrdersCount}
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-[#EAE6DF] p-5">
              <div className="text-xs text-[#7D766A] flex items-center justify-between">
                <span>Low Stock Alerts</span>
                <AlertTriangle className="w-4 h-4 text-red-500" />
              </div>
              <div className="font-display text-2xl font-bold text-red-600 mt-2">
                {lowStockProducts.length}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white rounded-2xl border border-[#EAE6DF] p-5">
              <h3 className="font-display text-lg font-semibold mb-4">
                Catalog Distribution by Department
              </h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F0ECE4" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="items" name="Products" fill="#C9A227" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-[#EAE6DF] p-5">
              <h3 className="font-display text-lg font-semibold mb-3">Low Stock Watchlist</h3>
              {lowStockProducts.length === 0 ? (
                <p className="text-xs text-[#7D766A]">All products are comfortably stocked.</p>
              ) : (
                <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                  {lowStockProducts.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center gap-3 p-2 rounded-xl bg-[#FAF9F6] border border-[#EAE6DF]"
                    >
                      <img
                        src={p.image}
                        alt={p.name}
                        className="w-10 h-12 rounded-lg object-cover shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold truncate">{p.name}</div>
                        <div className="text-[11px] text-red-600 font-bold">
                          {p.stock <= 0 ? 'OUT OF STOCK' : `Only ${p.stock} left`}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB: PRODUCTS */}
      {tab === 'products' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 justify-between">
            <input
              type="text"
              value={productSearch}
              onChange={(e) => setProductSearch(e.target.value)}
              placeholder="Search products by name or category..."
              className="w-full sm:w-80 px-4 py-2.5 rounded-xl bg-white border border-[#EAE6DF] text-sm focus:border-[#C9A227] focus:outline-none"
            />
            <button
              type="button"
              onClick={openNewProduct}
              className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#0F0F0F] hover:bg-[#C9A227] hover:text-[#0F0F0F] text-white text-xs font-semibold transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add New Product
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-[#EAE6DF] overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF9F6] text-[#6B645A] uppercase tracking-wider border-b border-[#EAE6DF]">
                <tr>
                  <th className="p-3.5">Product</th>
                  <th className="p-3.5">Category</th>
                  <th className="p-3.5">Price (UGX)</th>
                  <th className="p-3.5">Stock</th>
                  <th className="p-3.5">Flags</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F4F1EC]">
                {filteredAdminProducts.map((p) => (
                  <tr key={p.id} className="hover:bg-[#FAF9F6]/60">
                    <td className="p-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={p.image}
                          alt={p.name}
                          className="w-10 h-12 rounded-lg object-cover bg-[#F3F0EA] shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="font-semibold text-[#0F0F0F] truncate max-w-[200px]">
                            {p.name}
                          </div>
                          <div className="text-[10px] text-[#8C8478]">{p.id}</div>
                        </div>
                      </div>
                    </td>
                    <td className="p-3.5 uppercase tracking-wide text-[#6B645A]">
                      {p.category.replace('-', ' & ')}
                    </td>
                    <td className="p-3.5 font-bold text-[#0F0F0F]">{formatUGX(p.price)}</td>
                    <td className="p-3.5">
                      <span
                        className={`px-2 py-0.5 rounded-full font-semibold ${
                          p.stock <= 0
                            ? 'bg-red-50 text-red-700'
                            : p.stock <= 4
                            ? 'bg-amber-50 text-amber-800'
                            : 'bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        {p.stock}
                      </span>
                    </td>
                    <td className="p-3.5">
                      <button
                        type="button"
                        onClick={() => saveProduct({ ...p, featured: !p.featured })}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-semibold cursor-pointer ${
                          p.featured
                            ? 'bg-[#E5B80B]/20 border-[#C9A227] text-[#0F0F0F]'
                            : 'bg-white border-[#EAE6DF] text-[#8C8478]'
                        }`}
                      >
                        <Star className="w-3 h-3" />
                        Featured
                      </button>
                    </td>
                    <td className="p-3.5 text-right whitespace-nowrap space-x-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingProduct(p);
                          setProductFormOpen(true);
                        }}
                        className="p-1.5 rounded-lg border border-[#EAE6DF] hover:border-[#C9A227] cursor-pointer"
                        aria-label="Edit"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteProduct(p.id)}
                        className="p-1.5 rounded-lg border border-[#EAE6DF] hover:border-red-400 hover:text-red-600 cursor-pointer"
                        aria-label="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB: ORDERS */}
      {tab === 'orders' && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {(['all', 'pending', 'paid', 'dispatched', 'completed', 'cancelled'] as const).map(
              (st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setOrderFilter(st)}
                  className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold capitalize border cursor-pointer ${
                    orderFilter === st
                      ? 'bg-[#0F0F0F] text-[#E5B80B] border-[#0F0F0F]'
                      : 'bg-white border-[#EAE6DF] text-[#4B453E]'
                  }`}
                >
                  {st}
                </button>
              )
            )}
          </div>

          <div className="space-y-3">
            {filteredOrders.map((order) => (
              <div
                key={order.id}
                className="bg-white rounded-2xl border border-[#EAE6DF] p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-display font-bold text-base text-[#0F0F0F]">
                        {order.id}
                      </span>
                      <span className={statusBadge(order.status)}>{order.status}</span>
                    </div>
                    <div className="text-xs text-[#6B645A] mt-0.5">
                      {order.customerName} • {order.phone} •{' '}
                      {new Date(order.createdAt).toLocaleString()}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-[#0F0F0F]">
                      {formatUGX(order.total)}
                    </div>
                    <div className="text-[11px] uppercase text-[#C9A227] font-semibold">
                      {order.paymentMethod.replace('_', ' ')}
                      {order.transactionId ? ` • TxID: ${order.transactionId}` : ''}
                    </div>
                  </div>
                </div>

                <div className="text-xs text-[#4B453E] bg-[#FAF9F6] p-3 rounded-xl border border-[#EAE6DF]">
                  <strong>Delivery:</strong> {order.address}
                  <div className="mt-1 text-[#6B645A]">
                    {order.items
                      .map((i) => `${i.quantity}x ${i.name} (${i.size}, ${i.color})`)
                      .join(' • ')}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex flex-wrap gap-1.5">
                    {(['pending', 'paid', 'dispatched', 'completed', 'cancelled'] as OrderStatus[]).map(
                      (st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => updateOrderStatus(order.id, st)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold capitalize border cursor-pointer transition ${
                            order.status === st
                              ? 'bg-[#0F0F0F] text-[#E5B80B] border-[#0F0F0F]'
                              : 'bg-white border-[#EAE6DF] hover:border-[#C9A227]'
                          }`}
                        >
                          {st}
                        </button>
                      )
                    )}
                  </div>
                  <a
                    href={buildWhatsAppLink(
                      order.phone.startsWith('0') ? '256' + order.phone.slice(1) : order.phone,
                      `Assalamu Alaikum ${order.customerName}! Update on your Hijab Link UG order *${order.id}*: Status is now *${order.status.toUpperCase()}*. Total: ${formatUGX(order.total)}. Thank you for shopping with us at 65 Main Street, Jinja!`
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#25D366] text-white text-xs font-semibold"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    WhatsApp Customer
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: SETTINGS */}
      {tab === 'settings' && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await updateSettings(settingsDraft);
          }}
          className="bg-white rounded-3xl border border-[#EAE6DF] p-6 sm:p-8 max-w-3xl space-y-5"
        >
          <h3 className="font-display text-2xl font-semibold text-[#0F0F0F]">
            Boutique & Payment Settings
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">MTN MoMo Merchant Code</label>
              <input
                type="text"
                value={settingsDraft.mtnMomoCode}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, mtnMomoCode: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAE6DF] bg-[#FAF9F6] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Airtel Money Merchant Code</label>
              <input
                type="text"
                value={settingsDraft.airtelMoneyCode}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, airtelMoneyCode: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAE6DF] bg-[#FAF9F6] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                WhatsApp Number (digits only)
              </label>
              <input
                type="text"
                value={settingsDraft.whatsappNumber}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, whatsappNumber: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAE6DF] bg-[#FAF9F6] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Display Phone</label>
              <input
                type="text"
                value={settingsDraft.displayPhone}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, displayPhone: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAE6DF] bg-[#FAF9F6] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Jinja Local Delivery (UGX)</label>
              <input
                type="number"
                value={settingsDraft.deliveryFees.jinja_local}
                onChange={(e) =>
                  setSettingsDraft({
                    ...settingsDraft,
                    deliveryFees: {
                      ...settingsDraft.deliveryFees,
                      jinja_local: Number(e.target.value),
                    },
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAE6DF] bg-[#FAF9F6] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Kampala / Upcountry Courier (UGX)
              </label>
              <input
                type="number"
                value={settingsDraft.deliveryFees.kampala_upcountry}
                onChange={(e) =>
                  setSettingsDraft({
                    ...settingsDraft,
                    deliveryFees: {
                      ...settingsDraft.deliveryFees,
                      kampala_upcountry: Number(e.target.value),
                    },
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAE6DF] bg-[#FAF9F6] text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Homepage Announcement Banner</label>
            <input
              type="text"
              value={settingsDraft.announcementText}
              onChange={(e) =>
                setSettingsDraft({ ...settingsDraft, announcementText: e.target.value })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAE6DF] bg-[#FAF9F6] text-sm"
            />
          </div>
          <button
            type="submit"
            className="px-7 py-3 rounded-xl bg-[#0F0F0F] hover:bg-[#C9A227] hover:text-[#0F0F0F] text-white text-sm font-semibold transition cursor-pointer"
          >
            Save Store Settings
          </button>
        </form>
      )}

      {/* PRODUCT CRUD MODAL */}
      {isProductFormOpen && editingProduct && (
        <div
          className="fixed inset-0 z-50 bg-[#0F0F0F]/65 flex items-center justify-center p-4"
          onClick={() => setProductFormOpen(false)}
        >
          <form
            onSubmit={handleSaveProductForm}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto bg-white rounded-3xl p-6 sm:p-7 space-y-4 border border-[#EAE6DF]"
          >
            <button
              type="button"
              onClick={() => setProductFormOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-[#FAF9F6] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="font-display text-2xl font-semibold">Product Details</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold mb-1">Product Name *</label>
                <input
                  type="text"
                  required
                  value={editingProduct.name}
                  onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#EAE6DF] bg-[#FAF9F6] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Department</label>
                <select
                  value={editingProduct.category}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      category: e.target.value as Exclude<DepartmentId, 'all'>,
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-[#EAE6DF] bg-[#FAF9F6] text-sm"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Stock Qty</label>
                <input
                  type="number"
                  min={0}
                  value={editingProduct.stock}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, stock: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-[#EAE6DF] bg-[#FAF9F6] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Price (UGX)</label>
                <input
                  type="number"
                  required
                  value={editingProduct.price}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, price: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-[#EAE6DF] bg-[#FAF9F6] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Compare-at Price (UGX)</label>
                <input
                  type="number"
                  value={editingProduct.compareAtPrice || ''}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      compareAtPrice: e.target.value ? Number(e.target.value) : undefined,
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-[#EAE6DF] bg-[#FAF9F6] text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold mb-1">
                  Image URL (Local path or ImageKit/Cloudinary URL)
                </label>
                <input
                  type="text"
                  value={editingProduct.image}
                  onChange={(e) => setEditingProduct({ ...editingProduct, image: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#EAE6DF] bg-[#FAF9F6] text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold mb-1">Description</label>
                <textarea
                  rows={3}
                  value={editingProduct.description}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, description: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-[#EAE6DF] bg-[#FAF9F6] text-sm"
                />
              </div>
              <div className="sm:col-span-2 flex gap-5 pt-1 text-xs font-medium">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingProduct.featured}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, featured: e.target.checked })
                    }
                  />
                  Featured
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingProduct.isNew}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, isNew: e.target.checked })
                    }
                  />
                  New Arrival
                </label>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setProductFormOpen(false)}
                className="px-4 py-2.5 rounded-xl border border-[#EAE6DF] text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-[#0F0F0F] text-[#E5B80B] text-xs font-bold cursor-pointer"
              >
                Save Product
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
