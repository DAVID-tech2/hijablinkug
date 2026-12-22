import React, { useState, useEffect } from 'react';
import { ShoppingBag, Search, Menu, X, ShieldCheck, MapPin } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useStore } from '../context/StoreContext';

export const Navbar: React.FC = () => {
  const { settings, cartCount, setCartOpen, navigate, route, setActiveDepartment } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const jumpToShop = (dept: 'all' | 'abayas' | 'bridal' | 'hijabs' | 'mens' | 'perfumes-prayer') => {
    setMobileMenu(false);
    setActiveDepartment(dept);
    if (route !== 'store') {
      navigate('store');
      setTimeout(() => {
        document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
    } else {
      document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40">
      {/* Announcement Bar */}
      <div className="bg-[#0F0F0F] text-[#FAF9F6] text-[11px] sm:text-xs py-2 px-4 border-b border-[#C9A227]/30">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="truncate font-medium tracking-wide">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#E5B80B] mr-2 align-middle" />
            {settings.announcementText}
          </div>
          <a
            href="#visit-store"
            onClick={(e) => {
              e.preventDefault();
              if (route !== 'store') navigate('store');
              setTimeout(() => {
                document.getElementById('visit-store')?.scrollIntoView({ behavior: 'smooth' });
              }, 80);
            }}
            className="hidden md:inline-flex items-center gap-1.5 text-[#D4AF37] hover:text-[#E5B80B] shrink-0 transition"
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>65 Main St, Jinja</span>
          </a>
        </div>
      </div>

      {/* Main Nav */}
      <nav
        className={`transition-all duration-300 border-b ${
          scrolled
            ? 'bg-white/90 backdrop-blur-md border-[#EAE6DF] shadow-sm'
            : 'bg-[#FAF9F6]/95 border-[#EAE6DF]/70'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 sm:h-20 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigate('store')}
            className="text-left focus:outline-none cursor-pointer"
          >
            <BrandLogo size={42} />
          </button>

          {/* Desktop Links */}
          <div className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#2A2622]">
            <button
              type="button"
              onClick={() => jumpToShop('all')}
              className="hover:text-[#C9A227] transition cursor-pointer"
            >
              Shop All
            </button>
            <button
              type="button"
              onClick={() => jumpToShop('abayas')}
              className="hover:text-[#C9A227] transition cursor-pointer"
            >
              Abayas
            </button>
            <button
              type="button"
              onClick={() => jumpToShop('bridal')}
              className="hover:text-[#C9A227] transition cursor-pointer"
            >
              Bridal
            </button>
            <button
              type="button"
              onClick={() => jumpToShop('hijabs')}
              className="hover:text-[#C9A227] transition cursor-pointer"
            >
              Hijabs
            </button>
            <button
              type="button"
              onClick={() => jumpToShop('mens')}
              className="hover:text-[#C9A227] transition cursor-pointer"
            >
              Men’s
            </button>
            <button
              type="button"
              onClick={() => jumpToShop('perfumes-prayer')}
              className="hover:text-[#C9A227] transition cursor-pointer"
            >
              Oud & Prayer
            </button>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => jumpToShop('all')}
              aria-label="Search catalog"
              className="p-2.5 rounded-full hover:bg-[#EAE6DF]/60 text-[#0F0F0F] transition cursor-pointer"
            >
              <Search className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => navigate(route === 'admin' ? 'store' : 'admin')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#EAE6DF] hover:border-[#C9A227] text-xs font-semibold tracking-wide text-[#0F0F0F] bg-white transition cursor-pointer"
              title="Open Boutique Admin Studio"
            >
              <ShieldCheck className="w-4 h-4 text-[#C9A227]" />
              {route === 'admin' ? 'Storefront' : 'Admin'}
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="relative inline-flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-full bg-[#0F0F0F] text-white hover:bg-[#23201D] transition shadow-sm cursor-pointer"
              aria-label="Open shopping bag"
            >
              <ShoppingBag className="w-4 h-4 text-[#E5B80B]" />
              <span className="hidden sm:inline text-xs font-semibold tracking-wider uppercase">
                Bag
              </span>
              <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-[#E5B80B] text-[#0F0F0F] text-[11px] font-bold">
                {cartCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenu((v) => !v)}
              className="lg:hidden p-2 rounded-full hover:bg-[#EAE6DF]/60 text-[#0F0F0F] cursor-pointer"
              aria-label="Toggle menu"
            >
              {mobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Menu */}
        {mobileMenu && (
          <div className="lg:hidden bg-white border-t border-[#EAE6DF] px-5 py-4 space-y-3 shadow-lg">
            {[
              { id: 'all', label: 'Shop All Departments' },
              { id: 'abayas', label: 'Abayas & Dresses' },
              { id: 'bridal', label: 'Bridal & Ceremonial' },
              { id: 'hijabs', label: 'Hijabs & Scarves' },
              { id: 'mens', label: "Men's Islamic Wear" },
              { id: 'perfumes-prayer', label: 'Perfumes & Prayer Goods' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() =>
                  jumpToShop(
                    item.id as 'all' | 'abayas' | 'bridal' | 'hijabs' | 'mens' | 'perfumes-prayer'
                  )
                }
                className="block w-full text-left py-2 text-sm font-medium text-[#0F0F0F] border-b border-[#FAF9F6] last:border-0"
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileMenu(false);
                navigate(route === 'admin' ? 'store' : 'admin');
              }}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-full bg-[#FAF9F6] border border-[#C9A227]/60 text-xs font-semibold text-[#0F0F0F]"
            >
              <ShieldCheck className="w-4 h-4 text-[#C9A227]" />
              {route === 'admin' ? 'Back to Storefront' : 'Open Admin Studio'}
            </button>
          </div>
        )}
      </nav>
    </header>
  );
};
