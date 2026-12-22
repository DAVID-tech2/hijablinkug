import React, { useState } from 'react';
import { X, CheckCircle2, Smartphone, Truck, MessageCircle, ShieldCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppLink, formatUGX, generateOrderId } from '../lib/format';
import type { Order, PaymentMethod } from '../types';

export const CheckoutModal: React.FC = () => {
  const {
    isCheckoutOpen,
    setCheckoutOpen,
    cart,
    deliveryMethod,
    deliveryFee,
    cartSubtotal,
    cartTotal,
    settings,
    placeOrder,
  } = useStore();

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('mtn_momo');
  const [transactionId, setTransactionId] = useState('');
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!isCheckoutOpen) return null;

  const close = () => {
    setCheckoutOpen(false);
    setError('');
    setTimeout(() => setConfirmedOrder(null), 300);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!customerName.trim() || !phone.trim() || (deliveryMethod !== 'jinja_pickup' && !address.trim())) {
      setError('Please fill in your name, phone number, and delivery address/landmark.');
      return;
    }
    if ((paymentMethod === 'mtn_momo' || paymentMethod === 'airtel_money') && !transactionId.trim()) {
      setError('Please enter your Mobile Money Transaction ID so we can verify your payment.');
      return;
    }
    setSubmitting(true);
    const order: Order = {
      id: generateOrderId(),
      createdAt: new Date().toISOString(),
      customerName: customerName.trim(),
      phone: phone.trim(),
      address:
        deliveryMethod === 'jinja_pickup'
          ? `In-Store Pickup — ${settings.address}`
          : address.trim(),
      notes: notes.trim() || undefined,
      deliveryMethod,
      deliveryFee,
      paymentMethod,
      transactionId: paymentMethod === 'pay_on_delivery' ? undefined : transactionId.trim(),
      items: cart.map((i) => ({
        productId: i.product.id,
        name: i.product.name,
        image: i.product.image,
        price: i.product.price,
        size: i.size,
        color: i.color,
        quantity: i.quantity,
      })),
      subtotal: cartSubtotal,
      total: cartTotal,
      status: 'pending',
    };
    await placeOrder(order);
    setConfirmedOrder(order);
    setSubmitting(false);
  };

  const buildReceiptMessage = (order: Order) => {
    const lines = order.items
      .map(
        (i) =>
          `• ${i.quantity}x ${i.name} (${i.size}, ${i.color}) — ${formatUGX(i.price * i.quantity)}`
      )
      .join('\n');
    const payLabel =
      order.paymentMethod === 'mtn_momo'
        ? `MTN MoMo (TxID: ${order.transactionId})`
        : order.paymentMethod === 'airtel_money'
        ? `Airtel Money (TxID: ${order.transactionId})`
        : 'Pay on Delivery / In-Store Pickup';
    return `Assalamu Alaikum *${settings.storeName}*! 🛍️\n\n*NEW ORDER RECEIPT*\nOrder ID: *${order.id}*\nCustomer: ${order.customerName}\nPhone: ${order.phone}\nDelivery: ${order.address}\nPayment: ${payLabel}\n\n*Items:*\n${lines}\n\nSubtotal: ${formatUGX(order.subtotal)}\nDelivery: ${order.deliveryFee === 0 ? 'FREE' : formatUGX(order.deliveryFee)}\n*TOTAL: ${formatUGX(order.total)}*${order.notes ? `\nNotes: ${order.notes}` : ''}`;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#0F0F0F]/70 backdrop-blur-sm"
      onClick={close}
    >
      <div
        className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto bg-white rounded-3xl border border-[#EAE6DF] shadow-2xl p-6 sm:p-8 animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={close}
          aria-label="Close checkout"
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#FAF9F6] hover:bg-[#0F0F0F] hover:text-white flex items-center justify-center transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {confirmedOrder ? (
          <div className="text-center py-6 space-y-5">
            <div className="w-16 h-16 mx-auto rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center">
              <CheckCircle2 className="w-9 h-9 text-emerald-600" />
            </div>
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C9A227]">
                JazakAllah Khair for Shopping With Us
              </span>
              <h2 className="font-display text-3xl font-semibold text-[#0F0F0F] mt-1">
                Order Confirmed!
              </h2>
              <p className="text-sm text-[#6B645A] mt-2">
                Order ID: <strong className="text-[#0F0F0F]">{confirmedOrder.id}</strong>
              </p>
            </div>

            <div className="max-w-md mx-auto bg-[#FAF9F6] rounded-2xl border border-[#EAE6DF] p-4 text-left text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-[#6B645A]">Customer</span>
                <span className="font-semibold">{confirmedOrder.customerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B645A]">Delivery</span>
                <span className="font-semibold text-right max-w-[60%]">{confirmedOrder.address}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B645A]">Payment</span>
                <span className="font-semibold uppercase">
                  {confirmedOrder.paymentMethod.replace('_', ' ')}
                  {confirmedOrder.transactionId ? ` (${confirmedOrder.transactionId})` : ''}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#EAE6DF] text-sm font-bold">
                <span>Total Amount</span>
                <span>{formatUGX(confirmedOrder.total)}</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
              <a
                href={buildWhatsAppLink(
                  settings.whatsappNumber,
                  buildReceiptMessage(confirmedOrder)
                )}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#25D366] hover:bg-[#1FB859] text-white text-sm font-semibold shadow-sm transition"
              >
                <MessageCircle className="w-5 h-5" />
                Send Order Receipt via WhatsApp ({settings.displayPhone})
              </a>
              <button
                type="button"
                onClick={close}
                className="px-6 py-3.5 rounded-xl border border-[#EAE6DF] hover:border-[#0F0F0F] text-sm font-semibold cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C9A227]">
                Localized Uganda Checkout
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0F0F0F]">
                Complete Your Order
              </h2>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#4B453E] mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Amina Nabirye"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAE6DF] focus:border-[#C9A227] focus:outline-none text-sm bg-[#FAF9F6]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#4B453E] mb-1">
                  Phone / WhatsApp Number *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. 0705 566 928"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAE6DF] focus:border-[#C9A227] focus:outline-none text-sm bg-[#FAF9F6]"
                />
              </div>
            </div>

            {deliveryMethod !== 'jinja_pickup' && (
              <div>
                <label className="block text-xs font-semibold text-[#4B453E] mb-1">
                  Delivery Address / Hostel / Landmark *
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="e.g. Mpumudde Estate, near Jinja SSS"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAE6DF] focus:border-[#C9A227] focus:outline-none text-sm bg-[#FAF9F6]"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#4B453E] mb-1">
                Order Notes (Optional)
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Preferred delivery time, gift note, matching hijab pins..."
                className="w-full px-3.5 py-2 rounded-xl border border-[#EAE6DF] focus:border-[#C9A227] focus:outline-none text-sm bg-[#FAF9F6]"
              />
            </div>

            {/* Payment Methods */}
            <div className="space-y-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#6B645A]">
                Select Payment Method
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('mtn_momo')}
                  className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                    paymentMethod === 'mtn_momo'
                      ? 'border-[#E5B80B] bg-[#FFCC00]/15 ring-1 ring-[#E5B80B]'
                      : 'border-[#EAE6DF] hover:border-[#C9A227]'
                  }`}
                >
                  <Smartphone className="w-4 h-4 text-[#B8911F] mb-1" />
                  <div className="text-xs font-bold text-[#0F0F0F]">MTN MoMo</div>
                  <div className="text-[10px] text-[#6B645A]">Dial *165*3#</div>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('airtel_money')}
                  className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                    paymentMethod === 'airtel_money'
                      ? 'border-red-500 bg-red-50 ring-1 ring-red-400'
                      : 'border-[#EAE6DF] hover:border-red-300'
                  }`}
                >
                  <Smartphone className="w-4 h-4 text-red-600 mb-1" />
                  <div className="text-xs font-bold text-[#0F0F0F]">Airtel Money</div>
                  <div className="text-[10px] text-[#6B645A]">Dial *185*9#</div>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('pay_on_delivery')}
                  className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                    paymentMethod === 'pay_on_delivery'
                      ? 'border-[#0F0F0F] bg-[#0F0F0F] text-white'
                      : 'border-[#EAE6DF] hover:border-[#0F0F0F]'
                  }`}
                >
                  <Truck className="w-4 h-4 text-[#C9A227] mb-1" />
                  <div className="text-xs font-bold">Pay on Delivery</div>
                  <div
                    className={`text-[10px] ${
                      paymentMethod === 'pay_on_delivery' ? 'text-white/75' : 'text-[#6B645A]'
                    }`}
                  >
                    Or Shop 65 Pickup
                  </div>
                </button>
              </div>

              {(paymentMethod === 'mtn_momo' || paymentMethod === 'airtel_money') && (
                <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-[#EAE6DF] space-y-3">
                  <div className="text-xs leading-relaxed text-[#3F3A33]">
                    {paymentMethod === 'mtn_momo' ? (
                      <>
                        Dial <strong>*165*3#</strong> → Enter Merchant Code{' '}
                        <strong className="text-[#0F0F0F] bg-[#E5B80B]/25 px-1.5 py-0.5 rounded">
                          {settings.mtnMomoCode}
                        </strong>{' '}
                        ({settings.mtnMomoName}) → Amount <strong>{formatUGX(cartTotal)}</strong>.
                      </>
                    ) : (
                      <>
                        Dial <strong>*185*9#</strong> → Enter Merchant Code{' '}
                        <strong className="text-[#0F0F0F] bg-red-100 px-1.5 py-0.5 rounded">
                          {settings.airtelMoneyCode}
                        </strong>{' '}
                        ({settings.airtelMoneyName}) → Amount <strong>{formatUGX(cartTotal)}</strong>.
                      </>
                    )}
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[#4B453E] mb-1">
                      Paste Transaction ID / Reference *
                    </label>
                    <input
                      type="text"
                      required
                      value={transactionId}
                      onChange={(e) => setTransactionId(e.target.value)}
                      placeholder="e.g. MTN26122284192A"
                      className="w-full px-3 py-2 rounded-xl border border-[#EAE6DF] bg-white text-sm focus:border-[#C9A227] focus:outline-none"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Summary */}
            <div className="flex items-center justify-between pt-3 border-t border-[#EAE6DF]">
              <div>
                <div className="text-xs text-[#6B645A]">Total Payable ({cart.length} items)</div>
                <div className="text-xl font-bold text-[#0F0F0F]">{formatUGX(cartTotal)}</div>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-[#0F0F0F] hover:bg-[#C9A227] hover:text-[#0F0F0F] text-white text-sm font-semibold transition cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 text-[#E5B80B]" />
                {submitting ? 'Placing Order...' : 'Confirm Order'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
