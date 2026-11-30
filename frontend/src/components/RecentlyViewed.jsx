import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  getRecentlyViewed,
  removeRecentlyViewed
} from "../utils/recentlyViewed";

import "../styles/recentlyViewed.css";


const getProductId = (product) => {
  return product?._id || product?.id;
};


// Get product image
const getProductImage = (product) => {
  if (product?.image) {
    return product.image;
  }

  if (
    Array.isArray(product?.images) &&
    product.images.length > 0
  ) {
    const firstImage = product.images[0];

    return typeof firstImage === "string"
      ? firstImage
      : firstImage?.url || "";
  }

  return "";
};


// Get product name
const getProductName = (product) => {
  return (
    product?.name ||
    product?.title ||
    "Product"
  );
};


// Get product price
const getProductPrice = (product) => {
  return Number(
    product?.price ||
    product?.sellingPrice ||
    0
  );
};


const RecentlyViewed = () => {
  const [recentProducts, setRecentProducts] = useState([]);


  // Load recently viewed products
  useEffect(() => {
    const loadProducts = () => {
      setRecentProducts(getRecentlyViewed());
    };

    loadProducts();

    // Update when localStorage changes in another tab
    window.addEventListener("storage", loadProducts);

    return () => {
      window.removeEventListener(
        "storage",
        loadProducts
      );
    };
  }, []);


  // Remove product
  const handleRemoveProduct = (productId) => {
    const updatedProducts = removeRecentlyViewed(
      productId
    );

    setRecentProducts(updatedProducts);
  };


  // Don't show section if empty
  if (recentProducts.length === 0) {
    return null;
  }


  return (
    <section className="recently-viewed-section">

      {/* Section Header */}
      <div className="recently-viewed-header">

        <div className="recently-viewed-heading">
          <h2>
            Recently <span>Viewed</span>
          </h2>

          <p>
            Pick up where you left off
          </p>
        </div>

        <span className="recently-viewed-count">
          {recentProducts.length} Items
        </span>

      </div>


      {/* Products */}
      <div className="recently-viewed-grid">

        {recentProducts.map((product) => {
          const productId = getProductId(product);

          const productImage = getProductImage(product);

          const productName = getProductName(product);

          const productPrice = getProductPrice(product);


          return (
            <div
              className="recent-product-card"
              key={productId}
            >

              {/* Remove Button */}
              <button
                type="button"
                className="recent-product-remove"
                title="Remove from recently viewed"
                aria-label="Remove product"
                onClick={() =>
                  handleRemoveProduct(productId)
                }
              >
                ×
              </button>


              {/* Product Image */}
              <Link
                to={`/product/${productId}`}
                className="recent-product-image"
              >

                {productImage ? (
                  <img
                    src={productImage}
                    alt={productName}
                    loading="lazy"
                  />
                ) : (
                  <div className="recent-product-no-image">
                    No Image
                  </div>
                )}

              </Link>


              {/* Product Information */}
              <div className="recent-product-info">

                <Link
                  to={`/product/${productId}`}
                  className="recent-product-name"
                  title={productName}
                >
                  {productName}
                </Link>


                <p className="recent-product-price">
                  ₹{productPrice.toLocaleString("en-IN")}
                </p>


                <Link
                  to={`/product/${productId}`}
                  className="recent-product-btn"
                >
                  View Details
                </Link>

              </div>

            </div>
          );
        })}

      </div>

    </section>
  );
};


export default RecentlyViewed;