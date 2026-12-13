import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Bell, User } from 'lucide-react';
import { CartProvider } from './context/CartContext';
import Layout from './components/Layout/Layout';
import HomePage from './pages/HomePage';
import MedicinesPage from './pages/MedicinesPage';
import ProductsPage from './pages/ProductsPage';
import OrdersPage from './pages/OrdersPage';
import PlaceholderPage from './pages/PlaceholderPage';

export default function App() {
  return (
    <CartProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="medicines" element={<MedicinesPage />} />
            <Route path="products" element={<ProductsPage />} />
            <Route
              path="account"
              element={
                <PlaceholderPage
                  title="My Account"
                  description="Manage your farm profile, saved delivery locations, and account preferences here once available."
                  icon={User}
                />
              }
            />
            <Route
              path="updates"
              element={
                <PlaceholderPage
                  title="Updates"
                  description="Seasonal livestock care advisories, restock alerts, and DairyNest announcements will be listed here."
                  icon={Bell}
                />
              }
            />
            <Route path="orders" element={<OrdersPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </CartProvider>
  );
}
