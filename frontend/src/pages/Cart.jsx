import React, { useEffect } from 'react';

import { useSelector, useDispatch } from 'react-redux';

import { Link, useNavigate, useLocation } from 'react-router-dom';

import {
  removeFromCart,
  addToCart
} from '../redux/cartSlice';

import '../styles/cart.css';

const Cart = () => {
  const cartItems = useSelector(
    (state) => state.cart.cartItems
  );

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  // Page open hone par top se start
  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'instant'
    });
  }, [location.pathname]);

  // Remove product
  const handleRemove = (id) => {
    dispatch(removeFromCart(id));
  };

  // Quantity update
  const handleUpdateQty = (item, qty) => {
    if (qty > 0) {
      dispatch(
        addToCart({
          ...item,
          qty
        })
      );
    }
  };

  // Total quantity
  const totalItems = cartItems.reduce(
    (total, item) => total + Number(item.qty || 0),
    0
  );

  // Total price
  const totalPrice = cartItems.reduce(
    (total, item) =>
      total + Number(item.price || 0) * Number(item.qty || 0),
    0
  );

  // Currency format
  const formatPrice = (price) => {
    return Number(price || 0).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  return (
    <div className="cart-page">

      <div className="cart-container">

        {/* =================================
            CART HEADER
        ================================= */}

        <div className="cart-header">

          <div className="cart-header-content">

            <span className="cart-header-label">
              YOUR SHOPPING BAG
            </span>

            <h1>
              Shopping <span>Cart</span>
            </h1>

            <p>
              Review your items and get ready for checkout.
            </p>

          </div>

          <div className="cart-header-count">

            <div className="cart-count-icon">
              🛍️
            </div>

            <div>
              <strong>{totalItems}</strong>

              <span>
                {totalItems === 1 ? 'Item' : 'Items'}
              </span>
            </div>

          </div>

        </div>


        {/* =================================
            EMPTY CART
        ================================= */}

        {cartItems.length === 0 ? (

          <div className="cart-empty">

            <div className="cart-empty-icon">
              🛒
            </div>

            <h2>Your cart is empty</h2>

            <p>
              Looks like you haven't added anything to your cart yet.
              Explore our collection and find something you love.
            </p>

            <Link
              to="/shop"
              className="cart-empty-shop-btn"
            >
              Explore Products
              <span> → </span>
            </Link>

          </div>

        ) : (

          <div className="cart-layout">

            {/* =================================
                CART ITEMS
            ================================= */}

            <div className="cart-main">

              <div className="cart-section-heading">

                <div>
                  <h2>Your Items</h2>

                  <p>
                    {totalItems} items in your shopping cart
                  </p>
                </div>

                <Link
                  to="/shop"
                  className="cart-continue-link"
                >
                  Continue Shopping
                  <span> → </span>
                </Link>

              </div>


              <div className="cart-items">

                {cartItems.map((item) => (

                  <div
                    key={item.productId}
                    className="cart-item"
                  >

                    {/* Product Image */}
                    <div className="cart-item-image-wrapper">

                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="cart-item-image"
                      />

                    </div>


                    {/* Product Details */}
                    <div className="cart-item-details">

                      <div className="cart-item-info">

                        <h3>
                          {item.name}
                        </h3>

                        <p className="cart-item-price">
                          ₹{formatPrice(item.price)}
                        </p>

                        <span className="cart-item-stock">
                          Added to your cart
                        </span>

                      </div>


                      {/* Quantity Controls */}
                      <div className="cart-item-bottom">

                        <div className="qty-controls">

                          <button
                            type="button"
                            onClick={() =>
                              handleUpdateQty(item, item.qty - 1)
                            }
                            disabled={item.qty <= 1}
                            aria-label="Decrease quantity"
                          >
                            −
                          </button>

                          <span>
                            {item.qty}
                          </span>

                          <button
                            type="button"
                            onClick={() =>
                              handleUpdateQty(item, item.qty + 1)
                            }
                            aria-label="Increase quantity"
                          >
                            +
                          </button>

                        </div>


                        {/* Remove Button */}
                        <button
                          type="button"
                          className="btn-remove"
                          onClick={() =>
                            handleRemove(item.productId)
                          }
                        >
                          <span>×</span>
                          Remove
                        </button>

                      </div>

                    </div>


                    {/* Item Total */}
                    <div className="cart-item-total">

                      <span>Item Total</span>

                      <strong>
                        ₹{formatPrice(item.price * item.qty)}
                      </strong>

                    </div>

                  </div>

                ))}

              </div>


              {/* Bottom Continue Shopping */}
              <div className="cart-bottom-actions">

                <Link
                  to="/shop"
                  className="cart-back-shopping"
                >
                  ← Continue Shopping
                </Link>

              </div>

            </div>


            {/* =================================
                ORDER SUMMARY
            ================================= */}

            <aside className="cart-summary">

              <div className="cart-summary-heading">

                <h2>Order Summary</h2>

                <span>
                  {totalItems} items
                </span>

              </div>


              <div className="cart-summary-details">

                <div className="cart-summary-row">

                  <span>Subtotal</span>

                  <strong>
                    ₹{formatPrice(totalPrice)}
                  </strong>

                </div>


                <div className="cart-summary-row">

                  <span>Shipping</span>

                  <strong className="cart-shipping-text">
                    Calculated at checkout
                  </strong>

                </div>


                <div className="cart-summary-divider"></div>


                <div className="cart-summary-total">

                  <span>Total</span>

                  <strong>
                    ₹{formatPrice(totalPrice)}
                  </strong>

                </div>

              </div>


              <button
                type="button"
                className="btn-checkout"
                onClick={() => navigate('/checkout')}
              >
                Proceed to Checkout
                <span> → </span>
              </button>


              <div className="cart-summary-note">

                <span>🔒</span>

                <p>
                  Your shopping experience is protected.
                </p>

              </div>


              <Link
                to="/shop"
                className="cart-summary-continue"
              >
                Continue Shopping
              </Link>

            </aside>

          </div>

        )}

      </div>


      {/* =================================
    SHOPPING BENEFITS SECTION
================================= */}

<section className="cart-benefits">

  <div className="cart-benefits-heading">

    <span>SHOP WITH CONFIDENCE</span>

    <h2>
      Why Shop With <span>ShopNest?</span>
    </h2>

    <p>
      We make your shopping experience simple,
      convenient and enjoyable.
    </p>

  </div>


  <div className="cart-benefits-grid">

    {/* Benefit 1 */}
    <div className="cart-benefit-card">

      <div className="cart-benefit-icon">
        🔒
      </div>

      <h3>Secure Shopping</h3>

      <p>
        Shop with confidence and enjoy a
        safe shopping experience.
      </p>

    </div>


    {/* Benefit 2 */}
    <div className="cart-benefit-card">

      <div className="cart-benefit-icon">
        ⚡
      </div>

      <h3>Easy Checkout</h3>

      <p>
        A simple checkout process to help
        you complete your order easily.
      </p>

    </div>


    {/* Benefit 3 */}
    <div className="cart-benefit-card">

      <div className="cart-benefit-icon">
        🛍️
      </div>

      <h3>Quality Products</h3>

      <p>
        Explore a variety of products
        for your everyday needs.
      </p>

    </div>


    {/* Benefit 4 */}
    <div className="cart-benefit-card">

      <div className="cart-benefit-icon">
        💬
      </div>

      <h3>Customer Support</h3>

      <p>
        Need help with your shopping?
        We're here to assist you.
      </p>

    </div>

  </div>

</section>

    </div>
  );
};

export default Cart;