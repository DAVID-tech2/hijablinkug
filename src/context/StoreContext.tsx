import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  collection,
  doc,
  getDocs,
  onSnapshot,
  setDoc,
  deleteDoc,
  updateDoc,
  getDoc,
} from 'firebase/firestore';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut,
  onAuthStateChanged,
  type User,
} from 'firebase/auth';
import type {
  AppRoute,
  BlogPost,
  CartItem,
  CollectionFilter,
  ContactInquiry,
  DeliveryMethod,
  DepartmentId,
  Order,
  OrderStatus,
  Product,
  StoreSettings,
  Testimonial,
} from '../types';
import { SEED_PRODUCTS } from '../data/products';
import {
  DEFAULT_SETTINGS,
  SEED_BLOG_POSTS,
  SEED_ORDERS,
  SEED_TESTIMONIALS,
} from '../data/store';
import { auth, db, googleProvider, isFirebaseConfigured } from '../services/firebase';

const STORAGE_KEYS = {
  products: 'hl_products_v4',
  orders: 'hl_orders_v4',
  settings: 'hl_settings_v4',
  cart: 'hl_cart_v3',
  wishlist: 'hl_wishlist_v3',
  testimonials: 'hl_testimonials_v4',
  blog: 'hl_blog_v4',
  inquiries: 'hl_inquiries_v3',
  sessionAdmin: 'hl_session_v3',
};

const ADMIN_EMAILS = ['admin@hijablinkug.com', 'hijablinkug@gmail.com'];

const ROUTE_PATHS: Record<AppRoute, string> = {
  home: '/',
  shop: '/shop',
  blog: '/blog',
  contact: '/contact',
  about: '/about',
  'size-guide': '/size-guide',
  faq: '/faq',
  account: '/account',
  wishlist: '/wishlist',
  manage: '/manage',
};

function pathToRoute(pathname: string): AppRoute {
  if (pathname.startsWith('/admin') || pathname.startsWith('/manage')) return 'manage';
  if (pathname.startsWith('/account')) return 'account';
  if (pathname.startsWith('/wishlist')) return 'wishlist';
  if (pathname.startsWith('/shop')) return 'shop';
  if (pathname.startsWith('/blog')) return 'blog';
  if (pathname.startsWith('/contact')) return 'contact';
  if (pathname.startsWith('/about')) return 'about';
  if (pathname.startsWith('/size-guide')) return 'size-guide';
  if (pathname.startsWith('/faq')) return 'faq';
  return 'home';
}

export interface ToastMessage {
  id: string;
  title: string;
  type: 'success' | 'info' | 'error';
}

interface StoreContextValue {
  products: Product[];
  orders: Order[];
  settings: StoreSettings;
  testimonials: Testimonial[];
  blogPosts: BlogPost[];
  inquiries: ContactInquiry[];
  cart: CartItem[];
  wishlistIds: string[];
  toggleWishlist: (id: string) => void;
  deliveryMethod: DeliveryMethod;
  setDeliveryMethod: (m: DeliveryMethod) => void;
  cartCount: number;
  cartSubtotal: number;
  cartTotal: number;
  addToCart: (product: Product, size: string, color: string, quantity?: number) => void;
  updateCartQty: (key: string, delta: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  saveProduct: (product: Product) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  placeOrder: (order: Order) => Promise<void>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  updateSettings: (next: StoreSettings) => Promise<void>;
  saveTestimonial: (t: Testimonial) => Promise<void>;
  deleteTestimonial: (id: string) => Promise<void>;
  saveBlogPost: (b: BlogPost) => Promise<void>;
  deleteBlogPost: (id: string) => Promise<void>;
  submitInquiry: (inq: ContactInquiry) => Promise<void>;
  markInquiryRead: (id: string) => void;
  route: AppRoute;
  navigate: (r: AppRoute) => void;
  activeDepartment: DepartmentId;
  setActiveDepartment: (d: DepartmentId) => void;
  collectionFilter: CollectionFilter;
  setCollectionFilter: (c: CollectionFilter) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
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
  currentUser: User | null;
  sessionEmail: string | null;
  isManagerAuthenticated: boolean;
  signInAccount: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  signUpAccount: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  resetPassword: (email: string) => Promise<{ ok: boolean; error?: string }>;
  signInWithGoogle: () => Promise<{ ok: boolean; error?: string }>;
  signOutAccount: () => Promise<void>;
  toasts: ToastMessage[];
  showToast: (title: string, type?: 'success' | 'info' | 'error') => void;
  ordersSyncError: string | null;
  refreshOrders: () => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function sanitizeForFirestore<T>(data: T): T {
  return JSON.parse(JSON.stringify(data)) as T;
}

function withTimeout<T>(promise: Promise<T>, ms = 4000): Promise<T | null> {
  return Promise.race([
    promise,
    new Promise<null>((resolve) => window.setTimeout(() => resolve(null), ms)),
  ]);
}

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
  const [testimonials, setTestimonials] = useState<Testimonial[]>(() =>
    loadJson<Testimonial[]>(STORAGE_KEYS.testimonials, SEED_TESTIMONIALS)
  );
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>(() =>
    loadJson<BlogPost[]>(STORAGE_KEYS.blog, SEED_BLOG_POSTS)
  );
  const [inquiries, setInquiries] = useState<ContactInquiry[]>(() =>
    loadJson<ContactInquiry[]>(STORAGE_KEYS.inquiries, [])
  );
  const [cart, setCart] = useState<CartItem[]>(() =>
    loadJson<CartItem[]>(STORAGE_KEYS.cart, [])
  );
  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    loadJson<string[]>(STORAGE_KEYS.wishlist, [])
  );
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('jinja_pickup');
  const [route, setRoute] = useState<AppRoute>(() => pathToRoute(window.location.pathname));
  const [activeDepartment, setActiveDepartment] = useState<DepartmentId>('all');
  const [collectionFilter, setCollectionFilter] = useState<CollectionFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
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
  const [ordersSyncError, setOrdersSyncError] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback((title: string, type: 'success' | 'info' | 'error' = 'success') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev.slice(-3), { id, title, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  }, []);

  useEffect(() => { localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(products)); }, [products]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders)); }, [orders]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings)); }, [settings]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.testimonials, JSON.stringify(testimonials)); }, [testimonials]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.blog, JSON.stringify(blogPosts)); }, [blogPosts]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.inquiries, JSON.stringify(inquiries)); }, [inquiries]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart)); }, [cart]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.wishlist, JSON.stringify(wishlistIds)); }, [wishlistIds]);

  useEffect(() => {
    const onPop = () => setRoute(pathToRoute(window.location.pathname));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = useCallback((r: AppRoute) => {
    setRoute(r);
    const target = ROUTE_PATHS[r];
    if (window.location.pathname !== target) {
      window.history.pushState({}, '', target);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    if (!auth) return;
    getRedirectResult(auth)
      .then((cred) => {
        if (cred?.user?.email) {
          const mail = cred.user.email.toLowerCase();
          setSessionEmail(mail);
          localStorage.setItem(STORAGE_KEYS.sessionAdmin, mail);
          showToast('Signed in with Google', 'success');
        }
      })
      .catch(() => {});
    return onAuthStateChanged(auth, (u) => {
      setCurrentUser(u);
      if (u?.email) {
        const mail = u.email.toLowerCase();
        setSessionEmail(mail);
        localStorage.setItem(STORAGE_KEYS.sessionAdmin, mail);
      } else {
        setSessionEmail(null);
        localStorage.removeItem(STORAGE_KEYS.sessionAdmin);
      }
    });
  }, [showToast]);

  // Public Firestore hydration (products, settings, testimonials, blog)
  useEffect(() => {
    if (!db) return;
    let active = true;
    (async () => {
      try {
        const prodSnap = await getDocs(collection(db, 'products'));
        if (active && !prodSnap.empty) setProducts(prodSnap.docs.map((d) => d.data() as Product));
        const settingsDoc = await getDoc(doc(db, 'settings', 'store'));
        if (active && settingsDoc.exists()) setSettings(settingsDoc.data() as StoreSettings);
        const revSnap = await getDocs(collection(db, 'testimonials'));
        if (active && !revSnap.empty) setTestimonials(revSnap.docs.map((d) => d.data() as Testimonial));
        const blogSnap = await getDocs(collection(db, 'blog'));
        if (active && !blogSnap.empty) setBlogPosts(blogSnap.docs.map((d) => d.data() as BlogPost));
      } catch (err) {
        console.warn('Firestore public hydration fallback:', err);
      }
    })();
    return () => { active = false; };
  }, []);

  // Real-time orders & inquiries sync for authenticated admins
  // (and live order status updates for signed-in customers)
  useEffect(() => {
    if (!db || !currentUser?.email) return;
    const email = currentUser.email.toLowerCase();
    const isAdmin = ADMIN_EMAILS.includes(email);

    if (!isAdmin) return;

    const unsubOrders = onSnapshot(
      collection(db, 'orders'),
      (snap) => {
        setOrdersSyncError(null);
        const remote = snap.docs.map((d) => d.data() as Order);
        setOrders((prev) => {
          const map = new Map<string, Order>();
          for (const o of remote) map.set(o.id, o);
          for (const o of prev) if (!map.has(o.id)) map.set(o.id, o);
          return Array.from(map.values()).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
        });
      },
      (err) => {
        console.error('Orders sync error:', err);
        setOrdersSyncError(
          err.code === 'permission-denied'
            ? 'Firestore permission denied reading orders. Make sure your admin email is verified (click Verify Email in My Account or sign in with Google), then refresh.'
            : `Could not sync live orders (${err.code || err.message}).`
        );
      }
    );

    const unsubInquiries = onSnapshot(
      collection(db, 'inquiries'),
      (snap) => {
        if (snap.empty) return;
        const remote = snap.docs.map((d) => d.data() as ContactInquiry);
        remote.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
        setInquiries(remote);
      },
      (err) => console.error('Inquiries sync error:', err)
    );

    return () => {
      unsubOrders();
      unsubInquiries();
    };
  }, [currentUser]);

  const toggleWishlist = useCallback((id: string) => {
    setWishlistIds((prev) => {
      const exists = prev.includes(id);
      showToast(exists ? 'Removed from favorites' : 'Saved to favorites', 'info');
      return exists ? prev.filter((x) => x !== id) : [...prev, id];
    });
  }, [showToast]);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  const addToCart = useCallback((product: Product, size: string, color: string, quantity = 1) => {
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
    showToast(`Added "${product.name}" to cart`, 'success');
  }, [showToast]);

  const updateCartQty = useCallback((key: string, delta: number) => {
    setCart((prev) =>
      prev.map((i) => (i.key === key ? { ...i, quantity: i.quantity + delta } : i)).filter((i) => i.quantity > 0)
    );
  }, []);

  const removeFromCart = useCallback((key: string) => {
    setCart((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const saveProduct = useCallback(async (product: Product) => {
    const clean = sanitizeForFirestore(product);
    setProducts((prev) =>
      prev.some((p) => p.id === clean.id) ? prev.map((p) => (p.id === clean.id ? clean : p)) : [clean, ...prev]
    );
    showToast(`Saved "${clean.name}"`, 'success');
    if (db) {
      withTimeout(setDoc(doc(db, 'products', clean.id), clean)).catch(() => {});
    }
  }, [showToast]);

  const deleteProduct = useCallback(async (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    showToast('Product deleted', 'info');
    if (db) {
      withTimeout(deleteDoc(doc(db, 'products', id))).catch(() => {});
    }
  }, [showToast]);

  const placeOrder = useCallback(async (order: Order) => {
    const clean = sanitizeForFirestore(order);
    setOrders((prev) => [clean, ...prev]);
    setProducts((prev) =>
      prev.map((p) => {
        const ordered = clean.items.find((i) => i.productId === p.id);
        return ordered ? { ...p, stock: Math.max(0, p.stock - ordered.quantity) } : p;
      })
    );
    clearCart();
    showToast(`Order ${clean.id} placed!`, 'success');
    // Sync to Cloud Firestore in background so checkout never hangs
    if (db) {
      withTimeout(setDoc(doc(db, 'orders', clean.id), clean), 6000).catch((err) => {
        console.error('Failed to write order to Firestore:', err);
      });
    }
  }, [clearCart, showToast]);

  const updateOrderStatus = useCallback(async (orderId: string, status: OrderStatus) => {
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
    showToast(`Order ${orderId} updated`, 'info');
    if (db) {
      withTimeout(updateDoc(doc(db, 'orders', orderId), { status })).catch(() => {});
    }
  }, [showToast]);

  const updateSettings = useCallback(async (next: StoreSettings) => {
    const clean = sanitizeForFirestore(next);
    setSettings(clean);
    showToast('Settings saved', 'success');
    if (db) {
      withTimeout(setDoc(doc(db, 'settings', 'store'), clean)).catch(() => {});
    }
  }, [showToast]);

  const saveTestimonial = useCallback(async (t: Testimonial) => {
    const clean = sanitizeForFirestore(t);
    setTestimonials((prev) =>
      prev.some((x) => x.id === clean.id) ? prev.map((x) => (x.id === clean.id ? clean : x)) : [clean, ...prev]
    );
    showToast('Review saved', 'success');
    if (db) {
      withTimeout(setDoc(doc(db, 'testimonials', clean.id), clean)).catch(() => {});
    }
  }, [showToast]);

  const deleteTestimonial = useCallback(async (id: string) => {
    setTestimonials((prev) => prev.filter((x) => x.id !== id));
    showToast('Review removed', 'info');
    if (db) {
      withTimeout(deleteDoc(doc(db, 'testimonials', id))).catch(() => {});
    }
  }, [showToast]);

  const saveBlogPost = useCallback(async (b: BlogPost) => {
    const clean = sanitizeForFirestore(b);
    setBlogPosts((prev) =>
      prev.some((x) => x.id === clean.id) ? prev.map((x) => (x.id === clean.id ? clean : x)) : [clean, ...prev]
    );
    showToast('Article saved', 'success');
    if (db) {
      withTimeout(setDoc(doc(db, 'blog', clean.id), clean)).catch(() => {});
    }
  }, [showToast]);

  const deleteBlogPost = useCallback(async (id: string) => {
    setBlogPosts((prev) => prev.filter((x) => x.id !== id));
    showToast('Article deleted', 'info');
    if (db) {
      withTimeout(deleteDoc(doc(db, 'blog', id))).catch(() => {});
    }
  }, [showToast]);

  const submitInquiry = useCallback(async (inq: ContactInquiry) => {
    const clean = sanitizeForFirestore(inq);
    setInquiries((prev) => [clean, ...prev]);
    showToast('Message sent! We will respond shortly.', 'success');
    if (db) {
      withTimeout(setDoc(doc(db, 'inquiries', clean.id), clean)).catch(() => {});
    }
  }, [showToast]);

  const markInquiryRead = useCallback((id: string) => {
    setInquiries((prev) => prev.map((i) => (i.id === id ? { ...i, read: true } : i)));
  }, []);

  const refreshOrders = useCallback(async () => {
    if (!db) return;
    try {
      setOrdersSyncError(null);
      const snap = await getDocs(collection(db, 'orders'));
      const remote = snap.docs.map((d) => d.data() as Order);
      setOrders((prev) => {
        const map = new Map<string, Order>();
        for (const o of remote) map.set(o.id, o);
        for (const o of prev) if (!map.has(o.id)) map.set(o.id, o);
        return Array.from(map.values()).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
      });
      showToast(`Synced ${remote.length} order(s) from database`, 'success');
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      setOrdersSyncError(
        code === 'permission-denied'
          ? 'Permission denied reading orders — please verify your admin email in My Account (or sign in with Google) so Firestore allows reading live orders.'
          : 'Could not refresh orders from Firestore.'
      );
    }
  }, [showToast]);

  const isManagerAuthenticated = Boolean(
    (currentUser?.email && ADMIN_EMAILS.includes(currentUser.email.toLowerCase())) ||
      (sessionEmail && ADMIN_EMAILS.includes(sessionEmail.toLowerCase()))
  );

  const mapAuthError = (err: unknown): string => {
    const code = (err as { code?: string })?.code || '';
    const msg = (err as { message?: string })?.message || '';
    switch (code) {
      case 'auth/email-already-in-use':
        return 'This email is already registered. Switch to the Sign In tab instead.';
      case 'auth/invalid-credential':
      case 'auth/wrong-password':
      case 'auth/user-not-found':
        return 'Incorrect email or password. Try "Forgot password?" or "Continue with Google".';
      case 'auth/invalid-email':
        return 'Please enter a valid email address.';
      case 'auth/weak-password':
        return 'Password is too weak. Use at least 6 characters.';
      case 'auth/too-many-requests':
        return 'Too many attempts. Please wait a minute and try again.';
      case 'auth/popup-closed-by-user':
        return 'Google sign-in popup was closed. Please try again.';
      case 'auth/popup-blocked':
        return 'Popup was blocked by your browser. Redirecting to Google...';
      case 'auth/unauthorized-domain':
        return `Domain "${window.location.hostname}" is not added in Firebase Console → Authentication → Settings → Authorized domains.`;
      case 'auth/operation-not-allowed':
        return 'This sign-in method is not enabled in Firebase Console → Authentication → Sign-in method.';
      case 'auth/network-request-failed':
        return 'Network request failed — check your internet connection or ad blocker.';
      case 'auth/api-key-not-valid.-please-pass-a-valid-api-key.':
      case 'auth/invalid-api-key':
        return 'Invalid Firebase API key configuration.';
      default:
        return code ? `Sign-in error (${code}). ${msg}` : 'Authentication failed. Please try again.';
    }
  };

  const resetPassword = useCallback(async (email: string) => {
    const normalized = email.trim().toLowerCase();
    if (!normalized || !normalized.includes('@')) {
      return { ok: false, error: 'Enter your email address first, then click Forgot password?' };
    }
    if (!isFirebaseConfigured || !auth) {
      return { ok: false, error: 'Password reset requires live Firebase configuration.' };
    }
    try {
      await sendPasswordResetEmail(auth, normalized);
      showToast('Password reset link sent to your email!', 'success');
      return { ok: true };
    } catch (err) {
      return { ok: false, error: mapAuthError(err) };
    }
  }, [showToast]);

  const signInAccount = useCallback(async (email: string, password: string) => {
    const normalized = email.trim().toLowerCase();
    if (!normalized || !password.trim()) return { ok: false, error: 'Enter email and password.' };

    if (isFirebaseConfigured && auth) {
      try {
        const cred = await signInWithEmailAndPassword(auth, normalized, password);
        const mail = cred.user.email?.toLowerCase() || normalized;
        setSessionEmail(mail);
        localStorage.setItem(STORAGE_KEYS.sessionAdmin, mail);
        showToast('Signed in successfully', 'success');
        return { ok: true };
      } catch (err) {
        return { ok: false, error: mapAuthError(err) };
      }
    }

    if (normalized.includes('@') && password.length >= 6) {
      setSessionEmail(normalized);
      localStorage.setItem(STORAGE_KEYS.sessionAdmin, normalized);
      showToast('Signed in successfully', 'success');
      return { ok: true };
    }
    return { ok: false, error: 'Enter a valid email and password (6+ characters).' };
  }, [showToast]);

  const signUpAccount = useCallback(async (email: string, password: string) => {
    const normalized = email.trim().toLowerCase();
    if (!normalized || password.length < 6) {
      return { ok: false, error: 'Use a valid email and password (at least 6 characters).' };
    }
    if (isFirebaseConfigured && auth) {
      try {
        const cred = await createUserWithEmailAndPassword(auth, normalized, password);
        sendEmailVerification(cred.user).catch(() => {});
        const mail = cred.user.email?.toLowerCase() || normalized;
        setSessionEmail(mail);
        localStorage.setItem(STORAGE_KEYS.sessionAdmin, mail);
        showToast('Account created! Check your email to verify.', 'success');
        return { ok: true };
      } catch (err) {
        return { ok: false, error: mapAuthError(err) };
      }
    }
    setSessionEmail(normalized);
    localStorage.setItem(STORAGE_KEYS.sessionAdmin, normalized);
    showToast('Account created!', 'success');
    return { ok: true };
  }, [showToast]);

  const signInWithGoogle = useCallback(async () => {
    if (!isFirebaseConfigured || !auth) {
      return { ok: false, error: 'Google Sign-In is not configured on this host yet.' };
    }
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const mail = cred.user.email?.toLowerCase() || '';
      setSessionEmail(mail);
      localStorage.setItem(STORAGE_KEYS.sessionAdmin, mail);
      showToast('Signed in with Google', 'success');
      return { ok: true };
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/popup-blocked') {
        try {
          await signInWithRedirect(auth, googleProvider);
          return { ok: true };
        } catch (redirectErr) {
          return { ok: false, error: mapAuthError(redirectErr) };
        }
      }
      return { ok: false, error: mapAuthError(err) };
    }
  }, [showToast]);

  const signOutAccount = useCallback(async () => {
    setSessionEmail(null);
    localStorage.removeItem(STORAGE_KEYS.sessionAdmin);
    if (auth) await signOut(auth).catch(() => {});
    if (route === 'manage') navigate('home');
    showToast('Signed out', 'info');
  }, [navigate, route, showToast]);

  return (
    <StoreContext.Provider
      value={{
        products,
        orders,
        settings,
        testimonials,
        blogPosts,
        inquiries,
        cart,
        wishlistIds,
        toggleWishlist,
        deliveryMethod,
        setDeliveryMethod,
        cartCount,
        cartSubtotal,
        cartTotal: cartSubtotal,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        saveProduct,
        deleteProduct,
        placeOrder,
        updateOrderStatus,
        updateSettings,
        saveTestimonial,
        deleteTestimonial,
        saveBlogPost,
        deleteBlogPost,
        submitInquiry,
        markInquiryRead,
        route,
        navigate,
        activeDepartment,
        setActiveDepartment,
        collectionFilter,
        setCollectionFilter,
        searchQuery,
        setSearchQuery,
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
        signUpAccount,
        resetPassword,
        signInWithGoogle,
        signOutAccount,
        toasts,
        showToast,
        ordersSyncError,
        refreshOrders,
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
