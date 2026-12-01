import ProductSkeleton from "../components/ProductSkeleton";
import { getRecentlyViewed } from "../utils/recentlyViewed";
import React, { useEffect, useState } from 'react';
import ProductCard from '../components/ProductCard';
import { Link } from 'react-router-dom';
import '../styles/Home.css';

const API_BASE_URL = (
  process.env.REACT_APP_API_URL ||
  'https://shopnest-backend-399l.onrender.com'
).replace(/\/+$/, '');

const PRODUCTS_API_URL = API_BASE_URL.endsWith('/api')
  ? `${API_BASE_URL}/products`
  : `${API_BASE_URL}/api/products`;

const Home = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [productsError, setProductsError] = useState('');



  const [recentlyViewed, setRecentlyViewed] = useState([]);

  useEffect(() => {
    setRecentlyViewed(getRecentlyViewed());
  }, []);



    // Back to Top Button
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const shouldShow = window.scrollY > 350;
      setShowBackToTop((current) =>
        current === shouldShow ? current : shouldShow
      );
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);


  
  // Fetch product
 useEffect(() => {
  const controller = new AbortController();

  const fetchProducts = async () => {
    setLoading(true);
    setProductsError('');

    try {
      const res = await fetch(PRODUCTS_API_URL, {
        signal: controller.signal,
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.message || 'Products load nahi ho paaye.');
      }

      // Backend response array ya { products: [...] } dono handle karega.
      const productList = Array.isArray(data)
        ? data
        : Array.isArray(data.products)
          ? data.products
          : [];

      const latestProducts = [...productList].sort((a, b) => {
        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      });

      // Home page par backend se latest 12 products.
      setProducts(latestProducts.slice(0, 12));
    } catch (error) {
      if (error.name !== 'AbortError') {
        console.error('Home products fetch error:', error);
        setProductsError(error.message || 'Products load nahi ho paaye.');
      }
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  };

  fetchProducts();

  return () => controller.abort();
}, []);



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

            <Link to="/shop" className="hero-btn primary-btn">
              Shop Now →
            </Link>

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


      {/* Featured Products */}
<section className="featured-section" id="featured-products">

  <div className="section-heading">
    <div>
      <span className="section-subtitle">
        Handpicked for you
      </span>

      <h2>Featured Products</h2>
    </div>

    <Link to="/shop" className="view-all-link">
      View All →
    </Link>
  </div>

  {productsError && !loading && (
    <p className="home-products-error" role="alert">
      {productsError} Please check your connection and try again.
    </p>
  )}

  {loading ? (
    <div className="product-grid">
      {Array.from({ length: 4 }).map((_, index) => (
        <ProductSkeleton key={index} />
      ))}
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




      {recentlyViewed.length > 0 && (
  <section className="recently-viewed-section">
    <div className="section-heading">
      <h2>Recently Viewed</h2>
      <p>Pick up where you left off</p>
    </div>

    <div className="products-grid">
      {recentlyViewed.map((product) => (
        <ProductCard
          key={product._id || product.id}
          product={product}
        />
      ))}
    </div>
  </section>
)}




      {/* View All Products Button */}
      <div className="home-view-all-products">
        <Link to="/shop" className="home-view-all-products-btn">
          View All Products →
        </Link>
      </div>
    </>
  )}

</section>





{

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

    <Link to="/shop?category=Electronics" className="category-card">
      <div className="category-icon">🎧</div>
      <h3>Electronics</h3>
      <p>Explore gadgets</p>
    </Link>

    <Link to="/shop?category=Fashion" className="category-card">
      <div className="category-icon">👕</div>
      <h3>Fashion</h3>
      <p>Style your look</p>
    </Link>

    <Link to="/shop?category=Home" className="category-card">
      <div className="category-icon">🏠</div>
      <h3>Home & Living</h3>
      <p>Make it comfortable</p>
    </Link>

    <Link to="/shop?category=Accessories" className="category-card">
      <div className="category-icon">⌚</div>
      <h3>Accessories</h3>
      <p>Complete your style</p>
    </Link>

    <Link to="/shop?category=Sports" className="category-card">
      <div className="category-icon">⚽</div>
      <h3>Sports</h3>
      <p>Stay active</p>
    </Link>

    <Link to="/shop?category=All" className="category-card">
      <div className="category-icon">🛍️</div>
      <h3>All Products</h3>
      <p>Discover everything</p>
    </Link>

  </div>

</section>




{/* Special Offer Banner */}
<section className="home-offer-section">

  <div className="home-offer-content">

    <span className="home-offer-tag">
      🎉 Special Shopping Offer
    </span>

    <h2>
      Discover More.
      <br />
      Shop More.
      <br />
      <span>Save More.</span>
    </h2>

    <p>
      Explore amazing products and find something
      special for yourself.
    </p>

    <Link to="/shop" className="home-offer-btn">
      Start Shopping →
    </Link>

  </div>

  <div className="home-offer-visual">

    <div className="offer-circle offer-circle-one"></div>
    <div className="offer-circle offer-circle-two"></div>

    <div className="offer-shopping-icon">
      🛍️
    </div>

    <div className="offer-floating-card">
      ✨ Your Next Favorite Find
    </div>

  </div>

</section>





/* Why ShopNest */}
<section className="why-shopnest-section">

  <div className="section-heading">
    <div>
      <span className="section-subtitle">
        Shopping made simple
      </span>

      <h2>Why ShopNest?</h2>
    </div>
  </div>

  <div className="why-shopnest-grid">

    <div className="why-shopnest-card">
      <div className="why-shopnest-icon">🚚</div>
      <h3>Fast Delivery</h3>
      <p>
        Get your favorite products delivered
        conveniently to your doorstep.
      </p>
    </div>

    <div className="why-shopnest-card">
      <div className="why-shopnest-icon">🔒</div>
      <h3>Secure Shopping</h3>
      <p>
        Enjoy a safe and reliable shopping
        experience with ShopNest.
      </p>
    </div>

    <div className="why-shopnest-card">
      <div className="why-shopnest-icon">💎</div>
      <h3>Quality Products</h3>
      <p>
        Discover products selected to make
        your everyday shopping better.
      </p>
    </div>

    <div className="why-shopnest-card">
      <div className="why-shopnest-icon">💬</div>
      <h3>Customer Support</h3>
      <p>
        We are here to help you with your
        shopping experience.
      </p>
    </div>

  </div>

</section>




{/* ShopNest Shopping Experience */}
<section className="shopping-experience-section">

  <div className="section-heading">
    <div>
      <span className="section-subtitle">
        Your shopping journey
      </span>

      <h2>Shopping Made Better</h2>
    </div>
  </div>

  <div className="shopping-experience-grid">

    <div className="experience-card experience-blue">
      <div className="experience-card-icon">
        🛍️
      </div>

      <span>01</span>

      <h3>Explore More</h3>

      <p>
        Discover a wide collection of products
        for your everyday needs.
      </p>

      <Link to="/shop">
        Explore Collection →
      </Link>
    </div>


    <div className="experience-card experience-purple">
      <div className="experience-card-icon">
        💖
      </div>

      <span>02</span>

      <h3>Find Your Favorites</h3>

      <p>
        Browse products and find the things
        you truly love.
      </p>

      <Link to="/shop">
        Find Products →
      </Link>
    </div>


    <div className="experience-card experience-orange">
      <div className="experience-card-icon">
        ✨
      </div>

      <span>03</span>

      <h3>Enjoy Shopping</h3>

      <p>
        Make your shopping experience
        simple, enjoyable and convenient.
      </p>

      <Link to="/shop">
        Start Shopping →
      </Link>
    </div>

  </div>

</section>


{/* ShopNest Join Banner */}
<section className="shopnest-join-section">

  <div className="join-banner-content">

    <span className="join-banner-badge">
      🧡 Welcome to ShopNest
    </span>

    <h2>
      Your Next Favorite
      <br />
      <span>Thing Is Waiting.</span>
    </h2>

    <p>
      Explore our collection and discover
      something special today.
    </p>

    <Link to="/shop" className="join-banner-button">
      Explore ShopNest →
    </Link>

  </div>

  <div className="join-banner-visual">

    <div className="join-decoration join-decoration-one"></div>
    <div className="join-decoration join-decoration-two"></div>

    <div className="join-main-icon">
      🛒
    </div>

    <div className="join-floating-icon join-icon-one">
      🎁
    </div>

    <div className="join-floating-icon join-icon-two">
      💝
    </div>

    <div className="join-floating-icon join-icon-three">
      ✨
    </div>

  </div>

</section>




{showBackToTop && (
  <button
    type="button"
    className="back-to-top"
    title="Back to top"
    onClick={() =>
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      })
    }
    aria-label="Back to top"
  >
    ↑
  </button>
)}



    </div>
  );
};

export default Home;
