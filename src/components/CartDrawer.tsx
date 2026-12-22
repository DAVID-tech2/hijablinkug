import React from 'react';
import { X, Trash2, ShoppingBag, ArrowRight, PhoneCall, MapPin } from 'lucide-react';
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
    cartSubtotal,
  } = useStore();

  if (!isCartOpen) return null;

  const deliveryOptions: { id: DeliveryMethod; label: string; sub: string }[] = [
    {
      id: 'jinja_pickup',
      label: 'Pickup at Jinja Shop (Free)',
      sub: '65 Main Street, Opposite Nabirye City House',
    },
    {
      id: 'jinja_local',
      label: 'Jinja Local Delivery',
      sub: 'Fee agreed with our team after order',
    },
    {
      id: 'kampala_upcountry',
      label: 'Kampala / Upcountry Courier',
      sub: 'Fee agreed with our team after order',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#0F172A]/50 backdrop-blur-xs">
      <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-slide-in-right">
        {/* Header */}
        <div className="px-5 py-4 bg-[#0284C7] text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5" />
            <h2 className="text-lg font-bold">Shopping Cart</h2>
            <span className="px-2 py-0.5 rounded-full bg-[#DC2626] text-white text-[11px] font-bold">
              {cart.reduce((s, i) => s + i.quantity, 0)}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="Close cart"
            className="p-1.5 rounded-full hover:bg-white/20 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-[#F4F7FA]">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-6">
              <div className="w-16 h-16 rounded-full bg-white border border-[#E2E8F0] flex items-center justify-center mb-4">
                <ShoppingBag className="w-7 h-7 text-[#0284C7]" />
              </div>
              <h3 className="text-lg font-bold text-[#0F172A] mb-1">Your cart is empty</h3>
              <p className="text-sm text-[#64748B] mb-5">
                Browse our abayas, hijabs, thobes, perfumes, and boutique essentials.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCartOpen(false);
                  document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="px-6 py-2.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold uppercase cursor-pointer"
              >
                Start Shopping
              </button>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.key}
                className="bg-white rounded-xl p-3 border border-[#E2E8F0] flex gap-3 items-center"
              >
                <img
                  src={item.product.image}
                  alt={item.product.name}
                  className="w-18 h-22 rounded-lg object-cover object-top bg-[#F1F5F9] shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-semibold text-[#0F172A] line-clamp-1">
                    {item.product.name}
                  </h4>
                  <p className="text-[11px] text-[#64748B] mt-0.5">
                    {item.size} • {item.color}
                  </p>
                  <div className="text-sm font-extrabold text-[#0F172A] mt-1">
                    {formatUGX(item.product.price * item.quantity)}
                  </div>
                  <div className="mt-2 flex items-center justify-between">
                    <div className="inline-flex items-center border border-[#CBD5E1] rounded-lg overflow-hidden">
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.key, -1)}
                        className="px-2.5 py-1 text-xs font-bold hover:bg-[#F1F5F9] cursor-pointer"
                      >
                        −
                      </button>
                      <span className="px-2.5 text-xs font-semibold">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.key, 1)}
                        className="px-2.5 py-1 text-xs font-bold hover:bg-[#F1F5F9] cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.key)}
                      className="p-1.5 text-[#94A3B8] hover:text-[#DC2626] transition cursor-pointer"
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
          <div className="p-4 bg-white border-t border-[#E2E8F0] space-y-3.5">
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#475569]">
                Preferred Handover Method
              </div>
              {deliveryOptions.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setDeliveryMethod(opt.id)}
                  className={`w-full text-left px-3 py-2 rounded-lg border text-xs flex items-center justify-between gap-2 transition cursor-pointer ${
                    deliveryMethod === opt.id
                      ? 'border-[#0284C7] bg-sky-50'
                      : 'border-[#E2E8F0] hover:border-[#0EA5E9]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-[#0F172A] flex items-center gap-1">
                      {opt.id === 'jinja_pickup' && <MapPin className="w-3 h-3 text-[#0284C7]" />}
                      {opt.label}
                    </div>
                    <div className="text-[10px] text-[#64748B] truncate">{opt.sub}</div>
                  </div>
                </button>
              ))}
            </div>

            <div className="p-2.5 rounded-lg bg-sky-50 border border-sky-200 text-[11px] text-[#0369A1] flex items-start gap-2">
              <PhoneCall className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                <strong>Delivery fee not included at checkout.</strong> Our support team will call or WhatsApp you after ordering to agree on the delivery fee.
              </span>
            </div>

            <div className="flex justify-between items-baseline pt-1 border-t border-[#E2E8F0]">
              <span className="text-sm font-semibold text-[#475569]">Items Subtotal</span>
              <span className="text-lg font-extrabold text-[#0F172A]">
                {formatUGX(cartSubtotal)}
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                setCartOpen(false);
                setCheckoutOpen(true);
              }}
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] text-white text-sm font-bold transition cursor-pointer"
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
