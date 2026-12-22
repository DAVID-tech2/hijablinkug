import React, { useState, useMemo } from 'react';
import {
  ArrowRight,
  MapPin,
  Search,
  SlidersHorizontal,
  ShieldCheck,
  Truck,
  Sparkles,
  Smartphone,
  Clock,
  Phone,
  MessageCircle,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CATEGORIES } from '../data/store';
import { ProductCard } from '../components/ProductCard';
import { buildWhatsAppLink, formatUGX } from '../lib/format';
import type { DepartmentId } from '../types';

export const StorefrontPage: React.FC = () => {
  const { products, settings, activeDepartment, setActiveDepartment, setConciergeOpen } = useStore();

  const [search, setSearch] = useState('');
  const [maxPrice, setMaxPrice] = useState(350000);
  const [sizeFilter, setSizeFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'featured' | 'price_asc' | 'price_desc' | 'newest'>('featured');
  const [showFilters, setShowFilters] = useState(false);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products
      .filter((p) => {
        if (activeDepartment !== 'all' && p.category !== activeDepartment) return false;
        if (p.price > maxPrice) return false;
        if (sizeFilter !== 'all' && !p.sizes.some((s) => s.toLowerCase().includes(sizeFilter.toLowerCase()))) {
          return false;
        }
        if (q) {
          const hay = `${p.name} ${p.category} ${p.description} ${p.colors.map((c) => c.name).join(' ')}`.toLowerCase();
          return hay.includes(q);
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price_asc') return a.price - b.price;
        if (sortBy === 'price_desc') return b.price - a.price;
        if (sortBy === 'newest') return (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0);
        return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
      });
  }, [products, activeDepartment, maxPrice, sizeFilter, search, sortBy]);

  const scrollToShop = (dept?: DepartmentId) => {
    if (dept) setActiveDepartment(dept);
    document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <main className="min-h-screen">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-[#0F0F0F] min-h-[540px] sm:min-h-[620px] flex items-center">
        <img
          src="/images/hero-banner.jpg"
          alt="Hijab Link UG Luxury Modest Collection"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0F0F0F]/92 via-[#0F0F0F]/65 to-[#0F0F0F]/20" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 w-full">
          <div className="max-w-2xl space-y-6 animate-fade-up">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-[#C9A227]/50 text-[#E5B80B] text-[11px] font-semibold uppercase tracking-[0.22em]">
              <Sparkles className="w-3.5 h-3.5" />
              Jinja’s Premier Modest Boutique
            </div>

            <h1 className="font-display text-4xl sm:text-6xl font-semibold text-white leading-[1.08] tracking-tight">
              Modest Dressing,{' '}
              <span className="italic gold-text">Trendy Styles</span>
            </h1>

            <p className="text-base sm:text-lg text-[#E4DFD6] leading-relaxed max-w-xl">
              Your best hijab plug in Uganda. Discover luxury abayas, bridal kaftans, Turkish silk hijabs, men’s Gulf thobes, Arabian oud perfumes, and prayer essentials curated at{' '}
              <strong className="text-white">65 Main Street, Jinja</strong>.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <button
                type="button"
                onClick={() => scrollToShop('all')}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full gold-gradient text-[#0F0F0F] text-sm font-bold tracking-wide shadow-lg hover:brightness-105 transition cursor-pointer"
              >
                <span>Shop Collection</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href="#visit-store"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/30 text-white text-sm font-semibold transition"
              >
                <MapPin className="w-4 h-4 text-[#E5B80B]" />
                Visit Jinja Store
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 2. TRUST STRIP */}
      <section className="bg-white border-b border-[#EAE6DF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 grid grid-cols-2 lg:grid-cols-4 gap-4 text-xs sm:text-sm">
          {[
            { icon: MapPin, title: 'Free Jinja Pickup', sub: '65 Main St, Opp. Nabirye City House' },
            { icon: Truck, title: 'Nationwide Delivery', sub: 'Same-day Jinja & Kampala courier' },
            { icon: Smartphone, title: 'MoMo & Airtel Money', sub: 'Plus Pay on Delivery option' },
            { icon: ShieldCheck, title: 'Curated Luxury', sub: '40+ authentic boutique pieces' },
          ].map((item) => (
            <div key={item.title} className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#FAF9F6] border border-[#EAE6DF] flex items-center justify-center shrink-0">
                <item.icon className="w-4 h-4 text-[#C9A227]" />
              </div>
              <div>
                <div className="font-semibold text-[#0F0F0F]">{item.title}</div>
                <div className="text-[11px] text-[#7D766A]">{item.sub}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. DEPARTMENT SHOWCASE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C9A227]">
              Shop By Department
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#0F0F0F] mt-1">
              Every Corner of Our Boutique
            </h2>
          </div>
          <button
            type="button"
            onClick={() => scrollToShop('all')}
            className="text-xs font-semibold uppercase tracking-wider text-[#0F0F0F] hover:text-[#C9A227] inline-flex items-center gap-1 cursor-pointer"
          >
            View All {products.length} Items <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => scrollToShop(cat.id)}
              className="group relative aspect-[4/5] rounded-2xl overflow-hidden text-left border border-[#EAE6DF] hover:border-[#C9A227] transition-all cursor-pointer"
            >
              <img
                src={cat.image}
                alt={cat.title}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0F0F0F]/85 via-[#0F0F0F]/25 to-transparent" />
              {cat.badge && (
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#E5B80B] text-[#0F0F0F] text-[10px] font-bold uppercase tracking-wider">
                  {cat.badge}
                </span>
              )}
              <div className="absolute inset-x-4 bottom-4 text-white">
                <h3 className="font-display text-lg font-semibold leading-tight group-hover:text-[#E5B80B] transition">
                  {cat.title}
                </h3>
                <p className="text-[11px] text-white/80 mt-0.5 line-clamp-1">{cat.subtitle}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 4. SHOP & SMART FILTERING */}
      <section id="shop" className="bg-white border-y border-[#EAE6DF] py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C9A227]">
                Curated Collection
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#0F0F0F] mt-1">
                {activeDepartment === 'all'
                  ? 'All Boutique Arrivals'
                  : CATEGORIES.find((c) => c.id === activeDepartment)?.title || 'Collection'}
              </h2>
            </div>

            {/* Search + Sort + Filter Toggle */}
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative flex-1 sm:w-64">
                <Search className="w-4 h-4 text-[#8C8478] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search abayas, oud, thobes..."
                  className="w-full pl-9 pr-4 py-2.5 rounded-full bg-[#FAF9F6] border border-[#EAE6DF] focus:border-[#C9A227] focus:outline-none text-sm"
                />
              </div>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="px-4 py-2.5 rounded-full bg-[#FAF9F6] border border-[#EAE6DF] text-xs font-semibold text-[#0F0F0F] focus:border-[#C9A227] focus:outline-none cursor-pointer"
              >
                <option value="featured">Sort: Featured</option>
                <option value="newest">Sort: New Arrivals</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>
              <button
                type="button"
                onClick={() => setShowFilters((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border text-xs font-semibold transition cursor-pointer ${
                  showFilters
                    ? 'bg-[#0F0F0F] text-[#E5B80B] border-[#0F0F0F]'
                    : 'bg-[#FAF9F6] text-[#0F0F0F] border-[#EAE6DF] hover:border-[#C9A227]'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                Filters
              </button>
            </div>
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-5">
            <button
              type="button"
              onClick={() => setActiveDepartment('all')}
              className={`shrink-0 px-4 py-2 rounded-full text-xs font-semibold border transition cursor-pointer ${
                activeDepartment === 'all'
                  ? 'bg-[#0F0F0F] text-[#E5B80B] border-[#0F0F0F]'
                  : 'bg-[#FAF9F6] text-[#4B453E] border-[#EAE6DF] hover:border-[#C9A227]'
              }`}
            >
              All ({products.length})
            </button>
            {CATEGORIES.map((c) => {
              const count = products.filter((p) => p.category === c.id).length;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setActiveDepartment(c.id)}
                  className={`shrink-0 px-4 py-2 rounded-full text-xs font-semibold border transition cursor-pointer ${
                    activeDepartment === c.id
                      ? 'bg-[#0F0F0F] text-[#E5B80B] border-[#0F0F0F]'
                      : 'bg-[#FAF9F6] text-[#4B453E] border-[#EAE6DF] hover:border-[#C9A227]'
                  }`}
                >
                  {c.title} ({count})
                </button>
              );
            })}
          </div>

          {/* Collapsible Smart Filter Bar */}
          {showFilters && (
            <div className="mb-8 p-5 rounded-2xl bg-[#FAF9F6] border border-[#EAE6DF] grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <div className="flex justify-between text-xs font-semibold text-[#0F0F0F] mb-2">
                  <span>Maximum Price</span>
                  <span className="text-[#C9A227]">{formatUGX(maxPrice)}</span>
                </div>
                <input
                  type="range"
                  min={25000}
                  max={350000}
                  step={5000}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full accent-[#C9A227] cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-[#7D766A] mt-1">
                  <span>UGX 25,000</span>
                  <span>UGX 350,000</span>
                </div>
              </div>
              <div>
                <div className="text-xs font-semibold text-[#0F0F0F] mb-2">Filter by Size</div>
                <div className="flex flex-wrap gap-2">
                  {['all', 'Free Size', 'S', 'M', 'L', 'XL', 'XXL'].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSizeFilter(s)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer ${
                        sizeFilter === s
                          ? 'bg-[#0F0F0F] text-[#E5B80B] border-[#0F0F0F]'
                          : 'bg-white text-[#4B453E] border-[#EAE6DF]'
                      }`}
                    >
                      {s === 'all' ? 'All Sizes' : s}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Product Grid */}
          {filteredProducts.length === 0 ? (
            <div className="text-center py-16 bg-[#FAF9F6] rounded-3xl border border-[#EAE6DF]">
              <p className="font-display text-xl text-[#0F0F0F] mb-2">No matching items found</p>
              <p className="text-sm text-[#7D766A] mb-5">Try adjusting your search or price range.</p>
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setMaxPrice(350000);
                  setSizeFilter('all');
                  setActiveDepartment('all');
                }}
                className="px-6 py-2.5 rounded-full bg-[#0F0F0F] text-white text-xs font-semibold cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 5. EDITORIAL STILL-LIFE BANNER (Oud, Bakhoor, Prayer Essentials & AI Concierge Callout) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <div className="relative rounded-3xl overflow-hidden bg-[#0F0F0F] grid grid-cols-1 lg:grid-cols-2 items-center border border-[#C9A227]/35">
          <div className="aspect-[16/10] lg:aspect-auto lg:h-full">
            <img
              src="/images/editorial-banner.jpg"
              alt="Arabian oud, bakhoor burner, silk hijabs and velvet prayer mat"
              loading="lazy"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-8 sm:p-12 text-white space-y-5">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E5B80B]">
              <Sparkles className="w-3.5 h-3.5" /> Personal Styling & Gift Curation
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold leading-tight">
              Need Help Matching an Abaya, Hijab & Oud Gift Set?
            </h2>
            <p className="text-sm text-[#CFC9BE] leading-relaxed">
              Chat instantly with <strong className="text-white">Hijab Link Concierge</strong>, our AI boutique stylist, for personalized pairings under your budget, size guidance, and Mobile Money checkout help.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => setConciergeOpen(true)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full gold-gradient text-[#0F0F0F] text-sm font-bold cursor-pointer hover:brightness-105 transition"
              >
                <Sparkles className="w-4 h-4" />
                Ask AI Concierge
              </button>
              <a
                href={buildWhatsAppLink(
                  settings.whatsappNumber,
                  'Assalamu Alaikum! I need help putting together a modest outfit or gift box.'
                )}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/10 hover:bg-[#25D366] border border-white/25 text-white text-sm font-semibold transition"
              >
                <MessageCircle className="w-4 h-4" />
                Chat on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 6. JINJA BOUTIQUE LOCATION CARD */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-20">
        <div className="bg-white rounded-3xl border border-[#EAE6DF] p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
          <div className="lg:col-span-2 space-y-3">
            <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C9A227]">
              Flagship Boutique
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0F0F0F]">
              Experience Our Fabrics in Person at 65 Main Street, Jinja
            </h2>
            <p className="text-sm text-[#6B645A] leading-relaxed">
              Located directly <strong>{settings.landmark}</strong>. Step in for private bridal consultations, exact hijab color matching, and FREE instant order pickup.
            </p>
            <div className="pt-2 flex flex-wrap gap-5 text-xs text-[#3F3A33]">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#C9A227]" /> {settings.businessHours}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Phone className="w-4 h-4 text-[#C9A227]" /> {settings.displayPhone}
              </span>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row lg:flex-col gap-3">
            <a
              href="https://www.google.com/maps/search/?api=1&query=65+Main+Street+Jinja+Uganda"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#0F0F0F] hover:bg-[#C9A227] hover:text-[#0F0F0F] text-white text-sm font-semibold transition"
            >
              <MapPin className="w-4 h-4 text-[#E5B80B]" />
              Open in Google Maps
            </a>
            <a
              href={buildWhatsAppLink(
                settings.whatsappNumber,
                'Assalamu Alaikum! Please share directions to Hijab Link UG at 65 Main Street, Jinja.'
              )}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl border border-[#EAE6DF] hover:border-[#25D366] text-[#0F0F0F] text-sm font-semibold transition"
            >
              <MessageCircle className="w-4 h-4 text-[#25D366]" />
              WhatsApp Directions
            </a>
          </div>
        </div>
      </section>
    </main>
  );
};
