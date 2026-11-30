import React, { useState, useContext, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import '../styles/addProduct.css';

const AddProduct = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    stock: ''
  });

  // Product specifications
  const [specifications, setSpecifications] = useState([
    { name: '', value: '' }
  ]);

  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Admin authentication
  useEffect(() => {
    if (!user || !['admin', 'superadmin'].includes(user.role)) {
      navigate('/', { replace: true });
    }
  }, [user, navigate]);

  // Handle product input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle specification input changes
  const handleSpecificationChange = (index, field, value) => {
    setSpecifications((prev) =>
      prev.map((spec, i) =>
        i === index
          ? { ...spec, [field]: value }
          : spec
      )
    );
  };

  // Add new specification
  const addSpecification = () => {
    setSpecifications((prev) => [
      ...prev,
      { name: '', value: '' }
    ]);
  };

  // Remove specification
  const removeSpecification = (index) => {
    setSpecifications((prev) =>
      prev.filter((_, i) => i !== index)
    );
  };

  // Handle image selection
  const handleImageChange = (e) => {
    const selectedImage = e.target.files[0];

    if (!selectedImage) return;

    if (!selectedImage.type.startsWith('image/')) {
      setError('Please select a valid image file.');
      e.target.value = '';
      return;
    }

    if (selectedImage.size > 5 * 1024 * 1024) {
      setError('Image size must be less than 5 MB.');
      e.target.value = '';
      return;
    }

    setError('');
    setImage(selectedImage);

    const previewUrl = URL.createObjectURL(selectedImage);
    setImagePreview(previewUrl);
  };

  // Submit product
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!user || !['admin', 'superadmin'].includes(user.role)) {
      setError('Only admin can add products.');
      return;
    }

    if (!image) {
      setError('Please select a product image.');
      return;
    }

    if (Number(formData.price) <= 0) {
      setError('Price must be greater than zero.');
      return;
    }

    if (Number(formData.stock) < 0) {
      setError('Stock cannot be negative.');
      return;
    }

    // Remove empty specification rows
    const cleanedSpecifications = specifications
      .map((spec) => ({
        name: spec.name.trim(),
        value: spec.value.trim()
      }))
      .filter((spec) => spec.name && spec.value);

    setLoading(true);

    const data = new FormData();

    data.append('name', formData.name.trim());
    data.append('description', formData.description.trim());
    data.append('price', formData.price);
    data.append('category', formData.category.trim());
    data.append('stock', formData.stock);
    data.append('image', image);

    // Send specifications to backend as JSON
    data.append(
      'specifications',
      JSON.stringify(cleanedSpecifications)
    );

    try {
      const res = await fetch('https://shopnest-backend-399l.onrender.com/api/products', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${user.token}`
        },
        body: data
      });

      const responseData = await res.json();

      if (!res.ok) {
        throw new Error(
          responseData.message || 'Unable to create product.'
        );
      }

      alert('Product created successfully!');
      navigate('/shop');

    } catch (err) {
      console.error('Add product error:', err);
      setError(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  if (!user || !['admin', 'superadmin'].includes(user.role)) {
    return null;
  }

  return (
    <div className="add-product-page">

      <div className="add-product-container">

        <div className="add-product-header">
          <div>
            <span className="admin-badge">ADMIN PANEL</span>
            <h1>Add New Product</h1>
            <p>
              Add a new product to your ShopNest store.
            </p>
          </div>

          <button
            type="button"
            className="back-button"
            onClick={() => navigate('/admin/products')}
          >
            ← Back to Products
          </button>
        </div>

        {error && (
          <div className="add-product-error">
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="add-product-form">

          {/* Product Information */}
          <div className="product-form-section">
            <h2>Product Information</h2>
            <p>Enter the basic details of your product.</p>

            <div className="form-group">
              <label htmlFor="name">Product Name</label>
              <input
                id="name"
                name="name"
                type="text"
                placeholder="Enter product name"
                value={formData.name}
                onChange={handleChange}
                required
                maxLength={100}
              />
            </div>

            <div className="form-group">
              <label htmlFor="description">Product Description</label>
              <textarea
                id="description"
                name="description"
                placeholder="Describe your product..."
                value={formData.description}
                onChange={handleChange}
                rows="5"
                required
              />
            </div>

            <div className="form-row">

              <div className="form-group">
                <label htmlFor="price">Price (₹)</label>
                <input
                  id="price"
                  name="price"
                  type="number"
                  placeholder="Enter price"
                  value={formData.price}
                  onChange={handleChange}
                  min="0.01"
                  step="0.01"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="stock">Stock Quantity</label>
                <input
                  id="stock"
                  name="stock"
                  type="number"
                  placeholder="Available quantity"
                  value={formData.stock}
                  onChange={handleChange}
                  min="0"
                  step="1"
                  required
                />
              </div>

            </div>

            <div className="form-group">
              <label htmlFor="category">Category</label>
              <input
                id="category"
                name="category"
                type="text"
                placeholder="e.g. Electronics, Fashion"
                value={formData.category}
                onChange={handleChange}
                required
              />

              <small>
                Use the same category name as your ShopNest category cards.
              </small>
            </div>

          </div>

          {/* Product Specifications */}
          <div className="product-form-section">
            <div className="specification-heading">
              <div>
                <h2>Product Specifications</h2>
                <p>
                  Add specific details about your product.
                </p>
              </div>
            </div>

            <div className="specification-list">

              {specifications.map((spec, index) => (
                <div
                  className="specification-row"
                  key={index}
                >

                  <div className="form-group">
                    <label>
                      Specification Name
                    </label>

                    <input
                      type="text"
                      placeholder="e.g. RAM, Brand, Color"
                      value={spec.name}
                      onChange={(e) =>
                        handleSpecificationChange(
                          index,
                          'name',
                          e.target.value
                        )
                      }
                      maxLength={50}
                    />
                  </div>

                  <div className="form-group">
                    <label>
                      Specification Value
                    </label>

                    <input
                      type="text"
                      placeholder="e.g. 8 GB, Samsung, Black"
                      value={spec.value}
                      onChange={(e) =>
                        handleSpecificationChange(
                          index,
                          'value',
                          e.target.value
                        )
                      }
                      maxLength={100}
                    />
                  </div>

                  <button
                    type="button"
                    className="remove-specification-button"
                    onClick={() => removeSpecification(index)}
                    title="Remove specification"
                    aria-label="Remove specification"
                  >
                    ×
                  </button>

                </div>
              ))}

            </div>

            <button
              type="button"
              className="add-specification-button"
              onClick={addSpecification}
            >
              + Add More Specification
            </button>

            <small className="specification-help">
              Empty specification rows will not be saved.
            </small>
          </div>

          {/* Product Image */}
          <div className="product-form-section">
            <h2>Product Image</h2>
            <p>Upload a clear image of your product.</p>

            <div className="product-image-upload">

              {imagePreview ? (
                <img
                  src={imagePreview}
                  alt="Product preview"
                  className="product-image-preview"
                />
              ) : (
                <div className="image-placeholder">
                  <span>🖼️</span>
                  <p>Image preview will appear here</p>
                </div>
              )}

              <div className="image-upload-controls">
                <label htmlFor="image">Choose Product Image</label>

                <input
                  id="image"
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  required
                />

                <small>Maximum image size: 5 MB</small>
              </div>

            </div>
          </div>

          {/* Form Actions */}
          <div className="add-product-actions">

            <button
              type="button"
              className="cancel-button"
              onClick={() => navigate('/admin/products')}
              disabled={loading}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="publish-button"
              disabled={loading}
            >
              {loading ? 'Uploading Product...' : 'Publish Product →'}
            </button>

          </div>

        </form>

      </div>

    </div>
  );
};

export default AddProduct;