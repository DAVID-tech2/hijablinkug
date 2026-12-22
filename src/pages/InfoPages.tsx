import React, { useState } from 'react';
import { ChevronDown, ShieldCheck, Heart, Truck, MapPin } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const AboutPage: React.FC = () => {
  const { navigate } = useStore();
  return (
    <main className="min-h-screen bg-[#F4F7FA] py-10">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 sm:p-10 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div className="space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0284C7]">
              About Hijab Link UG
            </span>
            <h1 className="text-3xl font-extrabold text-[#0F172A]">
              Modest Dressing, Trendy Styles
            </h1>
            <p className="text-sm text-[#475569] leading-relaxed">
              Located at <strong>65 Main Street, Jinja (Opposite Nabirye City House)</strong>, Hijab Link UG is your trusted modest fashion and lifestyle boutique serving Jinja, Kampala, and customers across Uganda.
            </p>
            <p className="text-sm text-[#475569] leading-relaxed">
              From Turkish belted abayas and bridal co-ords to silk hijabs, men’s Gulf thobes, Muslim prayer caps, kids clothing, bags, shoes, Arabian oud perfumes, and padded prayer mats — we bring everything you need under one roof.
            </p>
            <button
              type="button"
              onClick={() => navigate('shop')}
              className="px-6 py-2.5 rounded-lg bg-[#0284C7] text-white text-sm font-bold cursor-pointer"
            >
              Explore Collection
            </button>
          </div>
          <img
            src="/images/boutique/look-02.jpg"
            alt="Hijab Link UG Jinja"
            className="w-full h-80 object-cover object-top rounded-xl"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { icon: ShieldCheck, title: 'Quality Fabrics', desc: 'Carefully picked Turkish & Gulf imports.' },
            { icon: Heart, title: '8 Departments', desc: 'Ladies, men, kids, bags, shoes & prayer goods.' },
            { icon: Truck, title: 'Fair Delivery', desc: 'Fee agreed directly with our support team.' },
            { icon: MapPin, title: 'Physical Shop', desc: 'Walk in anytime at 65 Main St, Jinja.' },
          ].map((item) => (
            <div key={item.title} className="bg-white rounded-xl border border-[#E2E8F0] p-5 space-y-2">
              <item.icon className="w-6 h-6 text-[#0284C7]" />
              <div className="font-bold text-[#0F172A]">{item.title}</div>
              <p className="text-xs text-[#64748B]">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
};

export const SizeGuidePage: React.FC = () => (
  <main className="min-h-screen bg-[#F4F7FA] py-10">
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
      <div className="text-center">
        <span className="text-xs font-bold uppercase text-[#0284C7]">Fit & Sizing</span>
        <h1 className="text-3xl font-extrabold text-[#0F172A] mt-1">Size Guide</h1>
      </div>

      <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 overflow-x-auto">
        <h2 className="text-base font-bold mb-3">Turkish Dresses & Abayas</h2>
        <table className="w-full text-left text-xs">
          <thead className="bg-[#F4F7FA] text-[#475569] uppercase">
            <tr>
              <th className="p-3">Turkish Size</th>
              <th className="p-3">Standard</th>
              <th className="p-3">Abaya Length</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F1F5F9]">
            {[
              ['38–40', 'S / M', '52–54 inches'],
              ['42–44', 'M / L', '54–56 inches'],
              ['46–48', 'XL', '58 inches'],
              ['50–52', 'XXL / 3XL', '60 inches'],
            ].map((r) => (
              <tr key={r[0]}>
                <td className="p-3 font-bold">{r[0]}</td>
                <td className="p-3">{r[1]}</td>
                <td className="p-3">{r[2]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 overflow-x-auto">
        <h2 className="text-base font-bold mb-3">Men’s Kanzus / Thobes & Footwear</h2>
        <table className="w-full text-left text-xs">
          <thead className="bg-[#F4F7FA] text-[#475569] uppercase">
            <tr>
              <th className="p-3">Thobe Length</th>
              <th className="p-3">Fit</th>
              <th className="p-3">Shoes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F1F5F9]">
            {[
              ['54', 'Small (approx. 5’5”–5’7”)', 'Ladies EU 37–41'],
              ['56', 'Medium (approx. 5’7”–5’9”)', 'Men EU 40–45'],
              ['58', 'Large (approx. 5’9”–5’11”)', 'Available in formal & casual'],
              ['60–62', 'XL / XXL (6’0”+)', 'True to standard EU sizing'],
            ].map((r) => (
              <tr key={r[0]}>
                <td className="p-3 font-bold">{r[0]}</td>
                <td className="p-3">{r[1]}</td>
                <td className="p-3">{r[2]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  </main>
);

const FAQS = [
  {
    q: 'How are delivery fees calculated?',
    a: 'Delivery fees are NOT charged during checkout. Right after you place your order, our Hijab Link UG support team will call or WhatsApp you to confirm your items and agree on the fairest delivery fee for your location. In-store pickup at 65 Main Street, Jinja is FREE.',
  },
  {
    q: 'Which payment methods do you accept?',
    a: 'You can pay via Pay on Delivery / In-Store Pickup, MTN Mobile Money (*165*3#), or Airtel Money (*185*9#).',
  },
  {
    q: 'Do you deliver outside Jinja?',
    a: 'Yes! We dispatch parcels daily to Kampala, Iganga, Mbale, Mukono, Entebbe, and upcountry towns across Uganda.',
  },
  {
    q: 'Can I exchange a size if it does not fit?',
    a: 'Yes, unworn items with original tags can be exchanged within 3 days at our shop at 65 Main Street, Jinja or by coordinating with our WhatsApp team.',
  },
  {
    q: 'Where is your physical shop located?',
    a: 'We are located at 65 Main Street, Jinja, directly Opposite Nabirye City House. Call or WhatsApp +256 705 566 928.',
  },
];

export const FaqPage: React.FC = () => {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <main className="min-h-screen bg-[#F4F7FA] py-10">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="text-center">
          <span className="text-xs font-bold uppercase text-[#0284C7]">Help Center</span>
          <h1 className="text-3xl font-extrabold text-[#0F172A] mt-1">
            Frequently Asked Questions
          </h1>
        </div>
        <div className="space-y-3">
          {FAQS.map((f, i) => (
            <div key={f.q} className="bg-white rounded-xl border border-[#E2E8F0] overflow-hidden">
              <button
                type="button"
                onClick={() => setOpen(open === i ? null : i)}
                className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left font-bold text-sm text-[#0F172A] cursor-pointer"
              >
                <span>{f.q}</span>
                <ChevronDown
                  className={`w-4 h-4 text-[#0284C7] shrink-0 transition-transform ${
                    open === i ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {open === i && (
                <div className="px-5 pb-4 text-sm text-[#475569] leading-relaxed border-t border-[#F1F5F9] pt-3">
                  {f.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </main>
  );
};
