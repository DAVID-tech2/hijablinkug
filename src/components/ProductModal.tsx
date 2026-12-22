import React, { useState, useEffect } from 'react';
import { X, ShoppingBag, MessageCircle, Check, Star, PhoneCall, ShieldCheck } from 'lucide-react';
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

  const waMessage = `Assalamu Alaikum ${settings.storeName}! I'd like to order:\n\n• *${product.name}*\n• Size: ${size}\n• Color: ${color}\n• Qty: ${qty}\n• Price: ${formatUGX(product.price * qty)}\n\nPlease confirm availability.`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#0F172A]/60 backdrop-blur-xs"
      onClick={close}
    >
      <div
        className={`relative w-full ${
          isFullDetail ? 'max-w-5xl' : 'max-w-3xl'
        } max-h-[92vh] overflow-y-auto bg-white rounded-2xl border border-[#E2E8F0] shadow-2xl grid grid-cols-1 md:grid-cols-2 animate-fade-up`}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={close}
          aria-label="Close"
          className="absolute top-3.5 right-3.5 z-10 w-9 h-9 rounded-full bg-white hover:bg-[#0F172A] hover:text-white border border-[#E2E8F0] flex items-center justify-center transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Image */}
        <div className="relative bg-[#F1F5F9] min-h-[300px] md:min-h-[480px]">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover object-top md:rounded-l-2xl"
          />
          {off && (
            <span className="absolute top-3.5 left-3.5 px-2.5 py-1 rounded bg-[#DC2626] text-white text-xs font-bold">
              -{off}% OFF
            </span>
          )}
        </div>

        {/* Details */}
        <div className="p-5 sm:p-7 flex flex-col">
          <div className="flex items-center justify-between gap-2 text-xs text-[#64748B] mb-1.5">
            <span className="uppercase font-bold text-[#0284C7]">
              {product.category.replace('-', ' & ')}
            </span>
            <span className="inline-flex items-center gap-1 text-[#0F172A] font-semibold">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              {product.rating} ({product.reviewsCount})
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] leading-snug mb-3">
            {product.name}
          </h2>

          <div className="flex items-baseline gap-2.5 mb-4 flex-wrap">
            <span className="text-2xl font-extrabold text-[#0F172A]">
              {formatUGX(product.price)}
            </span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="text-sm text-[#94A3B8] line-through">
                {formatUGX(product.compareAtPrice)}
              </span>
            )}
            <span
              className={`ml-auto px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                outOfStock
                  ? 'bg-red-50 text-[#DC2626]'
                  : product.stock <= 4
                  ? 'bg-amber-50 text-amber-800'
                  : 'bg-emerald-50 text-emerald-700'
              }`}
            >
              {outOfStock ? 'Sold Out' : product.stock <= 4 ? `Only ${product.stock} left` : 'In Stock'}
            </span>
          </div>

          <p className="text-sm text-[#475569] leading-relaxed mb-4">{product.description}</p>

          {product.fabricOrNotes && (
            <div className="mb-4 px-3 py-2 rounded-lg bg-[#F4F7FA] border border-[#E2E8F0] text-xs text-[#334155]">
              <strong>Material:</strong> {product.fabricOrNotes}
            </div>
          )}

          {/* Colors */}
          {product.colors.length > 0 && (
            <div className="mb-4">
              <div className="text-xs font-bold uppercase text-[#64748B] mb-2">
                Color: <span className="text-[#0F172A]">{color}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((c) => {
                  const selected = color === c.name;
                  return (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => setColor(c.name)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition cursor-pointer ${
                        selected
                          ? 'border-[#0284C7] bg-sky-50 text-[#0284C7]'
                          : 'border-[#E2E8F0] text-[#334155] hover:border-[#0EA5E9]'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-slate-300"
                        style={{ backgroundColor: c.hex }}
                      />
                      {c.name}
                      {selected && <Check className="w-3 h-3" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Sizes */}
          <div className="mb-5">
            <div className="text-xs font-bold uppercase text-[#64748B] mb-2">
              Size: <span className="text-[#0F172A]">{size}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSize(s)}
                  className={`px-3.5 py-2 rounded-lg border text-xs font-bold transition cursor-pointer ${
                    size === s
                      ? 'border-[#0284C7] bg-[#0284C7] text-white'
                      : 'border-[#E2E8F0] text-[#334155] hover:border-[#0284C7]'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-auto space-y-2.5">
            <div className="flex items-center gap-2.5">
              <div className="inline-flex items-center border border-[#CBD5E1] rounded-lg overflow-hidden">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="px-3 py-2.5 text-sm font-bold hover:bg-[#F1F5F9] cursor-pointer"
                >
                  −
                </button>
                <span className="px-3.5 text-sm font-semibold">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(product.stock || 99, q + 1))}
                  className="px-3 py-2.5 text-sm font-bold hover:bg-[#F1F5F9] cursor-pointer"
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
                className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] disabled:bg-slate-300 text-white text-sm font-bold transition cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                {outOfStock ? 'Sold Out' : `Add to Cart • ${formatUGX(product.price * qty)}`}
              </button>
            </div>

            <a
              href={buildWhatsAppLink(settings.whatsappNumber, waMessage)}
              target="_blank"
              rel="noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#25D366] hover:bg-[#1FB859] text-white text-sm font-bold transition"
            >
              <MessageCircle className="w-4 h-4" />
              Order Directly on WhatsApp
            </a>

            <div className="pt-1 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#64748B]">
              <span className="inline-flex items-center gap-1">
                <PhoneCall className="w-3.5 h-3.5 text-[#0284C7]" /> Delivery fee agreed after ordering
              </span>
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-[#0284C7]" /> Original boutique quality
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
