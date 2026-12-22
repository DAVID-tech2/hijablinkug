import React, { useState, useEffect } from 'react';
import { ShoppingBag, Search, Menu, X, User, MapPin, Heart } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useStore } from '../context/StoreContext';

export const Navbar: React.FC = () => {
  const {
    settings,
    cartCount,
    wishlistIds,
    setCartOpen,
    setWishlistOpen,
    setAccountOpen,
    navigate,
    route,
    setActiveDepartment,
  } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const jumpToShop = (
    dept: 'all' | 'abayas' | 'bridal' | 'hijabs' | 'mens' | 'kids' | 'bags-shoes' | 'perfumes-prayer'
  ) => {
    setMobileMenu(false);
    setActiveDepartment(dept);
    if (route !== 'store') {
      navigate('store');
      setTimeout(() => {
        document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40">
      {/* Top Announcement Bar — Sky Blue */}
      <div className="bg-[#0284C7] text-white text-[11px] sm:text-xs py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="truncate font-medium">{settings.announcementText}</div>
          <a
            href="#visit-store"
            onClick={(e) => {
              e.preventDefault();
              if (route !== 'store') navigate('store');
              setTimeout(() => {
                document.getElementById('visit-store')?.scrollIntoView({ behavior: 'smooth' });
              }, 80);
            }}
            className="hidden md:inline-flex items-center gap-1 text-white/95 hover:text-white font-semibold shrink-0"
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>65 Main St, Jinja</span>
          </a>
        </div>
      </div>

      {/* Main White Navigation Bar */}
      <nav
        className={`bg-white border-b border-[#E2E8F0] transition-shadow w-full ${
          scrolled ? 'shadow-md' : 'shadow-xs'
        }`}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-2 min-w-0">
          <button
            type="button"
            onClick={() => navigate('store')}
            className="text-left focus:outline-none cursor-pointer shrink-0 min-w-0"
          >
            <BrandLogo size={38} />
          </button>

          {/* Desktop Navigation Links */}
          <div className="hidden lg:flex items-center gap-6 text-sm font-semibold text-[#334155]">
            {[
              { id: 'all', label: 'All Items' },
              { id: 'abayas', label: 'Abayas' },
              { id: 'bridal', label: 'Bridal & Sets' },
              { id: 'hijabs', label: 'Hijabs' },
              { id: 'mens', label: "Men's Wear" },
              { id: 'kids', label: 'Kids' },
              { id: 'bags-shoes', label: 'Bags & Shoes' },
              { id: 'perfumes-prayer', label: 'Perfumes & Prayer' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() =>
                  jumpToShop(
                    item.id as
                      | 'all'
                      | 'abayas'
                      | 'bridal'
                      | 'hijabs'
                      | 'mens'
                      | 'kids'
                      | 'bags-shoes'
                      | 'perfumes-prayer'
                  )
                }
                className="hover:text-[#0284C7] transition cursor-pointer whitespace-nowrap"
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Right Action Icons */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => jumpToShop('all')}
              aria-label="Search products"
              className="p-2 rounded-full hover:bg-[#F1F5F9] text-[#334155] transition cursor-pointer"
            >
              <Search className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => setWishlistOpen(true)}
              aria-label="Wishlist"
              title="Saved Items"
              className="relative p-2 rounded-full hover:bg-[#F1F5F9] text-[#334155] transition cursor-pointer"
            >
              <Heart className="w-5 h-5" />
              {wishlistIds.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#DC2626] text-white text-[10px] font-bold flex items-center justify-center">
                  {wishlistIds.length}
                </span>
              )}
            </button>

            {/* Account Icon (no admin wording anywhere!) */}
            <button
              type="button"
              onClick={() => setAccountOpen(true)}
              aria-label="Account"
              title="Account"
              className="p-2 rounded-full hover:bg-[#F1F5F9] text-[#334155] transition cursor-pointer"
            >
              <User className="w-5 h-5" />
            </button>

            {/* Cart Button */}
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="relative inline-flex items-center gap-2 px-3 sm:px-4 py-2 rounded-full bg-[#0284C7] hover:bg-[#0369A1] text-white transition cursor-pointer"
              aria-label="Open cart"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline text-xs font-bold">Cart</span>
              <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-[#DC2626] text-white text-[11px] font-bold">
                {cartCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenu((v) => !v)}
              className="lg:hidden p-2 rounded-full hover:bg-[#F1F5F9] text-[#0F172A] cursor-pointer"
              aria-label="Toggle menu"
            >
              {mobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenu && (
          <div className="lg:hidden bg-white border-t border-[#E2E8F0] px-5 py-3 space-y-1 shadow-lg">
            {[
              { id: 'all', label: 'All Departments' },
              { id: 'abayas', label: 'Abayas & Dresses' },
              { id: 'bridal', label: 'Bridal & Co-ords' },
              { id: 'hijabs', label: 'Hijabs & Scarves' },
              { id: 'mens', label: "Men's Islamic Wear" },
              { id: 'kids', label: 'Kids Section' },
              { id: 'bags-shoes', label: 'Bags & Footwear' },
              { id: 'perfumes-prayer', label: 'Perfumes & Prayer Goods' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() =>
                  jumpToShop(
                    item.id as
                      | 'all'
                      | 'abayas'
                      | 'bridal'
                      | 'hijabs'
                      | 'mens'
                      | 'kids'
                      | 'bags-shoes'
                      | 'perfumes-prayer'
                  )
                }
                className="block w-full text-left py-2.5 text-sm font-medium text-[#0F172A] border-b border-[#F1F5F9] last:border-0"
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </nav>
    </header>
  );
};
