import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/footer.css';

const Footer = () => {
  return (
    <footer className="shopnest-footer">

      {/* Footer Top Benefits */}
      <div className="footer-benefits">
        <div className="footer-benefit">
          <span className="benefit-icon">🚚</span>
          <div>
            <h4>Fast Delivery</h4>
            <p>Get your orders delivered</p>
          </div>
        </div>

        <div className="footer-benefit">
          <span className="benefit-icon">🔒</span>
          <div>
            <h4>Secure Shopping</h4>
            <p>Your information stays protected</p>
          </div>
        </div>

        <div className="footer-benefit">
          <span className="benefit-icon">💳</span>
          <div>
            <h4>Easy Payments</h4>
            <p>Convenient payment options</p>
          </div>
        </div>

        <div className="footer-benefit">
          <span className="benefit-icon">⭐</span>
          <div>
            <h4>Quality Products</h4>
            <p>Shop with confidence</p>
          </div>
        </div>
      </div>

      {/* Main Footer */}
      <div className="footer-container">

        <div className="footer-main">

          {/* Brand Section */}
          <div className="footer-brand">

            <Link to="/" className="footer-logo">
              Shop<span>Nest</span>
              <span className="footer-logo-dot">.</span>
            </Link>

            <p className="footer-description">
              Welcome to ShopNest, your online shopping destination
              for discovering products you'll love. Explore a wide
              range of products, enjoy a smooth shopping experience,
              and shop with confidence.
            </p>

            <div className="footer-brand-badge">
              <span>🛍️</span>
              <span>Your Everyday Shopping Partner</span>
            </div>

          </div>

          {/* Shop Links */}
          <div className="footer-links-section">

            <h4>Explore ShopNest</h4>

            <div className="footer-links">
              <Link to="/">Home</Link>
              <Link to="/shop">Shop All Products</Link>
              <Link to="/about">About Us</Link>
              <Link to="/cart">Shopping Cart</Link>
            </div>

          </div>

          {/* Account Links */}
          <div className="footer-links-section">

            <h4>Your Account</h4>

            <div className="footer-links">
              <Link to="/login">Login</Link>
              <Link to="/register">Create Account</Link>
              <Link to="/profile">My Profile</Link>
              <Link to="/account-settings">Account Settings</Link>
            </div>

          </div>

          {/* Customer Support */}
          <div className="footer-links-section">

            <h4>Customer Support</h4>

            <div className="footer-links">
              <Link to="/return">Return Policy</Link>
              <Link to="/disclaimer">Disclaimer</Link>
              <Link to="/about">Contact & About</Link>
            </div>

            <div className="footer-support-note">
              <span>💬</span>
              <p>
                Need help? Visit our support information
                and we’ll help you find what you need.
              </p>
            </div>

          </div>

        </div>

        {/* Footer Highlight */}
        <div className="footer-highlight">

          <div className="footer-highlight-icon">
            🛒
          </div>

          <div className="footer-highlight-content">
            <h3>Enjoy Shopping with ShopNest</h3>
            <p>
              Discover something special every time you visit.
              Your next favorite product is just a click away.
            </p>
          </div>

          <Link to="/shop" className="footer-shop-button">
            Explore Products
            <span>→</span>
          </Link>

        </div>

        {/* Footer Bottom */}
        <div className="footer-bottom">

          <p>
            © {new Date().getFullYear()} <strong>ShopNest</strong>.
            All rights reserved.
          </p>

          <p className="footer-bottom-tagline">
            Made with <span className="footer-heart">♥</span>
            for a better shopping experience.
          </p>

        </div>

      </div>

    </footer>
  );
};

export default Footer;