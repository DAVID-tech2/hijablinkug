import React, { useState } from 'react';
import { X, User, LogOut, LayoutDashboard, Heart, ShoppingBag } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const AccountModal: React.FC = () => {
  const {
    isAccountOpen,
    setAccountOpen,
    sessionEmail,
    currentUser,
    isManagerAuthenticated,
    signInAccount,
    signOutAccount,
    navigate,
    wishlistIds,
    orders,
  } = useStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isAccountOpen) return null;

  const activeEmail = currentUser?.email || sessionEmail;
  const close = () => {
    setAccountOpen(false);
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const res = await signInAccount(email, password);
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error || 'Could not sign in.');
    } else {
      setEmail('');
      setPassword('');
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-[#0F172A]/60 backdrop-blur-xs"
      onClick={close}
    >
      <div
        className="relative w-full max-w-md bg-white rounded-2xl border border-[#E2E8F0] shadow-2xl p-6 sm:p-7 animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={close}
          aria-label="Close account"
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-[#F4F7FA] text-[#475569] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {activeEmail ? (
          <div className="space-y-5">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-full bg-[#0EA5E9]/10 text-[#0284C7] flex items-center justify-center">
                <User className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <h2 className="text-lg font-bold text-[#0F172A]">My Account</h2>
                <p className="text-xs text-[#64748B] truncate">{activeEmail}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-[#F4F7FA] border border-[#E2E8F0]">
                <div className="text-[11px] text-[#64748B] flex items-center gap-1">
                  <Heart className="w-3.5 h-3.5 text-[#DC2626]" /> Saved Items
                </div>
                <div className="text-xl font-bold text-[#0F172A] mt-1">{wishlistIds.length}</div>
              </div>
              <div className="p-3.5 rounded-xl bg-[#F4F7FA] border border-[#E2E8F0]">
                <div className="text-[11px] text-[#64748B] flex items-center gap-1">
                  <ShoppingBag className="w-3.5 h-3.5 text-[#0284C7]" /> Orders
                </div>
                <div className="text-xl font-bold text-[#0F172A] mt-1">{orders.length}</div>
              </div>
            </div>

            {/* Only visible when signed in with authorized staff credentials */}
            {isManagerAuthenticated && (
              <button
                type="button"
                onClick={() => {
                  close();
                  navigate('manage');
                }}
                className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-semibold transition cursor-pointer"
              >
                <LayoutDashboard className="w-4 h-4" />
                Open Store Management
              </button>
            )}

            <button
              type="button"
              onClick={async () => {
                await signOutAccount();
                close();
              }}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl border border-[#E2E8F0] hover:border-[#DC2626] hover:text-[#DC2626] text-sm font-semibold text-[#475569] transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="text-center space-y-2 pb-1">
              <img
                src="/images/hijab-link-logo.png"
                alt="Hijab Link UG"
                className="w-14 h-14 mx-auto object-contain rounded-lg"
              />
              <h2 className="text-xl font-bold text-[#0F172A]">Sign In to Your Account</h2>
              <p className="text-xs text-[#64748B]">
                Access your saved items, orders, and Hijab Link UG account.
              </p>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-[#DC2626]">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#334155] mb-1">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-sm focus:border-[#0EA5E9] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#334155] mb-1">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-sm focus:border-[#0EA5E9] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-semibold transition cursor-pointer"
            >
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
