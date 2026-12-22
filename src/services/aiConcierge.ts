import type { ChatMessage, Product, StoreSettings } from '../types';
import { formatUGX } from '../lib/format';

interface ConciergeResponse {
  reply: string;
  recommendedProductIds: string[];
}

function parseMaxPrice(q: string): number | null {
  const m = q.match(/(?:under|below|less than|max|budget|within|<)\s*(?:ugx|ush)?\s*(\d+(?:\.\d+)?)\s*(k|000)?/i);
  if (!m) return null;
  const num = parseFloat(m[1]);
  if (Number.isNaN(num)) return null;
  if (m[2]?.toLowerCase() === 'k') return num * 1000;
  if (m[2] === '000') return num * 1000;
  return num < 1000 ? num * 1000 : num;
}

/**
 * Lightweight RAG retriever: ranks all 100 products against the user's question
 * so both the LLM and the offline fallback reason over exact relevant items.
 */
function retrieveRelevantProducts(query: string, products: Product[], maxCount = 8): Product[] {
  const q = query.toLowerCase();
  const maxPrice = parseMaxPrice(q);
  const tokens = q
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !['the', 'and', 'for', 'with', 'you', 'show', 'want', 'need', 'have', 'can', 'any', 'what', 'how', 'under', 'below'].includes(w));

  const catBoosts: Record<string, string[]> = {
    abayas: ['abaya', 'dress', 'maxi', 'mustard', 'turkish', 'turkey', 'jilbab', 'gandoura', 'leopard', 'kaftan'],
    bridal: ['bridal', 'wedding', 'nikah', 'kuhingira', 'ceremon', 'gown', 'coord', 'co-ord', 'set', 'party', 'occasion'],
    hijabs: ['hijab', 'scarf', 'scarves', 'headscarf', 'shawl', 'chiffon', 'jersey', 'glitter', 'rhinestone', 'underscarf', 'jalabibi', 'sharia'],
    mens: ['men', 'man', 'male', 'thobe', 'kanzu', 'kofi', 'cap', 'taqiyah', 'prayer cap', 'arafat', 'husband', 'brother', 'dad', 'father'],
    kids: ['kid', 'kids', 'child', 'children', 'boy', 'boys', 'girl', 'girls', 'toddler', 'junior', 'son', 'daughter'],
    bags: ['bag', 'bags', 'purse', 'satchel', 'tote', 'clutch', 'crossbody', 'handbag'],
    shoes: ['shoe', 'shoes', 'heel', 'heels', 'flat', 'flats', 'sandal', 'sandals', 'slide', 'slides', 'loafer', 'loafers', 'sneaker', 'sneakers', 'mule', 'mules', 'footwear'],
    'perfumes-prayer': ['perfume', 'perfumes', 'oud', 'scent', 'fragrance', 'mist', 'lattafa', 'ajmal', 'bakhoor', 'burner', 'prayer', 'mat', 'sajjada', 'janamaz', 'rug', 'art', 'wall', 'gift'],
  };

  let scored = products
    .filter((p) => (maxPrice ? p.price <= maxPrice : true))
    .map((p) => {
      let score = p.featured ? 1 : 0;
      const hay = `${p.name} ${p.description} ${p.category} ${p.colors.map((c) => c.name).join(' ')}`.toLowerCase();

      for (const [cat, words] of Object.entries(catBoosts)) {
        if (p.category === cat && words.some((w) => q.includes(w))) score += 6;
      }
      for (const tok of tokens) {
        if (p.name.toLowerCase().includes(tok)) score += 5;
        else if (hay.includes(tok)) score += 2;
      }
      if (q.includes('cheap') || q.includes('affordable') || q.includes('lowest')) {
        score += Math.max(0, 5 - p.price / 50000);
      }
      return { p, score };
    });

  if (maxPrice && scored.length === 0) {
    scored = products
      .sort((a, b) => a.price - b.price)
      .slice(0, maxCount)
      .map((p) => ({ p, score: 1 }));
  }

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, maxCount)
    .map((x) => x.p);
}

function buildSystemPrompt(
  relevantProducts: Product[],
  totalCount: number,
  settings: StoreSettings
): string {
  const catalogContext = relevantProducts
    .map(
      (p) =>
        `[${p.id}] ${p.name} | Category: ${p.category} | Price: ${formatUGX(p.price)} | Sizes: ${p.sizes.join('/')} | Stock: ${p.stock} | Note: ${p.description}`
    )
    .join('\n');

  return `You are the helpful, natural, intelligent shopping assistant for **${settings.storeName}**, a real modest Islamic fashion boutique in Jinja, Uganda.

BUSINESS FACTS:
- Location: ${settings.address} (${settings.landmark})
- Phone / WhatsApp: ${settings.displayPhone} (WhatsApp link: +${settings.whatsappNumber})
- Hours: ${settings.businessHours}
- Catalog: ${totalCount} products across 8 independent categories: Abayas & Dresses, Bridal & Co-ords, Hijabs & Scarves, Men's Wear (thobes, kanzus, Muslim prayer caps/kofis), Kids Section (boys & girls modest wear), Bags, Shoes (men's & women's casual and formal), and Perfumes & Prayer Goods (Arabian oud, bakhoor, prayer mats, Islamic art).
- Payments: Pay on Delivery / In-Store Pickup, MTN Mobile Money (*165*3#, Code: ${settings.mtnMomoCode}, ${settings.mtnMomoName}), Airtel Money (*185*9#, Code: ${settings.airtelMoneyCode}, ${settings.airtelMoneyName}).
- Delivery Fees: NOT charged at checkout! After placing an order, our support team calls or WhatsApps the customer to confirm items and agree on the delivery fee for their location. In-store pickup in Jinja is FREE.
- Exchanges: Unworn items with tags can be exchanged within 3 days.

RELEVANT MATCHING PRODUCTS (use exact IDs in brackets like [hl-01] ONLY when recommending products):
${catalogContext}

STRICT RULES:
1. ACTUALLY ANSWER THE USER'S EXACT QUESTION clearly, warmly, and concisely (2–5 sentences unless listing items).
2. If the user simply greets ("hi", "salam", "hello") or says "thanks", reply naturally WITHOUT recommending random products.
3. NEVER invent prices, phone numbers, or products not in the context above.
4. Only include [hl-...] IDs when the user is asking for product suggestions or shopping help.`;
}

function extractIds(text: string, products: Product[]): string[] {
  const valid = new Set(products.map((p) => p.id));
  const matches = text.match(/hl-[a-z0-9-]+/gi) || [];
  const unique: string[] = [];
  for (const m of matches) {
    const id = m.toLowerCase();
    if (valid.has(id) && !unique.includes(id)) unique.push(id);
  }
  return unique.slice(0, 3);
}

function smartLocalFallback(
  userText: string,
  products: Product[],
  settings: StoreSettings
): ConciergeResponse {
  const q = userText.toLowerCase().trim();

  // Greetings
  if (/^(hi|hello|hey|salam|assalam|salaam|good\s+(morning|afternoon|evening)|how are you)\b/.test(q) && q.split(/\s+/).length <= 5) {
    return {
      reply: `Wa Alaikum Assalam & welcome to **${settings.storeName}**! How can I help you today? I can help you find abayas, shoes, bags, men’s kanzus/prayer caps, kids outfits, perfumes, check sizes, or explain delivery & payment.`,
      recommendedProductIds: [],
    };
  }

  // Gratitude / farewell
  if (/^(thank|thanks|jazak|shukran|ok|okay|alright|bye|cool|great)\b/.test(q) && q.split(/\s+/).length <= 6) {
    return {
      reply: `You're very welcome! If you need anything else, I'm right here — or tap **WhatsApp** to chat directly with our Jinja shop team on **${settings.displayPhone}**.`,
      recommendedProductIds: [],
    };
  }

  // Location / hours / phone / contact
  if (/(where|location|address|direction|find you|jinja|open|hour|close|phone|call|number|contact)/.test(q)) {
    return {
      reply: `Visit **${settings.storeName}** at **${settings.address}** (${settings.landmark}).\n\n• **Hours:** ${settings.businessHours}\n• **Call / WhatsApp:** ${settings.displayPhone}\n• **In-Store Pickup:** FREE!`,
      recommendedProductIds: [],
    };
  }

  // Delivery / payment / MoMo / Airtel / exchange
  if (/(deliver|shipping|fee|pay|momo|mtn|airtel|cash|order|track|exchange|return)/.test(q)) {
    return {
      reply: `**How Ordering & Payment Work:**\n• **Delivery Fees:** NOT charged at checkout — our team calls or WhatsApps you right after you order to agree on the delivery fee for your area. Pickup at 65 Main Street, Jinja is **FREE**.\n• **Payments:** Pay on Delivery/Pickup, **MTN MoMo** (*165*3#, Code **${settings.mtnMomoCode}**), or **Airtel Money** (*185*9#, Code **${settings.airtelMoneyCode}**).\n• **Exchanges:** Unworn items with tags within 3 days.`,
      recommendedProductIds: [],
    };
  }

  // Size / fit / fabric guide
  if (/(size|fit|measure|fabric|material|turkish|abaya length|kanzu size|shoe size)/.test(q)) {
    return {
      reply: `**Size Guide:**\n• **Turkish Dresses & Sets:** 38–40 (S/M), 42–44 (M/L), 46–48 (XL), 50–52 (XXL/3XL)\n• **Abayas:** S (52"), M (54"), L (56"), XL (58"), XXL (60")\n• **Men’s Thobes / Kanzus:** 54 (S) to 62 (XXL)\n• **Shoes:** Ladies EU 37–41 • Men EU 40–45\n\nYou can also open our full **Size Guide** from the **Pages** menu!`,
      recommendedProductIds: [],
    };
  }

  // Smart product retrieval
  const matches = retrieveRelevantProducts(userText, products, 3);
  if (!matches.length) {
    return {
      reply: `I couldn't find an exact match for that. Try asking about *abayas*, *shoes*, *bags*, *men’s kanzus*, *prayer caps*, *kids outfits*, *hijabs*, or *oud perfumes* — or message us on WhatsApp (**${settings.displayPhone}**).`,
      recommendedProductIds: [],
    };
  }

  const maxPrice = parseMaxPrice(q);
  return {
    reply: `Here are the best matching items${maxPrice ? ` within **${formatUGX(maxPrice)}**` : ''} from our catalog:\n\n${matches
      .map((p) => `• **${p.name}** — ${formatUGX(p.price)}`)
      .join('\n')}\n\nTap any card below to inspect sizes, colors, or add to cart.`,
    recommendedProductIds: matches.map((p) => p.id),
  };
}

export async function askConcierge(
  userText: string,
  history: ChatMessage[],
  products: Product[],
  settings: StoreSettings
): Promise<ConciergeResponse> {
  const groqKey = import.meta.env.VITE_GROQ_API_KEY as string | undefined;
  const geminiKey = import.meta.env.VITE_GEMINI_API_KEY as string | undefined;

  const isSmallTalk =
    /^(hi|hello|hey|salam|assalam|thank|thanks|jazak|ok|bye)\b/i.test(userText.trim()) &&
    userText.trim().split(/\s+/).length <= 5;

  const relevantProducts = isSmallTalk ? [] : retrieveRelevantProducts(userText, products, 10);
  const systemPrompt = buildSystemPrompt(relevantProducts, products.length, settings);

  // 1. Try Groq (llama-3.3-70b-versatile → llama-3.1-8b-instant)
  if (groqKey) {
    for (const model of ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant']) {
      try {
        const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${groqKey}`,
          },
          body: JSON.stringify({
            model,
            messages: [
              { role: 'system', content: systemPrompt },
              ...history.slice(-8).map((m) => ({ role: m.role, content: m.content })),
              { role: 'user', content: userText },
            ],
            temperature: 0.45,
            max_tokens: 350,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          const raw = data?.choices?.[0]?.message?.content;
          if (raw) {
            return {
              reply: raw.replace(/\[hl-[a-z0-9-]+\]/gi, '').trim(),
              recommendedProductIds: isSmallTalk ? [] : extractIds(raw, products),
            };
          }
        }
      } catch {
        // try next model
      }
    }
  }

  // 2. Try Gemini 2.0 Flash
  if (geminiKey) {
    try {
      const contents = [
        { role: 'user', parts: [{ text: systemPrompt }] },
        ...history.slice(-8).map((m) => ({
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
            reply: raw.replace(/\[hl-[a-z0-9-]+\]/gi, '').trim(),
            recommendedProductIds: isSmallTalk ? [] : extractIds(raw, products),
          };
        }
      }
    } catch {
      // fall through
    }
  }

  // 3. Smart RAG local fallback
  return smartLocalFallback(userText, products, settings);
}
