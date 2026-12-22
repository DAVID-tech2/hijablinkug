import React, { useState } from 'react';
import {
  User,
  ShoppingBag,
  Heart,
  ShieldCheck,
  LogOut,
  LayoutDashboard,
  MessageCircle,
  KeyRound,
  MailCheck,
  Package,
  ArrowRight,
  Trash2,
} from 'lucide-react';
import { sendEmailVerification } from 'firebase/auth';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppLink, formatUGX } from '../lib/format';

type AccountTab = 'overview' | 'orders' | 'favorites' | 'security';

export const AccountPage: React.FC = () => {
  const {
    currentUser,
    sessionEmail,
    isManagerAuthenticated,
    signOutAccount,
    resetPassword,
    navigate,
    setAccountOpen,
    orders,
    wishlistIds,
    toggleWishlist,
    products,
    cartCount,
    addToCart,
    setCartOpen,
    setDetailProduct,
    settings,
    showToast,
  } = useStore();

  const [tab, setTab] = useState<AccountTab>('overview');
  const activeEmail = currentUser?.email || sessionEmail;

  if (!activeEmail) {
    return (
      <main className="min-h-[75vh] bg-[#F4F7FA] flex items-center justify-center px-4 py-14">
        <div className="w-full max-w-md bg-white rounded-2xl border border-[#E2E8F0] shadow-md p-8 text-center space-y-4">
          <img
            src="/images/hijab-link-logo.png"
            alt="Hijab Link UG"
            className="w-16 h-16 mx-auto object-contain rounded-lg"
          />
          <h1 className="text-2xl font-extrabold text-[#0F172A]">My Account</h1>
          <p className="text-sm text-[#64748B]">
            Sign in with Google or Email to track your orders, manage saved items, and access your profile.
          </p>
          <button
            type="button"
            onClick={() => setAccountOpen(true)}
            className="w-full py-3 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-bold cursor-pointer"
          >
            Sign In / Create Account
          </button>
        </div>
      </main>
    );
  }

  const savedProducts = products.filter((p) => wishlistIds.includes(p.id));
  // Fresh real accounts see ONLY orders placed with their own email address.
  // Demo sample orders never appear inside customer accounts.
  const myOrders = orders.filter(
    (o) =>
      !o.isDemo &&
      Boolean(o.customerEmail) &&
      o.customerEmail!.toLowerCase() === activeEmail.toLowerCase()
  );

  const memberSince = currentUser?.metadata?.creationTime
    ? new Date(currentUser.metadata.creationTime).toLocaleDateString('en-UG', {
        month: 'short',
        year: 'numeric',
      })
    : '2026';

  const statusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'bg-sky-50 text-[#0284C7] border-sky-200';
      case 'dispatched':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      case 'completed':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'cancelled':
        return 'bg-red-50 text-[#DC2626] border-red-200';
      default:
        return 'bg-amber-50 text-amber-800 border-amber-200';
    }
  };

  return (
    <main className="min-h-screen bg-[#F4F7FA] py-8 sm:py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Profile Hero Card */}
        <section className="bg-white rounded-2xl border border-[#E2E8F0] p-6 sm:p-8 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4 min-w-0">
            {currentUser?.photoURL ? (
              <img
                src={currentUser.photoURL}
                alt="Avatar"
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover border-2 border-[#0284C7]/30 shrink-0"
              />
            ) : (
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#0284C7] text-white text-2xl font-extrabold flex items-center justify-center shrink-0">
                {activeEmail.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] truncate">
                  {currentUser?.displayName || 'Hijab Link Member'}
                </h1>
                {currentUser?.emailVerified && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold">
                    <ShieldCheck className="w-3 h-3" /> Verified
                  </span>
                )}
              </div>
              <p className="text-sm text-[#64748B] truncate">{activeEmail}</p>
              <p className="text-xs text-[#94A3B8]">Member since {memberSince}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {isManagerAuthenticated && (
              <button
                type="button"
                onClick={() => navigate('manage')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs sm:text-sm font-bold cursor-pointer"
              >
                <LayoutDashboard className="w-4 h-4" />
                Open Store Management
              </button>
            )}
            <button
              type="button"
              onClick={async () => {
                await signOutAccount();
                navigate('home');
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#CBD5E1] hover:border-[#DC2626] hover:text-[#DC2626] text-xs sm:text-sm font-semibold text-[#334155] cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </section>

        {/* Quick Stats */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
          <button
            type="button"
            onClick={() => setTab('orders')}
            className="text-left bg-white rounded-xl border border-[#E2E8F0] hover:border-[#0284C7] p-4 sm:p-5 transition cursor-pointer"
          >
            <div className="text-xs text-[#64748B] flex items-center justify-between">
              <span>Orders</span>
              <Package className="w-4 h-4 text-[#0284C7]" />
            </div>
            <div className="text-2xl font-extrabold text-[#0F172A] mt-2">{myOrders.length}</div>
          </button>
          <button
            type="button"
            onClick={() => navigate('wishlist')}
            className="text-left bg-white rounded-xl border border-[#E2E8F0] hover:border-[#DC2626] p-4 sm:p-5 transition cursor-pointer"
          >
            <div className="text-xs text-[#64748B] flex items-center justify-between">
              <span>Favorites</span>
              <Heart className="w-4 h-4 text-[#DC2626]" />
            </div>
            <div className="text-2xl font-extrabold text-[#0F172A] mt-2">{wishlistIds.length}</div>
          </button>
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="text-left bg-white rounded-xl border border-[#E2E8F0] hover:border-[#0284C7] p-4 sm:p-5 transition cursor-pointer"
          >
            <div className="text-xs text-[#64748B] flex items-center justify-between">
              <span>In Cart</span>
              <ShoppingBag className="w-4 h-4 text-[#0284C7]" />
            </div>
            <div className="text-2xl font-extrabold text-[#0F172A] mt-2">{cartCount}</div>
          </button>
          <button
            type="button"
            onClick={() => setTab('security')}
            className="text-left bg-white rounded-xl border border-[#E2E8F0] hover:border-[#0284C7] p-4 sm:p-5 transition cursor-pointer"
          >
            <div className="text-xs text-[#64748B] flex items-center justify-between">
              <span>Security</span>
              <User className="w-4 h-4 text-[#0284C7]" />
            </div>
            <div className="text-sm font-bold text-emerald-700 mt-3">
              {currentUser?.emailVerified ? 'Verified' : 'Active'}
            </div>
          </button>
        </section>

        {/* Tab Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {[
            { id: 'overview', label: 'Overview' },
            { id: 'orders', label: `My Orders (${myOrders.length})` },
            { id: 'favorites', label: `Saved Favorites (${savedProducts.length})` },
            { id: 'security', label: 'Security & Settings' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as AccountTab)}
              className={`shrink-0 px-4 py-2 rounded-full text-xs font-bold border transition cursor-pointer ${
                tab === t.id
                  ? 'bg-[#0284C7] text-white border-[#0284C7]'
                  : 'bg-white text-[#334155] border-[#E2E8F0] hover:border-[#0284C7]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* OVERVIEW TAB */}
        {tab === 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 space-y-3">
              <h2 className="text-lg font-bold text-[#0F172A]">Quick Actions</h2>
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => navigate('shop')}
                  className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-[#F4F7FA] hover:bg-sky-50 text-sm font-semibold text-[#0F172A] cursor-pointer"
                >
                  <span>Browse All 100 Boutique Items</span>
                  <ArrowRight className="w-4 h-4 text-[#0284C7]" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('wishlist')}
                  className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-[#F4F7FA] hover:bg-red-50 text-sm font-semibold text-[#0F172A] cursor-pointer"
                >
                  <span>Open Full Wishlist Page ({savedProducts.length})</span>
                  <ArrowRight className="w-4 h-4 text-[#DC2626]" />
                </button>
                <a
                  href={buildWhatsAppLink(
                    settings.whatsappNumber,
                    `Assalamu Alaikum ${settings.storeName}! My account email is ${activeEmail}. I need assistance with my order.`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-sm font-semibold text-emerald-800"
                >
                  <span className="inline-flex items-center gap-2">
                    <MessageCircle className="w-4 h-4" /> Support on WhatsApp
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 space-y-3">
              <h2 className="text-lg font-bold text-[#0F172A]">Delivery & Pickup Info</h2>
              <p className="text-sm text-[#475569] leading-relaxed">
                {settings.deliveryPolicyText}
              </p>
              <div className="p-3.5 rounded-xl bg-sky-50 border border-sky-200 text-xs text-[#0369A1]">
                <strong>Boutique Pickup (FREE):</strong> {settings.address} ({settings.landmark})
              </div>
            </div>
          </div>
        )}

        {/* ORDERS TAB */}
        {tab === 'orders' && (
          <div className="space-y-3">
            {myOrders.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#E2E8F0] p-10 text-center space-y-3">
                <Package className="w-10 h-10 text-[#0284C7] mx-auto" />
                <h3 className="text-lg font-bold">No orders yet</h3>
                <button
                  type="button"
                  onClick={() => navigate('shop')}
                  className="px-5 py-2.5 rounded-lg bg-[#0284C7] text-white text-xs font-bold cursor-pointer"
                >
                  Start Shopping
                </button>
              </div>
            ) : (
              myOrders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white rounded-2xl border border-[#E2E8F0] p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-base text-[#0F172A]">{order.id}</span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full border text-[10px] font-bold uppercase ${statusColor(
                            order.status
                          )}`}
                        >
                          {order.status}
                        </span>
                      </div>
                      <p className="text-xs text-[#64748B] mt-0.5">
                        {new Date(order.createdAt).toLocaleDateString()} • {order.address}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-extrabold text-[#0F172A]">
                        {formatUGX(order.subtotal)}
                      </div>
                      <div className="text-[11px] font-semibold text-[#0284C7]">
                        Delivery: {order.deliveryNote || 'Agreed via call'}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {order.items.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-[#F4F7FA] border border-[#E2E8F0] text-xs"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-8 h-9 rounded object-cover object-top"
                        />
                        <span className="font-medium">
                          {item.quantity}x {item.name}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* FAVORITES TAB */}
        {tab === 'favorites' && (
          <div>
            {savedProducts.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#E2E8F0] p-10 text-center space-y-3">
                <Heart className="w-10 h-10 text-[#DC2626] mx-auto" />
                <h3 className="text-lg font-bold">No saved favorites yet</h3>
                <button
                  type="button"
                  onClick={() => navigate('shop')}
                  className="px-5 py-2.5 rounded-lg bg-[#0284C7] text-white text-xs font-bold cursor-pointer"
                >
                  Discover Products
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {savedProducts.map((p) => (
                  <div
                    key={p.id}
                    className="bg-white rounded-xl border border-[#E2E8F0] overflow-hidden flex flex-col"
                  >
                    <img
                      src={p.image}
                      alt={p.name}
                      onClick={() => setDetailProduct(p)}
                      className="aspect-[4/5] w-full object-cover object-top cursor-pointer"
                    />
                    <div className="p-3 space-y-2 flex-1 flex flex-col">
                      <div className="text-xs font-semibold line-clamp-1">{p.name}</div>
                      <div className="text-sm font-extrabold text-[#DC2626]">
                        {formatUGX(p.price)}
                      </div>
                      <div className="mt-auto flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            addToCart(
                              p,
                              p.sizes[0] || 'Free Size',
                              p.colors[0]?.name || 'Standard'
                            );
                            setCartOpen(true);
                          }}
                          className="flex-1 py-2 rounded-lg bg-[#0284C7] text-white text-[11px] font-bold cursor-pointer"
                        >
                          Add to Cart
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleWishlist(p.id)}
                          aria-label="Remove"
                          className="p-2 rounded-lg border border-[#E2E8F0] text-[#DC2626] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* SECURITY TAB */}
        {tab === 'security' && (
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 max-w-xl space-y-5">
            <h2 className="text-lg font-bold text-[#0F172A]">Account Security</h2>
            <div className="p-4 rounded-xl bg-[#F4F7FA] border border-[#E2E8F0] flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-bold text-[#0F172A]">Email Verification</div>
                <div className="text-xs text-[#64748B]">
                  {currentUser?.emailVerified
                    ? 'Your email address is verified.'
                    : 'Verify your email to unlock full account protection.'}
                </div>
              </div>
              {currentUser && !currentUser.emailVerified && (
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await sendEmailVerification(currentUser);
                      showToast('Verification email sent! Check your inbox.', 'success');
                    } catch {
                      showToast('Could not send verification email right now.', 'error');
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0284C7] text-white text-xs font-bold shrink-0 cursor-pointer"
                >
                  <MailCheck className="w-3.5 h-3.5" /> Verify Email
                </button>
              )}
            </div>

            <div className="p-4 rounded-xl bg-[#F4F7FA] border border-[#E2E8F0] flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-bold text-[#0F172A]">Password Reset</div>
                <div className="text-xs text-[#64748B]">
                  Receive a secure password reset link at {activeEmail}.
                </div>
              </div>
              <button
                type="button"
                onClick={() => resetPassword(activeEmail)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#CBD5E1] bg-white hover:border-[#0284C7] text-xs font-bold shrink-0 cursor-pointer"
              >
                <KeyRound className="w-3.5 h-3.5 text-[#0284C7]" /> Send Link
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
};
