import React, { useState, useEffect, useRef } from 'react';
import {
  ChevronUp,
  MessageCircle,
  Sparkles,
  X,
  Send,
  ShoppingBag,
  ArrowUpRight,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { askConcierge } from '../services/aiConcierge';
import { buildWhatsAppLink, formatUGX } from '../lib/format';
import type { ChatMessage } from '../types';

const QUICK_REPLIES = [
  'Show abayas under 100k UGX',
  'Track / Payment Help',
  'Size Guide',
  'Jinja Store Directions',
];

function renderFormattedText(text: string) {
  return text.split('\n').map((line, i) => {
    const parts = line.split(/(\*\*.*?\*\*)/g);
    return (
      <p key={i} className={i > 0 ? 'mt-1.5' : ''}>
        {parts.map((part, j) =>
          part.startsWith('**') && part.endsWith('**') ? (
            <strong key={j} className="font-semibold">
              {part.slice(2, -2)}
            </strong>
          ) : (
            <React.Fragment key={j}>{part}</React.Fragment>
          )
        )}
      </p>
    );
  });
}

export const ConciergeStack: React.FC = () => {
  const {
    products,
    settings,
    cart,
    detailProduct,
    quickViewProduct,
    isConciergeOpen,
    setConciergeOpen,
    setDetailProduct,
    addToCart,
  } = useStore();

  const [showScrollTop, setShowScrollTop] = useState(false);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        'Assalamu Alaikum! Welcome to **Hijab Link Concierge** — your personal modest stylist in Jinja.\n\nAsk me to find outfits by budget, guide you on abaya/thobe sizes, explain **MTN MoMo / Airtel Money** checkout, or give directions to **65 Main Street**.',
      timestamp: new Date().toISOString(),
    },
  ]);

  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 360);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping, isConciergeOpen]);

  const activeProduct = detailProduct || quickViewProduct;
  const waGreeting = activeProduct
    ? `Assalamu Alaikum ${settings.storeName}! I'm currently viewing "${activeProduct.name}" (${formatUGX(activeProduct.price)}). Is it available in my size?`
    : cart.length > 0
    ? `Assalamu Alaikum ${settings.storeName}! I have ${cart.reduce((s, i) => s + i.quantity, 0)} item(s) in my bag and need quick help completing my order.`
    : `Assalamu Alaikum ${settings.storeName}! I would love help choosing an outfit from your Jinja boutique.`;

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isTyping) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    const res = await askConcierge(trimmed, [...messages, userMsg], products, settings);

    const aiMsg: ChatMessage = {
      id: `a-${Date.now()}`,
      role: 'assistant',
      content: res.reply,
      timestamp: new Date().toISOString(),
      recommendedProductIds: res.recommendedProductIds,
    };
    setMessages((prev) => [...prev, aiMsg]);
    setIsTyping(false);
  };

  const buildEscalationLink = () => {
    const summary = messages
      .slice(-4)
      .map((m) => `${m.role === 'user' ? 'Me' : 'Concierge'}: ${m.content.slice(0, 110)}`)
      .join('\n');
    return buildWhatsAppLink(
      settings.whatsappNumber,
      `Assalamu Alaikum ${settings.storeName}! Continuing from Hijab Link Concierge chat:\n\n${summary}`
    );
  };

  return (
    <>
      {/* Slide-Up AI Concierge Chat Drawer */}
      {isConciergeOpen && (
        <div className="fixed bottom-24 right-4 sm:right-5 z-[60] w-[calc(100vw-2rem)] sm:w-[390px] h-[520px] max-h-[calc(100vh-7.5rem)] rounded-3xl overflow-hidden shadow-2xl border border-[#C9A227]/40 bg-[#FAF9F6] flex flex-col animate-fade-up">
          {/* Header */}
          <div className="bg-[#0F0F0F] text-white px-5 py-4 flex items-center justify-between border-b border-[#C9A227]/35">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full gold-gradient flex items-center justify-center shadow-inner">
                <Sparkles className="w-5 h-5 text-[#0F0F0F]" />
              </div>
              <div>
                <h3 className="font-display text-base font-semibold leading-tight">
                  Hijab Link Concierge
                </h3>
                <div className="text-[10px] text-[#D4AF37] tracking-wider uppercase flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  AI Stylist & Support • RAG Ready
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setConciergeOpen(false)}
              aria-label="Close concierge"
              className="p-1.5 rounded-full hover:bg-white/10 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed shadow-xs ${
                    msg.role === 'user'
                      ? 'bg-[#0F0F0F] text-white rounded-br-sm'
                      : 'bg-white text-[#23201D] border border-[#EAE6DF] rounded-bl-sm'
                  }`}
                >
                  {renderFormattedText(msg.content)}
                </div>

                {/* Clickable Product Recommendations */}
                {msg.recommendedProductIds && msg.recommendedProductIds.length > 0 && (
                  <div className="mt-2 w-full space-y-1.5 max-w-[92%]">
                    {msg.recommendedProductIds.map((pid) => {
                      const prod = products.find((p) => p.id === pid);
                      if (!prod) return null;
                      return (
                        <div
                          key={pid}
                          className="bg-white rounded-xl border border-[#EAE6DF] hover:border-[#C9A227] p-2 flex items-center gap-2.5 transition"
                        >
                          <img
                            src={prod.image}
                            alt={prod.name}
                            onClick={() => setDetailProduct(prod)}
                            className="w-12 h-14 rounded-lg object-cover bg-[#F3F0EA] shrink-0 cursor-pointer"
                          />
                          <div className="flex-1 min-w-0">
                            <button
                              type="button"
                              onClick={() => setDetailProduct(prod)}
                              className="text-left font-display text-xs font-semibold text-[#0F0F0F] line-clamp-1 hover:text-[#C9A227] cursor-pointer"
                            >
                              {prod.name}
                            </button>
                            <div className="text-[11px] font-bold text-[#6B645A]">
                              {formatUGX(prod.price)}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              addToCart(
                                prod,
                                prod.sizes[0] || 'Free Size',
                                prod.colors[0]?.name || 'Standard'
                              )
                            }
                            aria-label={`Add ${prod.name} to bag`}
                            className="p-2 rounded-lg bg-[#0F0F0F] hover:bg-[#C9A227] hover:text-[#0F0F0F] text-white transition cursor-pointer"
                          >
                            <ShoppingBag className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}

            {isTyping && (
              <div className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-white border border-[#EAE6DF] w-fit">
                <span className="w-1.5 h-1.5 rounded-full bg-[#C9A227] animate-bounce" />
                <span className="w-1.5 h-1.5 rounded-full bg-[#C9A227] animate-bounce [animation-delay:0.15s]" />
                <span className="w-1.5 h-1.5 rounded-full bg-[#C9A227] animate-bounce [animation-delay:0.3s]" />
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Quick Reply Chips */}
          <div className="px-3.5 py-2 bg-white border-t border-[#EAE6DF] flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {QUICK_REPLIES.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => sendMessage(chip)}
                className="shrink-0 px-3 py-1 rounded-full bg-[#FAF9F6] hover:bg-[#C9A227]/15 border border-[#EAE6DF] hover:border-[#C9A227] text-[11px] font-medium text-[#3F3A33] transition cursor-pointer"
              >
                {chip}
              </button>
            ))}
            <a
              href={buildEscalationLink()}
              target="_blank"
              rel="noreferrer"
              className="shrink-0 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#25D366]/10 border border-[#25D366]/40 text-[11px] font-semibold text-[#178B43]"
            >
              WhatsApp <ArrowUpRight className="w-3 h-3" />
            </a>
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="p-3 bg-white border-t border-[#EAE6DF] flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about abayas, sizes, MoMo..."
              className="flex-1 px-3.5 py-2.5 rounded-full bg-[#FAF9F6] border border-[#EAE6DF] focus:border-[#C9A227] focus:outline-none text-xs"
            />
            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              aria-label="Send message"
              className="w-9 h-9 rounded-full bg-[#0F0F0F] hover:bg-[#C9A227] hover:text-[#0F0F0F] disabled:opacity-40 text-white flex items-center justify-center transition cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Bottom-Right Vertical Concierge Stack */}
      <div className="fixed bottom-5 right-5 z-[60] flex flex-col items-center gap-3">
        {/* 1. Scroll-to-Top (Top of stack) */}
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Scroll to top"
          className={`w-11 h-11 rounded-full bg-white/95 border border-[#C9A227]/70 text-[#0F0F0F] shadow-md hover:bg-[#FAF9F6] hover:border-[#C9A227] flex items-center justify-center transition-all duration-300 cursor-pointer ${
            showScrollTop && !isConciergeOpen
              ? 'opacity-100 translate-y-0 pointer-events-auto'
              : 'opacity-0 translate-y-3 pointer-events-none'
          }`}
        >
          <ChevronUp className="w-5 h-5" />
        </button>

        {/* 2. WhatsApp Direct Button (Middle of stack) */}
        <a
          href={buildWhatsAppLink(settings.whatsappNumber, waGreeting)}
          target="_blank"
          rel="noreferrer"
          aria-label="Chat on WhatsApp"
          title={`WhatsApp ${settings.displayPhone}`}
          className={`w-12 h-12 rounded-full bg-[#25D366] hover:bg-[#1FB859] text-white shadow-lg flex items-center justify-center hover:scale-105 transition-all duration-200 ${
            isConciergeOpen ? 'opacity-0 scale-75 pointer-events-none hidden' : 'opacity-100'
          }`}
        >
          <MessageCircle className="w-6 h-6" />
        </a>

        {/* 3. AI Customer Support Assistant (Anchor at bottom of stack) */}
        <button
          type="button"
          onClick={() => setConciergeOpen(!isConciergeOpen)}
          aria-label="Open Hijab Link AI Concierge"
          title="Hijab Link Concierge (AI Assistant)"
          className="group relative w-14 h-14 rounded-full bg-[#0F0F0F] border-2 border-[#D4AF37] text-[#E5B80B] shadow-[0_8px_28px_-4px_rgba(201,162,39,0.5)] hover:scale-105 transition-all duration-200 flex items-center justify-center cursor-pointer"
        >
          {isConciergeOpen ? (
            <X className="w-6 h-6 text-[#D4AF37]" />
          ) : (
            <Sparkles className="w-6 h-6 text-[#E5B80B]" />
          )}
          <span className="hidden md:block absolute right-16 whitespace-nowrap px-3 py-1.5 rounded-full bg-[#0F0F0F] border border-[#C9A227]/50 text-[#FAF9F6] text-[11px] font-medium opacity-0 group-hover:opacity-100 pointer-events-none transition shadow-lg">
            Ask Hijab Link Concierge
          </span>
        </button>
      </div>
    </>
  );
};
