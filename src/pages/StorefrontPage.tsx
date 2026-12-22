import React, { useState, useMemo, useEffect } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Search,
  SlidersHorizontal,
  ShieldCheck,
  PhoneCall,
  Smartphone,
  Clock,
  Phone,
  MessageCircle,
  Flame,
  Sparkles,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CATEGORIES, HERO_SLIDES } from '../data/store';
import { ProductCard } from '../components/ProductCard';
import { buildWhatsAppLink, discountPercent, formatUGX } from '../lib/format';
import type { DepartmentId } from '../types';

export const StorefrontPage: React.FC = () => {
  const {
    products,
    settings,
    activeDepartment,
    setActiveDepartment,
    setDetailProduct,
    setConciergeOpen,
  } = useStore();

  const [slideIdx, setSlideIdx] = useState(0);
  const [search, setSearch] = useState('');
  const [maxPrice, setMaxPrice] = useState(350000);
  const [sizeFilter, setSizeFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'featured' | 'price_asc' | 'price_desc' | 'newest'>('featured');
  const [showFilters, setShowFilters] = useState(false);

  // Auto-slide hero every 3 seconds
  useEffect(() => {
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 3000);
    return () => window.clearInterval(timer);
  }, []);

  const currentSlide = HERO_SLIDES[slideIdx];
  const slideOff = discountPercent(currentSlide.price, currentSlide.compareAt);

  const dealProducts = useMemo(
    () =>
      products
        .filter((p) => p.compareAtPrice && p.compareAtPrice > p.price)
        .slice(0, 8),
    [products]
  );

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products
      .filter((p) => {
        if (activeDepartment !== 'all' && p.category !== activeDepartment) return false;
        if (p.price > maxPrice) return false;
        if (
          sizeFilter !== 'all' &&
          !p.sizes.some((s) => s.toLowerCase().includes(sizeFilter.toLowerCase()))
        ) {
          return false;
        }
        if (q) {
          const hay = `${p.name} ${p.category} ${p.description} ${p.colors
            .map((c) => c.name)
            .join(' ')}`.toLowerCase();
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

  const openSlideProduct = () => {
    const found = products.find((p) => p.id === currentSlide.productId);
    if (found) setDetailProduct(found);
    else scrollToShop('abayas');
  };

  return (
    <main className="min-h-screen bg-[#F4F7FA]">
      {/* 1. MODERN 5-SLIDE SPLIT HERO CAROUSEL (3-SECOND AUTO-ADVANCE) */}
      <section className="bg-gradient-to-br from-[#0284C7] via-[#0EA5E9] to-[#38BDF8] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
          <div className="bg-white text-[#0F172A] rounded-2xl shadow-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[430px] sm:min-h-[480px]">
            {/* Left Content */}
            <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-center space-y-5 order-2 lg:order-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#DC2626] text-white text-xs font-bold">
                  {currentSlide.badge}
                </span>
                {slideOff && (
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-sky-50 border border-sky-200 text-[#0284C7] text-xs font-bold">
                    Save {slideOff}%
                  </span>
                )}
              </div>

              <div className="space-y-2.5">
                <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#0F172A] leading-tight">
                  {currentSlide.title}
                </h1>
                <p className="text-sm sm:text-base text-[#475569] max-w-xl leading-relaxed">
                  {currentSlide.subtitle}
                </p>
              </div>

              <div className="flex items-baseline gap-3">
                <span className="text-2xl sm:text-3xl font-extrabold text-[#DC2626]">
                  {formatUGX(currentSlide.price)}
                </span>
                <span className="text-sm text-[#94A3B8] line-through font-medium">
                  {formatUGX(currentSlide.compareAt)}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={openSlideProduct}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-bold shadow-sm transition cursor-pointer"
                >
                  <span>Shop This Look</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollToShop('all')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border-2 border-[#E2E8F0] hover:border-[#0284C7] text-[#0F172A] text-sm font-bold transition cursor-pointer"
                >
                  Browse All ({products.length})
                </button>
              </div>

              {/* Slide Dots */}
              <div className="flex items-center gap-2 pt-2">
                {HERO_SLIDES.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSlideIdx(idx)}
                    aria-label={`View slide ${idx + 1}`}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      idx === slideIdx ? 'w-8 bg-[#DC2626]' : 'w-2 bg-[#CBD5E1] hover:bg-[#0EA5E9]'
                    }`}
                  />
                ))}
                <span className="ml-auto text-xs font-semibold text-[#64748B]">
                  {slideIdx + 1} / {HERO_SLIDES.length}
                </span>
              </div>
            </div>

            {/* Right Real Boutique Photo Showcase — True Horizontal Sliding Track */}
            <div className="lg:col-span-5 relative bg-[#F1F5F9] min-h-[340px] sm:min-h-[420px] lg:min-h-full order-1 lg:order-2 overflow-hidden">
              <div
                className="flex h-full w-full transition-transform duration-700 ease-in-out"
                style={{ transform: `translateX(-${slideIdx * 100}%)` }}
              >
                {HERO_SLIDES.map((s) => (
                  <div key={s.id} className="w-full h-full shrink-0 relative min-h-[340px] sm:min-h-[420px] lg:min-h-[480px]">
                    <img
                      src={s.image}
                      alt={s.title}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                ))}
              </div>

              {/* Prev / Next Arrows */}
              <button
                type="button"
                onClick={() =>
                  setSlideIdx((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
                }
                aria-label="Previous slide"
                className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-[#0F172A] shadow-md flex items-center justify-center cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length)}
                aria-label="Next slide"
                className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-[#0F172A] shadow-md flex items-center justify-center cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. TRUST / SERVICE STRIP */}
      <section className="bg-white border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 grid grid-cols-2 lg:grid-cols-4 gap-4 text-xs sm:text-sm">
          {[
            { icon: MapPin, title: 'Free Jinja Pickup', sub: '65 Main St, Opp. Nabirye House' },
            { icon: PhoneCall, title: 'Agreed Delivery Fees', sub: 'Support calls you after ordering' },
            { icon: Smartphone, title: 'Easy Payments', sub: 'Pay on Delivery, MoMo & Airtel' },
            { icon: ShieldCheck, title: 'Trusted Boutique', sub: 'Original quality in Jinja & UG' },
          ].map((item) => (
            <div key={item.title} className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-sky-50 text-[#0284C7] flex items-center justify-center shrink-0">
                <item.icon className="w-4 h-4" />
              </div>
              <div>
                <div className="font-bold text-[#0F172A]">{item.title}</div>
                <div className="text-[11px] text-[#64748B]">{item.sub}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. TOP DEALS STRIP (Jumia-inspired Red Header Bar) */}
      {dealProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
          <div className="bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden shadow-xs">
            <div className="bg-[#DC2626] text-white px-5 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-sm sm:text-base">
                <Flame className="w-5 h-5" />
                <span>Hot Boutique Deals</span>
              </div>
              <button
                type="button"
                onClick={() => scrollToShop('all')}
                className="text-xs font-bold hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                See All <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="p-4 flex gap-3.5 overflow-x-auto no-scrollbar">
              {dealProducts.map((p) => {
                const off = discountPercent(p.price, p.compareAtPrice);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setDetailProduct(p)}
                    className="w-40 sm:w-44 shrink-0 text-left bg-white rounded-xl border border-[#E2E8F0] hover:border-[#0284C7] overflow-hidden transition cursor-pointer"
                  >
                    <div className="relative aspect-[4/5] bg-[#F1F5F9]">
                      <img
                        src={p.image}
                        alt={p.name}
                        loading="lazy"
                        className="w-full h-full object-cover object-top"
                      />
                      {off && (
                        <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded bg-[#DC2626] text-white text-[10px] font-bold">
                          -{off}%
                        </span>
                      )}
                    </div>
                    <div className="p-2.5">
                      <div className="text-xs font-semibold text-[#0F172A] line-clamp-1">
                        {p.name}
                      </div>
                      <div className="text-sm font-extrabold text-[#0F172A] mt-0.5">
                        {formatUGX(p.price)}
                      </div>
                      {p.compareAtPrice && (
                        <div className="text-[11px] text-[#94A3B8] line-through">
                          {formatUGX(p.compareAtPrice)}
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 4. SHOP BY DEPARTMENT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F172A]">
              Shop by Department
            </h2>
            <p className="text-xs sm:text-sm text-[#64748B]">
              Browse every section inside Hijab Link UG
            </p>
          </div>
          <button
            type="button"
            onClick={() => scrollToShop('all')}
            className="text-xs font-bold text-[#0284C7] hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            View All <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-4">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => scrollToShop(cat.id)}
              className="group relative aspect-[4/5] rounded-xl overflow-hidden text-left border border-[#E2E8F0] hover:border-[#0284C7] transition cursor-pointer bg-white shadow-xs"
            >
              <img
                src={cat.image}
                alt={cat.title}
                loading="lazy"
                className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/85 via-[#0F172A]/20 to-transparent" />
              {cat.badge && (
                <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded bg-[#DC2626] text-white text-[10px] font-bold uppercase">
                  {cat.badge}
                </span>
              )}
              <div className="absolute inset-x-3 bottom-3 text-white">
                <h3 className="text-base font-bold leading-tight">{cat.title}</h3>
                <p className="text-[11px] text-slate-200 line-clamp-1">{cat.subtitle}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 5. FULL CATALOG WITH FILTERS */}
      <section id="shop" className="bg-white border-y border-[#E2E8F0] py-10 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
                {activeDepartment === 'all'
                  ? 'All Boutique Products'
                  : CATEGORIES.find((c) => c.id === activeDepartment)?.title || 'Products'}
              </h2>
              <p className="text-xs sm:text-sm text-[#64748B]">
                Showing {filteredProducts.length} available item(s)
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 sm:w-64">
                <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search abayas, oud, thobes..."
                  className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#F4F7FA] border border-[#CBD5E1] focus:border-[#0284C7] focus:outline-none text-sm"
                />
              </div>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="px-3 py-2 rounded-lg bg-[#F4F7FA] border border-[#CBD5E1] text-xs font-semibold text-[#0F172A] focus:border-[#0284C7] focus:outline-none cursor-pointer"
              >
                <option value="featured">Featured</option>
                <option value="newest">New Arrivals</option>
                <option value="price_asc">Price: Low–High</option>
                <option value="price_desc">Price: High–Low</option>
              </select>
              <button
                type="button"
                onClick={() => setShowFilters((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-bold transition cursor-pointer ${
                  showFilters
                    ? 'bg-[#0284C7] text-white border-[#0284C7]'
                    : 'bg-[#F4F7FA] text-[#0F172A] border-[#CBD5E1]'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                Filter
              </button>
            </div>
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-5 no-scrollbar">
            <button
              type="button"
              onClick={() => setActiveDepartment('all')}
              className={`shrink-0 px-4 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                activeDepartment === 'all'
                  ? 'bg-[#0284C7] text-white border-[#0284C7]'
                  : 'bg-[#F4F7FA] text-[#334155] border-[#E2E8F0] hover:border-[#0284C7]'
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
                  className={`shrink-0 px-4 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                    activeDepartment === c.id
                      ? 'bg-[#0284C7] text-white border-[#0284C7]'
                      : 'bg-[#F4F7FA] text-[#334155] border-[#E2E8F0] hover:border-[#0284C7]'
                  }`}
                >
                  {c.title} ({count})
                </button>
              );
            })}
          </div>

          {showFilters && (
            <div className="mb-6 p-4 rounded-xl bg-[#F4F7FA] border border-[#E2E8F0] grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <div className="flex justify-between text-xs font-bold text-[#0F172A] mb-2">
                  <span>Max Price</span>
                  <span className="text-[#DC2626]">{formatUGX(maxPrice)}</span>
                </div>
                <input
                  type="range"
                  min={25000}
                  max={350000}
                  step={5000}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full accent-[#0284C7] cursor-pointer"
                />
              </div>
              <div>
                <div className="text-xs font-bold text-[#0F172A] mb-2">Size</div>
                <div className="flex flex-wrap gap-1.5">
                  {['all', 'Free Size', '38', '42', '44', '46', '48', 'S', 'M', 'L', 'XL'].map(
                    (s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setSizeFilter(s)}
                        className={`px-2.5 py-1 rounded-md text-xs font-semibold border cursor-pointer ${
                          sizeFilter === s
                            ? 'bg-[#0284C7] text-white border-[#0284C7]'
                            : 'bg-white text-[#334155] border-[#CBD5E1]'
                        }`}
                      >
                        {s === 'all' ? 'All' : s}
                      </button>
                    )
                  )}
                </div>
              </div>
            </div>
          )}

          {filteredProducts.length === 0 ? (
            <div className="text-center py-14 bg-[#F4F7FA] rounded-xl border border-[#E2E8F0]">
              <p className="text-lg font-bold text-[#0F172A] mb-1">No matching products</p>
              <p className="text-sm text-[#64748B] mb-4">Try clearing your search or filters.</p>
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setMaxPrice(350000);
                  setSizeFilter('all');
                  setActiveDepartment('all');
                }}
                className="px-5 py-2 rounded-lg bg-[#0284C7] text-white text-xs font-bold cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 6. PERSONAL STYLING & WHATSAPP CALLOUT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="bg-[#0284C7] text-white rounded-2xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-3 gap-6 items-center shadow-sm">
          <div className="lg:col-span-2 space-y-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sky-100">
              <Sparkles className="w-4 h-4" /> Fast Personal Help
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold">
              Need help choosing sizes or matching a hijab & gift set?
            </h2>
            <p className="text-sm text-sky-50 max-w-2xl">
              Chat instantly with our online assistant or message our Jinja shop team directly on WhatsApp.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5">
            <button
              type="button"
              onClick={() => setConciergeOpen(true)}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-white text-[#0284C7] hover:bg-sky-50 text-sm font-bold transition cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              Chat With Assistant
            </button>
            <a
              href={buildWhatsAppLink(
                settings.whatsappNumber,
                'Assalamu Alaikum! Please help me choose an outfit from Hijab Link UG.'
              )}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#25D366] hover:bg-[#1FB859] text-white text-sm font-bold transition"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp {settings.displayPhone}
            </a>
          </div>
        </div>
      </section>

      {/* 7. VISIT JINJA STORE CARD */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
          <div className="lg:col-span-2 space-y-2.5">
            <span className="text-xs font-bold uppercase tracking-wider text-[#DC2626]">
              Visit Our Physical Shop
            </span>
            <h2 className="text-2xl font-extrabold text-[#0F172A]">
              65 Main Street, Jinja — Opposite Nabirye City House
            </h2>
            <p className="text-sm text-[#475569]">
              Try on our latest Turkish abayas, match hijabs in person, explore perfumes, or pick up your online order for free.
            </p>
            <div className="pt-1 flex flex-wrap gap-5 text-xs font-medium text-[#334155]">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#0284C7]" /> {settings.businessHours}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Phone className="w-4 h-4 text-[#0284C7]" /> {settings.displayPhone}
              </span>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5">
            <a
              href="https://www.google.com/maps/search/?api=1&query=65+Main+Street+Jinja+Uganda"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white text-sm font-bold transition"
            >
              <MapPin className="w-4 h-4 text-[#38BDF8]" />
              Open in Google Maps
            </a>
            <a
              href={buildWhatsAppLink(
                settings.whatsappNumber,
                'Assalamu Alaikum! Please send directions to Hijab Link UG, 65 Main Street, Jinja.'
              )}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg border border-[#CBD5E1] hover:border-[#25D366] text-[#0F172A] text-sm font-bold transition"
            >
              <MessageCircle className="w-4 h-4 text-[#25D366]" />
              Get Directions on WhatsApp
            </a>
          </div>
        </div>
      </section>
    </main>
  );
};
