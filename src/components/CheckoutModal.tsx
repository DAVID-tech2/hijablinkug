import React, { useState } from 'react';
import { X, CheckCircle2, Smartphone, Truck, MessageCircle, PhoneCall } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppLink, formatUGX, generateOrderId } from '../lib/format';
import type { Order, PaymentMethod } from '../types';

export const CheckoutModal: React.FC = () => {
  const {
    isCheckoutOpen,
    setCheckoutOpen,
    cart,
    deliveryMethod,
    cartSubtotal,
    settings,
    placeOrder,
    currentUser,
    sessionEmail,
  } = useStore();

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('pay_on_delivery');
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
      setError('Please enter your name, phone number, and delivery location.');
      return;
    }
    if ((paymentMethod === 'mtn_momo' || paymentMethod === 'airtel_money') && !transactionId.trim()) {
      setError('Please enter your Mobile Money Transaction ID.');
      return;
    }
    setSubmitting(true);
    const order: Order = {
      id: generateOrderId(),
      createdAt: new Date().toISOString(),
      customerEmail: (currentUser?.email || sessionEmail || '').toLowerCase() || undefined,
      customerName: customerName.trim(),
      phone: phone.trim(),
      address:
        deliveryMethod === 'jinja_pickup'
          ? `In-Store Pickup — ${settings.address}`
          : address.trim(),
      notes: notes.trim() || undefined,
      deliveryMethod,
      deliveryFee: 0,
      deliveryNote:
        deliveryMethod === 'jinja_pickup'
          ? 'Free in-store pickup'
          : 'To be agreed with Hijab Link UG support team',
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
      total: cartSubtotal,
      status: 'pending',
    };
    try {
      await placeOrder(order);
      setConfirmedOrder(order);
    } catch {
      setError('Could not complete your order. Please try again.');
    } finally {
      setSubmitting(false);
    }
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
    return `Assalamu Alaikum *${settings.storeName}*!\n\n*NEW ORDER*\nOrder ID: *${order.id}*\nCustomer: ${order.customerName}\nPhone: ${order.phone}\nLocation: ${order.address}\nPayment: ${payLabel}\n\n*Items:*\n${lines}\n\n*Items Total: ${formatUGX(order.subtotal)}*\nDelivery Fee: ${order.deliveryNote}${order.notes ? `\nNotes: ${order.notes}` : ''}`;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#0F172A]/65 backdrop-blur-xs"
      onClick={close}
    >
      <div
        className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto bg-white rounded-2xl border border-[#E2E8F0] shadow-2xl p-6 sm:p-7 animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={close}
          aria-label="Close checkout"
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#F1F5F9] hover:bg-[#0F172A] hover:text-white flex items-center justify-center transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {confirmedOrder ? (
          <div className="text-center py-5 space-y-5">
            <div className="w-16 h-16 mx-auto rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center">
              <CheckCircle2 className="w-9 h-9 text-emerald-600" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#0284C7]">
                Order Received
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] mt-1">
                Thank You, {confirmedOrder.customerName}!
              </h2>
              <p className="text-sm text-[#64748B] mt-2">
                Order ID: <strong className="text-[#0F172A]">{confirmedOrder.id}</strong>
              </p>
            </div>

            <div className="max-w-md mx-auto bg-sky-50 border border-sky-200 rounded-xl p-3.5 text-xs text-[#0369A1] flex items-start gap-2.5 text-left">
              <PhoneCall className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                Our Hijab Link UG support team will call or WhatsApp you on{' '}
                <strong>{confirmedOrder.phone}</strong> shortly to confirm your items and agree on the delivery fee.
              </span>
            </div>

            <div className="max-w-md mx-auto bg-[#F8FAFC] rounded-xl border border-[#E2E8F0] p-4 text-left text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-[#64748B]">Location</span>
                <span className="font-semibold text-right max-w-[65%]">{confirmedOrder.address}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Payment</span>
                <span className="font-semibold uppercase">
                  {confirmedOrder.paymentMethod.replace(/_/g, ' ')}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Delivery Fee</span>
                <span className="font-semibold text-[#0284C7]">
                  {confirmedOrder.deliveryMethod === 'jinja_pickup'
                    ? 'FREE (Pickup)'
                    : 'Agreed via call'}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#E2E8F0] text-sm font-bold">
                <span>Items Total</span>
                <span>{formatUGX(confirmedOrder.subtotal)}</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <a
                href={buildWhatsAppLink(
                  settings.whatsappNumber,
                  buildReceiptMessage(confirmedOrder)
                )}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#25D366] hover:bg-[#1FB859] text-white text-sm font-bold transition"
              >
                <MessageCircle className="w-5 h-5" />
                Send Receipt via WhatsApp
              </a>
              <button
                type="button"
                onClick={close}
                className="px-6 py-3 rounded-lg border border-[#E2E8F0] hover:border-[#0284C7] text-sm font-semibold cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#0284C7]">
                Quick Order Checkout
              </span>
              <h2 className="text-2xl font-extrabold text-[#0F172A]">Complete Your Order</h2>
            </div>

            <div className="p-3 rounded-xl bg-sky-50 border border-sky-200 text-xs text-[#0369A1] flex items-start gap-2">
              <PhoneCall className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                <strong>Note on Delivery:</strong> Delivery fees are not charged here. After placing your order, our team will call you to agree on the delivery fee for your location.
              </span>
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-[#DC2626]">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Amina Nabirye"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] focus:border-[#0284C7] focus:outline-none text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1">
                  Phone / WhatsApp Number *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. 0705 566 928"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] focus:border-[#0284C7] focus:outline-none text-sm"
                />
              </div>
            </div>

            {deliveryMethod !== 'jinja_pickup' && (
              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1">
                  Delivery Town / Area / Landmark *
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="e.g. Mpumudde Estate, Jinja or Ntinda, Kampala"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] focus:border-[#0284C7] focus:outline-none text-sm"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#334155] mb-1">
                Order Notes (Optional)
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Preferred color note, time to call you, gift note..."
                className="w-full px-3.5 py-2 rounded-lg border border-[#CBD5E1] focus:border-[#0284C7] focus:outline-none text-sm"
              />
            </div>

            {/* Payment Method */}
            <div className="space-y-2.5">
              <div className="text-xs font-bold uppercase tracking-wider text-[#475569]">
                Payment Method
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('pay_on_delivery')}
                  className={`p-3 rounded-lg border text-left transition cursor-pointer ${
                    paymentMethod === 'pay_on_delivery'
                      ? 'border-[#0284C7] bg-sky-50 ring-1 ring-[#0284C7]'
                      : 'border-[#E2E8F0] hover:border-[#0EA5E9]'
                  }`}
                >
                  <Truck className="w-4 h-4 text-[#0284C7] mb-1" />
                  <div className="text-xs font-bold text-[#0F172A]">Pay on Delivery</div>
                  <div className="text-[10px] text-[#64748B]">Or Shop 65 Pickup</div>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('mtn_momo')}
                  className={`p-3 rounded-lg border text-left transition cursor-pointer ${
                    paymentMethod === 'mtn_momo'
                      ? 'border-amber-500 bg-amber-50 ring-1 ring-amber-400'
                      : 'border-[#E2E8F0] hover:border-amber-300'
                  }`}
                >
                  <Smartphone className="w-4 h-4 text-amber-600 mb-1" />
                  <div className="text-xs font-bold text-[#0F172A]">MTN MoMo</div>
                  <div className="text-[10px] text-[#64748B]">Dial *165*3#</div>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('airtel_money')}
                  className={`p-3 rounded-lg border text-left transition cursor-pointer ${
                    paymentMethod === 'airtel_money'
                      ? 'border-[#DC2626] bg-red-50 ring-1 ring-[#DC2626]'
                      : 'border-[#E2E8F0] hover:border-red-300'
                  }`}
                >
                  <Smartphone className="w-4 h-4 text-[#DC2626] mb-1" />
                  <div className="text-xs font-bold text-[#0F172A]">Airtel Money</div>
                  <div className="text-[10px] text-[#64748B]">Dial *185*9#</div>
                </button>
              </div>

              {(paymentMethod === 'mtn_momo' || paymentMethod === 'airtel_money') && (
                <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2.5">
                  <div className="text-xs text-[#334155]">
                    {paymentMethod === 'mtn_momo' ? (
                      <>
                        Dial <strong>*165*3#</strong> → Code{' '}
                        <strong className="bg-amber-100 px-1.5 py-0.5 rounded">
                          {settings.mtnMomoCode}
                        </strong>{' '}
                        ({settings.mtnMomoName}) → Amount <strong>{formatUGX(cartSubtotal)}</strong>.
                      </>
                    ) : (
                      <>
                        Dial <strong>*185*9#</strong> → Code{' '}
                        <strong className="bg-red-100 px-1.5 py-0.5 rounded">
                          {settings.airtelMoneyCode}
                        </strong>{' '}
                        ({settings.airtelMoneyName}) → Amount <strong>{formatUGX(cartSubtotal)}</strong>.
                      </>
                    )}
                  </div>
                  <input
                    type="text"
                    required
                    value={transactionId}
                    onChange={(e) => setTransactionId(e.target.value)}
                    placeholder="Enter Transaction ID / Reference"
                    className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] bg-white text-sm focus:border-[#0284C7] focus:outline-none"
                  />
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-[#E2E8F0]">
              <div>
                <div className="text-xs text-[#64748B]">Items Total ({cart.length} items)</div>
                <div className="text-xl font-extrabold text-[#0F172A]">
                  {formatUGX(cartSubtotal)}
                </div>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="px-7 py-3 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] text-white text-sm font-bold transition cursor-pointer"
              >
                {submitting ? 'Placing Order...' : 'Place Order'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
