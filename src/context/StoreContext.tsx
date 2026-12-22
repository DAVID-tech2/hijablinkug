import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  collection,
  doc,
  getDocs,
  setDoc,
  deleteDoc,
  updateDoc,
  getDoc,
} from 'firebase/firestore';
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  type User,
} from 'firebase/auth';
import type {
  CartItem,
  DeliveryMethod,
  DepartmentId,
  Order,
  OrderStatus,
  Product,
  StoreSettings,
} from '../types';
import { SEED_PRODUCTS } from '../data/products';
import { DEFAULT_SETTINGS, SEED_ORDERS } from '../data/store';
import { auth, db, isFirebaseConfigured } from '../services/firebase';

const STORAGE_KEYS = {
  products: 'hl_products_v2',
  orders: 'hl_orders_v2',
  settings: 'hl_settings_v2',
  cart: 'hl_cart_v2',
  wishlist: 'hl_wishlist_v2',
  sessionAdmin: 'hl_session_v2',
};

// Configured admin credentials (checked via Firebase Auth when keys are set,
// or fallback email match when testing before Firebase Web API key is added)
const ADMIN_EMAILS = ['admin@hijablinkug.com', 'hijablinkug@gmail.com'];

export interface ToastMessage {
  id: string;
  title: string;
  type: 'success' | 'info' | 'error';
}

interface StoreContextValue {
  products: Product[];
  orders: Order[];
  settings: StoreSettings;
  cart: CartItem[];
  wishlistIds: string[];
  toggleWishlist: (id: string) => void;
  deliveryMethod: DeliveryMethod;
  setDeliveryMethod: (m: DeliveryMethod) => void;
  cartCount: number;
  cartSubtotal: number;
  cartTotal: number;
  // Cart ops
  addToCart: (product: Product, size: string, color: string, quantity?: number) => void;
  updateCartQty: (key: string, delta: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  // Product ops
  saveProduct: (product: Product) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  seedDatabase: () => Promise<void>;
  // Order ops
  placeOrder: (order: Order) => Promise<void>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  // Settings ops
  updateSettings: (next: StoreSettings) => Promise<void>;
  // Navigation / UI
  route: 'store' | 'manage';
  navigate: (r: 'store' | 'manage') => void;
  activeDepartment: DepartmentId;
  setActiveDepartment: (d: DepartmentId) => void;
  isCartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  isWishlistOpen: boolean;
  setWishlistOpen: (open: boolean) => void;
  isCheckoutOpen: boolean;
  setCheckoutOpen: (open: boolean) => void;
  isAccountOpen: boolean;
  setAccountOpen: (open: boolean) => void;
  quickViewProduct: Product | null;
  setQuickViewProduct: (p: Product | null) => void;
  detailProduct: Product | null;
  setDetailProduct: (p: Product | null) => void;
  isConciergeOpen: boolean;
  setConciergeOpen: (open: boolean) => void;
  // Auth
  currentUser: User | null;
  sessionEmail: string | null;
  isManagerAuthenticated: boolean;
  signInAccount: (email: string, password: string) => Promise<{ ok: boolean; error?: string; isManager?: boolean }>;
  signOutAccount: () => Promise<void>;
  // Toast
  toasts: ToastMessage[];
  showToast: (title: string, type?: 'success' | 'info' | 'error') => void;
  loading: boolean;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(() =>
    loadJson<Product[]>(STORAGE_KEYS.products, SEED_PRODUCTS)
  );
  const [orders, setOrders] = useState<Order[]>(() =>
    loadJson<Order[]>(STORAGE_KEYS.orders, SEED_ORDERS)
  );
  const [settings, setSettings] = useState<StoreSettings>(() =>
    loadJson<StoreSettings>(STORAGE_KEYS.settings, DEFAULT_SETTINGS)
  );
  const [cart, setCart] = useState<CartItem[]>(() =>
    loadJson<CartItem[]>(STORAGE_KEYS.cart, [])
  );
  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    loadJson<string[]>(STORAGE_KEYS.wishlist, [])
  );
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('jinja_pickup');
  const [route, setRoute] = useState<'store' | 'manage'>(() =>
    window.location.pathname.startsWith('/admin') ||
    window.location.pathname.startsWith('/manage') ||
    window.location.hash === '#/manage'
      ? 'manage'
      : 'store'
  );
  const [activeDepartment, setActiveDepartment] = useState<DepartmentId>('all');
  const [isCartOpen, setCartOpen] = useState(false);
  const [isWishlistOpen, setWishlistOpen] = useState(false);
  const [isCheckoutOpen, setCheckoutOpen] = useState(false);
  const [isAccountOpen, setAccountOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);
  const [isConciergeOpen, setConciergeOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [sessionEmail, setSessionEmail] = useState<string | null>(() =>
    localStorage.getItem(STORAGE_KEYS.sessionAdmin)
  );
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [loading, setLoading] = useState(false);

  const showToast = useCallback((title: string, type: 'success' | 'info' | 'error' = 'success') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev.slice(-3), { id, title, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(products));
  }, [products]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
  }, [orders]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
  }, [settings]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
  }, [cart]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.wishlist, JSON.stringify(wishlistIds));
  }, [wishlistIds]);

  useEffect(() => {
    const onPop = () => {
      setRoute(
        window.location.pathname.startsWith('/admin') ||
          window.location.pathname.startsWith('/manage')
          ? 'manage'
          : 'store'
      );
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = useCallback((r: 'store' | 'manage') => {
    setRoute(r);
    const target = r === 'manage' ? '/manage' : '/';
    if (window.location.pathname !== target) {
      window.history.pushState({}, '', target);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    if (!auth) return;
    return onAuthStateChanged(auth, (u) => {
      setCurrentUser(u);
      if (u?.email) setSessionEmail(u.email);
    });
  }, []);

  // Firestore hydration when configured
  useEffect(() => {
    if (!db) return;
    let active = true;
    (async () => {
      setLoading(true);
      try {
        const prodSnap = await getDocs(collection(db, 'products'));
        if (active && !prodSnap.empty) {
          setProducts(prodSnap.docs.map((d) => d.data() as Product));
        }
        const orderSnap = await getDocs(collection(db, 'orders'));
        if (active && !orderSnap.empty) {
          const list = orderSnap.docs.map((d) => d.data() as Order);
          list.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
          setOrders(list);
        }
        const settingsDoc = await getDoc(doc(db, 'settings', 'store'));
        if (active && settingsDoc.exists()) {
          setSettings(settingsDoc.data() as StoreSettings);
        }
      } catch {
        // silently use local catalog
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const toggleWishlist = useCallback(
    (id: string) => {
      setWishlistIds((prev) => {
        const exists = prev.includes(id);
        showToast(exists ? 'Removed from saved items' : 'Saved to wishlist', 'info');
        return exists ? prev.filter((x) => x !== id) : [...prev, id];
      });
    },
    [showToast]
  );

  // Delivery fee is agreed with the support team AFTER placing the order
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const cartTotal = cartSubtotal;

  const addToCart = useCallback(
    (product: Product, size: string, color: string, quantity = 1) => {
      const key = `${product.id}__${size}__${color}`;
      setCart((prev) => {
        const existing = prev.find((i) => i.key === key);
        if (existing) {
          return prev.map((i) =>
            i.key === key ? { ...i, quantity: Math.min(product.stock || 99, i.quantity + quantity) } : i
          );
        }
        return [...prev, { key, product, size, color, quantity }];
      });
      showToast(`Added "${product.name}" to your bag`, 'success');
    },
    [showToast]
  );

  const updateCartQty = useCallback((key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) => (i.key === key ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0)
    );
  }, []);

  const removeFromCart = useCallback((key: string) => {
    setCart((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const saveProduct = useCallback(
    async (product: Product) => {
      setProducts((prev) => {
        const exists = prev.some((p) => p.id === product.id);
        return exists ? prev.map((p) => (p.id === product.id ? product : p)) : [product, ...prev];
      });
      if (db) {
        try {
          await setDoc(doc(db, 'products', product.id), product);
        } catch {
          // ignore
        }
      }
      showToast(`Saved "${product.name}"`, 'success');
    },
    [showToast]
  );

  const deleteProduct = useCallback(
    async (id: string) => {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      if (db) {
        try {
          await deleteDoc(doc(db, 'products', id));
        } catch {
          // ignore
        }
      }
      showToast('Item removed from catalog', 'info');
    },
    [showToast]
  );

  const seedDatabase = useCallback(async () => {
    setProducts(SEED_PRODUCTS);
    setOrders(SEED_ORDERS);
    setSettings(DEFAULT_SETTINGS);
    if (db) {
      try {
        await Promise.all(SEED_PRODUCTS.map((p) => setDoc(doc(db!, 'products', p.id), p)));
        await setDoc(doc(db, 'settings', 'store'), DEFAULT_SETTINGS);
      } catch {
        // ignore
      }
    }
    showToast('Catalog refreshed with boutique collection', 'success');
  }, [showToast]);

  const placeOrder = useCallback(
    async (order: Order) => {
      setOrders((prev) => [order, ...prev]);
      setProducts((prev) =>
        prev.map((p) => {
          const ordered = order.items.find((i) => i.productId === p.id);
          if (!ordered) return p;
          return { ...p, stock: Math.max(0, p.stock - ordered.quantity) };
        })
      );
      if (db) {
        try {
          await setDoc(doc(db, 'orders', order.id), order);
        } catch {
          // ignore
        }
      }
      clearCart();
      showToast(`Order ${order.id} placed! Our team will contact you shortly.`, 'success');
    },
    [clearCart, showToast]
  );

  const updateOrderStatus = useCallback(
    async (orderId: string, status: OrderStatus) => {
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
      if (db) {
        try {
          await updateDoc(doc(db, 'orders', orderId), { status });
        } catch {
          // ignore
        }
      }
      showToast(`Order ${orderId} updated to ${status}`, 'info');
    },
    [showToast]
  );

  const updateSettings = useCallback(
    async (next: StoreSettings) => {
      setSettings(next);
      if (db) {
        try {
          await setDoc(doc(db, 'settings', 'store'), next);
        } catch {
          // ignore
        }
      }
      showToast('Store settings saved', 'success');
    },
    [showToast]
  );

  const isManagerAuthenticated = Boolean(
    (currentUser?.email && ADMIN_EMAILS.includes(currentUser.email.toLowerCase())) ||
      (sessionEmail && ADMIN_EMAILS.includes(sessionEmail.toLowerCase()))
  );

  const signInAccount = useCallback(
    async (email: string, password: string) => {
      const normalized = email.trim().toLowerCase();
      if (!normalized || !password.trim()) {
        return { ok: false, error: 'Please enter both your email and password.' };
      }

      if (isFirebaseConfigured && auth) {
        try {
          const cred = await signInWithEmailAndPassword(auth, normalized, password);
          const mail = cred.user.email?.toLowerCase() || normalized;
          setSessionEmail(mail);
          localStorage.setItem(STORAGE_KEYS.sessionAdmin, mail);
          const isManager = ADMIN_EMAILS.includes(mail);
          showToast('Signed in successfully', 'success');
          return { ok: true, isManager };
        } catch {
          return { ok: false, error: 'Invalid email or password. Please try again.' };
        }
      }

      // Local verification when Firebase Web API key has not been populated yet
      if (ADMIN_EMAILS.includes(normalized) && password.length >= 6) {
        setSessionEmail(normalized);
        localStorage.setItem(STORAGE_KEYS.sessionAdmin, normalized);
        showToast('Signed in successfully', 'success');
        return { ok: true, isManager: true };
      }

      // Regular customer sign-in
      if (normalized.includes('@') && password.length >= 6) {
        setSessionEmail(normalized);
        localStorage.setItem(STORAGE_KEYS.sessionAdmin, normalized);
        showToast('Welcome back to Hijab Link UG', 'success');
        return { ok: true, isManager: false };
      }

      return { ok: false, error: 'Please check your email and password (minimum 6 characters).' };
    },
    [showToast]
  );

  const signOutAccount = useCallback(async () => {
    setSessionEmail(null);
    localStorage.removeItem(STORAGE_KEYS.sessionAdmin);
    if (auth) await signOut(auth).catch(() => {});
    if (route === 'manage') navigate('store');
    showToast('Signed out', 'info');
  }, [navigate, route, showToast]);

  return (
    <StoreContext.Provider
      value={{
        products,
        orders,
        settings,
        cart,
        wishlistIds,
        toggleWishlist,
        deliveryMethod,
        setDeliveryMethod,
        cartCount,
        cartSubtotal,
        cartTotal,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        saveProduct,
        deleteProduct,
        seedDatabase,
        placeOrder,
        updateOrderStatus,
        updateSettings,
        route,
        navigate,
        activeDepartment,
        setActiveDepartment,
        isCartOpen,
        setCartOpen,
        isWishlistOpen,
        setWishlistOpen,
        isCheckoutOpen,
        setCheckoutOpen,
        isAccountOpen,
        setAccountOpen,
        quickViewProduct,
        setQuickViewProduct,
        detailProduct,
        setDetailProduct,
        isConciergeOpen,
        setConciergeOpen,
        currentUser,
        sessionEmail,
        isManagerAuthenticated,
        signInAccount,
        signOutAccount,
        toasts,
        showToast,
        loading,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
