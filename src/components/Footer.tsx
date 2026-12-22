import React from 'react';
import { MapPin, Phone, Clock, MessageCircle } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppLink } from '../lib/format';

export const Footer: React.FC = () => {
  const { settings, navigate, setActiveDepartment } = useStore();

  const handleDept = (
    dept: 'abayas' | 'bridal' | 'hijabs' | 'mens' | 'kids' | 'bags-shoes' | 'perfumes-prayer'
  ) => {
    setActiveDepartment(dept);
    navigate('store');
    setTimeout(() => document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' }), 100);
  };

  return (
    <footer id="visit-store" className="bg-[#0F172A] text-white pt-14 pb-8 border-t-4 border-[#0EA5E9]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-10 border-b border-white/10">
          {/* Brand */}
          <div className="space-y-4">
            <BrandLogo size={48} dark />
            <p className="text-sm text-slate-300 leading-relaxed">
              {settings.tagline} Visit our boutique in Jinja or order online for fast delivery across Uganda.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href={buildWhatsAppLink(
                  settings.whatsappNumber,
                  'Assalamu Alaikum Hijab Link UG! I would like to inquire about your collection.'
                )}
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#25D366] flex items-center justify-center transition"
                aria-label="WhatsApp"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
              <a
                href={settings.socialInstagram}
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#DC2626] flex items-center justify-center transition"
                aria-label="Instagram"
                title="Instagram"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
              <a
                href={settings.socialTiktok}
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#0EA5E9] flex items-center justify-center transition"
                aria-label="TikTok"
                title="TikTok"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.76a4.85 4.85 0 0 1-1.02-.07Z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Departments */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-[#38BDF8] mb-4">
              Departments
            </h4>
            <ul className="space-y-2 text-sm text-slate-300">
              {[
                { id: 'abayas', label: 'Abayas & Dresses' },
                { id: 'bridal', label: 'Bridal & Co-ords' },
                { id: 'hijabs', label: 'Hijabs & Scarves' },
                { id: 'mens', label: "Men's Thobes & Kofis" },
                { id: 'kids', label: 'Kids Section' },
                { id: 'bags-shoes', label: 'Bags & Footwear' },
                { id: 'perfumes-prayer', label: 'Perfumes & Prayer Goods' },
              ].map((d) => (
                <li key={d.id}>
                  <button
                    type="button"
                    onClick={() =>
                      handleDept(
                        d.id as
                          | 'abayas'
                          | 'bridal'
                          | 'hijabs'
                          | 'mens'
                          | 'kids'
                          | 'bags-shoes'
                          | 'perfumes-prayer'
                      )
                    }
                    className="hover:text-[#38BDF8] transition cursor-pointer"
                  >
                    {d.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Store Location */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-[#38BDF8] mb-4">
              Visit Our Shop
            </h4>
            <ul className="space-y-3 text-sm text-slate-300">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
                <span>
                  {settings.address}
                  <br />
                  <span className="text-xs text-slate-400">{settings.landmark}</span>
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#38BDF8] shrink-0" />
                <a href={`tel:+${settings.whatsappNumber}`} className="hover:text-white transition">
                  {settings.displayPhone}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#38BDF8] shrink-0 mt-0.5" />
                <span className="text-xs leading-relaxed">{settings.businessHours}</span>
              </li>
            </ul>
          </div>

          {/* Payments & Delivery */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-[#38BDF8] mb-4">
              Payments & Delivery
            </h4>
            <div className="space-y-2.5 text-xs">
              <div className="p-3 rounded-lg bg-white/5 border border-white/10">
                <div className="font-bold text-amber-400 mb-0.5">MTN Mobile Money (MoMo)</div>
                <div className="text-slate-300">Merchant Code: {settings.mtnMomoCode}</div>
              </div>
              <div className="p-3 rounded-lg bg-white/5 border border-white/10">
                <div className="font-bold text-red-400 mb-0.5">Airtel Money</div>
                <div className="text-slate-300">Merchant Code: {settings.airtelMoneyCode}</div>
              </div>
              <div className="p-3 rounded-lg bg-white/5 border border-white/10">
                <div className="font-bold text-[#38BDF8] mb-0.5">Delivery Fees</div>
                <div className="text-slate-300">
                  Agreed with our support team after placing your order. Free Jinja pickup.
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} {settings.storeName}. All rights reserved.</p>
          <p>65 Main Street, Jinja, Uganda • {settings.displayPhone}</p>
        </div>
      </div>
    </footer>
  );
};
