
import React, {
  useEffect,
  useState,
  useContext,
  useCallback
} from 'react';

import { AuthContext } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import '../styles/adminProducts.css';

const AdminProducts = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  // Fetch products from backend
  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const res = await fetch('https://shopnest-backend-399l.onrender.com/api/products');
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Unable to fetch products');
      }

      setProducts(Array.isArray(data) ? data : []);

    } catch (err) {
      console.error('Fetch products error:', err);
      setError(err.message || 'Something went wrong');

    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!user || !['admin', 'superadmin'].includes(user.role)) {
      navigate('/', { replace: true });
      return;
    }

    fetchProducts();
  }, [user, navigate, fetchProducts]);

  // Delete product
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this product?'
    );

    if (!confirmed) return;

    setDeletingId(id);
    setError('');

    try {
      const res = await fetch(`https://shopnest-backend-399l.onrender.com/api/products/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${user.token}`
        }
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Unable to delete product');
      }

      setProducts((prev) =>
        prev.filter((product) => product._id !== id)
      );

    } catch (err) {
      console.error('Delete product error:', err);
      setError(err.message || 'Product could not be deleted');

    } finally {
      setDeletingId(null);
    }
  };

  // Get unique categories
  const categories = [
    'All',
    ...new Set(
      products
        .map((product) => product.category)
        .filter(Boolean)
    )
  ];

  // Search and filter products
  const filteredProducts = products.filter((product) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      product.name?.toLowerCase().includes(searchText) ||
      product.category?.toLowerCase().includes(searchText) ||
      product._id?.toLowerCase().includes(searchText);

    const matchesCategory =
      categoryFilter === 'All' ||
      product.category === categoryFilter;

    return matchesSearch && matchesCategory;
  });

  const formatPrice = (price) => {
    return Number(price || 0).toLocaleString('en-IN', {
      style: 'currency',
      currency: 'INR'
    });
  };

  if (!user || !['admin', 'superadmin'].includes(user.role)) {
    return null;
  }

  return (
    <div className="admin-products-page">

      <div className="admin-products-container">

        {/* Page Header */}
        <div className="admin-products-header">

          <div>
            <span className="admin-products-badge">
              ADMIN PANEL
            </span>

            <h1>Manage Products</h1>

            <p>
              Manage your ShopNest product inventory.
            </p>
          </div>

          <Link
            to="/admin/add-product"
            className="admin-add-product-btn"
          >
            + Add Product
          </Link>

        </div>

        {/* Summary */}
        <div className="products-summary">

          <div className="products-summary-card">
            <span>Total Products</span>
            <h2>{products.length}</h2>
          </div>

          <div className="products-summary-card">
            <span>In Stock</span>
            <h2>
              {products.filter((product) => Number(product.stock) > 0).length}
            </h2>
          </div>

          <div className="products-summary-card">
            <span>Out of Stock</span>
            <h2>
              {products.filter((product) => Number(product.stock) <= 0).length}
            </h2>
          </div>

        </div>

        {/* Search and Filters */}
        <div className="products-toolbar">

          <div className="products-search">
            <span>🔍</span>

            <input
              type="text"
              placeholder="Search product name, category or ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="products-category-filter"
          >
            {categories.map((category) => (
              <option key={category} value={category}>
                {category === 'All' ? 'All Categories' : category}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="products-refresh-btn"
            onClick={fetchProducts}
            disabled={loading}
          >
            ↻ Refresh
          </button>

        </div>

        {/* Error */}
        {error && (
          <div className="products-error">
            ⚠️ {error}
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="products-loading">
            <div className="products-spinner"></div>
            <p>Loading products...</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="products-empty">
            <span>📦</span>
            <h3>No products found</h3>
            <p>
              Try another search or add a new product.
            </p>

            <Link
              to="/admin/add-product"
              className="admin-add-product-btn"
            >
              + Add Product
            </Link>
          </div>
        ) : (

          /* Products Table */
          <div className="products-table-wrapper">

            <table className="admin-products-table">

              <thead>
                <tr>
                  <th>PRODUCT</th>
                  <th>PRODUCT ID</th>
                  <th>PRICE</th>
                  <th>CATEGORY</th>
                  <th>STOCK</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {filteredProducts.map((product) => (

                  <tr key={product._id}>

                    <td>
                      <div className="admin-product-info">

                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          className="admin-product-image"
                        />

                        <div>
                          <strong>{product.name}</strong>
                          <small>
                            {product.description?.slice(0, 55)}
                            {product.description?.length > 55 ? '...' : ''}
                          </small>
                        </div>

                      </div>
                    </td>

                    <td>
                      <span className="product-id">
                        {product._id?.slice(-8)}
                      </span>
                    </td>

                    <td className="product-price">
                      {formatPrice(product.price)}
                    </td>

                    <td>
                      <span className="product-category">
                        {product.category}
                      </span>
                    </td>

                    <td>
                      <span
                        className={
                          Number(product.stock) > 0
                            ? 'stock-badge in-stock'
                            : 'stock-badge out-stock'
                        }
                      >
                        {Number(product.stock) > 0
                          ? `${product.stock} in stock`
                          : 'Out of stock'}
                      </span>
                    </td>

                    <td>
                      <div className="product-actions">

                        <Link
                          to={`/admin/edit-product/${product._id}`}
                          className="product-edit-btn"
                        >
                          Edit
                        </Link>

                        <button
                          type="button"
                          onClick={() => handleDelete(product._id)}
                          disabled={deletingId === product._id}
                          className="product-delete-btn"
                        >
                          {deletingId === product._id
                            ? 'Deleting...'
                            : 'Delete'}
                        </button>

                      </div>
                    </td>

                  </tr>

                ))}
              </tbody>

            </table>

            <div className="products-table-footer">
              Showing {filteredProducts.length} of {products.length} products
            </div>

          </div>

        )}

      </div>

    </div>
  );
};

export default AdminProducts;