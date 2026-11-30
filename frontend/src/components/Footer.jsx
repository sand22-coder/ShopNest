import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/footer.css';

const Footer = () => {
  return (
    <footer className="shopnest-footer">

      <div className="footer-container">

        {/* Footer Main Content */}
        <div className="footer-main">

          {/* Brand Section */}
          <div className="footer-brand">
            <Link to="/" className="footer-logo">
              Shop<span>Nest</span>
            </Link>

            <p className="footer-description">
              Your one-stop destination for quality products,
              great prices, and a seamless shopping experience.
            </p>
          </div>

          {/* Quick Links */}
          <div className="footer-links-section">
            <h4>Quick Links</h4>

            <div className="footer-links">
              <Link to="/">Home</Link>
              <Link to="/shop">Shop</Link>
              <Link to="/about">About Us</Link>
            </div>
          </div>

          {/* Customer Support */}
          <div className="footer-links-section">
            <h4>Customer Support</h4>

            <div className="footer-links">
              <Link to="/return">Return Policy</Link>
              <Link to="/disclaimer">Disclaimer</Link>
            </div>
          </div>

        </div>

        {/* Footer Bottom */}
        <div className="footer-bottom">

          <p>
            &copy; {new Date().getFullYear()} ShopNest.
            All rights reserved.
          </p>

          <p className="footer-bottom-tagline">
            Made for a better shopping experience.
          </p>

        </div>

      </div>

    </footer>
  );
};

export default Footer;