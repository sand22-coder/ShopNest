import React, { useContext, useState, useEffect } from "react";
import {
  Link,
  NavLink,
  useNavigate,
  useLocation,
} from "react-router-dom";

import { AuthContext } from "../context/AuthContext";
import { useSelector } from "react-redux";

import "../styles/navbar.css";

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);

  const cartItems = useSelector(
    (state) => state.cart.cartItems
  );

  const navigate = useNavigate();
  const location = useLocation();

  const [menuOpen, setMenuOpen] = useState(false);

  // Cart total quantity
  const cartCount = cartItems.reduce((total, item) => {
    return total + (Number(item.quantity || item.qty) || 1);
  }, 0);

  // Admin access
  const isAdmin =
    user && ["admin", "superadmin"].includes(user.role);

  // Close drawer when route changes
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  // Prevent background scrolling when drawer is open
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const handleLogout = () => {
    setMenuOpen(false);
    logout();
    navigate("/login");
  };

  const getUserName = () => {
    return user?.name || user?.username || "User";
  };

  const getUserInitial = () => {
    return getUserName().charAt(0).toUpperCase();
  };

  const navLinkClass = ({ isActive }) =>
    isActive ? "navbar-link active" : "navbar-link";

  return (
    <>
      {/* Main Navbar */}
      <header className="shopnest-navbar">

        {/* Logo */}
        <div className="navbar-brand">
          <Link to="/" className="brand-link">
            <img
              src="/ShopNestLogo.png"
              alt="ShopNest"
              className="brand-logo"
            />

            <span className="brand-name">
              Shop<span>Nest</span>
            </span>
          </Link>
        </div>

        {/* Desktop Navigation */}
        <nav className="desktop-nav">

          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>

          <NavLink to="/shop" className={navLinkClass}>
            Shop
          </NavLink>

          <NavLink to="/cart" className={navLinkClass}>
            Cart
          </NavLink>

        </nav>

        {/* Desktop Right Section */}
        <div className="navbar-right">

          {/* Desktop Cart */}
          <Link to="/cart" className="desktop-cart">
            <span className="cart-icon">🛒</span>

            <span>Cart</span>

            <span className="cart-badge">
              {cartCount}
            </span>
          </Link>

          {/* User Profile */}
          {user && (
            <Link to="/profile" className="desktop-user">

              <div className="user-avatar">
                {user.profileImage ? (
                  <img
                    src={user.profileImage}
                    alt="Profile"
                  />
                ) : (
                  getUserInitial()
                )}
              </div>

              <div className="user-info">
                <span className="user-welcome">
                  Welcome
                </span>

                <strong>{getUserName()}</strong>
              </div>

            </Link>
          )}

          {/* Settings Text */}
          {user && (
            <Link
              to="/account-settings"
              className="desktop-settings"
            >
              Settings
            </Link>
          )}

          {/* Hamburger Button */}
          <button
            className={`navbar-menu-button ${
              menuOpen ? "menu-open" : ""
            }`}
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Open menu"
            aria-expanded={menuOpen}
          >
            <span></span>
            <span></span>
            <span></span>
          </button>

        </div>
      </header>

      {/* Mobile Bottom Navigation */}
      <nav className="mobile-bottom-nav">

        <NavLink to="/" end className="mobile-nav-item">
          <span className="mobile-nav-icon">⌂</span>
          <span>Home</span>
        </NavLink>

        <NavLink to="/shop" className="mobile-nav-item">
          <span className="mobile-nav-icon">🛍️</span>
          <span>Shop</span>
        </NavLink>

        <NavLink to="/cart" className="mobile-nav-item">
          <span className="mobile-cart-icon">
            🛒
            {cartCount > 0 && (
              <span className="mobile-cart-badge">
                {cartCount}
              </span>
            )}
          </span>

          <span>Cart</span>
        </NavLink>

        <NavLink to="/profile" className="mobile-nav-item">
          <span className="mobile-profile-icon">
            {user?.profileImage ? (
              <img
                src={user.profileImage}
                alt="Profile"
              />
            ) : (
              user ? getUserInitial() : "👤"
            )}
          </span>

          <span>Profile</span>
        </NavLink>

      </nav>

      {/* Drawer Overlay */}
      <div
        className={`navbar-overlay ${
          menuOpen ? "overlay-visible" : ""
        }`}
        onClick={() => setMenuOpen(false)}
      />

      {/* Right Side Drawer */}
      <aside
        className={`navbar-drawer ${
          menuOpen ? "drawer-open" : ""
        }`}
      >

        {/* Drawer Header */}
        <div className="drawer-header">

          <div className="drawer-brand">
            <img
              src="/ShopNestLogo.png"
              alt="ShopNest"
            />

            <span>
              Shop<span>Nest</span>
            </span>
          </div>

          <button
            className="drawer-close"
            onClick={() => setMenuOpen(false)}
            aria-label="Close menu"
          >
            ×
          </button>

        </div>

        {/* Drawer Links */}
        <div className="drawer-content">

          <div className="drawer-main-links">

            <NavLink
              to="/"
              end
              className="drawer-link"
            >
              <span>⌂</span>
              Home
            </NavLink>

            <NavLink
              to="/shop"
              className="drawer-link"
            >
              <span>🛍️</span>
              Shop
            </NavLink>

          </div>

          <div className="drawer-divider"></div>

          {/* Cart */}
          <Link to="/cart" className="drawer-cart">

            <span className="drawer-cart-icon">
              🛒
            </span>

            <span>Cart</span>

            <span className="cart-badge">
              {cartCount}
            </span>

          </Link>

          {/* User Info */}
          {user && (
            <Link to="/profile" className="drawer-user">

              <div className="drawer-avatar">
                {user.profileImage ? (
                  <img
                    src={user.profileImage}
                    alt="Profile"
                  />
                ) : (
                  getUserInitial()
                )}
              </div>

              <div className="drawer-user-info">
                <span>Welcome</span>
                <strong>{getUserName()}</strong>
              </div>

            </Link>
          )}

          {/* Settings */}
          {user && (
            <Link
              to="/account-settings"
              className="drawer-settings"
            >
              Settings
            </Link>
          )}

          {/* Admin */}
          {isAdmin && (
            <Link
              to={
                user.role === "superadmin"
                  ? "/admin"
                  : "/admin/products"
              }
              className="drawer-admin"
            >
              Admin Panel
            </Link>
          )}

          {/* Login / Logout */}
          {user ? (
            <button
              className="drawer-logout"
              onClick={handleLogout}
            >
              Logout
            </button>
          ) : (
            <Link
              to="/login"
              className="drawer-login"
            >
              Login
            </Link>
          )}

        </div>

      </aside>
    </>
  );
};

export default Navbar;