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
  'Abayas under 160k',
  'Delivery & Payment',
  'Size Guide',
  'Shop Directions',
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
        'Assalamu Alaikum! Welcome to **Hijab Link UG**.\n\nAsk me to help find an outfit, check sizes, explain **MTN MoMo / Airtel Money**, or get directions to **65 Main Street, Jinja**.',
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
    ? `Assalamu Alaikum ${settings.storeName}! I'm interested in "${activeProduct.name}" (${formatUGX(activeProduct.price)}). Is it in stock?`
    : cart.length > 0
    ? `Assalamu Alaikum ${settings.storeName}! I have ${cart.reduce((s, i) => s + i.quantity, 0)} item(s) in my cart and need quick assistance.`
    : `Assalamu Alaikum ${settings.storeName}! I would like to inquire about your modest wear collection.`;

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
      .map((m) => `${m.role === 'user' ? 'Me' : 'Support'}: ${m.content.slice(0, 100)}`)
      .join('\n');
    return buildWhatsAppLink(
      settings.whatsappNumber,
      `Assalamu Alaikum ${settings.storeName}! Following up from your website chat:\n\n${summary}`
    );
  };

  return (
    <>
      {isConciergeOpen && (
        <div className="fixed bottom-36 md:bottom-24 right-3 sm:right-5 z-[60] w-[calc(100vw-1.5rem)] sm:w-[380px] h-[480px] max-h-[calc(100vh-11rem)] rounded-2xl overflow-hidden shadow-2xl border border-[#E2E8F0] bg-white flex flex-col animate-fade-up">
          {/* Header */}
          <div className="bg-[#0284C7] text-white px-4 py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <div>
                <h3 className="text-sm font-bold leading-tight">Hijab Link Support</h3>
                <div className="text-[11px] text-sky-100 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-300" />
                  Online • Quick Replies
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setConciergeOpen(false)}
              aria-label="Close chat"
              className="p-1.5 rounded-full hover:bg-white/20 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-3.5 py-3.5 space-y-3 bg-[#F4F7FA]">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed shadow-xs ${
                    msg.role === 'user'
                      ? 'bg-[#0284C7] text-white rounded-br-sm'
                      : 'bg-white text-[#0F172A] border border-[#E2E8F0] rounded-bl-sm'
                  }`}
                >
                  {renderFormattedText(msg.content)}
                </div>

                {msg.recommendedProductIds && msg.recommendedProductIds.length > 0 && (
                  <div className="mt-2 w-full space-y-1.5 max-w-[92%]">
                    {msg.recommendedProductIds.map((pid) => {
                      const prod = products.find((p) => p.id === pid);
                      if (!prod) return null;
                      return (
                        <div
                          key={pid}
                          className="bg-white rounded-xl border border-[#E2E8F0] hover:border-[#0284C7] p-2 flex items-center gap-2.5 transition"
                        >
                          <img
                            src={prod.image}
                            alt={prod.name}
                            onClick={() => setDetailProduct(prod)}
                            className="w-12 h-14 rounded-lg object-cover object-top bg-[#F1F5F9] shrink-0 cursor-pointer"
                          />
                          <div className="flex-1 min-w-0">
                            <button
                              type="button"
                              onClick={() => setDetailProduct(prod)}
                              className="text-left text-xs font-semibold text-[#0F172A] line-clamp-1 hover:text-[#0284C7] cursor-pointer"
                            >
                              {prod.name}
                            </button>
                            <div className="text-[11px] font-bold text-[#DC2626]">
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
                            aria-label={`Add ${prod.name}`}
                            className="p-2 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white transition cursor-pointer"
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
              <div className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-white border border-[#E2E8F0] w-fit">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0284C7] animate-bounce" />
                <span className="w-1.5 h-1.5 rounded-full bg-[#0284C7] animate-bounce [animation-delay:0.15s]" />
                <span className="w-1.5 h-1.5 rounded-full bg-[#0284C7] animate-bounce [animation-delay:0.3s]" />
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Quick Chips */}
          <div className="px-3 py-2 bg-white border-t border-[#E2E8F0] flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {QUICK_REPLIES.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => sendMessage(chip)}
                className="shrink-0 px-2.5 py-1 rounded-full bg-[#F1F5F9] hover:bg-sky-50 border border-[#E2E8F0] hover:border-[#0284C7] text-[11px] font-medium text-[#334155] transition cursor-pointer"
              >
                {chip}
              </button>
            ))}
            <a
              href={buildEscalationLink()}
              target="_blank"
              rel="noreferrer"
              className="shrink-0 inline-flex items-center gap-0.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-semibold text-emerald-700"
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
            className="p-2.5 bg-white border-t border-[#E2E8F0] flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about sizes, prices, delivery..."
              className="flex-1 px-3.5 py-2 rounded-full bg-[#F4F7FA] border border-[#E2E8F0] focus:border-[#0284C7] focus:outline-none text-xs"
            />
            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              aria-label="Send message"
              className="w-9 h-9 rounded-full bg-[#DC2626] hover:bg-[#B91C1C] disabled:opacity-40 text-white flex items-center justify-center transition cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Bottom-Right Stack (lifted above mobile bottom navbar) */}
      <div className="fixed bottom-20 md:bottom-5 right-4 md:right-5 z-[60] flex flex-col items-center gap-2.5">
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Scroll to top"
          className={`w-10 h-10 rounded-full bg-white border border-[#CBD5E1] text-[#0F172A] shadow-md hover:border-[#0284C7] flex items-center justify-center transition-all cursor-pointer ${
            showScrollTop && !isConciergeOpen
              ? 'opacity-100 translate-y-0'
              : 'opacity-0 translate-y-3 pointer-events-none hidden'
          }`}
        >
          <ChevronUp className="w-5 h-5" />
        </button>

        <a
          href={buildWhatsAppLink(settings.whatsappNumber, waGreeting)}
          target="_blank"
          rel="noreferrer"
          aria-label="Chat on WhatsApp"
          title={`WhatsApp ${settings.displayPhone}`}
          className={`w-12 h-12 rounded-full bg-[#25D366] hover:bg-[#1FB859] text-white shadow-lg flex items-center justify-center hover:scale-105 transition ${
            isConciergeOpen ? 'hidden' : ''
          }`}
        >
          <MessageCircle className="w-6 h-6" />
        </a>

        <button
          type="button"
          onClick={() => setConciergeOpen(!isConciergeOpen)}
          aria-label="Open support chat"
          className="w-14 h-14 rounded-full bg-[#0284C7] hover:bg-[#0369A1] text-white border-2 border-white shadow-xl flex items-center justify-center hover:scale-105 transition cursor-pointer"
        >
          {isConciergeOpen ? <X className="w-6 h-6" /> : <Sparkles className="w-6 h-6" />}
        </button>
      </div>
    </>
  );
};
