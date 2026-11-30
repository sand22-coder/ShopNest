import React, { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useParams, useNavigate } from 'react-router-dom';

const EditProduct = () => {
  const { id } = useParams();
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    stock: ''
  });

  const [specifications, setSpecifications] = useState([
    { name: '', value: '' }
  ]);

  const [image, setImage] = useState(null);
  const [currentImage, setCurrentImage] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  // Fetch existing product
  useEffect(() => {
    if (!user || !['admin', 'superadmin'].includes(user.role)) {
      navigate('/');
      setFetching(false);
      return;
    }

    const fetchProduct = async () => {
      try {
        const res = await fetch(`https://shopnest-backend-399l.onrender.com/api/products/${id}`);
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.message || 'Product not found');
        }

        setFormData({
          name: data.name || '',
          description: data.description || '',
          price: data.price ?? '',
          category: data.category || '',
          stock: data.stock ?? ''
        });

        setCurrentImage(data.imageUrl || '');

        // Load existing specifications
        if (
          Array.isArray(data.specifications) &&
          data.specifications.length > 0
        ) {
          setSpecifications(data.specifications);
        } else {
          setSpecifications([{ name: '', value: '' }]);
        }
      } catch (error) {
        alert(error.message || 'Failed to load product');
      } finally {
        setFetching(false);
      }
    };

    fetchProduct();
  }, [id, user?.role, navigate]);

  // Handle normal input fields
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // Handle specification input
  const handleSpecificationChange = (index, field, value) => {
    const updatedSpecifications = [...specifications];

    updatedSpecifications[index] = {
      ...updatedSpecifications[index],
      [field]: value
    };

    setSpecifications(updatedSpecifications);
  };

  // Add new specification
  const addSpecification = () => {
    setSpecifications([
      ...specifications,
      { name: '', value: '' }
    ]);
  };

  // Remove specification
  const removeSpecification = (index) => {
    const updatedSpecifications = specifications.filter(
      (_, i) => i !== index
    );

    setSpecifications(
      updatedSpecifications.length > 0
        ? updatedSpecifications
        : [{ name: '', value: '' }]
    );
  };

  // Update product
  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);

    try {
      const data = new FormData();

      data.append('name', formData.name);
      data.append('description', formData.description);
      data.append('price', formData.price);
      data.append('category', formData.category);
      data.append('stock', formData.stock);

      // Clean specifications
      const cleanedSpecifications = specifications
        .map((spec) => ({
          name: spec.name.trim(),
          value: spec.value.trim()
        }))
        .filter((spec) => spec.name && spec.value);

      // Send specifications to backend
      data.append(
        'specifications',
        JSON.stringify(cleanedSpecifications)
      );

      // Send image only if a new image is selected
      if (image) {
        data.append('image', image);
      }

      const res = await fetch(`https://shopnest-backend-399l.onrender.com/api/products/${id}`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${user.token}`
        },
        body: data
      });

      const result = await res.json();

      if (!res.ok) {
        throw new Error(
          result.message || 'Failed to update product'
        );
      }

      alert('Product updated successfully!');
      navigate('/admin/products');
    } catch (error) {
      alert(error.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  if (!user || !['admin', 'superadmin'].includes(user.role)) {
    return null;
  }

  if (fetching) {
    return (
      <div style={pageStyle}>
        <h2 style={{ color: '#f97316' }}>Loading Product...</h2>
      </div>
    );
  }

  return (
    <div style={pageStyle}>
      <h2 style={headingStyle}>Edit Product</h2>

      <form onSubmit={handleSubmit} style={formStyle}>
        {/* Product Name */}
        <label style={labelStyle}>Product Name</label>

        <input
          type="text"
          name="name"
          placeholder="Product Name"
          required
          value={formData.name}
          onChange={handleChange}
          style={inputStyle}
        />

        {/* Description */}
        <label style={labelStyle}>Description</label>

        <textarea
          name="description"
          placeholder="Product Description"
          required
          rows="4"
          value={formData.description}
          onChange={handleChange}
          style={inputStyle}
        />

        {/* Price */}
        <label style={labelStyle}>Price</label>

        <input
          type="number"
          name="price"
          placeholder="Price"
          required
          min="0"
          value={formData.price}
          onChange={handleChange}
          style={inputStyle}
        />

        {/* Category */}
        <label style={labelStyle}>Category</label>

        <input
          type="text"
          name="category"
          placeholder="Category"
          required
          value={formData.category}
          onChange={handleChange}
          style={inputStyle}
        />

        {/* Stock */}
        <label style={labelStyle}>Stock</label>

        <input
          type="number"
          name="stock"
          placeholder="Stock"
          required
          min="0"
          value={formData.stock}
          onChange={handleChange}
          style={inputStyle}
        />

        {/* Product Specifications */}
        <div style={specificationSectionStyle}>
          <div style={specificationHeaderStyle}>
            <h3 style={specificationTitleStyle}>
              Product Specifications
            </h3>

            <button
              type="button"
              onClick={addSpecification}
              style={addButtonStyle}
            >
              + Add Specification
            </button>
          </div>

          <p style={helpTextStyle}>
            Add product details like Brand, Color, Size, Material,
            Weight, RAM, Storage, etc.
          </p>

          {specifications.map((spec, index) => (
            <div
              key={index}
              style={specificationRowStyle}
            >
              <input
                type="text"
                placeholder="Specification Name (e.g. Brand)"
                value={spec.name}
                onChange={(e) =>
                  handleSpecificationChange(
                    index,
                    'name',
                    e.target.value
                  )
                }
                style={inputStyle}
              />

              <input
                type="text"
                placeholder="Value (e.g. Samsung)"
                value={spec.value}
                onChange={(e) =>
                  handleSpecificationChange(
                    index,
                    'value',
                    e.target.value
                  )
                }
                style={inputStyle}
              />

              <button
                type="button"
                onClick={() => removeSpecification(index)}
                style={removeButtonStyle}
                title="Remove Specification"
              >
                ✕
              </button>
            </div>
          ))}
        </div>

        {/* Current Product Image */}
        {currentImage && (
          <div style={imageSectionStyle}>
            <label style={labelStyle}>
              Current Product Image
            </label>

            <img
              src={currentImage}
              alt={formData.name}
              style={imagePreviewStyle}
            />
          </div>
        )}

        {/* Replace Image */}
        <div style={imageUploadStyle}>
          <label style={labelStyle}>
            Replace Image (Optional)
          </label>

          <input
            type="file"
            accept="image/*"
            onChange={(e) => setImage(e.target.files[0])}
            style={{ color: '#fff' }}
          />

          {image && (
            <p style={helpTextStyle}>
              New image selected: {image.name}
            </p>
          )}
        </div>

        {/* Update Button */}
        <button
          type="submit"
          disabled={loading}
          className="btn"
          style={{ marginTop: '10px' }}
        >
          {loading ? 'Updating...' : 'Update Product'}
        </button>
      </form>
    </div>
  );
};

// Styles
const pageStyle = {
  maxWidth: '700px',
  margin: '40px auto',
  background: '#18181b',
  padding: '30px',
  borderRadius: '12px',
  border: '1px solid rgba(255,255,255,0.05)',
  color: '#fff'
};

const headingStyle = {
  color: '#f97316',
  marginBottom: '25px'
};

const formStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '12px'
};

const labelStyle = {
  display: 'block',
  color: '#d4d4d8',
  fontSize: '14px',
  fontWeight: '500'
};

const inputStyle = {
  width: '100%',
  boxSizing: 'border-box',
  padding: '12px',
  background: '#09090b',
  border: '1px solid #27272a',
  borderRadius: '6px',
  color: '#fff',
  fontSize: '15px',
  outline: 'none'
};

const specificationSectionStyle = {
  marginTop: '15px',
  padding: '20px',
  border: '1px solid #3f3f46',
  borderRadius: '8px',
  background: '#09090b'
};

const specificationHeaderStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  gap: '10px',
  flexWrap: 'wrap'
};

const specificationTitleStyle = {
  color: '#f97316',
  margin: '0',
  fontSize: '18px'
};

const specificationRowStyle = {
  display: 'grid',
  gridTemplateColumns: '1fr 1fr auto',
  gap: '10px',
  marginTop: '12px',
  alignItems: 'center'
};

const addButtonStyle = {
  padding: '9px 12px',
  background: '#f97316',
  color: '#fff',
  border: 'none',
  borderRadius: '6px',
  cursor: 'pointer',
  fontWeight: '600'
};

const removeButtonStyle = {
  padding: '10px 12px',
  background: '#dc2626',
  color: '#fff',
  border: 'none',
  borderRadius: '6px',
  cursor: 'pointer'
};

const helpTextStyle = {
  color: '#a1a1aa',
  fontSize: '13px',
  lineHeight: '1.5'
};

const imageSectionStyle = {
  marginTop: '15px'
};

const imagePreviewStyle = {
  display: 'block',
  width: '150px',
  height: '150px',
  objectFit: 'contain',
  background: '#fff',
  borderRadius: '8px',
  marginTop: '10px',
  padding: '5px'
};

const imageUploadStyle = {
  marginTop: '15px',
  padding: '15px',
  border: '1px dashed #f97316',
  borderRadius: '8px'
};

export default EditProduct;