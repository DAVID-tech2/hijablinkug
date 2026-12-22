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

  return `You are **Hijab Link Support Assistant**, the friendly shopping assistant for **${settings.storeName}**, a modest Islamic fashion boutique in Jinja, Uganda.

STORE DETAILS:
- Address: ${settings.address} (${settings.landmark})
- Phone / WhatsApp: +${settings.whatsappNumber}
- Tagline: "${settings.tagline}"
- Business Hours: ${settings.businessHours}
- Payments: MTN MoMo (Code: ${settings.mtnMomoCode}, Name: ${settings.mtnMomoName}), Airtel Money (Code: ${settings.airtelMoneyCode}, Name: ${settings.airtelMoneyName}), or Pay on Delivery / In-Store Pickup.
- Delivery Policy: Delivery fees are NOT charged at checkout. After a customer places an order, the Hijab Link UG support team calls or WhatsApps them to confirm their location and agree on the delivery fee. In-store pickup at 65 Main Street, Jinja is free.

CATALOG (UGX):
${catalogSummary}

INSTRUCTIONS:
1. Be warm, natural, clear, and concise.
2. When suggesting products, include exact IDs in brackets like [hl-01] so the UI displays clickable product cards.
3. Help with sizes (Turkish 38–52, S–XXL, Free Size, thobe lengths 54–62), outfit matching, Mobile Money payments, and directions.
4. Keep replies under 130 words.`;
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

function localFallback(
  userText: string,
  products: Product[],
  settings: StoreSettings
): ConciergeResponse {
  const q = userText.toLowerCase();

  if (q.includes('where') || q.includes('location') || q.includes('jinja') || q.includes('direction') || q.includes('address') || q.includes('open') || q.includes('hour')) {
    return {
      reply: `Visit **${settings.storeName}** at **${settings.address}** (${settings.landmark}).\n\nHours: ${settings.businessHours}\nCall / WhatsApp: ${settings.displayPhone}\n\nIn-store pickup is **FREE**!`,
      recommendedProductIds: [],
    };
  }

  if (q.includes('pay') || q.includes('momo') || q.includes('mtn') || q.includes('airtel') || q.includes('delivery') || q.includes('fee') || q.includes('track') || q.includes('order')) {
    return {
      reply: `**Payments & Delivery:**\n• **MTN MoMo:** Dial *165*3# → Code **${settings.mtnMomoCode}** (${settings.mtnMomoName})\n• **Airtel Money:** Dial *185*9# → Code **${settings.airtelMoneyCode}** (${settings.airtelMoneyName})\n• **Pay on Delivery / In-Store Pickup**\n\n**Delivery Fees:** Not added at checkout. Right after you place your order, our Hijab Link UG support team will call or WhatsApp you to agree on the delivery fee for your location.`,
      recommendedProductIds: [],
    };
  }

  if (q.includes('size') || q.includes('fit') || q.includes('fabric') || q.includes('measure')) {
    return {
      reply: `**Quick Size Guide:**\n• **Turkish Dresses & Sets:** Sizes 38–44 (S–L), 42–48 (M–XL), 44–52 (L–3XL)\n• **Abayas:** S (52"), M (54"), L (56"), XL (58"), XXL (60")\n• **Men’s Kanzus / Thobes:** 54 (S) to 62 (XXL)\n• **Hijabs:** Free Size — pair chiffon/silk with an anti-slip underscarf.`,
      recommendedProductIds: ['hl-15', 'hl-16'],
    };
  }

  const priceMatch = q.match(/(?:under|below|less than|<)\s*(\d+)\s*(k|000)?/i);
  const maxPrice = priceMatch
    ? parseInt(priceMatch[1], 10) * (priceMatch[2]?.toLowerCase() === 'k' ? 1000 : priceMatch[2] ? 1 : 1000)
    : null;

  let pool = [...products];
  let topic = 'popular picks';
  if (q.includes('abaya') || q.includes('dress') || q.includes('turkey') || q.includes('turkish')) {
    pool = pool.filter((p) => p.category === 'abayas' || p.category === 'bridal');
    topic = 'abayas & Turkish dresses';
  } else if (q.includes('bridal') || q.includes('wedding') || q.includes('kaftan') || q.includes('set')) {
    pool = pool.filter((p) => p.category === 'bridal');
    topic = 'bridal & co-ord sets';
  } else if (q.includes('hijab') || q.includes('scarf') || q.includes('shawl')) {
    pool = pool.filter((p) => p.category === 'hijabs');
    topic = 'hijabs & scarves';
  } else if (q.includes('men') || q.includes('thobe') || q.includes('kanzu') || q.includes('kofi')) {
    pool = pool.filter((p) => p.category === 'mens');
    topic = 'men’s wear';
  } else if (q.includes('kid') || q.includes('boy') || q.includes('girl')) {
    pool = pool.filter((p) => p.category === 'kids');
    topic = 'kids outfits';
  } else if (q.includes('bag') || q.includes('clutch') || q.includes('tote')) {
    pool = pool.filter((p) => p.category === 'bags');
    topic = 'bags & clutches';
  } else if (q.includes('shoe') || q.includes('mule') || q.includes('heel') || q.includes('sandal') || q.includes('loafer') || q.includes('flat')) {
    pool = pool.filter((p) => p.category === 'shoes');
    topic = 'shoes & footwear';
  } else if (q.includes('perfume') || q.includes('oud') || q.includes('bakhoor') || q.includes('prayer') || q.includes('mat')) {
    pool = pool.filter((p) => p.category === 'perfumes-prayer');
    topic = 'perfumes & prayer items';
  }

  if (maxPrice) {
    const filtered = pool.filter((p) => p.price <= maxPrice);
    if (filtered.length > 0) pool = filtered;
  }

  const recs = pool.slice(0, 3);
  return {
    reply: `Here are great **${topic}** options${maxPrice ? ` under **${formatUGX(maxPrice)}**` : ''}:\n\n${recs
      .map((p) => `• **${p.name}** — ${formatUGX(p.price)}`)
      .join('\n')}\n\nTap any item below to view sizes or add to your bag.`,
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

  // 1. Try Groq first (ultra-fast llama-3.1-8b-instant)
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
          max_tokens: 320,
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
      // fall through
    }
  }

  // 2. Try Gemini if configured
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
      // fall through
    }
  }

  // 3. Local catalog fallback
  return localFallback(userText, products, settings);
}
