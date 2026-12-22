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
    signUpAccount,
    resetPassword,
    signInWithGoogle,
    signOutAccount,
    navigate,
    wishlistIds,
    orders,
  } = useStore();

  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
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
    const res =
      mode === 'signin'
        ? await signInAccount(email, password)
        : await signUpAccount(email, password);
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error || 'Authentication failed.');
    } else {
      setEmail('');
      setPassword('');
      close();
      navigate('account');
    }
  };

  const handleGoogle = async () => {
    setError('');
    setSubmitting(true);
    const res = await signInWithGoogle();
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error || 'Google sign-in failed.');
    } else {
      close();
      navigate('account');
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
              {currentUser?.photoURL ? (
                <img
                  src={currentUser.photoURL}
                  alt="Profile"
                  className="w-12 h-12 rounded-full object-cover border border-[#E2E8F0]"
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-sky-50 text-[#0284C7] flex items-center justify-center">
                  <User className="w-6 h-6" />
                </div>
              )}
              <div className="min-w-0">
                <h2 className="text-lg font-bold text-[#0F172A]">
                  {currentUser?.displayName || 'My Account'}
                </h2>
                <p className="text-xs text-[#64748B] truncate">{activeEmail}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-[#F4F7FA] border border-[#E2E8F0]">
                <div className="text-[11px] text-[#64748B] flex items-center gap-1">
                  <Heart className="w-3.5 h-3.5 text-[#DC2626]" /> Favorites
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

            <button
              type="button"
              onClick={() => {
                close();
                navigate('account');
              }}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#F4F7FA] hover:bg-sky-50 border border-[#E2E8F0] text-sm font-bold text-[#0F172A] transition cursor-pointer"
            >
              <User className="w-4 h-4 text-[#0284C7]" />
              Open Full Account Page
            </button>

            {isManagerAuthenticated && (
              <button
                type="button"
                onClick={() => {
                  close();
                  navigate('manage');
                }}
                className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-bold transition cursor-pointer"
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
          <div className="space-y-4">
            <div className="text-center space-y-1.5">
              <img
                src="/images/hijab-link-logo.png"
                alt="Hijab Link UG"
                className="w-14 h-14 mx-auto object-contain rounded-lg"
              />
              <h2 className="text-xl font-extrabold text-[#0F172A]">
                {mode === 'signin' ? 'Welcome Back' : 'Create Account'}
              </h2>
              <p className="text-xs text-[#64748B]">
                Sign in with Google or Email & Password
              </p>
            </div>

            {/* Mode Switch */}
            <div className="grid grid-cols-2 p-1 rounded-lg bg-[#F4F7FA] border border-[#E2E8F0]">
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setError('');
                }}
                className={`py-1.5 rounded-md text-xs font-bold transition cursor-pointer ${
                  mode === 'signin' ? 'bg-white text-[#0284C7] shadow-xs' : 'text-[#64748B]'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setError('');
                }}
                className={`py-1.5 rounded-md text-xs font-bold transition cursor-pointer ${
                  mode === 'signup' ? 'bg-white text-[#0284C7] shadow-xs' : 'text-[#64748B]'
                }`}
              >
                Sign Up
              </button>
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-[#DC2626]">
                {error}
              </div>
            )}

            {/* Google Sign-In Button */}
            <button
              type="button"
              disabled={submitting}
              onClick={handleGoogle}
              className="w-full inline-flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-xl border border-[#CBD5E1] hover:bg-[#F8FAFC] text-sm font-semibold text-[#0F172A] transition cursor-pointer"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              Continue with Google
            </button>

            <div className="relative text-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-[#E2E8F0]" />
              </div>
              <span className="relative bg-white px-2.5 text-[10px] uppercase tracking-wider text-[#94A3B8]">
                or with email
              </span>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] text-sm focus:border-[#0284C7] focus:outline-none"
              />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password (min. 6 characters)"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] text-sm focus:border-[#0284C7] focus:outline-none"
              />
              {mode === 'signin' && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={async () => {
                      setError('');
                      setSubmitting(true);
                      const res = await resetPassword(email);
                      setSubmitting(false);
                      if (!res.ok) setError(res.error || 'Could not send reset email.');
                    }}
                    className="text-xs font-semibold text-[#0284C7] hover:underline cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>
              )}
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-bold transition cursor-pointer"
              >
                {submitting
                  ? 'Please wait...'
                  : mode === 'signin'
                  ? 'Sign In'
                  : 'Create Account'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
