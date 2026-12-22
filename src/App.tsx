import React from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { ProductModal } from './components/ProductModal';
import { ConciergeStack } from './components/ConciergeStack';
import { ToastContainer } from './components/ToastContainer';
import { StorefrontPage } from './pages/StorefrontPage';
import { AdminPage } from './pages/AdminPage';

const AppContent: React.FC = () => {
  const { route } = useStore();

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#0F0F0F]">
      <Navbar />
      <div className="flex-1">
        {route === 'admin' ? <AdminPage /> : <StorefrontPage />}
      </div>
      <Footer />
      <CartDrawer />
      <CheckoutModal />
      <ProductModal />
      <ToastContainer />
      {route === 'store' && <ConciergeStack />}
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
