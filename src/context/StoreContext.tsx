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
  products: 'hl_products_v1',
  orders: 'hl_orders_v1',
  settings: 'hl_settings_v1',
  cart: 'hl_cart_v1',
  demoAdmin: 'hl_demo_admin_v1',
};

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
  deliveryMethod: DeliveryMethod;
  setDeliveryMethod: (m: DeliveryMethod) => void;
  cartCount: number;
  cartSubtotal: number;
  deliveryFee: number;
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
  route: 'store' | 'admin';
  navigate: (r: 'store' | 'admin') => void;
  activeDepartment: DepartmentId;
  setActiveDepartment: (d: DepartmentId) => void;
  isCartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  isCheckoutOpen: boolean;
  setCheckoutOpen: (open: boolean) => void;
  quickViewProduct: Product | null;
  setQuickViewProduct: (p: Product | null) => void;
  detailProduct: Product | null;
  setDetailProduct: (p: Product | null) => void;
  isConciergeOpen: boolean;
  setConciergeOpen: (open: boolean) => void;
  // Auth
  adminUser: User | null;
  isDemoAdmin: boolean;
  isAdminAuthenticated: boolean;
  loginAdmin: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  loginDemoAdmin: () => void;
  logoutAdmin: () => Promise<void>;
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
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('jinja_pickup');
  const [route, setRoute] = useState<'store' | 'admin'>(() =>
    window.location.pathname.startsWith('/admin') || window.location.hash === '#/admin'
      ? 'admin'
      : 'store'
  );
  const [activeDepartment, setActiveDepartment] = useState<DepartmentId>('all');
  const [isCartOpen, setCartOpen] = useState(false);
  const [isCheckoutOpen, setCheckoutOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);
  const [isConciergeOpen, setConciergeOpen] = useState(false);
  const [adminUser, setAdminUser] = useState<User | null>(null);
  const [isDemoAdmin, setIsDemoAdmin] = useState<boolean>(() =>
    localStorage.getItem(STORAGE_KEYS.demoAdmin) === '1'
  );
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [loading, setLoading] = useState(false);

  const showToast = useCallback((title: string, type: 'success' | 'info' | 'error' = 'success') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev.slice(-3), { id, title, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  // Persist local state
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

  // Browser back/forward route sync
  useEffect(() => {
    const onPop = () => {
      setRoute(
        window.location.pathname.startsWith('/admin') || window.location.hash === '#/admin'
          ? 'admin'
          : 'store'
      );
    };
    window.addEventListener('popstate', onPop);
    window.addEventListener('hashchange', onPop);
    return () => {
      window.removeEventListener('popstate', onPop);
      window.removeEventListener('hashchange', onPop);
    };
  }, []);

  const navigate = useCallback((r: 'store' | 'admin') => {
    setRoute(r);
    const target = r === 'admin' ? '/admin' : '/';
    if (window.location.pathname !== target) {
      window.history.pushState({}, '', target);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Firebase Auth listener
  useEffect(() => {
    if (!auth) return;
    return onAuthStateChanged(auth, (u) => setAdminUser(u));
  }, []);

  // Initial Firestore hydration (if configured)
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
      } catch (err) {
        console.warn('Firestore hydration fallback to local seed:', err);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Cart derived values
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const deliveryFee = cart.length === 0 ? 0 : settings.deliveryFees[deliveryMethod];
  const cartTotal = cartSubtotal + deliveryFee;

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

  // Admin Product CRUD
  const saveProduct = useCallback(
    async (product: Product) => {
      setProducts((prev) => {
        const exists = prev.some((p) => p.id === product.id);
        return exists ? prev.map((p) => (p.id === product.id ? product : p)) : [product, ...prev];
      });
      if (db) {
        try {
          await setDoc(doc(db, 'products', product.id), product);
        } catch (e) {
          console.warn('Firestore saveProduct failed:', e);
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
        } catch (e) {
          console.warn('Firestore deleteProduct failed:', e);
        }
      }
      showToast('Product removed from catalog', 'info');
    },
    [showToast]
  );

  const seedDatabase = useCallback(async () => {
    setProducts(SEED_PRODUCTS);
    setOrders(SEED_ORDERS);
    setSettings(DEFAULT_SETTINGS);
    if (db) {
      try {
        await Promise.all(
          SEED_PRODUCTS.map((p) => setDoc(doc(db!, 'products', p.id), p))
        );
        await setDoc(doc(db, 'settings', 'store'), DEFAULT_SETTINGS);
        showToast('Seeded 40 products & settings to Cloud Firestore', 'success');
        return;
      } catch (e) {
        console.warn('Firestore seed error:', e);
      }
    }
    showToast('Catalog reset to 40 curated Hijab Link UG products', 'success');
  }, [showToast]);

  const placeOrder = useCallback(
    async (order: Order) => {
      setOrders((prev) => [order, ...prev]);
      // decrement local stock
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
        } catch (e) {
          console.warn('Firestore placeOrder error:', e);
        }
      }
      clearCart();
      showToast(`Order ${order.id} placed successfully!`, 'success');
    },
    [clearCart, showToast]
  );

  const updateOrderStatus = useCallback(
    async (orderId: string, status: OrderStatus) => {
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
      if (db) {
        try {
          await updateDoc(doc(db, 'orders', orderId), { status });
        } catch (e) {
          console.warn('Firestore updateOrderStatus error:', e);
        }
      }
      showToast(`Order ${orderId} marked as ${status}`, 'info');
    },
    [showToast]
  );

  const updateSettings = useCallback(
    async (next: StoreSettings) => {
      setSettings(next);
      if (db) {
        try {
          await setDoc(doc(db, 'settings', 'store'), next);
        } catch (e) {
          console.warn('Firestore updateSettings error:', e);
        }
      }
      showToast('Store settings updated', 'success');
    },
    [showToast]
  );

  const loginAdmin = useCallback(async (email: string, password: string) => {
    if (!isFirebaseConfigured || !auth) {
      return {
        ok: false,
        error: 'Firebase Auth keys are not configured yet. Use Demo Preview below or add VITE_FIREBASE_* env vars.',
      };
    }
    try {
      await signInWithEmailAndPassword(auth, email, password);
      return { ok: true };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Invalid credentials';
      return { ok: false, error: msg };
    }
  }, []);

  const loginDemoAdmin = useCallback(() => {
    setIsDemoAdmin(true);
    localStorage.setItem(STORAGE_KEYS.demoAdmin, '1');
    showToast('Entered Admin Studio (Local Preview Mode)', 'info');
  }, [showToast]);

  const logoutAdmin = useCallback(async () => {
    setIsDemoAdmin(false);
    localStorage.removeItem(STORAGE_KEYS.demoAdmin);
    if (auth) {
      await signOut(auth).catch(() => {});
    }
    showToast('Signed out of Admin Studio', 'info');
  }, [showToast]);

  const isAdminAuthenticated = Boolean(adminUser || isDemoAdmin);

  return (
    <StoreContext.Provider
      value={{
        products,
        orders,
        settings,
        cart,
        deliveryMethod,
        setDeliveryMethod,
        cartCount,
        cartSubtotal,
        deliveryFee,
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
        isCheckoutOpen,
        setCheckoutOpen,
        quickViewProduct,
        setQuickViewProduct,
        detailProduct,
        setDetailProduct,
        isConciergeOpen,
        setConciergeOpen,
        adminUser,
        isDemoAdmin,
        isAdminAuthenticated,
        loginAdmin,
        loginDemoAdmin,
        logoutAdmin,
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
