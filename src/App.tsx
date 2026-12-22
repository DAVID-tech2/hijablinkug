import React from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { ProductModal } from './components/ProductModal';
import { WishlistDrawer } from './components/WishlistDrawer';
import { AccountModal } from './components/AccountModal';
import { MobileBottomNav } from './components/MobileBottomNav';
import { ConciergeStack } from './components/ConciergeStack';
import { ToastContainer } from './components/ToastContainer';
import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { BlogPage } from './pages/BlogPage';
import { ContactPage } from './pages/ContactPage';
import { AboutPage, SizeGuidePage, FaqPage } from './pages/InfoPages';
import { AccountPage } from './pages/AccountPage';
import { WishlistPage } from './pages/WishlistPage';
import { AdminPage } from './pages/AdminPage';

const AppContent: React.FC = () => {
  const { route } = useStore();

  const renderPage = () => {
    switch (route) {
      case 'shop':
        return <ShopPage />;
      case 'blog':
        return <BlogPage />;
      case 'contact':
        return <ContactPage />;
      case 'about':
        return <AboutPage />;
      case 'size-guide':
        return <SizeGuidePage />;
      case 'faq':
        return <FaqPage />;
      case 'account':
        return <AccountPage />;
      case 'wishlist':
        return <WishlistPage />;
      case 'manage':
        return <AdminPage />;
      case 'home':
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen w-full overflow-x-clip flex flex-col bg-[#F4F7FA] text-[#0F172A] pt-[92px] sm:pt-[104px] pb-16 md:pb-0">
      <Navbar />
      <div className="flex-1 w-full min-w-0">{renderPage()}</div>
      <Footer />
      <MobileBottomNav />
      <CartDrawer />
      <CheckoutModal />
      <ProductModal />
      <WishlistDrawer />
      <AccountModal />
      <ToastContainer />
      {route !== 'manage' && <ConciergeStack />}
    </div>
  );
};

export default function App() {
  return (
    <StoreProvider>
      <AppContent />
    </StoreProvider>
  );
}
