import type { BlogPost, CategoryInfo, Order, StoreSettings, Testimonial } from '../types';

export const DEFAULT_SETTINGS: StoreSettings = {
  storeName: 'Hijab Link UG',
  tagline: 'Modest Dressing, Trendy Styles — Your Best Hijab Plug in Uganda.',
  address: '65 Main Street, Jinja, Uganda',
  landmark: 'Opposite Nabirye City House',
  whatsappNumber: '256705566928',
  displayPhone: '+256 705 566 928 / 0775 291 428',
  businessHours: 'Mon–Sat: 8:30 AM – 8:00 PM | Sun: 11:00 AM – 6:00 PM',
  mtnMomoCode: '248910',
  mtnMomoName: 'Hijab Link UG Boutique',
  airtelMoneyCode: '410528',
  airtelMoneyName: 'Hijab Link UG',
  announcementText:
    'Welcome to Hijab Link UG — New Turkish Abayas, Shoes & Perfumes In Stock • Free Pickup at 65 Main St, Jinja • WhatsApp +256 705 566 928',
  deliveryPolicyText:
    'Delivery fees are not charged at checkout. After you place your order, our Hijab Link UG support team calls or WhatsApps you to confirm availability and agree on the delivery fee for your location.',
  socialInstagram: 'https://www.instagram.com/hijab_link_ug/',
  socialTiktok: 'https://www.tiktok.com/@hijab_link_ug',
};

export const HERO_SLIDES = [
  {
    id: 'slide-1',
    productId: 'hl-hero-mustard',
    badge: 'Flagship Shop • 65 Main St, Jinja',
    title: 'Turkish Collections & Modest Fashion',
    subtitle: 'Step inside Hijab Link UG — abayas, bridal wear, hijabs, men’s kanzus, kids outfits, bags, shoes & oud perfumes.',
    image: '/images/boutique/hero-storefront.webp',
    price: 165000,
    compareAt: 215000,
  },
  {
    id: 'slide-2',
    productId: 'hl-hero-mustard',
    badge: 'Featured Look • Just In',
    title: 'Mustard Gold Belted Modest Maxi Abaya',
    subtitle: 'Flowing silhouette with matching waist belt and subtle beaded cuffs — available in S to XXL.',
    image: '/images/boutique/hero-mustard-abaya.webp',
    price: 165000,
    compareAt: 215000,
  },
  {
    id: 'slide-3',
    productId: 'hl-01',
    badge: 'New Arrival • Turkey 42–48',
    title: 'Belted Leopard Print Modest Dress',
    subtitle: 'Signature Turkish cut from our Jinja boutique — effortless drape and statement elegance.',
    image: '/images/boutique/look-02.jpg',
    price: 165000,
    compareAt: 210000,
  },
  {
    id: 'slide-4',
    productId: 'hl-12',
    badge: 'Bestseller • Embroidered Co-ord',
    title: 'Ivory & Burgundy Floral Tunic Set',
    subtitle: 'Two-piece tailored modest ensemble crafted for Jumuah, introductions, and special occasions.',
    image: '/images/boutique/look-12.jpg',
    price: 195000,
    compareAt: 245000,
  },
  {
    id: 'slide-5',
    productId: 'hl-02',
    badge: 'Boutique Favorite',
    title: 'Pleated-Sleeve Pearl Detail Abaya',
    subtitle: 'Breathable everyday luxury with refined ruffled cuffs and delicate neckline embellishment.',
    image: '/images/boutique/look-07.jpg',
    price: 155000,
    compareAt: 195000,
  },
];

// 8 INDEPENDENT CATEGORIES (Bags & Shoes separated)
export const CATEGORIES: CategoryInfo[] = [
  {
    id: 'abayas',
    title: 'Abayas & Dresses',
    subtitle: 'Turkish styles, belted maxis & daily jilbabs',
    image: '/images/boutique/look-07.jpg',
    badge: 'Hot',
  },
  {
    id: 'bridal',
    title: 'Bridal & Co-ords',
    subtitle: 'Occasion kaftans & embroidered sets',
    image: '/images/boutique/look-12.jpg',
    badge: 'New',
  },
  {
    id: 'hijabs',
    title: 'Hijabs & Scarves',
    subtitle: 'Headscarves, sharias, silk & underscarves',
    image: '/images/boutique/look-10.jpg',
  },
  {
    id: 'mens',
    title: "Men's Wear",
    subtitle: 'Thobes, kanzus & Muslim prayer caps',
    image: '/images/products/mens/simple-thobe-kanzu.jpg',
  },
  {
    id: 'kids',
    title: 'Kids Section',
    subtitle: 'Girls sharias, boys kanzus & outfits',
    image: '/images/products/kids/qatari-kids-kanzu.jpg',
  },
  {
    id: 'bags',
    title: 'Bags',
    subtitle: 'Clutches, structured totes & crossbody bags',
    image: '/images/products/bags-shoes/beaded-clutch.jpg',
  },
  {
    id: 'shoes',
    title: 'Shoes',
    subtitle: 'Heels, slides, formal & casual footwear',
    image: '/images/products/bags-shoes/white-kitten-mules.jpg',
    badge: 'Trending',
  },
  {
    id: 'perfumes-prayer',
    title: 'Perfumes & Prayer',
    subtitle: 'Arabian oud, bakhoor, mats & wall art',
    image: '/images/products/perfumes-prayer/inara-oud.jpg',
    badge: 'Gifts',
  },
];

export const SEED_TESTIMONIALS: Testimonial[] = [
  {
    id: 'rev-1',
    name: 'Amina Nabirye',
    location: 'Jinja Town',
    rating: 5,
    comment:
      'I picked up my Turkish belted abaya right opposite Nabirye City House. The fabric is so breathable and the fitting was exact. Best hijab shop in Jinja!',
    productTag: 'Belted Leopard Dress',
    date: '2 weeks ago',
    avatar: '/images/testimonials/avatar-amina.jpg',
  },
  {
    id: 'rev-2',
    name: 'Ibrahim Ssemwogerere',
    location: 'Kampala',
    rating: 5,
    comment:
      'Ordered a Gulf thobe, prayer cap, and Swiss Arabian Inara Oud. Their team called me in 10 minutes to agree on courier delivery and it arrived the very next morning.',
    productTag: 'Classic Gulf Thobe',
    date: '1 month ago',
    avatar: '/images/testimonials/avatar-ibrahim.jpg',
  },
  {
    id: 'rev-3',
    name: 'Mariam Kagoda',
    location: 'Iganga',
    rating: 5,
    comment:
      'Got my ivory & burgundy co-ord set and matching beaded clutch for a Kuhingira. Everyone kept asking where I bought my outfit — definitely coming back!',
    productTag: 'Floral Tunic Set',
    date: '3 weeks ago',
    avatar: '/images/testimonials/avatar-mariam.jpg',
  },
  {
    id: 'rev-4',
    name: 'Fatuma Namukose',
    location: 'Bugembe, Jinja',
    rating: 5,
    comment:
      'Finally a modest boutique that carries nice shoes, bags, kids outfits, AND real oud perfumes all under one roof. Delivery fee negotiation via phone felt very fair.',
    productTag: 'Ladies Kitten Heels',
    date: '5 days ago',
    avatar: '/images/testimonials/avatar-fatuma.jpg',
  },
];

export const SEED_BLOG_POSTS: BlogPost[] = [
  {
    id: 'blog-1',
    title: 'How to Style a Turkish Belted Abaya from Jumuah to Evening',
    category: 'Style Guide',
    readTime: '3 min read',
    date: '2026-12-18',
    views: 1248,
    excerpt:
      'Simple layering tips for pairing structured Turkish dresses with silk hijabs, neutral heels, and statement clutches.',
    image: '/images/boutique/look-02.jpg',
    content: [
      'Turkish belted abayas are one of the most versatile modest silhouettes in Uganda right now. Their structured waist defines shape gently while maintaining full modest coverage.',
      'For daytime or Jumuah, pair printed dresses with a solid chiffon or jersey hijab in the darkest color of the print (black, espresso, or taupe) and comfortable block heels or flat slides.',
      'For evening dinners or introductions, swap in a beaded evening clutch, add soft pearl pins, and layer a warm Arabian oud fragrance like Inara Oud or Khamrah Qahwa.',
    ],
  },
  {
    id: 'blog-2',
    title: 'Choosing the Right Hijab Fabric for Uganda’s Warm Weather',
    category: 'Fashion Tips',
    readTime: '4 min read',
    date: '2026-12-12',
    views: 982,
    excerpt:
      'Chiffon, jersey, silk-touch, or instant jalabibi? Here is how each fabric performs during sunny days in Jinja and Kampala.',
    image: '/images/boutique/look-07.jpg',
    content: [
      'Breathability matters most when dressing modestly all day. Cotton-blend jersey hijabs are our #1 pick for errands, work, and campus because they stay put without slipping.',
      'For formal events and weddings, Turkish silk-touch chiffon creates an elegant crisp drape — always anchor it with an anti-slip ninja underscarf.',
      'Keep two everyday neutrals (obsidian black and warm taupe) plus one champagne shawl in your wardrobe and you will always be ready.',
    ],
  },
  {
    id: 'blog-3',
    title: 'Eid & Nikah Gift Box Ideas: Oud, Bakhoor & Prayer Mats',
    category: 'Shopping Guide',
    readTime: '2 min read',
    date: '2026-12-05',
    views: 845,
    excerpt:
      'Thoughtful Islamic gift combinations for spouses, parents, and friends available right at 65 Main Street, Jinja.',
    image: '/images/products/perfumes-prayer/inara-oud.jpg',
    content: [
      'A velvet padded prayer mat paired with an electric gold bakhoor burner makes an unforgettable housewarming or wedding gift.',
      'For men, combine a crisp Gulf kanzu/thobe, an embroidered cream kofi cap, and a boxed Arabian oud perfume.',
      'Message us on WhatsApp (+256 705 566 928) and our Jinja team will gladly help assemble and wrap a custom gift bundle.',
    ],
  },
  {
    id: 'blog-4',
    title: 'Trending Modest Co-ords & Footwear Pairings for 2026',
    category: 'Trends',
    readTime: '3 min read',
    date: '2026-11-29',
    views: 719,
    excerpt:
      'From embroidered tunic sets to square-toe flat slides and bow block heels — effortless outfits for every invitation.',
    image: '/images/boutique/look-12.jpg',
    content: [
      'Two-piece modest co-ord sets continue to lead occasion wear across Jinja and Kampala thanks to their tailored comfort and clean silhouette.',
      'Pair ivory and burgundy sets with cream slingback block heels or classic kitten mules for effortless all-day wear at Nikahs and Kuhingira ceremonies.',
      'Finish with a structured mini top-handle bag and a light spritz of Lattafa Bade’e Al Oud for lasting presence.',
    ],
  },
];

// Exactly ONE sample demo order for illustrating the order workflow to the business owner.
// Real customer orders appear here automatically as customers check out.
export const SEED_ORDERS: Order[] = [
  {
    id: 'HL-DEMO-001',
    createdAt: '2026-12-22T09:00:00.000Z',
    customerEmail: 'demo-owner-preview@hijablinkug.com',
    customerName: 'Sample Order (Owner Demo)',
    phone: '0705 566 928',
    address: 'In-Store Pickup — 65 Main Street, Jinja',
    notes: 'Sample order showing how incoming customer orders appear.',
    deliveryMethod: 'jinja_pickup',
    deliveryFee: 0,
    deliveryNote: 'Free in-store pickup',
    paymentMethod: 'pay_on_delivery',
    isDemo: true,
    items: [
      {
        productId: 'hl-hero-mustard',
        name: 'Mustard Gold Belted Modest Maxi Abaya',
        image: '/images/boutique/hero-mustard-abaya.webp',
        price: 165000,
        size: 'L',
        color: 'Mustard Gold',
        quantity: 1,
      },
    ],
    subtotal: 165000,
    total: 165000,
    status: 'pending',
  },
];
