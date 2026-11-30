import React, { useEffect, useState, useRef } from 'react';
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

  const [showSearch, setShowSearch] = useState(true);
  const previousScrollY = useRef(0);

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

  // Scroll direction ke according search show/hide
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const previousScroll = previousScrollY.current;

      // Top par search visible rahega
      if (currentScrollY < 100) {
        setShowSearch(true);
      }
      // Down scroll par search hide
      else if (currentScrollY > previousScroll + 5) {
        setShowSearch(false);
      }
      // Up scroll par search show
      else if (currentScrollY < previousScroll - 5) {
        setShowSearch(true);
      }

      previousScrollY.current = currentScrollY;
    };

    window.addEventListener('scroll', handleScroll);

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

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

  // Load More products
  const visibleProducts = sortedProducts.slice(0, visibleCount);

  const hasMoreProducts = visibleCount < sortedProducts.length;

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

      {/* Search Box - Scroll par hide/show */}
      <div
        className={`search-box-wrapper ${
          showSearch ? 'search-visible' : 'search-hidden'
        }`}
      >
        <div className="shop-search-inner">
          <span className="shop-search-icon">
            &#128269;
          </span>

          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-bar"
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
            Sort by:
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

    </div>
  );
};

export default Shop;