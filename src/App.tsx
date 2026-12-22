import React from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { ProductModal } from './components/ProductModal';
import { AccountModal } from './components/AccountModal';
import { ConciergeStack } from './components/ConciergeStack';
import { ToastContainer } from './components/ToastContainer';
import { StorefrontPage } from './pages/StorefrontPage';
import { AdminPage } from './pages/AdminPage';

const AppContent: React.FC = () => {
  const { route } = useStore();

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F7FA] text-[#0F172A]">
      <Navbar />
      <div className="flex-1">
        {route === 'manage' ? <AdminPage /> : <StorefrontPage />}
      </div>
      <Footer />
      <CartDrawer />
      <CheckoutModal />
      <ProductModal />
      <AccountModal />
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
