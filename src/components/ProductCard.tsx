import React from 'react';
import { Eye, ShoppingBag, Star } from 'lucide-react';
import type { Product } from '../types';
import { discountPercent, formatUGX } from '../lib/format';
import { resolveImageUrl } from '../services/imagekit';
import { useStore } from '../context/StoreContext';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart, setDetailProduct, setQuickViewProduct } = useStore();
  const off = discountPercent(product.price, product.compareAtPrice);
  const outOfStock = product.stock <= 0;

  return (
    <div className="group bg-white rounded-2xl border border-[#EAE6DF] overflow-hidden hover:border-[#C9A227]/60 hover:shadow-[0_12px_32px_-12px_rgba(15,15,15,0.12)] transition-all duration-300 flex flex-col">
      {/* Image */}
      <div className="relative aspect-[4/5] bg-[#F3F0EA] overflow-hidden">
        <img
          src={resolveImageUrl(product.image, { width: 640, quality: 82 })}
          alt={product.name}
          loading="lazy"
          onClick={() => setDetailProduct(product)}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 cursor-pointer"
        />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none">
          {off && (
            <span className="px-2.5 py-1 rounded-full bg-[#E5B80B] text-[#0F0F0F] text-[10px] font-bold tracking-wider uppercase shadow-sm">
              -{off}% OFF
            </span>
          )}
          {product.isNew && !off && (
            <span className="px-2.5 py-1 rounded-full bg-[#0F0F0F] text-[#D4AF37] text-[10px] font-semibold tracking-wider uppercase">
              New
            </span>
          )}
          {outOfStock ? (
            <span className="px-2.5 py-1 rounded-full bg-red-600 text-white text-[10px] font-semibold uppercase">
              Sold Out
            </span>
          ) : product.stock <= 4 ? (
            <span className="px-2.5 py-1 rounded-full bg-white/95 text-amber-700 border border-amber-200 text-[10px] font-semibold">
              Low Stock ({product.stock})
            </span>
          ) : null}
        </div>

        {/* Hover Actions */}
        <div className="absolute inset-x-3 bottom-3 flex items-center gap-2 opacity-100 sm:opacity-0 sm:translate-y-2 sm:group-hover:opacity-100 sm:group-hover:translate-y-0 transition-all duration-300">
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
            className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#0F0F0F]/95 hover:bg-[#C9A227] hover:text-[#0F0F0F] disabled:opacity-50 text-white text-xs font-semibold backdrop-blur-sm transition cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>{outOfStock ? 'Unavailable' : 'Add to Bag'}</span>
          </button>
          <button
            type="button"
            onClick={() => setQuickViewProduct(product)}
            aria-label="Quick view"
            className="p-2.5 rounded-xl bg-white/95 hover:bg-white text-[#0F0F0F] shadow-sm transition cursor-pointer"
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Info */}
      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-center justify-between gap-2 text-[11px] text-[#7D766A] mb-1">
          <span className="uppercase tracking-[0.14em]">{product.category.replace('-', ' & ')}</span>
          <span className="inline-flex items-center gap-0.5 text-[#0F0F0F] font-medium">
            <Star className="w-3 h-3 fill-[#E5B80B] text-[#E5B80B]" />
            {product.rating.toFixed(1)}
          </span>
        </div>

        <h3
          onClick={() => setDetailProduct(product)}
          className="font-display text-sm sm:text-base font-medium text-[#0F0F0F] leading-snug line-clamp-2 hover:text-[#C9A227] transition cursor-pointer mb-2"
        >
          {product.name}
        </h3>

        {/* Color Swatches */}
        {product.colors.length > 0 && (
          <div className="flex items-center gap-1.5 mb-3">
            {product.colors.slice(0, 4).map((c) => (
              <span
                key={c.name}
                title={c.name}
                className="w-3.5 h-3.5 rounded-full border border-[#D4CEC3] shadow-inner"
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>
        )}

        {/* Pricing */}
        <div className="mt-auto pt-2 border-t border-[#F4F1EC] flex items-baseline gap-2 flex-wrap">
          <span className="text-sm sm:text-base font-bold text-[#0F0F0F]">
            {formatUGX(product.price)}
          </span>
          {product.compareAtPrice && product.compareAtPrice > product.price && (
            <span className="text-xs text-[#9C9488] line-through">
              {formatUGX(product.compareAtPrice)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
