import React, { useState, useEffect, useRef } from 'react';
import {
  ShoppingBag,
  Search,
  Menu,
  X,
  User,
  Heart,
  ChevronDown,
  MapPin,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useStore } from '../context/StoreContext';
import { CATEGORIES } from '../data/store';
import type { AppRoute, CollectionFilter, DepartmentId } from '../types';

export const Navbar: React.FC = () => {
  const {
    settings,
    cartCount,
    wishlistIds,
    setCartOpen,
    setAccountOpen,
    currentUser,
    sessionEmail,
    navigate,
    route,
    setActiveDepartment,
    setCollectionFilter,
    searchQuery,
    setSearchQuery,
  } = useStore();

  const [scrolled, setScrolled] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<'collections' | 'categories' | 'pages' | null>(null);
  const navRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const go = (r: AppRoute) => {
    setOpenDropdown(null);
    setMobileMenu(false);
    navigate(r);
  };

  const goCategory = (dept: DepartmentId) => {
    setActiveDepartment(dept);
    setCollectionFilter('all');
    go('shop');
  };

  const goCollection = (col: CollectionFilter) => {
    setActiveDepartment('all');
    setCollectionFilter(col);
    go('shop');
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveDepartment('all');
    setCollectionFilter('all');
    go('shop');
  };

  return (
    <header ref={navRef} className="fixed top-0 inset-x-0 z-40 w-full">
      {/* Top Announcement Bar — hides smoothly on scroll */}
      <div
        className={`bg-[#0284C7] text-white text-[11px] sm:text-xs px-4 overflow-hidden transition-all duration-300 ${
          scrolled ? 'max-h-0 py-0 opacity-0' : 'max-h-10 py-1.5 opacity-100'
        }`}
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="truncate font-medium">{settings.announcementText}</div>
          <button
            type="button"
            onClick={() => go('contact')}
            className="hidden md:inline-flex items-center gap-1 text-white/95 hover:text-white font-semibold shrink-0 cursor-pointer"
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>65 Main St, Jinja</span>
          </button>
        </div>
      </div>

      {/* Main White Elvis-Style Sticky Navbar */}
      <nav
        className={`bg-white border-b border-[#E2E8F0] transition-shadow w-full ${
          scrolled ? 'shadow-md' : 'shadow-xs'
        }`}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-3 min-w-0">
          {/* Logo */}
          <button
            type="button"
            onClick={() => go('home')}
            className="text-left focus:outline-none cursor-pointer shrink-0 min-w-0"
          >
            <BrandLogo size={38} />
          </button>

          {/* Desktop Center Links matching reference screenshot */}
          <div className="hidden xl:flex items-center gap-5 text-sm font-semibold text-[#1E293B]">
            <button
              type="button"
              onClick={() => go('home')}
              className={`hover:text-[#0284C7] transition cursor-pointer ${
                route === 'home' ? 'text-[#0284C7]' : ''
              }`}
            >
              Home
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveDepartment('all');
                setCollectionFilter('all');
                go('shop');
              }}
              className={`hover:text-[#0284C7] transition cursor-pointer ${
                route === 'shop' ? 'text-[#0284C7]' : ''
              }`}
            >
              Shop
            </button>

            {/* Collections Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() =>
                  setOpenDropdown((d) => (d === 'collections' ? null : 'collections'))
                }
                className="inline-flex items-center gap-1 hover:text-[#0284C7] transition cursor-pointer"
              >
                <span>Collections</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
              {openDropdown === 'collections' && (
                <div className="absolute top-full left-0 mt-3 w-52 bg-white rounded-xl border border-[#E2E8F0] shadow-xl py-2 z-50">
                  {[
                    { id: 'deals', label: 'Hot Deals' },
                    { id: 'featured', label: 'Featured Products' },
                    { id: 'new', label: 'New Arrivals' },
                    { id: 'all', label: 'All Boutique Items' },
                  ].map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => goCollection(c.id as CollectionFilter)}
                      className="block w-full text-left px-4 py-2 text-sm font-medium text-[#334155] hover:bg-sky-50 hover:text-[#0284C7] cursor-pointer"
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Categories Dropdown (8 Independent Categories) */}
            <div className="relative">
              <button
                type="button"
                onClick={() =>
                  setOpenDropdown((d) => (d === 'categories' ? null : 'categories'))
                }
                className="inline-flex items-center gap-1 hover:text-[#0284C7] transition cursor-pointer"
              >
                <span>Categories</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
              {openDropdown === 'categories' && (
                <div className="absolute top-full left-0 mt-3 w-64 bg-white rounded-xl border border-[#E2E8F0] shadow-xl py-2 z-50">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => goCategory(cat.id)}
                      className="flex items-center justify-between w-full text-left px-4 py-2 text-sm font-medium text-[#334155] hover:bg-sky-50 hover:text-[#0284C7] cursor-pointer"
                    >
                      <span>{cat.title}</span>
                      {cat.badge && (
                        <span className="px-1.5 py-0.5 rounded bg-[#DC2626] text-white text-[9px] font-bold uppercase">
                          {cat.badge}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Pages Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenDropdown((d) => (d === 'pages' ? null : 'pages'))}
                className="inline-flex items-center gap-1 hover:text-[#0284C7] transition cursor-pointer"
              >
                <span>Pages</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
              {openDropdown === 'pages' && (
                <div className="absolute top-full left-0 mt-3 w-48 bg-white rounded-xl border border-[#E2E8F0] shadow-xl py-2 z-50">
                  {[
                    { id: 'about', label: 'About Us' },
                    { id: 'size-guide', label: 'Size Guide' },
                    { id: 'faq', label: 'FAQ & Delivery' },
                  ].map((pg) => (
                    <button
                      key={pg.id}
                      type="button"
                      onClick={() => go(pg.id as AppRoute)}
                      className="block w-full text-left px-4 py-2 text-sm font-medium text-[#334155] hover:bg-sky-50 hover:text-[#0284C7] cursor-pointer"
                    >
                      {pg.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => go('blog')}
              className={`hover:text-[#0284C7] transition cursor-pointer ${
                route === 'blog' ? 'text-[#0284C7]' : ''
              }`}
            >
              Blog
            </button>

            <button
              type="button"
              onClick={() => go('contact')}
              className={`hover:text-[#0284C7] transition cursor-pointer ${
                route === 'contact' ? 'text-[#0284C7]' : ''
              }`}
            >
              Contact
            </button>
          </div>

          {/* Right Pill Search + Icons (matching screenshot) */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <form onSubmit={handleSearchSubmit} className="hidden lg:flex relative w-48 xl:w-56">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products..."
                className="w-full pl-3.5 pr-9 py-1.5 rounded-full border border-[#CBD5E1] bg-[#F8FAFC] focus:bg-white focus:border-[#0284C7] focus:outline-none text-xs"
              />
              <button
                type="submit"
                aria-label="Search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#0284C7] cursor-pointer"
              >
                <Search className="w-4 h-4" />
              </button>
            </form>

            <button
              type="button"
              onClick={() => {
                if (currentUser?.email || sessionEmail) {
                  go('account');
                } else {
                  setAccountOpen(true);
                }
              }}
              aria-label="Account"
              title="Account"
              className={`p-2 rounded-full hover:bg-[#F1F5F9] transition cursor-pointer ${
                route === 'account' ? 'text-[#0284C7]' : 'text-[#1E293B]'
              }`}
            >
              <User className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => go('wishlist')}
              aria-label="Favorites"
              title="Favorites"
              className={`relative p-2 rounded-full hover:bg-[#F1F5F9] transition cursor-pointer ${
                route === 'wishlist' ? 'text-[#DC2626]' : 'text-[#1E293B]'
              }`}
            >
              <Heart className="w-5 h-5" />
              {wishlistIds.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#DC2626] text-white text-[10px] font-bold flex items-center justify-center">
                  {wishlistIds.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label="Shopping Bag"
              title="Cart"
              className="relative p-2 rounded-full hover:bg-[#F1F5F9] text-[#1E293B] transition cursor-pointer"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#DC2626] text-white text-[10px] font-bold flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenu((v) => !v)}
              className="xl:hidden p-2 rounded-full hover:bg-[#F1F5F9] text-[#0F172A] cursor-pointer"
              aria-label="Toggle menu"
            >
              {mobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Dropdown Menu */}
        {mobileMenu && (
          <div className="xl:hidden bg-white border-t border-[#E2E8F0] px-4 py-4 space-y-3 shadow-xl max-h-[80vh] overflow-y-auto">
            <form onSubmit={handleSearchSubmit} className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products..."
                className="w-full pl-4 pr-10 py-2.5 rounded-full border border-[#CBD5E1] bg-[#F8FAFC] text-sm focus:border-[#0284C7] focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B]"
              >
                <Search className="w-4 h-4" />
              </button>
            </form>

            <div className="grid grid-cols-2 gap-1.5 text-sm font-semibold">
              {[
                { id: 'home', label: 'Home' },
                { id: 'shop', label: 'Shop All' },
                { id: 'blog', label: 'Blog' },
                { id: 'contact', label: 'Contact' },
                { id: 'about', label: 'About Us' },
                { id: 'size-guide', label: 'Size Guide' },
                { id: 'faq', label: 'FAQ' },
              ].map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => go(l.id as AppRoute)}
                  className="text-left px-3 py-2 rounded-lg bg-[#F4F7FA] hover:bg-sky-50 text-[#0F172A]"
                >
                  {l.label}
                </button>
              ))}
            </div>

            <div className="pt-2 border-t border-[#E2E8F0]">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] px-1 mb-2">
                8 Categories
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {CATEGORIES.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => goCategory(c.id)}
                    className="text-left px-3 py-2 rounded-lg border border-[#E2E8F0] text-xs font-semibold text-[#334155]"
                  >
                    {c.title}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
};
