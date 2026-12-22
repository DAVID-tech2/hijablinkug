import React from 'react';
import { X, Trash2, ShoppingBag, ArrowRight, Truck, MapPin } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatUGX } from '../lib/format';
import type { DeliveryMethod } from '../types';

export const CartDrawer: React.FC = () => {
  const {
    isCartOpen,
    setCartOpen,
    setCheckoutOpen,
    cart,
    updateCartQty,
    removeFromCart,
    deliveryMethod,
    setDeliveryMethod,
    settings,
    cartSubtotal,
    deliveryFee,
    cartTotal,
  } = useStore();

  if (!isCartOpen) return null;

  const deliveryOptions: { id: DeliveryMethod; label: string; sub: string; fee: number }[] = [
    {
      id: 'jinja_pickup',
      label: 'Jinja Town Pickup',
      sub: '65 Main Street (Opp. Nabirye City House)',
      fee: settings.deliveryFees.jinja_pickup,
    },
    {
      id: 'jinja_local',
      label: 'Jinja Local Delivery',
      sub: 'Same-day boda courier within Jinja',
      fee: settings.deliveryFees.jinja_local,
    },
    {
      id: 'kampala_upcountry',
      label: 'Kampala / Upcountry Courier',
      sub: 'Next-day parcel dispatch nationwide',
      fee: settings.deliveryFees.kampala_upcountry,
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#0F0F0F]/55 backdrop-blur-xs">
      <div className="w-full max-w-md bg-[#FAF9F6] h-full shadow-2xl flex flex-col animate-slide-in-right border-l border-[#EAE6DF]">
        {/* Header */}
        <div className="px-6 py-5 bg-white border-b border-[#EAE6DF] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#C9A227]" />
            <h2 className="font-display text-xl font-semibold text-[#0F0F0F]">Your Bag</h2>
            <span className="px-2 py-0.5 rounded-full bg-[#0F0F0F] text-[#E5B80B] text-[11px] font-bold">
              {cart.reduce((s, i) => s + i.quantity, 0)}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="Close bag"
            className="p-2 rounded-full hover:bg-[#FAF9F6] transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-6">
              <div className="w-16 h-16 rounded-full bg-white border border-[#EAE6DF] flex items-center justify-center mb-4">
                <ShoppingBag className="w-7 h-7 text-[#C9A227]" />
              </div>
              <h3 className="font-display text-lg font-medium mb-1">Your bag is empty</h3>
              <p className="text-sm text-[#7D766A] mb-5">
                Explore our abayas, hijabs, thobes, oud perfumes, and modest essentials.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCartOpen(false);
                  document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="px-6 py-2.5 rounded-full bg-[#0F0F0F] text-white text-xs font-semibold tracking-wider uppercase cursor-pointer"
              >
                Explore Collection
              </button>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.key}
                className="bg-white rounded-2xl p-3 border border-[#EAE6DF] flex gap-3.5 items-center"
              >
                <img
                  src={item.product.image}
                  alt={item.product.name}
                  className="w-20 h-24 rounded-xl object-cover bg-[#F3F0EA] shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <h4 className="font-display text-sm font-medium text-[#0F0F0F] line-clamp-1">
                    {item.product.name}
                  </h4>
                  <p className="text-[11px] text-[#7D766A] mt-0.5">
                    {item.size} • {item.color}
                  </p>
                  <div className="text-sm font-bold text-[#0F0F0F] mt-1">
                    {formatUGX(item.product.price * item.quantity)}
                  </div>
                  <div className="mt-2 flex items-center justify-between">
                    <div className="inline-flex items-center border border-[#EAE6DF] rounded-lg overflow-hidden">
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.key, -1)}
                        className="px-2.5 py-1 text-xs font-bold hover:bg-[#FAF9F6] cursor-pointer"
                      >
                        −
                      </button>
                      <span className="px-2.5 text-xs font-semibold">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.key, 1)}
                        className="px-2.5 py-1 text-xs font-bold hover:bg-[#FAF9F6] cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.key)}
                      className="p-1.5 text-[#9C9488] hover:text-red-600 transition cursor-pointer"
                      aria-label="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="p-5 bg-white border-t border-[#EAE6DF] space-y-4">
            {/* Delivery Selector */}
            <div className="space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6B645A] flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-[#C9A227]" /> Delivery / Pickup Option
              </div>
              <div className="space-y-1.5">
                {deliveryOptions.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setDeliveryMethod(opt.id)}
                    className={`w-full text-left px-3 py-2 rounded-xl border text-xs flex items-center justify-between gap-2 transition cursor-pointer ${
                      deliveryMethod === opt.id
                        ? 'border-[#C9A227] bg-[#C9A227]/10'
                        : 'border-[#EAE6DF] hover:border-[#C9A227]/50'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-[#0F0F0F] flex items-center gap-1">
                        {opt.id === 'jinja_pickup' && <MapPin className="w-3 h-3 text-[#C9A227]" />}
                        {opt.label}
                      </div>
                      <div className="text-[10px] text-[#7D766A] truncate">{opt.sub}</div>
                    </div>
                    <span className="font-bold text-[#0F0F0F] shrink-0">
                      {opt.fee === 0 ? 'FREE' : formatUGX(opt.fee)}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5 text-sm border-t border-[#F4F1EC] pt-3">
              <div className="flex justify-between text-[#6B645A]">
                <span>Subtotal</span>
                <span>{formatUGX(cartSubtotal)}</span>
              </div>
              <div className="flex justify-between text-[#6B645A]">
                <span>Delivery</span>
                <span>{deliveryFee === 0 ? 'FREE' : formatUGX(deliveryFee)}</span>
              </div>
              <div className="flex justify-between text-base font-bold text-[#0F0F0F] pt-1">
                <span>Total</span>
                <span>{formatUGX(cartTotal)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setCartOpen(false);
                setCheckoutOpen(true);
              }}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl bg-[#0F0F0F] hover:bg-[#C9A227] hover:text-[#0F0F0F] text-white text-sm font-semibold tracking-wide transition cursor-pointer"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
