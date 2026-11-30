const STORAGE_KEY = "shopnest_recently_viewed";

const MAX_RECENT_PRODUCTS = 8;


// Get product ID
const getProductId = (product) => {
  return String(product?._id || product?.id || "");
};


// Save recently viewed product
export const saveRecentlyViewed = (product) => {
  if (!product) return;

  const productId = getProductId(product);

  if (!productId) return;

  try {
    const storedProducts = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "[]"
    );

    const existingProducts = Array.isArray(storedProducts)
      ? storedProducts
      : [];

    // Remove duplicate product
    const filteredProducts = existingProducts.filter(
      (item) => getProductId(item) !== productId
    );

    // Add current product at the top
    const updatedProducts = [
      product,
      ...filteredProducts
    ].slice(0, MAX_RECENT_PRODUCTS);

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(updatedProducts)
    );

  } catch (error) {
    console.error(
      "Recently viewed save error:",
      error
    );
  }
};


// Get recently viewed products
export const getRecentlyViewed = () => {
  try {
    const storedProducts = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "[]"
    );

    if (!Array.isArray(storedProducts)) {
      return [];
    }

    // Remove invalid products
    return storedProducts.filter(
      (product) => getProductId(product)
    );

  } catch (error) {
    console.error(
      "Recently viewed fetch error:",
      error
    );

    return [];
  }
};


// Remove one recently viewed product
export const removeRecentlyViewed = (productId) => {
  try {
    const products = getRecentlyViewed();

    const updatedProducts = products.filter(
      (product) =>
        getProductId(product) !== String(productId)
    );

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(updatedProducts)
    );

    return updatedProducts;

  } catch (error) {
    console.error(
      "Recently viewed remove error:",
      error
    );

    return [];
  }
};


// Clear all recently viewed products
export const clearRecentlyViewed = () => {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error(
      "Recently viewed clear error:",
      error
    );
  }
};