
import { saveRecentlyViewed } from "../utils/recentlyViewed";
import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { addToCart } from '../redux/cartSlice';
import '../styles/product.css';

const ProductDetail = () => {
  const { id } = useParams();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [relatedLoading, setRelatedLoading] = useState(true);

  const dispatch = useDispatch();

// Fetch current product
useEffect(() => {
  const fetchProduct = async () => {
    setLoading(true);
    setProduct(null);

    try {
      const res = await fetch(
        `https://shopnest-backend-399l.onrender.com/api/products/${id}`
      );

      const data = await res.json();

      if (res.ok) {
        setProduct(data);

        // Save product in Recently Viewed
        saveRecentlyViewed(data);
      } else {
        setProduct(null);
      }
    } catch (error) {
      console.error('Product fetch error:', error);
      setProduct(null);
    } finally {
      setLoading(false);
    }
  };

  fetchProduct();
}, [id]);

  // Fetch related products from same category
  useEffect(() => {
    const fetchRelatedProducts = async () => {
      if (!product || !product.category) {
        setRelatedProducts([]);
        setRelatedLoading(false);
        return;
      }

      setRelatedLoading(true);

      try {
        const res = await fetch(
          `https://shopnest-backend-399l.onrender.com/api/products?category=${encodeURIComponent(product.category)}`
        );

        const data = await res.json();

        if (res.ok && Array.isArray(data)) {
          const filteredProducts = data.filter(
            (item) =>
              item._id !== product._id &&
              item.category === product.category
          );

          setRelatedProducts(filteredProducts);
        } else {
          setRelatedProducts([]);
        }
      } catch (error) {
        console.error('Related products fetch error:', error);
        setRelatedProducts([]);
      } finally {
        setRelatedLoading(false);
      }
    };

    fetchRelatedProducts();
  }, [product]);

  // Add current product to cart
  const handleAddToCart = () => {
    if (product && product.stock > 0) {
      dispatch(
        addToCart({
          productId: product._id,
          name: product.name,
          price: product.price,
          imageUrl: product.imageUrl,
          qty: 1
        })
      );

      alert('Successfully added to your cart!');
    }
  };

  // Loading current product
  if (loading) {
    return (
      <div className="product-loading">
        Loading Product...
      </div>
    );
  }

  // Product not found
  if (!product) {
    return (
      <div className="product-not-found">
        Product Not Found
      </div>
    );
  }

  // Filter empty specifications
  const specifications = (product.specifications || []).filter(
    (spec) => spec.name && spec.value
  );

  return (
    <div className="product-detail-wrapper">

      {/* Breadcrumb Navigation */}
      <div className="product-breadcrumb">
        <Link to="/">Home</Link>
        {' / '}
        <Link to="/shop">Shop</Link>
        {' / '}
        <Link to={`/shop?category=${encodeURIComponent(product.category)}`}>
          {product.category}
        </Link>
        {' / '}
        <span>{product.name}</span>
      </div>

      {/* Product Main Information */}
      <div className="product-detail">

        {/* Product Image */}
        <div className="detail-image-container">
          <img
            src={product.imageUrl}
            alt={product.name}
            className="detail-image"
          />
        </div>

        {/* Product Information */}
        <div className="detail-info">

          <h2 className="detail-product-name">
            {product.name}
          </h2>

          <p className="detail-price">
            ₹{Number(product.price).toFixed(2)}
          </p>

          {/* Product Description */}
          <div className="detail-description">
            <h4>Product Description</h4>
            <p>{product.description}</p>
          </div>

          {/* Stock Information */}
          <p
            className={`detail-stock ${
              product.stock > 0 ? 'in-stock' : 'out-of-stock'
            }`}
          >
            {product.stock > 0
              ? `● In Stock (${product.stock} units available)`
              : '● Temporarily Out of Stock'}
          </p>

          {/* Add to Cart */}
          <button
            onClick={handleAddToCart}
            className="btn detail-cart-button"
            disabled={product.stock <= 0}
          >
            {product.stock > 0
              ? 'Add to Shopping Cart'
              : 'Out of Stock'}
          </button>

        </div>
      </div>

      {/* Product Specifications */}
      {specifications.length > 0 && (
        <div className="product-specifications-section">

          <div className="specifications-heading">
            <h2>Product Specifications</h2>
            <p>
              Detailed information about this product
            </p>
          </div>

          <div className="specifications-table-wrapper">
            <table className="specifications-table">
              <tbody>
                {specifications.map((spec, index) => (
                  <tr key={index}>
                    <th>{spec.name}</th>
                    <td>{spec.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

        </div>
      )}

      {/* Related Products */}
      <section className="related-products-section">

        <div className="related-products-heading">
          <div>
            <h2>You May Also Like</h2>
            <p>
              More products from {product.category}
            </p>
          </div>

          <Link
            to={`/shop?category=${encodeURIComponent(product.category)}`}
            className="related-view-all"
          >
            View All →
          </Link>
        </div>

        {relatedLoading ? (
          <p className="related-message">
            Loading related products...
          </p>
        ) : relatedProducts.length === 0 ? (
          <p className="related-message">
            No other products available in this category.
          </p>
        ) : (
          <div className="related-products-grid">

            {relatedProducts.map((item) => (
              <div
                className="related-product-card"
                key={item._id}
              >

                {/* Product Image */}
                <Link to={`/product/${item._id}`}>
                  <div className="related-product-image">
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                    />
                  </div>
                </Link>

                {/* Product Information */}
                <div className="related-product-info">

                  <h3>
                    <Link to={`/product/${item._id}`}>
                      {item.name}
                    </Link>
                  </h3>

                  <p className="related-product-price">
                    ₹{Number(item.price).toFixed(2)}
                  </p>

                  <Link
                    to={`/product/${item._id}`}
                    className="related-details-button"
                  >
                    View Details
                  </Link>

                </div>

              </div>
            ))}

          </div>
        )}

      </section>

    </div>
  );
};

export default ProductDetail;