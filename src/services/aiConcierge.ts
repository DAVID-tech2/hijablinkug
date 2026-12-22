import type { ChatMessage, Product, StoreSettings } from '../types';
import { formatUGX } from '../lib/format';

interface ConciergeResponse {
  reply: string;
  recommendedProductIds: string[];
}

function buildSystemPrompt(products: Product[], settings: StoreSettings): string {
  const catalogSummary = products
    .slice(0, 40)
    .map(
      (p) =>
        `- [${p.id}] ${p.name} | Category: ${p.category} | Price: ${formatUGX(p.price)} | Sizes: ${p.sizes.join('/')} | Stock: ${p.stock}`
    )
    .join('\n');

  return `You are **Hijab Link Concierge**, the warm, refined, knowledgeable AI fashion stylist and customer support assistant for **${settings.storeName}**, a luxury modest Islamic fashion boutique.

STORE FACTS:
- Address: ${settings.address} (${settings.landmark})
- Phone / WhatsApp: +${settings.whatsappNumber}
- Tagline: "${settings.tagline}"
- Business Hours: ${settings.businessHours}
- Payments: MTN MoMo (Code: ${settings.mtnMomoCode}, Name: ${settings.mtnMomoName}), Airtel Money (Code: ${settings.airtelMoneyCode}, Name: ${settings.airtelMoneyName}), and Pay on Delivery / In-Store Pickup.
- Delivery Fees: Jinja Town Pickup (${formatUGX(settings.deliveryFees.jinja_pickup)}), Jinja Local Delivery (${formatUGX(settings.deliveryFees.jinja_local)}), Kampala & Upcountry Courier (${formatUGX(settings.deliveryFees.kampala_upcountry)}).

LIVE CATALOG (UGX):
${catalogSummary}

INSTRUCTIONS:
1. Be gracious, concise, and helpful—like a luxury boutique stylist in Jinja, Uganda.
2. When recommending products, include their exact IDs in brackets like [hl-01] so the UI can show interactive product cards.
3. Give clear guidance on sizes (S–XXL / Free Size / Thobe lengths 54–62), modest fabrics (chiffon, jersey, silk, nidha, cotton), outfit matching, and Mobile Money checkout steps.
4. Keep responses under 140 words unless detailed help is needed.`;
}

function extractIds(text: string, products: Product[]): string[] {
  const valid = new Set(products.map((p) => p.id));
  const matches = text.match(/hl-\d{2}/gi) || [];
  const unique: string[] = [];
  for (const m of matches) {
    const id = m.toLowerCase();
    if (valid.has(id) && !unique.includes(id)) unique.push(id);
  }
  return unique.slice(0, 3);
}

/**
 * Smart local RAG/rule-based fallback when no API key is set or network is unavailable.
 */
function localRagFallback(
  userText: string,
  products: Product[],
  settings: StoreSettings
): ConciergeResponse {
  const q = userText.toLowerCase();

  // Store location / directions / hours
  if (q.includes('where') || q.includes('location') || q.includes('jinja') || q.includes('direction') || q.includes('address') || q.includes('open') || q.includes('hour')) {
    return {
      reply: `You can visit **${settings.storeName}** right in the heart of Jinja at **${settings.address}** (${settings.landmark}).\n\n🕒 **Hours:** ${settings.businessHours}\n📞 **WhatsApp / Call:** ${settings.displayPhone}\n\nIn-store pickup is **FREE**! Would you like me to send our location via WhatsApp or reserve an item for pickup?`,
      recommendedProductIds: [],
    };
  }

  // Payment / MoMo / Airtel / Delivery / Tracking
  if (q.includes('pay') || q.includes('momo') || q.includes('mtn') || q.includes('airtel') || q.includes('delivery') || q.includes('track') || q.includes('order')) {
    return {
      reply: `Here is how checkout & delivery work at **Hijab Link UG**:\n\n• **MTN MoMo:** Dial *165*3# → Merchant Code **${settings.mtnMomoCode}** (${settings.mtnMomoName})\n• **Airtel Money:** Dial *185*9# → Merchant Code **${settings.airtelMoneyCode}** (${settings.airtelMoneyName})\n• **Pay on Delivery / Pickup** at 65 Main Street, Jinja.\n\n**Delivery Fees:**\n– Jinja Pickup: Free\n– Jinja Local: ${formatUGX(settings.deliveryFees.jinja_local)}\n– Kampala / Upcountry: ${formatUGX(settings.deliveryFees.kampala_upcountry)}\n\nAfter entering your Transaction ID at checkout, click *"Send Order Receipt via WhatsApp"* for instant verification.`,
      recommendedProductIds: [],
    };
  }

  // Size / fabric guide
  if (q.includes('size') || q.includes('fit') || q.includes('fabric') || q.includes('material') || q.includes('measure') || q.includes('care')) {
    return {
      reply: `**Modest Size & Fabric Guide:**\n• **Abayas & Dresses:** S (52"), M (54"), L (56"), XL (58"), XXL (60"). Most kaftans are relaxed Free Size.\n• **Men’s Thobes / Kanzus:** Measured by length — 54 (S), 56 (M), 58 (L), 60 (XL), 62 (XXL).\n• **Hijabs:** Chiffon & Silk for formal drape (pair with an anti-slip underscarf), Jersey for breathable everyday comfort.\n\nHand-wash delicate abayas in cool water and steam lightly to preserve gold trim.`,
      recommendedProductIds: ['hl-15', 'hl-16'],
    };
  }

  // Price-filtered search (e.g. "under 100k", "below 150000")
  const priceMatch = q.match(/(?:under|below|less than|<)\s*(\d+)\s*(k|000)?/i);
  const maxPrice = priceMatch
    ? parseInt(priceMatch[1], 10) * (priceMatch[2]?.toLowerCase() === 'k' ? 1000 : priceMatch[2] ? 1 : 1000)
    : null;

  // Department / style keywords
  let pool = [...products];
  let topicLabel = 'signature pieces';
  if (q.includes('abaya') || q.includes('dress') || q.includes('jilbab') || q.includes('kaftan')) {
    pool = pool.filter((p) => p.category === 'abayas' || p.category === 'bridal');
    topicLabel = 'abayas & modest dresses';
  } else if (q.includes('bridal') || q.includes('wedding') || q.includes('nikah') || q.includes('kuhingira') || q.includes('ceremon')) {
    pool = pool.filter((p) => p.category === 'bridal');
    topicLabel = 'bridal & ceremonial pieces';
  } else if (q.includes('hijab') || q.includes('scarf') || q.includes('shawl') || q.includes('underscarf') || q.includes('jalabibi') || q.includes('turban')) {
    pool = pool.filter((p) => p.category === 'hijabs');
    topicLabel = 'hijabs & scarves';
  } else if (q.includes('men') || q.includes('thobe') || q.includes('kanzu') || q.includes('kofi') || q.includes('bisht') || q.includes('husband') || q.includes('brother')) {
    pool = pool.filter((p) => p.category === 'mens');
    topicLabel = 'men’s Islamic wear';
  } else if (q.includes('kid') || q.includes('child') || q.includes('boy') || q.includes('girl') || q.includes('junior')) {
    pool = pool.filter((p) => p.category === 'kids');
    topicLabel = 'kids modest wear';
  } else if (q.includes('bag') || q.includes('clutch') || q.includes('tote') || q.includes('shoe') || q.includes('mule') || q.includes('heel') || q.includes('sandal')) {
    pool = pool.filter((p) => p.category === 'bags-shoes');
    topicLabel = 'bags & footwear';
  } else if (q.includes('perfume') || q.includes('oud') || q.includes('bakhoor') || q.includes('prayer') || q.includes('mat') || q.includes('art') || q.includes('gift') || q.includes('home')) {
    pool = pool.filter((p) => p.category === 'perfumes-prayer');
    topicLabel = 'oud perfumes & prayer essentials';
  }

  if (maxPrice) {
    const filtered = pool.filter((p) => p.price <= maxPrice);
    if (filtered.length > 0) pool = filtered;
  }

  // Score by keyword overlap
  const words = q.split(/\s+/).filter((w) => w.length > 2);
  pool.sort((a, b) => {
    const scoreA = words.reduce((s, w) => s + ((a.name + ' ' + a.description).toLowerCase().includes(w) ? 2 : 0), a.featured ? 1 : 0);
    const scoreB = words.reduce((s, w) => s + ((b.name + ' ' + b.description).toLowerCase().includes(w) ? 2 : 0), b.featured ? 1 : 0);
    return scoreB - scoreA;
  });

  const recs = pool.slice(0, 3);
  if (recs.length === 0) {
    return {
      reply: `Welcome to **Hijab Link UG**! I can help you discover abayas, bridal wear, hijabs, men's kanzus, kids outfits, bags, shoes, Arabian oud, and prayer mats — or guide you on Mobile Money checkout and directions to our **65 Main Street, Jinja** boutique.`,
      recommendedProductIds: ['hl-01', 'hl-13', 'hl-33'],
    };
  }

  const budgetNote = maxPrice ? ` under **${formatUGX(maxPrice)}**` : '';
  const listText = recs
    .map((p) => `• **${p.name}** — ${formatUGX(p.price)}`)
    .join('\n');

  return {
    reply: `Here are my top **${topicLabel}** picks${budgetNote} from our Jinja boutique:\n\n${listText}\n\nTap any card below to inspect sizes, colors, or add straight to your bag.`,
    recommendedProductIds: recs.map((p) => p.id),
  };
}

export async function askConcierge(
  userText: string,
  history: ChatMessage[],
  products: Product[],
  settings: StoreSettings
): Promise<ConciergeResponse> {
  const geminiKey = import.meta.env.VITE_GEMINI_API_KEY as string | undefined;
  const groqKey = import.meta.env.VITE_GROQ_API_KEY as string | undefined;
  const systemPrompt = buildSystemPrompt(products, settings);

  // 1. Try Gemini if configured
  if (geminiKey) {
    try {
      const contents = [
        { role: 'user', parts: [{ text: systemPrompt }] },
        ...history.slice(-6).map((m) => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.content }],
        })),
        { role: 'user', parts: [{ text: userText }] },
      ];
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents }),
        }
      );
      if (res.ok) {
        const data = await res.json();
        const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (raw) {
          return {
            reply: raw.replace(/\[hl-\d{2}\]/gi, '').trim(),
            recommendedProductIds: extractIds(raw, products),
          };
        }
      }
    } catch {
      // fall through cleanly
    }
  }

  // 2. Try Groq if configured
  if (groqKey) {
    try {
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${groqKey}`,
        },
        body: JSON.stringify({
          model: 'llama-3.1-8b-instant',
          messages: [
            { role: 'system', content: systemPrompt },
            ...history.slice(-6).map((m) => ({ role: m.role, content: m.content })),
            { role: 'user', content: userText },
          ],
          temperature: 0.6,
          max_tokens: 350,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const raw = data?.choices?.[0]?.message?.content;
        if (raw) {
          return {
            reply: raw.replace(/\[hl-\d{2}\]/gi, '').trim(),
            recommendedProductIds: extractIds(raw, products),
          };
        }
      }
    } catch {
      // fall through cleanly
    }
  }

  // 3. Smart local RAG catalog fallback (instant, zero-cost, offline-safe)
  return localRagFallback(userText, products, settings);
}
