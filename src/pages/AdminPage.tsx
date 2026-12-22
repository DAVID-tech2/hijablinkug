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
  X,
  ArrowLeft,
  Star,
  Mail,
  BookOpen,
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
import { CATEGORIES } from '../data/store';
import { buildWhatsAppLink, formatUGX } from '../lib/format';
import type { BlogPost, DepartmentId, OrderStatus, Product, StoreSettings } from '../types';

type ManageTab = 'overview' | 'products' | 'orders' | 'reviews' | 'blog' | 'messages' | 'settings';

export const AdminPage: React.FC = () => {
  const {
    products,
    orders,
    settings,
    testimonials,
    blogPosts,
    inquiries,
    isManagerAuthenticated,
    signOutAccount,
    saveProduct,
    deleteProduct,
    updateOrderStatus,
    updateSettings,
    saveTestimonial,
    deleteTestimonial,
    saveBlogPost,
    deleteBlogPost,
    markInquiryRead,
    ordersSyncError,
    refreshOrders,
    navigate,
    setAccountOpen,
  } = useStore();

  const [tab, setTab] = useState<ManageTab>('overview');
  const [orderFilter, setOrderFilter] = useState<'all' | OrderStatus>('all');
  const [productSearch, setProductSearch] = useState('');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isProductFormOpen, setProductFormOpen] = useState(false);
  const [editingBlog, setEditingBlog] = useState<BlogPost | null>(null);
  const [blogContentText, setBlogContentText] = useState('');
  const [isBlogFormOpen, setBlogFormOpen] = useState(false);
  const [settingsDraft, setSettingsDraft] = useState<StoreSettings>(settings);

  const totalRevenue = useMemo(
    () => orders.filter((o) => !o.isDemo && o.status !== 'cancelled').reduce((s, o) => s + o.total, 0),
    [orders]
  );
  const pendingOrdersCount = orders.filter((o) => !o.isDemo && o.status === 'pending').length;
  const lowStockProducts = products.filter((p) => p.stock <= 4);

  const chartData = useMemo(
    () =>
      CATEGORIES.map((c) => {
        const items = products.filter((p) => p.category === c.id);
        return { name: c.title.split(' ')[0], items: items.length };
      }),
    [products]
  );

  if (!isManagerAuthenticated) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md bg-white rounded-2xl border border-[#E2E8F0] shadow-lg p-8 text-center space-y-4">
          <img
            src="/images/hijab-link-logo.png"
            alt="Hijab Link UG"
            className="w-16 h-16 mx-auto object-contain rounded-lg"
          />
          <h1 className="text-xl font-bold text-[#0F172A]">Sign In Required</h1>
          <p className="text-sm text-[#64748B]">
            Please sign in from the account icon to access store management.
          </p>
          <div className="flex flex-col gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setAccountOpen(true)}
              className="w-full py-2.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-bold cursor-pointer"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => navigate('home')}
              className="w-full py-2.5 rounded-lg border border-[#E2E8F0] text-sm font-semibold text-[#475569] cursor-pointer"
            >
              Back to Store
            </button>
          </div>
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
      fabricOrNotes: 'Premium boutique quality',
      image: '/images/boutique/look-02.jpg',
      sizes: ['S', 'M', 'L', 'XL'],
      colors: [{ name: 'Black', hex: '#0F172A' }],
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

  const filteredProducts = products.filter(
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
      paid: 'bg-sky-50 text-[#0284C7] border-sky-200',
      dispatched: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      cancelled: 'bg-red-50 text-[#DC2626] border-red-200',
    };
    return `px-2.5 py-0.5 rounded-full border text-[11px] font-bold uppercase ${map[status]}`;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 min-h-screen">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E2E8F0]">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">Store Management</h1>
          <p className="text-xs text-[#64748B]">Hijab Link UG • 65 Main Street, Jinja</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white border border-[#CBD5E1] text-xs font-semibold cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Storefront
          </button>
          <button
            type="button"
            onClick={signOutAccount}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#DC2626] text-white text-xs font-bold cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto py-5 no-scrollbar">
        {[
          { id: 'overview', label: 'Overview', icon: LayoutDashboard },
          { id: 'products', label: `Products (${products.length})`, icon: Package },
          { id: 'orders', label: `Orders (${orders.length})`, icon: ShoppingCart },
          { id: 'reviews', label: `Reviews (${testimonials.length})`, icon: Star },
          { id: 'blog', label: `Blog (${blogPosts.length})`, icon: BookOpen },
          { id: 'messages', label: `Messages (${inquiries.length})`, icon: Mail },
          { id: 'settings', label: 'Settings', icon: Settings },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              if (t.id === 'settings') setSettingsDraft(settings);
              setTab(t.id as ManageTab);
            }}
            className={`shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold border transition cursor-pointer ${
              tab === t.id
                ? 'bg-[#0284C7] text-white border-[#0284C7]'
                : 'bg-white text-[#334155] border-[#E2E8F0] hover:border-[#0284C7]'
            }`}
          >
            <t.icon className="w-4 h-4" />
            {t.label}
          </button>
        ))}
      </div>

      {/* OVERVIEW */}
      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-xl border border-[#E2E8F0] p-5">
              <div className="text-xs text-[#64748B] flex justify-between">
                <span>Items Revenue</span>
                <TrendingUp className="w-4 h-4 text-[#0284C7]" />
              </div>
              <div className="text-2xl font-extrabold text-[#0F172A] mt-2">
                {formatUGX(totalRevenue)}
              </div>
            </div>
            <div className="bg-white rounded-xl border border-[#E2E8F0] p-5">
              <div className="text-xs text-[#64748B] flex justify-between">
                <span>Total Orders</span>
                <ShoppingCart className="w-4 h-4 text-[#0284C7]" />
              </div>
              <div className="text-2xl font-extrabold text-[#0F172A] mt-2">{orders.length}</div>
            </div>
            <div className="bg-white rounded-xl border border-[#E2E8F0] p-5">
              <div className="text-xs text-[#64748B]">Awaiting Call / Confirmation</div>
              <div className="text-2xl font-extrabold text-[#0284C7] mt-2">
                {pendingOrdersCount}
              </div>
            </div>
            <div className="bg-white rounded-xl border border-[#E2E8F0] p-5">
              <div className="text-xs text-[#64748B] flex justify-between">
                <span>Low Stock</span>
                <AlertTriangle className="w-4 h-4 text-[#DC2626]" />
              </div>
              <div className="text-2xl font-extrabold text-[#DC2626] mt-2">
                {lowStockProducts.length}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="lg:col-span-2 bg-white rounded-xl border border-[#E2E8F0] p-5">
              <h3 className="text-base font-bold mb-4">Products by Department</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="items" name="Items" fill="#0284C7" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="bg-white rounded-xl border border-[#E2E8F0] p-5">
              <h3 className="text-base font-bold mb-3">Low Stock Watchlist</h3>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {lowStockProducts.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center gap-3 p-2 rounded-lg bg-[#F4F7FA] border border-[#E2E8F0]"
                  >
                    <img
                      src={p.image}
                      alt={p.name}
                      className="w-10 h-12 rounded object-cover object-top"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold truncate">{p.name}</div>
                      <div className="text-[11px] font-bold text-[#DC2626]">
                        {p.stock <= 0 ? 'OUT OF STOCK' : `${p.stock} left`}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PRODUCTS */}
      {tab === 'products' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 justify-between">
            <input
              type="text"
              value={productSearch}
              onChange={(e) => setProductSearch(e.target.value)}
              placeholder="Search products..."
              className="w-full sm:w-80 px-4 py-2 rounded-lg bg-white border border-[#CBD5E1] text-sm focus:border-[#0284C7] focus:outline-none"
            />
            <button
              type="button"
              onClick={openNewProduct}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Product
            </button>
          </div>
          <div className="bg-white rounded-xl border border-[#E2E8F0] overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F4F7FA] text-[#475569] uppercase border-b border-[#E2E8F0]">
                <tr>
                  <th className="p-3">Product</th>
                  <th className="p-3">Department</th>
                  <th className="p-3">Price</th>
                  <th className="p-3">Stock</th>
                  <th className="p-3">Featured</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {filteredProducts.map((p) => (
                  <tr key={p.id} className="hover:bg-[#F8FAFC]">
                    <td className="p-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={p.image}
                          alt={p.name}
                          className="w-10 h-12 rounded object-cover object-top"
                        />
                        <span className="font-semibold text-[#0F172A] truncate max-w-[200px]">
                          {p.name}
                        </span>
                      </div>
                    </td>
                    <td className="p-3 uppercase text-[#64748B]">{p.category}</td>
                    <td className="p-3 font-bold">{formatUGX(p.price)}</td>
                    <td className="p-3 font-bold">{p.stock}</td>
                    <td className="p-3">
                      <button
                        type="button"
                        onClick={() => saveProduct({ ...p, featured: !p.featured })}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-bold cursor-pointer ${
                          p.featured
                            ? 'bg-sky-50 border-[#0284C7] text-[#0284C7]'
                            : 'bg-white border-[#E2E8F0] text-[#94A3B8]'
                        }`}
                      >
                        <Star className="w-3 h-3" /> Yes
                      </button>
                    </td>
                    <td className="p-3 text-right whitespace-nowrap space-x-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingProduct(p);
                          setProductFormOpen(true);
                        }}
                        className="p-1.5 rounded border border-[#E2E8F0] hover:border-[#0284C7] cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteProduct(p.id)}
                        className="p-1.5 rounded border border-[#E2E8F0] hover:border-[#DC2626] hover:text-[#DC2626] cursor-pointer"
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

      {/* ORDERS */}
      {tab === 'orders' && (
        <div className="space-y-4">
          {ordersSyncError && (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-[#DC2626] flex flex-wrap items-center justify-between gap-3">
              <span><strong>Live Sync Alert:</strong> {ordersSyncError}</span>
              <button
                type="button"
                onClick={refreshOrders}
                className="px-3 py-1.5 rounded-lg bg-[#DC2626] text-white font-bold cursor-pointer"
              >
                Retry Sync
              </button>
            </div>
          )}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
              {(['all', 'pending', 'paid', 'dispatched', 'completed', 'cancelled'] as const).map(
                (st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setOrderFilter(st)}
                    className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-bold capitalize border cursor-pointer ${
                      orderFilter === st
                        ? 'bg-[#0284C7] text-white border-[#0284C7]'
                        : 'bg-white border-[#E2E8F0] text-[#475569]'
                    }`}
                  >
                    {st}
                  </button>
                )
              )}
            </div>
            <button
              type="button"
              onClick={refreshOrders}
              className="px-3.5 py-1.5 rounded-lg bg-white border border-[#CBD5E1] hover:border-[#0284C7] text-xs font-bold text-[#0F172A] cursor-pointer"
            >
              Refresh Orders
            </button>
          </div>
          <div className="space-y-3">
            {filteredOrders.map((order) => (
              <div key={order.id} className="bg-white rounded-xl border border-[#E2E8F0] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-base">{order.id}</span>
                      <span className={statusBadge(order.status)}>{order.status}</span>
                      {order.isDemo && (
                        <span className="px-2 py-0.5 rounded bg-slate-200 text-slate-700 text-[10px] font-bold uppercase">
                          Sample Demo
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-[#64748B]">
                      {order.customerName} • {order.phone}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-extrabold">{formatUGX(order.subtotal)}</div>
                    <div className="text-[11px] font-semibold text-[#0284C7]">
                      Delivery fee: {order.deliveryNote || 'To be agreed'}
                    </div>
                  </div>
                </div>
                <div className="text-xs bg-[#F4F7FA] p-3 rounded-lg border border-[#E2E8F0]">
                  <strong>Location:</strong> {order.address}
                  <div className="mt-1 text-[#475569]">
                    {order.items
                      .map((i) => `${i.quantity}x ${i.name} (${i.size}, ${i.color})`)
                      .join(' • ')}
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {(['pending', 'paid', 'dispatched', 'completed', 'cancelled'] as OrderStatus[]).map(
                      (st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => updateOrderStatus(order.id, st)}
                          className={`px-2.5 py-1 rounded text-[11px] font-bold capitalize border cursor-pointer ${
                            order.status === st
                              ? 'bg-[#0284C7] text-white border-[#0284C7]'
                              : 'bg-white border-[#E2E8F0]'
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
                      `Assalamu Alaikum ${order.customerName}! Regarding your Hijab Link UG order *${order.id}* (Items total: ${formatUGX(order.subtotal)}). Let's confirm the delivery fee to ${order.address}.`
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#25D366] text-white text-xs font-bold"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    Call / WhatsApp Customer
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* REVIEWS */}
      {tab === 'reviews' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-bold">Customer Testimonials</h3>
            <button
              type="button"
              onClick={() =>
                saveTestimonial({
                  id: `rev-${Date.now()}`,
                  name: 'Verified Customer',
                  location: 'Jinja',
                  rating: 5,
                  comment: 'Lovely quality and fast service from Hijab Link UG!',
                  date: 'Just now',
                })
              }
              className="inline-flex items-center gap-1 px-4 py-2 rounded-lg bg-[#0284C7] text-white text-xs font-bold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add Review
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {testimonials.map((rev) => (
              <div key={rev.id} className="bg-white rounded-xl border border-[#E2E8F0] p-4 flex justify-between gap-3">
                <div>
                  <div className="font-bold text-sm">{rev.name} <span className="text-xs font-normal text-[#64748B]">• {rev.location}</span></div>
                  <p className="text-xs text-[#475569] mt-1">“{rev.comment}”</p>
                </div>
                <button
                  type="button"
                  onClick={() => deleteTestimonial(rev.id)}
                  className="p-1.5 text-[#94A3B8] hover:text-[#DC2626] self-start cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* BLOG */}
      {tab === 'blog' && (
        <div className="space-y-4">
          <div className="flex flex-wrap justify-between items-center gap-3">
            <h3 className="text-lg font-bold">Blog Articles ({blogPosts.length})</h3>
            <button
              type="button"
              onClick={() => {
                setEditingBlog({
                  id: `blog-${Date.now()}`,
                  title: '',
                  category: 'Style Guide',
                  readTime: '3 min read',
                  date: new Date().toISOString().slice(0, 10),
                  views: 0,
                  excerpt: '',
                  content: [],
                  image: '/images/boutique/look-02.jpg',
                });
                setBlogContentText('');
                setBlogFormOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Publish New Blog
            </button>
          </div>
          <div className="space-y-3">
            {blogPosts.map((post) => (
              <div key={post.id} className="bg-white rounded-xl border border-[#E2E8F0] p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <img src={post.image} alt={post.title} className="w-14 h-12 rounded-lg object-cover object-top shrink-0" />
                  <div className="min-w-0">
                    <div className="font-bold text-sm truncate">{post.title}</div>
                    <div className="text-xs text-[#64748B]">
                      {post.category} • {post.date} • {post.readTime}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingBlog(post);
                      setBlogContentText(post.content.join('\n\n'));
                      setBlogFormOpen(true);
                    }}
                    aria-label="Edit article"
                    className="p-2 rounded border border-[#E2E8F0] hover:border-[#0284C7] cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteBlogPost(post.id)}
                    aria-label="Delete article"
                    className="p-2 rounded border border-[#E2E8F0] text-[#94A3B8] hover:text-[#DC2626] hover:border-[#DC2626] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MESSAGES (Contact Inquiries) */}
      {tab === 'messages' && (
        <div className="space-y-3">
          {inquiries.length === 0 ? (
            <div className="bg-white rounded-xl border border-[#E2E8F0] p-8 text-center text-sm text-[#64748B]">
              No contact messages yet. Messages sent from the Contact page appear here.
            </div>
          ) : (
            inquiries.map((inq) => (
              <div key={inq.id} className="bg-white rounded-xl border border-[#E2E8F0] p-4 space-y-2">
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <div className="font-bold text-sm">{inq.name} • <span className="text-[#0284C7]">{inq.subject}</span></div>
                    <div className="text-xs text-[#64748B]">{inq.phone} {inq.email ? `• ${inq.email}` : ''}</div>
                  </div>
                  {!inq.read && (
                    <button
                      type="button"
                      onClick={() => markInquiryRead(inq.id)}
                      className="px-2.5 py-1 rounded bg-sky-50 text-[#0284C7] text-[11px] font-bold cursor-pointer"
                    >
                      Mark Read
                    </button>
                  )}
                </div>
                <p className="text-sm text-[#334155]">{inq.message}</p>
              </div>
            ))
          )}
        </div>
      )}

      {/* SETTINGS */}
      {tab === 'settings' && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await updateSettings(settingsDraft);
          }}
          className="bg-white rounded-xl border border-[#E2E8F0] p-6 max-w-2xl space-y-4"
        >
          <h3 className="text-xl font-bold">Store & Payment Settings</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold mb-1">MTN MoMo Code</label>
              <input
                type="text"
                value={settingsDraft.mtnMomoCode}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, mtnMomoCode: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Airtel Money Code</label>
              <input
                type="text"
                value={settingsDraft.airtelMoneyCode}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, airtelMoneyCode: e.target.value })
                }
                className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">WhatsApp Number</label>
              <input
                type="text"
                value={settingsDraft.whatsappNumber}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, whatsappNumber: e.target.value })
                }
                className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Display Phone</label>
              <input
                type="text"
                value={settingsDraft.displayPhone}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, displayPhone: e.target.value })
                }
                className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Instagram Link</label>
              <input
                type="url"
                value={settingsDraft.socialInstagram}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, socialInstagram: e.target.value })
                }
                className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">TikTok Link</label>
              <input
                type="url"
                value={settingsDraft.socialTiktok}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, socialTiktok: e.target.value })
                }
                className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Top Announcement Banner</label>
            <input
              type="text"
              value={settingsDraft.announcementText}
              onChange={(e) =>
                setSettingsDraft({ ...settingsDraft, announcementText: e.target.value })
              }
              className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] text-sm"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-2.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-bold cursor-pointer"
          >
            Save Settings
          </button>
        </form>
      )}

      {/* BLOG PUBLISH / EDIT MODAL */}
      {isBlogFormOpen && editingBlog && (
        <div
          className="fixed inset-0 z-[70] bg-[#0F172A]/60 flex items-center justify-center p-4"
          onClick={() => setBlogFormOpen(false)}
        >
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!editingBlog.title.trim()) return;
              const paragraphs = blogContentText
                .split(/\n\s*\n/)
                .map((p) => p.trim())
                .filter(Boolean);
              await saveBlogPost({
                ...editingBlog,
                title: editingBlog.title.trim(),
                excerpt: editingBlog.excerpt.trim() || paragraphs[0]?.slice(0, 140) || '',
                content: paragraphs.length ? paragraphs : [editingBlog.excerpt.trim() || editingBlog.title.trim()],
              });
              setBlogFormOpen(false);
              setEditingBlog(null);
              setBlogContentText('');
            }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl p-6 space-y-4"
          >
            <button
              type="button"
              onClick={() => setBlogFormOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-[#F1F5F9] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-xl font-bold text-[#0F172A]">Publish Blog Article</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold mb-1">Article Title *</label>
                <input
                  type="text"
                  required
                  value={editingBlog.title}
                  onChange={(e) => setEditingBlog({ ...editingBlog, title: e.target.value })}
                  placeholder="e.g. 5 Ways to Style Your Eid Abaya"
                  className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Category</label>
                <select
                  value={editingBlog.category}
                  onChange={(e) => setEditingBlog({ ...editingBlog, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] text-sm bg-white"
                >
                  <option>Style Guide</option>
                  <option>Fashion Tips</option>
                  <option>Shopping Guide</option>
                  <option>Lifestyle</option>
                  <option>Trends</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Read Time</label>
                <input
                  type="text"
                  value={editingBlog.readTime}
                  onChange={(e) => setEditingBlog({ ...editingBlog, readTime: e.target.value })}
                  placeholder="3 min read"
                  className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold mb-1">Cover Image URL</label>
                <input
                  type="text"
                  value={editingBlog.image}
                  onChange={(e) => setEditingBlog({ ...editingBlog, image: e.target.value })}
                  placeholder="/images/boutique/look-02.jpg or ImageKit URL"
                  className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold mb-1">Short Excerpt (Card Summary) *</label>
                <textarea
                  rows={2}
                  required
                  value={editingBlog.excerpt}
                  onChange={(e) => setEditingBlog({ ...editingBlog, excerpt: e.target.value })}
                  placeholder="A crisp 1–2 sentence preview shown on the blog card..."
                  className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold mb-1">
                  Full Article Content * <span className="font-normal text-[#64748B]">(leave a blank line between paragraphs)</span>
                </label>
                <textarea
                  rows={6}
                  required
                  value={blogContentText}
                  onChange={(e) => setBlogContentText(e.target.value)}
                  placeholder="Write your full article here..."
                  className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] text-sm"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setBlogFormOpen(false)}
                className="px-4 py-2 rounded-lg border border-[#E2E8F0] text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold cursor-pointer"
              >
                Publish Article
              </button>
            </div>
          </form>
        </div>
      )}

      {/* PRODUCT MODAL */}
      {isProductFormOpen && editingProduct && (
        <div
          className="fixed inset-0 z-50 bg-[#0F172A]/60 flex items-center justify-center p-4"
          onClick={() => setProductFormOpen(false)}
        >
          <form
            onSubmit={handleSaveProductForm}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto bg-white rounded-2xl p-6 space-y-4"
          >
            <button
              type="button"
              onClick={() => setProductFormOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-[#F1F5F9] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-xl font-bold">Product Details</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold mb-1">Name *</label>
                <input
                  type="text"
                  required
                  value={editingProduct.name}
                  onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Department</label>
                <select
                  value={editingProduct.category}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      category: e.target.value as Exclude<DepartmentId, 'all'>,
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] text-sm"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Stock</label>
                <input
                  type="number"
                  value={editingProduct.stock}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, stock: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Price (UGX)</label>
                <input
                  type="number"
                  required
                  value={editingProduct.price}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, price: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Old Price (Optional)</label>
                <input
                  type="number"
                  value={editingProduct.compareAtPrice || ''}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      compareAtPrice: e.target.value ? Number(e.target.value) : undefined,
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold mb-1">Image URL (Local or ImageKit)</label>
                <input
                  type="text"
                  value={editingProduct.image}
                  onChange={(e) => setEditingProduct({ ...editingProduct, image: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] text-sm"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setProductFormOpen(false)}
                className="px-4 py-2 rounded-lg border border-[#E2E8F0] text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-[#0284C7] text-white text-xs font-bold cursor-pointer"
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
