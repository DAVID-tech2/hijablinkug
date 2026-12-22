import React, { useState, useMemo, useEffect } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  MapPin,
  ShieldCheck,
  PhoneCall,
  Smartphone,
  Flame,
  Star,
  Sparkles,
  BookOpen,
  MessageCircle,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CATEGORIES, HERO_SLIDES } from '../data/store';
import { ProductCard } from '../components/ProductCard';
import { buildWhatsAppLink, discountPercent, formatUGX } from '../lib/format';
import type { CollectionFilter, DepartmentId } from '../types';

export const HomePage: React.FC = () => {
  const {
    products,
    testimonials,
    blogPosts,
    settings,
    navigate,
    setActiveDepartment,
    setCollectionFilter,
    setDetailProduct,
    setConciergeOpen,
  } = useStore();

  const [slideIdx, setSlideIdx] = useState(0);

  // Auto-slide 5 real boutique photos every 3 seconds
  useEffect(() => {
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 3000);
    return () => window.clearInterval(timer);
  }, []);

  const currentSlide = HERO_SLIDES[slideIdx];
  const slideOff = discountPercent(currentSlide.price, currentSlide.compareAt);

  const hotDeals = useMemo(
    () => products.filter((p) => p.compareAtPrice && p.compareAtPrice > p.price).slice(0, 10),
    [products]
  );
  const featuredProducts = useMemo(() => products.filter((p) => p.featured).slice(0, 8), [products]);
  const newArrivals = useMemo(() => products.filter((p) => p.isNew).slice(0, 8), [products]);

  const goCategory = (dept: DepartmentId) => {
    setActiveDepartment(dept);
    setCollectionFilter('all');
    navigate('shop');
  };

  const goCollection = (col: CollectionFilter) => {
    setActiveDepartment('all');
    setCollectionFilter(col);
    navigate('shop');
  };

  const openSlideProduct = () => {
    const found = products.find((p) => p.id === currentSlide.productId);
    if (found) setDetailProduct(found);
    else goCategory('abayas');
  };

  return (
    <main className="min-h-screen bg-[#F4F7FA]">
      {/* 1. 5-SLIDE HORIZONTAL AUTO-SCROLLING HERO CAROUSEL */}
      <section className="bg-gradient-to-br from-[#0284C7] via-[#0EA5E9] to-[#38BDF8] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
          <div className="bg-white text-[#0F172A] rounded-2xl shadow-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[430px] sm:min-h-[480px]">
            <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-center space-y-4 order-2 lg:order-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-[#DC2626] text-white text-xs font-bold">
                  {currentSlide.badge}
                </span>
                {slideOff && (
                  <span className="px-2.5 py-1 rounded-full bg-sky-50 border border-sky-200 text-[#0284C7] text-xs font-bold">
                    Save {slideOff}%
                  </span>
                )}
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#0F172A] leading-tight">
                {currentSlide.title}
              </h1>
              <p className="text-sm sm:text-base text-[#475569] max-w-xl leading-relaxed">
                {currentSlide.subtitle}
              </p>

              <div className="flex items-baseline gap-3">
                <span className="text-2xl sm:text-3xl font-extrabold text-[#DC2626]">
                  {formatUGX(currentSlide.price)}
                </span>
                <span className="text-sm text-[#94A3B8] line-through">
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
                  onClick={() => goCollection('all')}
                  className="px-5 py-3 rounded-lg border-2 border-[#E2E8F0] hover:border-[#0284C7] text-[#0F172A] text-sm font-bold transition cursor-pointer"
                >
                  Explore Shop ({products.length})
                </button>
              </div>

              <div className="flex items-center gap-2 pt-2">
                {HERO_SLIDES.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSlideIdx(idx)}
                    aria-label={`Slide ${idx + 1}`}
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

            <div className="lg:col-span-5 relative bg-[#F1F5F9] min-h-[340px] sm:min-h-[420px] lg:min-h-full order-1 lg:order-2 overflow-hidden">
              <div
                className="flex h-full w-full transition-transform duration-700 ease-in-out"
                style={{ transform: `translateX(-${slideIdx * 100}%)` }}
              >
                {HERO_SLIDES.map((s) => (
                  <div
                    key={s.id}
                    className="w-full h-full shrink-0 relative min-h-[340px] sm:min-h-[420px] lg:min-h-[480px]"
                  >
                    <img
                      src={s.image}
                      alt={s.title}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() =>
                  setSlideIdx((p) => (p - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
                }
                aria-label="Previous slide"
                className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-[#0F172A] shadow-md flex items-center justify-center cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => setSlideIdx((p) => (p + 1) % HERO_SLIDES.length)}
                aria-label="Next slide"
                className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-[#0F172A] shadow-md flex items-center justify-center cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. TRUST STRIP */}
      <section className="bg-white border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 grid grid-cols-2 lg:grid-cols-4 gap-4 text-xs sm:text-sm">
          {[
            { icon: MapPin, title: 'Free Jinja Pickup', sub: '65 Main St, Opp. Nabirye House' },
            { icon: PhoneCall, title: 'Agreed Delivery Fees', sub: 'Support calls you after ordering' },
            { icon: Smartphone, title: 'Easy Payments', sub: 'Pay on Delivery, MoMo & Airtel' },
            { icon: ShieldCheck, title: 'Trusted Boutique', sub: 'Authentic quality across Uganda' },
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

      {/* 3. CATEGORIES (ALL 8 INDEPENDENT) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F172A]">
              Shop by Category
            </h2>
            <p className="text-xs sm:text-sm text-[#64748B]">
              8 curated departments for every occasion
            </p>
          </div>
          <button
            type="button"
            onClick={() => goCollection('all')}
            className="text-xs font-bold text-[#0284C7] hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            View All <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 sm:gap-4">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => goCategory(cat.id)}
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
                <h3 className="text-sm sm:text-base font-bold leading-tight">{cat.title}</h3>
                <p className="text-[11px] text-slate-200 line-clamp-1">{cat.subtitle}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 4. HOT DEALS */}
      {hotDeals.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10">
          <div className="bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden shadow-xs">
            <div className="bg-[#DC2626] text-white px-5 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-sm sm:text-base">
                <Flame className="w-5 h-5" />
                <span>Hot Deals</span>
              </div>
              <button
                type="button"
                onClick={() => goCollection('deals')}
                className="text-xs font-bold hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                See All Deals <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="p-4 flex gap-3.5 overflow-x-auto no-scrollbar">
              {hotDeals.map((p) => {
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

      {/* 5. FEATURED PRODUCTS */}
      <section className="bg-white border-y border-[#E2E8F0] py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4 mb-5">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#0284C7]">
                Handpicked Favorites
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F172A]">
                Featured Products
              </h2>
            </div>
            <button
              type="button"
              onClick={() => goCollection('featured')}
              className="text-xs font-bold text-[#0284C7] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              View All <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {featuredProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* 6. NEW ARRIVALS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#DC2626]">
              Just Landed
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F172A]">New Arrivals</h2>
          </div>
          <button
            type="button"
            onClick={() => goCollection('new')}
            className="text-xs font-bold text-[#0284C7] hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            View All <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
          {newArrivals.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* 7. TESTIMONIALS */}
      <section className="bg-white border-y border-[#E2E8F0] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-8">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#0284C7]">
              Customer Reviews
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] mt-1">
              Loved by Shoppers Across Uganda
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {testimonials.map((t) => (
              <div
                key={t.id}
                className="bg-[#F4F7FA] rounded-xl border border-[#E2E8F0] p-5 flex flex-col justify-between space-y-3"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: t.rating }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <p className="text-sm text-[#334155] leading-relaxed">“{t.comment}”</p>
                </div>
                <div className="pt-3 border-t border-[#E2E8F0] flex items-center gap-3">
                  {t.avatar ? (
                    <img
                      src={t.avatar}
                      alt={t.name}
                      loading="lazy"
                      className="w-11 h-11 rounded-full object-cover object-top border-2 border-white shadow-sm shrink-0"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-full bg-[#0284C7] text-white font-bold text-sm flex items-center justify-center shrink-0">
                      {t.name.charAt(0)}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[#0F172A] truncate">{t.name}</div>
                    <div className="text-[11px] text-[#64748B] truncate">
                      {t.location} {t.productTag ? `• ${t.productTag}` : ''}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. STYLE JOURNAL / BLOG PREVIEW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#0284C7] inline-flex items-center gap-1">
              <BookOpen className="w-3.5 h-3.5" /> Hijab Link Journal
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F172A]">
              Latest Style Guides & Tips
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('blog')}
            className="text-xs font-bold text-[#0284C7] hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            Read Blog <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {blogPosts.slice(0, 3).map((post) => (
            <button
              key={post.id}
              type="button"
              onClick={() => navigate('blog')}
              className="bg-white rounded-xl border border-[#E2E8F0] hover:border-[#0284C7] overflow-hidden text-left transition cursor-pointer flex flex-col"
            >
              <div className="aspect-[16/10] bg-[#F1F5F9] overflow-hidden">
                <img
                  src={post.image}
                  alt={post.title}
                  loading="lazy"
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <div className="p-4 flex-1 flex flex-col">
                <div className="text-[11px] font-bold text-[#DC2626] uppercase mb-1">
                  {post.category} • {post.readTime}
                </div>
                <h3 className="text-sm font-bold text-[#0F172A] leading-snug mb-1.5">
                  {post.title}
                </h3>
                <p className="text-xs text-[#64748B] line-clamp-2">{post.excerpt}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 9. STYLING & WHATSAPP CALLOUT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="bg-[#0284C7] text-white rounded-2xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
          <div className="lg:col-span-2 space-y-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sky-100">
              <Sparkles className="w-4 h-4" /> Personal Assistance
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold">
              Need help pairing an outfit, shoes, or perfume gift box?
            </h2>
            <p className="text-sm text-sky-50 max-w-2xl">
              Chat instantly with our assistant or reach our Jinja shop team at 65 Main Street directly on WhatsApp.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5">
            <button
              type="button"
              onClick={() => setConciergeOpen(true)}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-white text-[#0284C7] text-sm font-bold cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              Chat With Assistant
            </button>
            <a
              href={buildWhatsAppLink(
                settings.whatsappNumber,
                'Assalamu Alaikum! Please help me pick an outfit from Hijab Link UG.'
              )}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#25D366] text-white text-sm font-bold"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp {settings.displayPhone}
            </a>
          </div>
        </div>
      </section>
      {/* 10. EMBEDDED GOOGLE MAP (RIGHT ABOVE FOOTER) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden shadow-xs">
          <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E2E8F0]">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#DC2626] inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" /> Find Our Boutique
              </span>
              <h2 className="text-xl font-extrabold text-[#0F172A]">
                65 Main Street, Jinja — Opposite Nabirye City House
              </h2>
            </div>
            <a
              href="https://www.google.com/maps/search/?api=1&query=65+Main+Street+Jinja+Uganda"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold shrink-0"
            >
              <MapPin className="w-3.5 h-3.5" />
              Open in Google Maps
            </a>
          </div>
          <div className="w-full h-[320px] sm:h-[380px] bg-[#E2E8F0]">
            <iframe
              title="Hijab Link UG Location — 65 Main Street, Jinja"
              src="https://maps.google.com/maps?q=65%20Main%20Street%20Jinja%20Uganda&t=&z=16&ie=UTF8&iwloc=&output=embed"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </div>
      </section>
    </main>
  );
};
