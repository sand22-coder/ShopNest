import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import ProductCard from '../components/ProductCard';
import ProductSkeleton from '../components/ProductSkeleton';

import '../styles/product.css';

const Shop = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('featured');
  const [visibleCount, setVisibleCount] = useState(8);

  const location = useLocation();
  const navigate = useNavigate();

  // URL se category read karna
  const queryParams = new URLSearchParams(location.search);
  const category = queryParams.get('category') || 'All';

  // Categories
  const categories = [
    'All',
    'Electronics',
    'Fashion',
    'Home',
    'Accessories',
    'Sports'
  ];

  // Backend se products fetch karna
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);

        const res = await fetch(
          `https://shopnest-backend-399l.onrender.com/api/products?category=${encodeURIComponent(category)}`
        );

        if (!res.ok) {
          throw new Error('Products fetch nahi ho paye');
        }

        const data = await res.json();

        // Backend array ya { products: [] } dono handle karega
        const productList = Array.isArray(data)
          ? data
          : Array.isArray(data.products)
            ? data.products
            : [];

        setProducts(productList);
      } catch (error) {
        console.error(error);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [category]);

  // Category change karne par URL update
  const handleCategoryChange = (selectedCategory) => {
    if (selectedCategory === 'All') {
      navigate(location.pathname);
    } else {
      navigate(
        `${location.pathname}?category=${encodeURIComponent(selectedCategory)}`
      );
    }

    setSearch('');
    setVisibleCount(8);
  };

  // Search filter
  const filteredProducts = products.filter((product) => {
    const productName = product.name || '';

    return productName
      .toLowerCase()
      .includes(search.toLowerCase().trim());
  });

  // Sorting
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === 'price-low') {
      return Number(a.price || 0) - Number(b.price || 0);
    }

    if (sortBy === 'price-high') {
      return Number(b.price || 0) - Number(a.price || 0);
    }

    if (sortBy === 'newest') {
      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    }

    // Featured: backend ka original order
    return 0;
  });

  // Search, category ya sort change hone par
  // Load More ko phir se 8 products se start karna
  useEffect(() => {
    setVisibleCount(8);
  }, [search, category, sortBy]);

  // Visible products
  const visibleProducts = sortedProducts.slice(0, visibleCount);

  const hasMoreProducts = visibleCount < sortedProducts.length;

  // Load More products
  const handleLoadMore = () => {
    setVisibleCount((previousCount) => previousCount + 8);
  };

  return (
    <div className="shop-container">

      {/* Shop Hero Section */}
      <section className="shop-hero">
        <div className="shop-hero-content">
          <span className="shop-hero-label">
            WELCOME TO SHOPNEST
          </span>

          <h1>
            Find Your
            <span> Perfect Product</span>
          </h1>

          <p>
            Discover quality products at amazing prices.
            Your next favorite item is just a click away.
          </p>
        </div>
      </section>

      {/* Shop Heading */}
      <div className="shop-heading">
        <div>
          <h2>
            {category === 'All' ? 'All Products' : category}
          </h2>

          <p>
            Explore our collection and find what you love.
          </p>
        </div>
      </div>

      {/* Sticky Shop Controls */}
      <div className="shop-sticky-controls">

        {/* Category Filter */}
        <div className="shop-categories">
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              className={`shop-category-btn ${
                category.toLowerCase() === item.toLowerCase()
                  ? 'active'
                  : ''
              }`}
              onClick={() => handleCategoryChange(item)}
            >
              {item}
            </button>
          ))}
        </div>

        {/* Modern Search Box */}
        <div className="search-box-wrapper search-visible">
          <div className="shop-search-inner">

            <span
              className="shop-search-icon"
              aria-hidden="true"
            >
              <svg
                viewBox="0 0 24 24"
                width="21"
                height="21"
                fill="none"
              >
                <circle
                  cx="10.8"
                  cy="10.8"
                  r="6.8"
                  stroke="currentColor"
                  strokeWidth="1.8"
                />

                <path
                  d="M16 16L21 21"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            </span>

            <input
              type="search"
              placeholder="Search products, brands..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="search-bar"
              aria-label="Search products"
            />

            {search && (
              <button
                type="button"
                className="shop-search-clear"
                onClick={() => setSearch('')}
                aria-label="Clear search"
              >
                &times;
              </button>
            )}

          </div>
        </div>

        {/* Product Toolbar */}
        <div className="shop-toolbar">

          <div className="shop-product-count">
            {loading ? (
              'Loading products...'
            ) : (
              <>
                Showing <strong>{visibleProducts.length}</strong> of{' '}
                <strong>{sortedProducts.length}</strong> products
              </>
            )}
          </div>

          <div className="shop-sort">
            <label htmlFor="shop-sort-select">
              Sort by
            </label>

            <select
              id="shop-sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="featured">Featured</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="newest">Newest</option>
            </select>
          </div>

        </div>
      </div>

      {/* Products */}
      {loading ? (
        <div className="product-grid">
          {Array.from({ length: 8 }).map((_, index) => (
            <ProductSkeleton key={index} />
          ))}
        </div>
      ) : sortedProducts.length === 0 ? (
        <div className="shop-empty-state">
          <div className="shop-empty-icon">
            &#128722;
          </div>

          <h3>No products found</h3>

          <p>
            {search
              ? `We couldn't find products matching "${search}".`
              : 'Is category mein abhi koi product available nahi hai.'}
          </p>

          <button
            type="button"
            className="shop-reset-btn"
            onClick={() => {
              setSearch('');
              handleCategoryChange('All');
            }}
          >
            View All Products
          </button>
        </div>
      ) : (
        <>
          <div className="product-grid">
            {visibleProducts.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
              />
            ))}
          </div>

          {/* Load More */}
          {hasMoreProducts && (
            <div className="shop-load-more">
              <button
                type="button"
                onClick={handleLoadMore}
              >
                Load More Products
              </button>
            </div>
          )}
        </>
      )}


      {/* =====================================
    WHY SHOPNEST SECTION
===================================== */}

<section className="shop-benefits">

  <div className="shop-benefits-heading">
    <span>THE SHOPNEST EXPERIENCE</span>

    <h2>Why ShopNest?</h2>

    <p>
      A simple and enjoyable way to discover
      products you'll love.
    </p>
  </div>

  <div className="shop-benefits-grid">

    {/* Benefit 1 */}
    <div className="shop-benefit-card">

      <div className="shop-benefit-icon">
        <svg viewBox="0 0 24 24">
          <path
            d="M3 7h18M5 7l1 13h12l1-13M9 7V5a3 3 0 0 1 6 0v2"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      <h3>Explore Products</h3>

      <p>
        Discover a variety of products
        across different categories.
      </p>

    </div>

    {/* Benefit 2 */}
    <div className="shop-benefit-card">

      <div className="shop-benefit-icon">
        <svg viewBox="0 0 24 24">
          <path
            d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7l8-4z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          <path
            d="M8.5 12l2.2 2.2 4.8-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      <h3>Shop with Confidence</h3>

      <p>
        Browse products and choose
        what works best for you.
      </p>

    </div>

    {/* Benefit 3 */}
    <div className="shop-benefit-card">

      <div className="shop-benefit-icon">
        <svg viewBox="0 0 24 24">
          <path
            d="M4 5h16v11H8l-4 4V5z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          <path
            d="M8 9h8M8 12h5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      </div>

      <h3>Customer Support</h3>

      <p>
        We're here to help you with
        your shopping questions.
      </p>

    </div>

  </div>

</section>


{/* =====================================
    EXPLORE MORE BANNER
===================================== */}

<section className="shop-bottom-banner">

  <div className="shop-bottom-banner-content">

    <span>YOUR NEXT FAVORITE IS HERE</span>

    <h2>
      Find something
      <br />
      <strong>you'll love.</strong>
    </h2>

    <p>
      Explore our collection and discover
      something new today.
    </p>

    <button
      type="button"
      onClick={() => {
        handleCategoryChange('All');

        window.scrollTo({
          top: 0,
          behavior: 'smooth'
        });
      }}
    >
      Explore Products
      <span> → </span>
    </button>

  </div>

  <div className="shop-bottom-banner-decoration">
    <div className="shop-banner-circle">
      <span>SN</span>
    </div>
  </div>

</section>


{/* =====================================
    BACK TO TOP
===================================== */}

<div className="shop-back-to-top">

  <button
    type="button"
    onClick={() => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    }}
  >
    ↑ Back to Top
  </button>

</div>

    </div>
  );
};

export default Shop;