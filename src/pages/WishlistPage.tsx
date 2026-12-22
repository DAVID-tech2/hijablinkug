import React from 'react';
import { Heart, ShoppingBag, Trash2, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatUGX } from '../lib/format';

export const WishlistPage: React.FC = () => {
  const {
    wishlistIds,
    toggleWishlist,
    products,
    addToCart,
    setCartOpen,
    setDetailProduct,
    navigate,
    showToast,
  } = useStore();

  const savedProducts = products.filter((p) => wishlistIds.includes(p.id));

  const moveAllToCart = () => {
    savedProducts.forEach((p) => {
      addToCart(p, p.sizes[0] || 'Free Size', p.colors[0]?.name || 'Standard');
    });
    showToast(`Added ${savedProducts.length} favorite item(s) to cart!`, 'success');
    setCartOpen(true);
  };

  const clearAll = () => {
    savedProducts.forEach((p) => toggleWishlist(p.id));
  };

  return (
    <main className="min-h-screen bg-[#F4F7FA] py-8 sm:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Header */}
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-red-50 text-[#DC2626] flex items-center justify-center shrink-0">
              <Heart className="w-6 h-6 fill-[#DC2626]" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">My Wishlist</h1>
              <p className="text-xs sm:text-sm text-[#64748B]">
                {savedProducts.length} saved item(s)
              </p>
            </div>
          </div>

          {savedProducts.length > 0 && (
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={moveAllToCart}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs sm:text-sm font-bold cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                Move All to Cart
              </button>
              <button
                type="button"
                onClick={clearAll}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#CBD5E1] hover:border-[#DC2626] hover:text-[#DC2626] text-xs sm:text-sm font-semibold text-[#475569] cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                Clear All
              </button>
            </div>
          )}
        </div>

        {/* Grid or Empty State */}
        {savedProducts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-14 text-center space-y-4">
            <div className="w-16 h-16 mx-auto rounded-full bg-red-50 text-[#DC2626] flex items-center justify-center">
              <Heart className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-[#0F172A]">Your wishlist is empty</h2>
              <p className="text-sm text-[#64748B] mt-1">
                Tap the heart icon on any abaya, hijab, shoe, bag, or perfume to save it here.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('shop')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-bold cursor-pointer"
            >
              Browse Shop <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {savedProducts.map((product) => (
              <div
                key={product.id}
                className="group bg-white rounded-xl border border-[#E2E8F0] overflow-hidden hover:border-[#0284C7] hover:shadow-md transition flex flex-col"
              >
                <div className="relative aspect-[4/5] bg-[#F1F5F9] overflow-hidden">
                  <img
                    src={product.image}
                    alt={product.name}
                    onClick={() => setDetailProduct(product)}
                    className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-500 cursor-pointer"
                  />
                  <button
                    type="button"
                    onClick={() => toggleWishlist(product.id)}
                    aria-label="Remove from wishlist"
                    className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white shadow-sm text-[#DC2626] flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="p-3.5 flex flex-col flex-1 gap-2">
                  <div className="text-[10px] font-bold uppercase text-[#64748B]">
                    {product.category}
                  </div>
                  <h3
                    onClick={() => setDetailProduct(product)}
                    className="text-sm font-semibold text-[#0F172A] line-clamp-2 hover:text-[#0284C7] cursor-pointer"
                  >
                    {product.name}
                  </h3>
                  <div className="text-base font-extrabold text-[#DC2626] mt-auto">
                    {formatUGX(product.price)}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      addToCart(
                        product,
                        product.sizes[0] || 'Free Size',
                        product.colors[0]?.name || 'Standard'
                      );
                      setCartOpen(true);
                    }}
                    className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold cursor-pointer"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    Move to Cart
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
};
