import React from 'react';
import { Eye, ShoppingBag, Star, Heart } from 'lucide-react';
import type { Product } from '../types';
import { discountPercent, formatUGX } from '../lib/format';
import { resolveImageUrl } from '../services/imagekit';
import { useStore } from '../context/StoreContext';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart, setDetailProduct, setQuickViewProduct, wishlistIds, toggleWishlist } =
    useStore();
  const off = discountPercent(product.price, product.compareAtPrice);
  const outOfStock = product.stock <= 0;
  const saved = wishlistIds.includes(product.id);

  return (
    <div className="group bg-white rounded-xl border border-[#E2E8F0] overflow-hidden hover:shadow-lg hover:border-[#0EA5E9]/60 transition-all duration-200 flex flex-col">
      {/* Image */}
      <div className="relative aspect-[4/5] bg-[#F1F5F9] overflow-hidden">
        <img
          src={resolveImageUrl(product.image, { width: 640, quality: 82 })}
          alt={product.name}
          loading="lazy"
          onClick={() => setDetailProduct(product)}
          className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-500 cursor-pointer"
        />

        {/* Top Badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 pointer-events-none">
          {off && (
            <span className="px-2 py-0.5 rounded bg-[#DC2626] text-white text-[11px] font-bold">
              -{off}%
            </span>
          )}
          {product.isNew && !off && (
            <span className="px-2 py-0.5 rounded bg-[#0284C7] text-white text-[10px] font-bold uppercase">
              New
            </span>
          )}
          {outOfStock && (
            <span className="px-2 py-0.5 rounded bg-slate-800 text-white text-[10px] font-bold uppercase">
              Sold Out
            </span>
          )}
        </div>

        {/* Wishlist Heart */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label="Save item"
          className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/95 shadow-sm flex items-center justify-center transition cursor-pointer ${
            saved ? 'text-[#DC2626]' : 'text-[#64748B] hover:text-[#DC2626]'
          }`}
        >
          <Heart className={`w-4 h-4 ${saved ? 'fill-[#DC2626]' : ''}`} />
        </button>

        {/* Quick View button */}
        <button
          type="button"
          onClick={() => setQuickViewProduct(product)}
          aria-label="Quick view"
          className="absolute bottom-2.5 right-2.5 w-8 h-8 rounded-full bg-white/95 hover:bg-[#0284C7] hover:text-white text-[#0F172A] shadow-sm flex items-center justify-center transition opacity-90 sm:opacity-0 sm:group-hover:opacity-100 cursor-pointer"
        >
          <Eye className="w-4 h-4" />
        </button>
      </div>

      {/* Info */}
      <div className="p-3 sm:p-3.5 flex flex-col flex-1">
        <div className="flex items-center justify-between gap-2 text-[10px] font-semibold uppercase text-[#64748B] mb-1">
          <span className="truncate">{product.category.replace('-', ' & ')}</span>
          <span className="inline-flex items-center gap-0.5 text-[#0F172A] shrink-0">
            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
            {product.rating.toFixed(1)}
          </span>
        </div>

        <h3
          onClick={() => setDetailProduct(product)}
          className="text-sm font-semibold text-[#0F172A] leading-snug line-clamp-2 hover:text-[#0284C7] transition cursor-pointer mb-2"
        >
          {product.name}
        </h3>

        {/* Pricing */}
        <div className="mt-auto space-y-2.5">
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="text-base font-extrabold text-[#0F172A]">
              {formatUGX(product.price)}
            </span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="text-xs text-[#94A3B8] line-through">
                {formatUGX(product.compareAtPrice)}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={outOfStock}
            onClick={() =>
              addToCart(
                product,
                product.sizes[0] || 'Free Size',
                product.colors[0]?.name || 'Standard'
              )
            }
            className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] disabled:bg-slate-300 text-white text-xs font-bold transition cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>{outOfStock ? 'Out of Stock' : 'Add to Cart'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
