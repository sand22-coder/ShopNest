const STORAGE_KEY = "shopnest_recently_viewed";

export const saveRecentlyViewed = (product) => {
  if (!product) return;

  const productId = product._id || product.id;

  if (!productId) return;

  try {
    const existingProducts =
      JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

    // Same product ko dobara add karne ki jagah
    // use list ke top par rakhenge
    const updatedProducts = [
      product,
      ...existingProducts.filter(
        (item) => (item._id || item.id) !== productId
      ),
    ].slice(0, 8);

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(updatedProducts)
    );
  } catch (error) {
    console.error("Recently viewed error:", error);
  }
};

export const getRecentlyViewed = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch (error) {
    console.error("Recently viewed error:", error);
    return [];
  }
};