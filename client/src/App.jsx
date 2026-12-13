import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { BookOpen, User } from 'lucide-react';
import { CartProvider } from './context/CartContext';
import Layout from './components/Layout/Layout';
import HomePage from './pages/HomePage';
import MedicinesPage from './pages/MedicinesPage';
import ProductsPage from './pages/ProductsPage';
import MilkProductsPage from './pages/MilkProductsPage';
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
            <Route path="milk-products" element={<MilkProductsPage />} />
            <Route
              path="diary-details"
              element={
                <PlaceholderPage
                  title="My Diary Details"
                  description="Track your daily farm records, milk collection logs, and livestock notes here once available."
                  icon={BookOpen}
                />
              }
            />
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
            <Route path="orders" element={<OrdersPage />} />
            <Route path="updates" element={<Navigate to="/milk-products" replace />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </CartProvider>
  );
}
