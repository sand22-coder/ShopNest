import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import '../styles/product.css';

const Shop = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const location = useLocation();

  // URL se category read karna
  const queryParams = new URLSearchParams(location.search);
  const category = queryParams.get('category') || 'All';

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);

        // Category backend API ko bhejna
        const res = await fetch(
  `https://shopnest-backend-399l.onrender.com/api/products?category=${encodeURIComponent(category)}`
);

        if (!res.ok) {
          throw new Error('Products fetch nahi ho paye');
        }

        const data = await res.json();
        setProducts(data);
      } catch (error) {
        console.error(error);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [category]);

  // Search filter
  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="shop-container">
      <h2>
        {category === 'All' ? 'All Products' : category}
      </h2>

      <input
        type="text"
        placeholder="Search products..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="search-bar"
      />

      {loading ? (
        <div>Loading...</div>
      ) : filteredProducts.length === 0 ? (
        <div>
          <h3>No products found</h3>
          <p>Is category mein abhi koi product available nahi hai.</p>
        </div>
      ) : (
        <div className="product-grid">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product._id}
              product={product}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Shop;