import React, { useState, useEffect } from 'react';
import { X, ShoppingBag, MessageCircle, Check, Star, ShieldCheck, Truck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppLink, discountPercent, formatUGX } from '../lib/format';

export const ProductModal: React.FC = () => {
  const {
    quickViewProduct,
    setQuickViewProduct,
    detailProduct,
    setDetailProduct,
    addToCart,
    setCartOpen,
    settings,
  } = useStore();

  const product = detailProduct || quickViewProduct;
  const isFullDetail = Boolean(detailProduct);

  const [size, setSize] = useState('');
  const [color, setColor] = useState('');
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (product) {
      setSize(product.sizes[0] || 'Free Size');
      setColor(product.colors[0]?.name || 'Standard');
      setQty(1);
    }
  }, [product]);

  if (!product) return null;

  const close = () => {
    setQuickViewProduct(null);
    setDetailProduct(null);
  };

  const off = discountPercent(product.price, product.compareAtPrice);
  const outOfStock = product.stock <= 0;

  const waMessage = `Assalamu Alaikum ${settings.storeName}! I'd like to order:\n\n• *${product.name}*\n• Size: ${size}\n• Color: ${color}\n• Qty: ${qty}\n• Price: ${formatUGX(product.price * qty)}\n\nPlease confirm availability at 65 Main Street, Jinja.`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#0F0F0F]/65 backdrop-blur-sm"
      onClick={close}
    >
      <div
        className={`relative w-full ${
          isFullDetail ? 'max-w-5xl' : 'max-w-3xl'
        } max-h-[92vh] overflow-y-auto bg-white rounded-3xl border border-[#EAE6DF] shadow-2xl grid grid-cols-1 md:grid-cols-2 animate-fade-up`}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={close}
          aria-label="Close"
          className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-white/90 hover:bg-[#0F0F0F] hover:text-white border border-[#EAE6DF] flex items-center justify-center transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Image */}
        <div className="relative bg-[#F3F0EA] min-h-[300px] md:min-h-[480px]">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover object-center md:rounded-l-3xl"
          />
          {off && (
            <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#E5B80B] text-[#0F0F0F] text-xs font-bold uppercase tracking-wider">
              {off}% OFF
            </span>
          )}
        </div>

        {/* Details */}
        <div className="p-6 sm:p-8 flex flex-col">
          <div className="flex items-center justify-between gap-2 text-xs text-[#7D766A] mb-2">
            <span className="uppercase tracking-[0.2em] font-semibold text-[#C9A227]">
              {product.category.replace('-', ' & ')}
            </span>
            <span className="inline-flex items-center gap-1 text-[#0F0F0F] font-medium">
              <Star className="w-3.5 h-3.5 fill-[#E5B80B] text-[#E5B80B]" />
              {product.rating} ({product.reviewsCount} reviews)
            </span>
          </div>

          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0F0F0F] leading-tight mb-3">
            {product.name}
          </h2>

          <div className="flex items-baseline gap-3 mb-4">
            <span className="text-2xl font-bold text-[#0F0F0F]">
              {formatUGX(product.price)}
            </span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="text-sm text-[#9C9488] line-through">
                {formatUGX(product.compareAtPrice)}
              </span>
            )}
            <span
              className={`ml-auto px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                outOfStock
                  ? 'bg-red-50 text-red-700'
                  : product.stock <= 4
                  ? 'bg-amber-50 text-amber-800'
                  : 'bg-emerald-50 text-emerald-700'
              }`}
            >
              {outOfStock ? 'Out of Stock' : product.stock <= 4 ? `Low Stock (${product.stock})` : 'In Stock'}
            </span>
          </div>

          <p className="text-sm text-[#57524A] leading-relaxed mb-5">{product.description}</p>

          {product.fabricOrNotes && (
            <div className="mb-5 px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-[#EAE6DF] text-xs text-[#4B453E]">
              <span className="font-semibold text-[#0F0F0F]">Material & Care: </span>
              {product.fabricOrNotes}
            </div>
          )}

          {/* Color */}
          {product.colors.length > 0 && (
            <div className="mb-5">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#6B645A] mb-2">
                Color: <span className="text-[#0F0F0F]">{color}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((c) => {
                  const selected = color === c.name;
                  return (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => setColor(c.name)}
                      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium transition cursor-pointer ${
                        selected
                          ? 'border-[#0F0F0F] bg-[#0F0F0F] text-white'
                          : 'border-[#EAE6DF] bg-white text-[#0F0F0F] hover:border-[#C9A227]'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-white/60"
                        style={{ backgroundColor: c.hex }}
                      />
                      {c.name}
                      {selected && <Check className="w-3 h-3 text-[#E5B80B]" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Size */}
          <div className="mb-6">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#6B645A] mb-2">
              Size: <span className="text-[#0F0F0F]">{size}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSize(s)}
                  className={`px-3.5 py-2 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                    size === s
                      ? 'border-[#C9A227] bg-[#C9A227]/15 text-[#0F0F0F]'
                      : 'border-[#EAE6DF] bg-white text-[#4B453E] hover:border-[#0F0F0F]'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Qty + Actions */}
          <div className="mt-auto space-y-3">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center border border-[#EAE6DF] rounded-xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="px-3.5 py-2.5 text-sm font-bold hover:bg-[#FAF9F6] cursor-pointer"
                >
                  −
                </button>
                <span className="px-4 text-sm font-semibold">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(product.stock || 99, q + 1))}
                  className="px-3.5 py-2.5 text-sm font-bold hover:bg-[#FAF9F6] cursor-pointer"
                >
                  +
                </button>
              </div>
              <button
                type="button"
                disabled={outOfStock}
                onClick={() => {
                  addToCart(product, size, color, qty);
                  close();
                  setCartOpen(true);
                }}
                className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-[#0F0F0F] hover:bg-[#C9A227] hover:text-[#0F0F0F] disabled:opacity-50 text-white text-sm font-semibold transition cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                {outOfStock ? 'Sold Out' : `Add to Bag • ${formatUGX(product.price * qty)}`}
              </button>
            </div>

            <a
              href={buildWhatsAppLink(settings.whatsappNumber, waMessage)}
              target="_blank"
              rel="noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-[#25D366] hover:bg-[#1FB859] text-white text-sm font-semibold transition shadow-sm"
            >
              <MessageCircle className="w-4 h-4" />
              Order Directly on WhatsApp
            </a>

            <div className="pt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#7D766A]">
              <span className="inline-flex items-center gap-1">
                <Truck className="w-3.5 h-3.5 text-[#C9A227]" /> Same-day Jinja delivery & pickup
              </span>
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-[#C9A227]" /> Authentic Boutique Quality
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
