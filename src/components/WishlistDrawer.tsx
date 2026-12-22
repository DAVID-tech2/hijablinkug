import React from 'react';
import { X, Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatUGX } from '../lib/format';

export const WishlistDrawer: React.FC = () => {
  const {
    isWishlistOpen,
    setWishlistOpen,
    wishlistIds,
    toggleWishlist,
    products,
    addToCart,
    setDetailProduct,
    setCartOpen,
  } = useStore();

  if (!isWishlistOpen) return null;

  const savedProducts = products.filter((p) => wishlistIds.includes(p.id));

  return (
    <div
      className="fixed inset-0 z-[70] flex justify-end bg-[#0F172A]/55 backdrop-blur-xs"
      onClick={() => setWishlistOpen(false)}
    >
      <div
        className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-slide-in-right"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 bg-[#DC2626] text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Heart className="w-5 h-5 fill-white" />
            <h2 className="text-lg font-bold">Saved Items</h2>
            <span className="px-2 py-0.5 rounded-full bg-white text-[#DC2626] text-[11px] font-bold">
              {savedProducts.length}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setWishlistOpen(false)}
            aria-label="Close wishlist"
            className="p-1.5 rounded-full hover:bg-white/20 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-[#F4F7FA]">
          {savedProducts.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-6">
              <div className="w-16 h-16 rounded-full bg-white border border-[#E2E8F0] flex items-center justify-center mb-4">
                <Heart className="w-7 h-7 text-[#DC2626]" />
              </div>
              <h3 className="text-lg font-bold text-[#0F172A] mb-1">No saved items yet</h3>
              <p className="text-sm text-[#64748B] mb-5">
                Tap the heart icon on any product to save it here for later.
              </p>
              <button
                type="button"
                onClick={() => {
                  setWishlistOpen(false);
                  document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="px-6 py-2.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold uppercase cursor-pointer"
              >
                Browse Products
              </button>
            </div>
          ) : (
            savedProducts.map((product) => (
              <div
                key={product.id}
                className="bg-white rounded-xl p-3 border border-[#E2E8F0] flex gap-3 items-center"
              >
                <img
                  src={product.image}
                  alt={product.name}
                  onClick={() => {
                    setWishlistOpen(false);
                    setDetailProduct(product);
                  }}
                  className="w-18 h-22 rounded-lg object-cover object-top bg-[#F1F5F9] shrink-0 cursor-pointer"
                />
                <div className="flex-1 min-w-0">
                  <button
                    type="button"
                    onClick={() => {
                      setWishlistOpen(false);
                      setDetailProduct(product);
                    }}
                    className="text-left text-sm font-semibold text-[#0F172A] hover:text-[#0284C7] line-clamp-1 cursor-pointer"
                  >
                    {product.name}
                  </button>
                  <div className="text-sm font-extrabold text-[#DC2626] mt-0.5">
                    {formatUGX(product.price)}
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        addToCart(
                          product,
                          product.sizes[0] || 'Free Size',
                          product.colors[0]?.name || 'Standard'
                        );
                        setWishlistOpen(false);
                        setCartOpen(true);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-[11px] font-bold cursor-pointer"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      Move to Cart
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleWishlist(product.id)}
                      aria-label="Remove from saved"
                      className="p-1.5 rounded-lg border border-[#E2E8F0] text-[#94A3B8] hover:text-[#DC2626] hover:border-[#DC2626] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
