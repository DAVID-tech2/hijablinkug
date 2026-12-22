import React from 'react';
import { MapPin, Phone, Clock, MessageCircle, ShieldCheck } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppLink } from '../lib/format';

export const Footer: React.FC = () => {
  const { settings, navigate, setActiveDepartment } = useStore();

  const handleDept = (dept: 'abayas' | 'bridal' | 'hijabs' | 'mens' | 'kids' | 'bags-shoes' | 'perfumes-prayer') => {
    setActiveDepartment(dept);
    navigate('store');
    setTimeout(() => document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' }), 100);
  };

  return (
    <footer id="visit-store" className="bg-[#0F0F0F] text-[#FAF9F6] pt-16 pb-10 border-t border-[#C9A227]/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/10">
          {/* Brand */}
          <div className="space-y-4">
            <BrandLogo size={48} dark />
            <p className="text-sm text-[#C8C2B8] leading-relaxed">
              {settings.tagline} Curated modest luxury for every generation — from everyday elegance to Nikah couture.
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
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#C9A227] flex items-center justify-center transition"
                aria-label="Instagram"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
              <button
                type="button"
                onClick={() => navigate('admin')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-[#C9A227]/25 border border-[#C9A227]/40 text-[11px] font-medium text-[#D4AF37] transition cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                Admin
              </button>
            </div>
          </div>

          {/* Departments */}
          <div>
            <h4 className="font-display text-base text-[#D4AF37] mb-4">Departments</h4>
            <ul className="space-y-2.5 text-sm text-[#C8C2B8]">
              {[
                { id: 'abayas', label: 'Abayas & Dresses' },
                { id: 'bridal', label: 'Bridal & Ceremonial' },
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
                    className="hover:text-[#E5B80B] transition cursor-pointer"
                  >
                    {d.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Jinja Store */}
          <div>
            <h4 className="font-display text-base text-[#D4AF37] mb-4">Visit Our Jinja Boutique</h4>
            <ul className="space-y-3 text-sm text-[#C8C2B8]">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#E5B80B] shrink-0 mt-0.5" />
                <span>
                  {settings.address}
                  <br />
                  <span className="text-xs text-[#9E978B]">{settings.landmark}</span>
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#E5B80B] shrink-0" />
                <a href={`tel:${settings.whatsappNumber}`} className="hover:text-white transition">
                  {settings.displayPhone}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#E5B80B] shrink-0 mt-0.5" />
                <span className="text-xs leading-relaxed">{settings.businessHours}</span>
              </li>
            </ul>
          </div>

          {/* Payment Info */}
          <div>
            <h4 className="font-display text-base text-[#D4AF37] mb-4">Accepted Payments</h4>
            <div className="space-y-2.5 text-xs">
              <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                <div className="font-semibold text-[#E5B80B] mb-0.5">MTN Mobile Money (MoMo)</div>
                <div className="text-[#C8C2B8]">Merchant Code: {settings.mtnMomoCode}</div>
              </div>
              <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                <div className="font-semibold text-red-400 mb-0.5">Airtel Money</div>
                <div className="text-[#C8C2B8]">Merchant Code: {settings.airtelMoneyCode}</div>
              </div>
              <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                <div className="font-semibold text-white mb-0.5">Pay on Delivery / Pickup</div>
                <div className="text-[#C8C2B8]">65 Main Street, Jinja Town</div>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#9E978B]">
          <p>© {new Date().getFullYear()} {settings.storeName}. All rights reserved.</p>
          <p>Crafted for Modest Luxury in Jinja, Uganda.</p>
        </div>
      </div>
    </footer>
  );
};
