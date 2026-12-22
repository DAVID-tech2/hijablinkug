import React from 'react';
import { Home, Store, Heart, ShoppingBag, User } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const MobileBottomNav: React.FC = () => {
  const {
    route,
    navigate,
    wishlistIds,
    cartCount,
    setWishlistOpen,
    setCartOpen,
    setAccountOpen,
    setActiveDepartment,
  } = useStore();

  const goHome = () => {
    if (route !== 'store') navigate('store');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goShop = () => {
    setActiveDepartment('all');
    if (route !== 'store') {
      navigate('store');
      setTimeout(() => document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' }), 100);
    } else {
      document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E2E8F0] shadow-[0_-4px_16px_rgba(15,23,42,0.06)]"
    >
      <div className="grid grid-cols-5 h-16">
        <button
          type="button"
          onClick={goHome}
          className="flex flex-col items-center justify-center gap-0.5 text-[#334155] active:text-[#0284C7] cursor-pointer"
        >
          <Home className="w-5 h-5" />
          <span className="text-[10px] font-semibold">Home</span>
        </button>

        <button
          type="button"
          onClick={goShop}
          className="flex flex-col items-center justify-center gap-0.5 text-[#334155] active:text-[#0284C7] cursor-pointer"
        >
          <Store className="w-5 h-5" />
          <span className="text-[10px] font-semibold">Shop</span>
        </button>

        <button
          type="button"
          onClick={() => setWishlistOpen(true)}
          className="relative flex flex-col items-center justify-center gap-0.5 text-[#334155] active:text-[#DC2626] cursor-pointer"
        >
          <div className="relative">
            <Heart className="w-5 h-5" />
            {wishlistIds.length > 0 && (
              <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#DC2626] text-white text-[9px] font-bold flex items-center justify-center">
                {wishlistIds.length}
              </span>
            )}
          </div>
          <span className="text-[10px] font-semibold">Favorites</span>
        </button>

        <button
          type="button"
          onClick={() => setCartOpen(true)}
          className="relative flex flex-col items-center justify-center gap-0.5 text-[#334155] active:text-[#0284C7] cursor-pointer"
        >
          <div className="relative">
            <ShoppingBag className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#DC2626] text-white text-[9px] font-bold flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </div>
          <span className="text-[10px] font-semibold">Cart</span>
        </button>

        <button
          type="button"
          onClick={() => setAccountOpen(true)}
          className="flex flex-col items-center justify-center gap-0.5 text-[#334155] active:text-[#0284C7] cursor-pointer"
        >
          <User className="w-5 h-5" />
          <span className="text-[10px] font-semibold">Profile</span>
        </button>
      </div>
    </nav>
  );
};
