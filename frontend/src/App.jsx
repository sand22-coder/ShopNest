import React from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route
} from 'react-router-dom';

import Navbar from './components/Navbar';
import Footer from './components/Footer';

import Home from './pages/Home';
import Shop from './pages/Shop';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';

import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';

import Profile from './pages/Profile';
import OrderSuccess from './pages/OrderSuccess';
import About from './pages/About';
import Disclaimer from './pages/Disclaimer';
import ReturnPolicy from './pages/ReturnPolicy';

import AccountSettings from './pages/AccountSettings';
import SuperAdminSetup from './pages/SuperAdminSetup';
import VerifyEmailChange from './pages/VerifyEmailChange';

import AdminDashboard from './admin/AdminDashboard';
import AddProduct from './admin/AddProduct';
import AdminProducts from './admin/AdminProducts';
import EditProduct from './admin/EditProduct';
import AdminOrders from './admin/AdminOrders';
import AdminUsers from './admin/AdminUsers';
import AdminManagement from './admin/AdminManagement';

function App() {
  return (
    <Router>
      <Navbar />

      <div className="main-content">
        <Routes>

          {/* Public Pages */}
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/product/:id" element={<ProductDetail />} />

          {/* Shopping */}
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/ordersuccess" element={<OrderSuccess />} />

          {/* Authentication */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          {/* Password Reset */}
          <Route
            path="/reset-password"
            element={<ResetPassword />}
          />

          {/* Account */}
          <Route path="/profile" element={<Profile />} />
          <Route
            path="/account-settings"
            element={<AccountSettings />}
          />

          {/* Email Verification */}
          <Route
            path="/verify-email-change"
            element={<VerifyEmailChange />}
          />

          {/* Super Admin */}
          <Route
            path="/admin-setup"
            element={<SuperAdminSetup />}
          />

          {/* Information Pages */}
          <Route path="/about" element={<About />} />
          <Route path="/disclaimer" element={<Disclaimer />} />
          <Route path="/return" element={<ReturnPolicy />} />

          {/* Admin Panel */}
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/add-product" element={<AddProduct />} />
          <Route path="/admin/products" element={<AdminProducts />} />
          <Route
            path="/admin/edit-product/:id"
            element={<EditProduct />}
          />
          <Route path="/admin/orders" element={<AdminOrders />} />
          <Route path="/admin/users" element={<AdminUsers />} />
          <Route
            path="/admin/management"
            element={<AdminManagement />}
          />

        </Routes>
      </div>

      <Footer />
    </Router>
  );
}

export default App;