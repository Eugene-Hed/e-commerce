import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { CartProvider } from '@/context/CartContext';
import { AuthProvider } from '@/context/AuthContext';
import { ConfigProvider } from '@/context/ConfigContext';
import { Toaster } from '@/components/ui/toaster';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import PublicLayout from '@/components/PublicLayout';
import ProtectedRoute from '@/components/ProtectedRoute';

// Public Pages
import HomePage from '@/pages/HomePage';
import ProductCatalog from '@/pages/ProductCatalog';
import CartPage from '@/pages/CartPage';
import OrdersPage from '@/pages/OrdersPage';

// Admin Pages
import AdminLogin from '@/pages/AdminLogin';
import AdminDashboard from '@/pages/AdminDashboard';
import AdminProducts from '@/pages/AdminProducts';
import AdminCategories from '@/pages/AdminCategories';
import AdminOrders from '@/pages/AdminOrders';
import AdminSettings from '@/pages/AdminSettings';

function App() {
  return (
    <Router>
      <ConfigProvider>
        <AuthProvider>
          <CartProvider>
            <div className="min-h-screen bg-[#F0EEE8]">
              {/* Navigation is rendered here, but we might want to hide it for admin routes or handle it inside Navigation */}
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<PublicLayout><HomePage /></PublicLayout>} />
                <Route path="/catalog" element={<PublicLayout><ProductCatalog /></PublicLayout>} />
                <Route path="/cart" element={<PublicLayout><CartPage /></PublicLayout>} />
                <Route path="/orders" element={<PublicLayout><OrdersPage /></PublicLayout>} />
                
                {/* Admin Routes */}
                <Route path="/admin/login" element={<AdminLogin />} />
                <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
                
                <Route path="/admin/dashboard" element={
                  <ProtectedRoute>
                    <AdminDashboard />
                  </ProtectedRoute>
                } />
                
                <Route path="/admin/products" element={
                  <ProtectedRoute>
                    <AdminProducts />
                  </ProtectedRoute>
                } />
                
                <Route path="/admin/categories" element={
                  <ProtectedRoute>
                    <AdminCategories />
                  </ProtectedRoute>
                } />
                
                <Route path="/admin/orders" element={
                  <ProtectedRoute>
                    <AdminOrders />
                  </ProtectedRoute>
                } />

                <Route path="/admin/settings" element={
                  <ProtectedRoute>
                    <AdminSettings />
                  </ProtectedRoute>
                } />
              </Routes>
              <Toaster />
            </div>
          </CartProvider>
        </AuthProvider>
      </ConfigProvider>
    </Router>
  );
}

export default App;