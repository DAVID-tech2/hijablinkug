import React, { useState, useMemo } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CATEGORIES } from '../data/store';
import { ProductCard } from '../components/ProductCard';
import { formatUGX } from '../lib/format';
import type { CollectionFilter } from '../types';

export const ShopPage: React.FC = () => {
  const {
    products,
    activeDepartment,
    setActiveDepartment,
    collectionFilter,
    setCollectionFilter,
    searchQuery,
    setSearchQuery,
  } = useStore();

  const [maxPrice, setMaxPrice] = useState(350000);
  const [sizeFilter, setSizeFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'featured' | 'price_asc' | 'price_desc' | 'newest'>('featured');
  const [showFilters, setShowFilters] = useState(false);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products
      .filter((p) => {
        if (activeDepartment !== 'all' && p.category !== activeDepartment) return false;
        if (collectionFilter === 'featured' && !p.featured) return false;
        if (collectionFilter === 'new' && !p.isNew) return false;
        if (collectionFilter === 'deals' && !(p.compareAtPrice && p.compareAtPrice > p.price)) return false;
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
  }, [products, activeDepartment, collectionFilter, searchQuery, maxPrice, sizeFilter, sortBy]);

  const title =
    activeDepartment !== 'all'
      ? CATEGORIES.find((c) => c.id === activeDepartment)?.title || 'Shop'
      : collectionFilter === 'deals'
      ? 'Hot Deals'
      : collectionFilter === 'featured'
      ? 'Featured Products'
      : collectionFilter === 'new'
      ? 'New Arrivals'
      : 'All Boutique Products';

  return (
    <main className="min-h-screen bg-[#F4F7FA] py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        {/* Header */}
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#0284C7]">
              Hijab Link UG Catalog
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">{title}</h1>
            <p className="text-xs text-[#64748B] mt-0.5">
              Showing {filteredProducts.length} product(s)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products..."
                className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#F4F7FA] border border-[#CBD5E1] focus:border-[#0284C7] focus:outline-none text-sm"
              />
            </div>
            <select
              value={collectionFilter}
              onChange={(e) => setCollectionFilter(e.target.value as CollectionFilter)}
              className="px-3 py-2 rounded-lg bg-[#F4F7FA] border border-[#CBD5E1] text-xs font-semibold cursor-pointer"
            >
              <option value="all">Collection: All</option>
              <option value="deals">Hot Deals</option>
              <option value="featured">Featured</option>
              <option value="new">New Arrivals</option>
            </select>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="px-3 py-2 rounded-lg bg-[#F4F7FA] border border-[#CBD5E1] text-xs font-semibold cursor-pointer"
            >
              <option value="featured">Sort: Featured</option>
              <option value="newest">Sort: Newest</option>
              <option value="price_asc">Price: Low–High</option>
              <option value="price_desc">Price: High–Low</option>
            </select>
            <button
              type="button"
              onClick={() => setShowFilters((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-bold cursor-pointer ${
                showFilters
                  ? 'bg-[#0284C7] text-white border-[#0284C7]'
                  : 'bg-[#F4F7FA] text-[#0F172A] border-[#CBD5E1]'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Filters
            </button>
          </div>
        </div>

        {/* 8 Category Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          <button
            type="button"
            onClick={() => setActiveDepartment('all')}
            className={`shrink-0 px-4 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
              activeDepartment === 'all'
                ? 'bg-[#0284C7] text-white border-[#0284C7]'
                : 'bg-white text-[#334155] border-[#E2E8F0] hover:border-[#0284C7]'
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
                    : 'bg-white text-[#334155] border-[#E2E8F0] hover:border-[#0284C7]'
                }`}
              >
                {c.title} ({count})
              </button>
            );
          })}
        </div>

        {/* Expandable Filter Panel */}
        {showFilters && (
          <div className="bg-white rounded-xl border border-[#E2E8F0] p-4 grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <div className="flex justify-between text-xs font-bold mb-2">
                <span>Maximum Price</span>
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
              <div className="text-xs font-bold mb-2">Size</div>
              <div className="flex flex-wrap gap-1.5">
                {['all', 'Free Size', '38', '40', '42', '44', '46', 'S', 'M', 'L', 'XL'].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSizeFilter(s)}
                    className={`px-2.5 py-1 rounded text-xs font-semibold border cursor-pointer ${
                      sizeFilter === s
                        ? 'bg-[#0284C7] text-white border-[#0284C7]'
                        : 'bg-[#F4F7FA] text-[#334155] border-[#CBD5E1]'
                    }`}
                  >
                    {s === 'all' ? 'All' : s}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-[#E2E8F0]">
            <p className="text-lg font-bold mb-1">No matching products found</p>
            <p className="text-sm text-[#64748B] mb-4">Try clearing your filters or search query.</p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setMaxPrice(350000);
                setSizeFilter('all');
                setActiveDepartment('all');
                setCollectionFilter('all');
              }}
              className="px-5 py-2.5 rounded-lg bg-[#0284C7] text-white text-xs font-bold cursor-pointer"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {filteredProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
};
