import React, { useContext, useState, useEffect } from "react";
import {
  Link,
  NavLink,
  useNavigate,
  useLocation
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
  const cartCount = cartItems.reduce(
    (total, item) =>
      total + Number(item.quantity || item.qty || 1),
    0
  );


  // Close mobile menu when route changes
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);


  // Logout
  const handleLogout = () => {
    setMenuOpen(false);

    logout();

    navigate("/login");
  };


  // Navigation link class
  const getNavLinkClass = ({ isActive }) => {
    return isActive
      ? "navbar-link active"
      : "navbar-link";
  };


  return (
    <header className="shopnest-navbar">

      <nav className="navbar-container">

        {/* =========================
            BRAND LOGO
        ========================= */}

        <Link
          to="/"
          className="navbar-brand"
          onClick={() => setMenuOpen(false)}
        >

          <div className="navbar-logo-box">
            <img
              src="/ShopNestLogo.png"
              alt="ShopNest Logo"
            />
          </div>

          <span className="navbar-brand-name">
            Shop<span>Nest</span>
          </span>

        </Link>


        {/* =========================
            DESKTOP NAVIGATION
        ========================= */}

        <div
          className={`navbar-menu ${
            menuOpen ? "navbar-menu-open" : ""
          }`}
        >

          <ul className="navbar-links">

            <li>
              <NavLink
                to="/"
                end
                className={getNavLinkClass}
              >
                Home
              </NavLink>
            </li>

            <li>
              <NavLink
                to="/shop"
                className={getNavLinkClass}
              >
                Shop
              </NavLink>
            </li>

            <li>
              <NavLink
                to="/cart"
                className={getNavLinkClass}
              >
                Cart
              </NavLink>
            </li>

          </ul>


          {/* =========================
              RIGHT SIDE ACTIONS
          ========================= */}

          <div className="navbar-actions">

            {/* Cart */}
            <Link
              to="/cart"
              className="navbar-cart-btn"
              aria-label={`Shopping cart with ${cartCount} items`}
            >

              <span className="navbar-cart-icon">
                🛒
              </span>

              <span className="navbar-cart-text">
                Cart
              </span>

              <span className="navbar-cart-count">
                {cartCount}
              </span>

            </Link>


            {/* Logged In User */}
            {user ? (
              <div className="navbar-user-area">

                <Link
                  to="/profile"
                  className="navbar-profile-link"
                >

                  <div className="navbar-user-avatar">
                    {user.profileImage ? (
                      <img
                        src={user.profileImage}
                        alt={user.name}
                      />
                    ) : (
                      <span>
                        {user.name?.charAt(0)?.toUpperCase() || "U"}
                      </span>
                    )}
                  </div>

                  <div className="navbar-user-info">
                    <span className="navbar-user-greeting">
                      Welcome
                    </span>

                    <span className="navbar-user-name">
                      {user.name}
                    </span>
                  </div>

                </Link>


                {/* Account Settings */}
                <Link
                  to="/account-settings"
                  className="navbar-settings-link"
                  title="Account Settings"
                >
                  ⚙
                </Link>


                {/* Admin Panel */}
                {["admin", "superadmin"].includes(user.role) && (
                  <Link
                    to={
                      user.role === "superadmin"
                        ? "/admin"
                        : "/admin/products"
                    }
                    className="navbar-admin-link"
                  >
                    Admin
                  </Link>
                )}


                {/* Logout */}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="navbar-logout-btn"
                >
                  Logout
                </button>

              </div>
            ) : (
              <div className="navbar-auth-buttons">

                <Link
                  to="/login"
                  className="navbar-login-btn"
                >
                  Login
                </Link>

                <Link
                  to="/register"
                  className="navbar-register-btn"
                >
                  Sign Up
                </Link>

              </div>
            )}

          </div>

        </div>


        {/* =========================
            MOBILE MENU BUTTON
        ========================= */}

        <button
          type="button"
          className={`navbar-toggle ${
            menuOpen ? "navbar-toggle-active" : ""
          }`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
        >

          <span></span>
          <span></span>
          <span></span>

        </button>

      </nav>

    </header>
  );
};


export default Navbar;