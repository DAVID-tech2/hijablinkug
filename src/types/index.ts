export type DepartmentId =
  | 'all'
  | 'abayas'
  | 'bridal'
  | 'hijabs'
  | 'mens'
  | 'kids'
  | 'bags-shoes'
  | 'perfumes-prayer';

export interface ProductColor {
  name: string;
  hex: string;
}

export interface Product {
  id: string;
  name: string;
  category: Exclude<DepartmentId, 'all'>;
  price: number;
  compareAtPrice?: number | null;
  description: string;
  fabricOrNotes?: string;
  image: string;
  gallery?: string[];
  sizes: string[];
  colors: ProductColor[];
  stock: number;
  featured: boolean;
  isNew: boolean;
  rating: number;
  reviewsCount: number;
  source?: string;
}

export interface CategoryInfo {
  id: Exclude<DepartmentId, 'all'>;
  title: string;
  subtitle: string;
  image: string;
  badge?: string;
}

export interface CartItem {
  key: string; // productId + size + color
  product: Product;
  size: string;
  color: string;
  quantity: number;
}

export type DeliveryMethod = 'jinja_pickup' | 'jinja_local' | 'kampala_upcountry';

export type PaymentMethod = 'mtn_momo' | 'airtel_money' | 'pay_on_delivery';

export type OrderStatus = 'pending' | 'paid' | 'dispatched' | 'completed' | 'cancelled';

export interface Order {
  id: string;
  createdAt: string;
  customerName: string;
  phone: string;
  address: string;
  notes?: string;
  deliveryMethod: DeliveryMethod;
  deliveryFee: number;
  paymentMethod: PaymentMethod;
  transactionId?: string;
  items: {
    productId: string;
    name: string;
    image: string;
    price: number;
    size: string;
    color: string;
    quantity: number;
  }[];
  subtotal: number;
  total: number;
  status: OrderStatus;
}

export interface StoreSettings {
  storeName: string;
  tagline: string;
  address: string;
  landmark: string;
  whatsappNumber: string; // digits only e.g. 256705566928
  displayPhone: string;
  businessHours: string;
  mtnMomoCode: string;
  mtnMomoName: string;
  airtelMoneyCode: string;
  airtelMoneyName: string;
  announcementText: string;
  deliveryFees: {
    jinja_pickup: number;
    jinja_local: number;
    kampala_upcountry: number;
  };
  socialInstagram: string;
  socialTiktok: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  recommendedProductIds?: string[];
}
