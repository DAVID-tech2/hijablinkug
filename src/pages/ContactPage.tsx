import React, { useState } from 'react';
import { MapPin, Phone, Clock, MessageCircle, Send, CheckCircle2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppLink } from '../lib/format';

export const ContactPage: React.FC = () => {
  const { settings, submitInquiry } = useStore();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('Product Inquiry');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !message.trim()) return;
    await submitInquiry({
      id: `INQ-${Date.now().toString().slice(-5)}`,
      createdAt: new Date().toISOString(),
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim() || undefined,
      subject,
      message: message.trim(),
      read: false,
    });
    setSent(true);
    setName('');
    setPhone('');
    setEmail('');
    setMessage('');
  };

  return (
    <main className="min-h-screen bg-[#F4F7FA] py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-[#0284C7]">
            Get in Touch
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F172A]">
            Contact Hijab Link UG
          </h1>
          <p className="text-sm text-[#475569]">
            Have a question about sizes, bridal orders, stock availability, or delivery fees? We’re here to help!
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Contact Details */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-[#E2E8F0] p-6 space-y-5">
            <h2 className="text-lg font-bold text-[#0F172A]">Visit Our Jinja Boutique</h2>
            <div className="space-y-4 text-sm text-[#334155]">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-sky-50 text-[#0284C7] flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-bold text-[#0F172A]">Address</div>
                  <div>{settings.address}</div>
                  <div className="text-xs text-[#64748B]">{settings.landmark}</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-sky-50 text-[#0284C7] flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-bold text-[#0F172A]">Phone / WhatsApp</div>
                  <a href={`tel:+${settings.whatsappNumber}`} className="text-[#0284C7] font-semibold">
                    {settings.displayPhone}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-sky-50 text-[#0284C7] flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-bold text-[#0F172A]">Opening Hours</div>
                  <div className="text-xs text-[#475569]">{settings.businessHours}</div>
                </div>
              </div>
            </div>

            <div className="pt-2 space-y-2.5">
              <a
                href={buildWhatsAppLink(
                  settings.whatsappNumber,
                  'Assalamu Alaikum Hijab Link UG! I have a question.'
                )}
                target="_blank"
                rel="noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-[#25D366] hover:bg-[#1FB859] text-white text-sm font-bold"
              >
                <MessageCircle className="w-4 h-4" />
                Chat on WhatsApp
              </a>
              <a
                href="https://www.google.com/maps/search/?api=1&query=65+Main+Street+Jinja+Uganda"
                target="_blank"
                rel="noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl border border-[#CBD5E1] text-sm font-semibold text-[#0F172A]"
              >
                <MapPin className="w-4 h-4 text-[#DC2626]" />
                Open in Google Maps
              </a>
            </div>
          </div>

          {/* Inquiry Form */}
          <div className="lg:col-span-3 bg-white rounded-2xl border border-[#E2E8F0] p-6 sm:p-8">
            {sent ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-10 space-y-3">
                <CheckCircle2 className="w-14 h-14 text-emerald-600" />
                <h3 className="text-xl font-bold text-[#0F172A]">Message Received!</h3>
                <p className="text-sm text-[#64748B] max-w-sm">
                  Thank you for contacting Hijab Link UG. Our team will reach out to you shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setSent(false)}
                  className="px-5 py-2 rounded-lg bg-[#0284C7] text-white text-xs font-bold cursor-pointer"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h2 className="text-lg font-bold text-[#0F172A]">Send Us a Message</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-bold mb-1">Full Name *</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] text-sm focus:border-[#0284C7] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">Phone / WhatsApp *</label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] text-sm focus:border-[#0284C7] focus:outline-none"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-bold mb-1">Email (Optional)</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] text-sm focus:border-[#0284C7] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">Topic</label>
                    <select
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] text-sm bg-white"
                    >
                      <option>Product Inquiry</option>
                      <option>Bridal & Bulk Order</option>
                      <option>Delivery Fee Question</option>
                      <option>Size & Exchange Help</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Message *</label>
                  <textarea
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="How can we help you today?"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] text-sm focus:border-[#0284C7] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-bold cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  Send Message
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Embedded Google Map */}
        <div className="bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden shadow-xs">
          <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E2E8F0]">
            <div>
              <h2 className="text-lg font-bold text-[#0F172A]">Find Us on the Map</h2>
              <p className="text-xs text-[#64748B]">
                65 Main Street, Jinja, Uganda (Opposite Nabirye City House)
              </p>
            </div>
            <a
              href="https://www.google.com/maps/search/?api=1&query=65+Main+Street+Jinja+Uganda"
              target="_blank"
              rel="noreferrer"
              className="text-xs font-bold text-[#0284C7] hover:underline"
            >
              Get Turn-by-Turn Directions →
            </a>
          </div>
          <div className="w-full h-[340px] sm:h-[400px] bg-[#E2E8F0]">
            <iframe
              title="Hijab Link UG Map — 65 Main Street, Jinja"
              src="https://maps.google.com/maps?q=65%20Main%20Street%20Jinja%20Uganda&t=&z=16&ie=UTF8&iwloc=&output=embed"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </div>
      </div>
    </main>
  );
};
