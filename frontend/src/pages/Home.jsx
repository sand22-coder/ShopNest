
import React, { useEffect, useState } from 'react';
import ProductCard from '../components/ProductCard';
import '../styles/Home.css';

const Home = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

 useEffect(() => {
  const fetchProducts = async () => {
    try {
      const res = await fetch('https://shopnest-backend-399l.onrender.com/api/products');
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Failed to fetch products');
      }

      // API se products ki list
      const productList = Array.isArray(data)
        ? data
        : Array.isArray(data.products)
          ? data.products
          : [];

      // Latest added products first
      const latestProducts = [...productList].sort((a, b) => {
        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      });

      // Home page par latest 10 products
      setProducts(latestProducts.slice(0, 12));

    } catch (error) {
      console.error('Home products fetch error:', error);
    } finally {
      setLoading(false);
    }
  };

  fetchProducts();
}, []);


  useEffect(() => {
  const savedScrollPosition = sessionStorage.getItem('homeCategoryScroll');

  if (savedScrollPosition !== null) {
    requestAnimationFrame(() => {
      window.scrollTo({
        top: Number(savedScrollPosition),
        behavior: 'smooth'
      });

      sessionStorage.removeItem('homeCategoryScroll');
    });
  }
}, []);


const saveCategoryScroll = (e) => {
  const cardPosition =
    e.currentTarget.getBoundingClientRect().top + window.scrollY - 100;

  sessionStorage.setItem('homeCategoryScroll', cardPosition);
};

  return (
    <div className="home-container">

      {/* Hero Banner */}
      <section className="shopnest-hero">

        <div className="hero-content">

          <span className="hero-badge">
            ✨ Welcome to ShopNest
          </span>

          <h1>
            Find Everything
            <br />
            You <span>Love.</span>
          </h1>

          <p>
            Discover amazing products, explore your
            favorites, and enjoy a seamless shopping
            experience with ShopNest.
          </p>

          <div className="hero-buttons">

            <a href="/shop" className="hero-btn primary-btn">
              Shop Now →
            </a>

            <a href="#featured-products" className="hero-btn secondary-btn">
              Explore Products
            </a>

          </div>

          <div className="hero-trust">

            <div>
              <strong>🛍️</strong>
              <span>Wide Selection</span>
            </div>

            <div>
              <strong>🔒</strong>
              <span>Secure Shopping</span>
            </div>

          </div>

        </div>

        <div className="hero-visual">

          <div className="hero-image-box">

            <div className="hero-shopping-icon">
              🛍️
            </div>

            <h3>Shop Your Favorites</h3>

            <p>Everything you need, in one place.</p>

          </div>

          <div className="floating-card floating-card-top">
            ✨ Great Finds
          </div>

          <div className="floating-card floating-card-bottom">
            🧡 Happy Shopping
          </div>

        </div>

      </section>


      {/* Shop by Category */}
<section className="category-section">

  <div className="section-heading">
    <div>
      <span className="section-subtitle">
        Explore our collection
      </span>

      <h2>Shop by Category</h2>
    </div>
  </div>

  <div className="category-grid">

    <a href="/shop?category=Electronics" className="category-card" onClick={saveCategoryScroll}>
      <div className="category-icon">🎧</div>
      <h3>Electronics</h3>
      <p>Explore gadgets</p>
    </a>

    <a href="/shop?category=Fashion" className="category-card" onClick={saveCategoryScroll}>
      <div className="category-icon">👕</div>
      <h3>Fashion</h3>
      <p>Style your look</p>
    </a>

    <a href="/shop?category=Home" className="category-card" onClick={saveCategoryScroll}>
      <div className="category-icon">🏠</div>
      <h3>Home & Living</h3>
      <p>Make it comfortable</p>
    </a>

    <a href="/shop?category=Accessories" className="category-card" onClick={saveCategoryScroll}>
      <div className="category-icon">⌚</div>
      <h3>Accessories</h3>
      <p>Complete your style</p>
    </a>

    <a href="/shop?category=Sports" className="category-card" onClick={saveCategoryScroll}>
      <div className="category-icon">⚽</div>
      <h3>Sports</h3>
      <p>Stay active</p>
    </a>

    <a href="/shop?category=All" className="category-card" onClick={saveCategoryScroll}>
      <div className="category-icon">🛍️</div>
      <h3>All Products</h3>
      <p>Discover everything</p>
    </a>

  </div>

</section>



      {/* Featured Products */}
<section className="featured-section" id="featured-products">

  <div className="section-heading">
    <div>
      <span className="section-subtitle">
        Handpicked for you
      </span>

      <h2>Featured Products</h2>
    </div>

    <a href="/shop" className="view-all-link">
      View All →
    </a>
  </div>

  {loading ? (
    <div className="products-loading">
      Loading products...
    </div>
  ) : (
    <>
      <div className="product-grid">
        {products.length > 0 ? (
          products.map((product) => (
            <ProductCard
              key={product._id}
              product={product}
            />
          ))
        ) : (
          <p className="home-no-products">
            No products available right now.
          </p>
        )}
      </div>

      {/* View All Products Button */}
      <div className="home-view-all-products">
        <a href="/shop" className="home-view-all-products-btn">
          View All Products →
        </a>
      </div>
    </>
  )}

</section>

    </div>
  );
};

export default Home;