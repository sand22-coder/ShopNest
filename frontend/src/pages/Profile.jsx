import React, {
  useEffect,
  useState,
  useContext,
  useRef
} from 'react';

import { AuthContext } from '../context/AuthContext';

import {
  useNavigate,
  Link,
  useLocation
} from 'react-router-dom';

import '../styles/profile.css';

const API_URL = 'https://shopnest-backend-399l.onrender.com';

const Profile = () => {
  const { user, logout } = useContext(AuthContext);

  const navigate = useNavigate();
  const location = useLocation();

  const fileInputRef = useRef(null);

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const [uploading, setUploading] = useState(false);

  const [profileImage, setProfileImage] = useState(
    user?.profileImage || ''
  );

  const [previewImage, setPreviewImage] = useState('');

  const [error, setError] = useState('');

  // Page top se start
  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'instant'
    });
  }, [location.pathname]);

  // User login check
  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);

  // Fetch user orders
  useEffect(() => {
    if (!user?.token) return;

    const fetchMyOrders = async () => {
      try {
        setLoading(true);
        setError('');

        const res = await fetch(
          `${API_URL}/api/orders/myorders`,
          {
            headers: {
              Authorization: `Bearer ${user.token}`
            }
          }
        );

        const data = await res.json();

        if (res.status === 401) {
          logout();
          navigate('/login');
          return;
        }

        if (!res.ok) {
          throw new Error(
            data.message || 'Unable to fetch orders'
          );
        }

        setOrders(
          Array.isArray(data)
            ? data
            : Array.isArray(data.orders)
              ? data.orders
              : []
        );

      } catch (err) {
        console.error(err);
        setError('Orders load nahi ho paye. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchMyOrders();

  }, [user?.token, logout, navigate]);

  // Logout
  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Profile image select
  const handleImageSelect = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    // Image type validation
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image.');
      return;
    }

    // 2 MB size limit
    if (file.size > 2 * 1024 * 1024) {
      setError('Profile image 2 MB se chhoti honi chahiye.');
      return;
    }

    setError('');

    // Preview
    const imageUrl = URL.createObjectURL(file);

    setPreviewImage(imageUrl);

    // Upload to backend
    uploadProfileImage(file);
  };

  // Upload profile image to backend
const uploadProfileImage = async (file) => {
  try {
    setUploading(true);
    setError('');

    const formData = new FormData();

    formData.append('profileImage', file);

    const res = await fetch(
      `${API_URL}/api/users/profile`,
      {
        method: 'PUT',

        headers: {
          Authorization: `Bearer ${user.token}`
        },

        body: formData
      }
    );

    // Read response as text first
    const responseText = await res.text();

    console.log('Upload Status:', res.status);
    console.log('Upload Response:', responseText);

    let data;

    // Convert response text into JSON
    try {
      data = JSON.parse(responseText);
    } catch (error) {
      console.error('Backend returned HTML instead of JSON');

      throw new Error(
        `Backend se JSON response nahi mila. Status: ${res.status}`
      );
    }

    // Check response status
    if (!res.ok) {
      throw new Error(
        data.message || 'Profile image upload failed'
      );
    }

    // Get uploaded image URL
    const imageUrl =
      data.profileImage ||
      data.user?.profileImage ||
      data.image ||
      '';

    if (imageUrl) {
      setProfileImage(imageUrl);
      setPreviewImage('');
      setError('');

      console.log('Profile image uploaded successfully');
    } else {
      setError(
        'Upload successful, lekin image URL response mein nahi mila.'
      );
    }

  } catch (err) {
    console.error('Profile image upload error:', err);

    setError(
      err.message || 'Profile image upload nahi ho payi.'
    );

  } finally {
    setUploading(false);
  }
};

  // Copy order ID
  const copyOrderId = async (id) => {
    try {
      await navigator.clipboard.writeText(id);
    } catch (err) {
      console.error('Copy failed:', err);
    }
  };

  // Price format
  const formatPrice = (price) => {
    return Number(price || 0).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  // Date format
  const formatDate = (date) => {
    if (!date) return 'N/A';

    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  // Order statistics
  const totalOrders = orders.length;

  const deliveredOrders = orders.filter(
    (order) =>
      String(order.status || '').toLowerCase() === 'delivered'
  ).length;

  const totalSpent = orders.reduce(
    (total, order) =>
      total + Number(order.totalAmount || 0),
    0
  );

  // Status class
  const getStatusClass = (status) => {
    const normalizedStatus = String(status || '')
      .toLowerCase()
      .replace(/\s+/g, '-');

    return `profile-status profile-status-${normalizedStatus}`;
  };

  if (!user) return null;

  const currentImage =
    previewImage ||
    profileImage ||
    user.profileImage ||
    '';

  return (
    <div className="profile-page">

      <div className="profile-container">

        {/* =================================
            PROFILE HEADER
        ================================= */}

        <section className="profile-hero">

          <div className="profile-hero-content">

            <span className="profile-eyebrow">
              MY ACCOUNT
            </span>

            <h1>
              Welcome back,
              <span> {user.name || 'Shopper'}!</span>
            </h1>

            <p>
              Manage your account, track orders and
              keep your profile up to date.
            </p>

          </div>

          <div className="profile-hero-icon">
            👤
          </div>

        </section>


        {/* =================================
            PROFILE INFORMATION
        ================================= */}

        <section className="profile-main-card">

          <div className="profile-card-heading">

            <div>
              <h2>Personal Information</h2>

              <p>
                Your account details
              </p>
            </div>

            <span className="profile-account-badge">
              {user.role || 'CUSTOMER'}
            </span>

          </div>


          <div className="profile-user-content">

            {/* Profile Photo */}
            <div className="profile-photo-section">

              <div className="profile-photo-wrapper">

                {currentImage ? (

                  <img
                    src={currentImage}
                    alt="Profile"
                    className="profile-photo"
                  />

                ) : (

                  <div className="profile-photo-placeholder">
                    {(user.name || 'U')
                      .charAt(0)
                      .toUpperCase()}
                  </div>

                )}

                <button
                  type="button"
                  className="profile-photo-edit"
                  onClick={() =>
                    fileInputRef.current?.click()
                  }
                  disabled={uploading}
                  aria-label="Change profile photo"
                >
                  📷
                </button>

              </div>


              <input
                type="file"
                ref={fileInputRef}
                accept="image/*"
                onChange={handleImageSelect}
                hidden
              />


              <h3>
                {user.name || 'User'}
              </h3>

              <p>
                {uploading
                  ? 'Uploading photo...'
                  : 'Click camera to change photo'}
              </p>

              <span className="profile-photo-hint">
                JPG, PNG · Max 2 MB
              </span>

            </div>


            {/* User Details */}
            <div className="profile-details-grid">

              <div className="profile-detail-item">

                <span>Full Name</span>

                <strong>
                  {user.name || 'Not available'}
                </strong>

              </div>


              <div className="profile-detail-item">

                <span>Email Address</span>

                <strong>
                  {user.email || 'Not available'}
                </strong>

              </div>


              <div className="profile-detail-item">

                <span>Account Type</span>

                <strong className="profile-role-text">
                  {user.role || 'Customer'}
                </strong>

              </div>


              <div className="profile-detail-item">

                <span>Account Status</span>

                <strong className="profile-active-text">
                  ● Active
                </strong>

              </div>

            </div>

          </div>

        </section>


        {/* Error message */}
        {error && (

          <div className="profile-error">
            {error}
          </div>

        )}


        {/* =================================
            ORDER STATISTICS
        ================================= */}

        <section className="profile-stats-grid">

          <div className="profile-stat-card">

            <div className="profile-stat-icon">
              📦
            </div>

            <div>
              <span>Total Orders</span>

              <strong>
                {loading ? '...' : totalOrders}
              </strong>
            </div>

          </div>


          <div className="profile-stat-card">

            <div className="profile-stat-icon">
              🚚
            </div>

            <div>
              <span>Delivered</span>

              <strong>
                {loading ? '...' : deliveredOrders}
              </strong>
            </div>

          </div>


          <div className="profile-stat-card">

            <div className="profile-stat-icon">
              💰
            </div>

            <div>
              <span>Total Spent</span>

              <strong>
                {loading
                  ? '...'
                  : `₹${formatPrice(totalSpent)}`}
              </strong>
            </div>

          </div>

        </section>


        {/* =================================
            ORDER HISTORY
        ================================= */}

        <section className="profile-orders-section">

          <div className="profile-orders-heading">

            <div>
              <span className="profile-eyebrow">
                YOUR PURCHASES
              </span>

              <h2>Order History</h2>

              <p>
                Keep track of your recent purchases.
              </p>
            </div>

            <Link
              to="/shop"
              className="profile-shop-link"
            >
              Continue Shopping →
            </Link>

          </div>


          {/* Loading */}
          {loading ? (

            <div className="profile-loading">

              <div className="profile-spinner"></div>

              <p>Fetching your orders...</p>

            </div>

          ) : orders.length === 0 ? (

            /* Empty Orders */
            <div className="profile-empty-orders">

              <div className="profile-empty-icon">
                🛍️
              </div>

              <h3>No orders yet</h3>

              <p>
                Your order history will appear here
                after you place your first order.
              </p>

              <Link
                to="/shop"
                className="profile-empty-button"
              >
                Start Shopping →
              </Link>

            </div>

          ) : (

            /* Orders List */
            <div className="profile-orders-list">

              {orders.map((order) => (

                <article
                  key={order._id}
                  className="profile-order-card"
                >

                  <div className="profile-order-top">

                    <div className="profile-order-icon">
                      📦
                    </div>

                    <div className="profile-order-info">

                      <span>Order ID</span>

                      <div className="profile-order-id-row">

                        <strong>
                          {order._id}
                        </strong>

                        <button
                          type="button"
                          onClick={() =>
                            copyOrderId(order._id)
                          }
                          title="Copy Order ID"
                        >
                          Copy
                        </button>

                      </div>

                    </div>

                    <span
                      className={getStatusClass(order.status)}
                    >
                      {order.status || 'Pending'}
                    </span>

                  </div>


                  <div className="profile-order-bottom">

                    <div className="profile-order-date">

                      <span>Order Date</span>

                      <strong>
                        {formatDate(order.createdAt)}
                      </strong>

                    </div>


                    <div className="profile-order-total">

                      <span>Order Total</span>

                      <strong>
                        ₹{formatPrice(order.totalAmount)}
                      </strong>

                    </div>

                  </div>

                </article>

              ))}

            </div>

          )}

        </section>


        {/* =================================
            ACCOUNT HELP
        ================================= */}

        <section className="profile-help-section">

          <div className="profile-help-icon">
            💬
          </div>

          <div className="profile-help-content">

            <h3>Need help with your account?</h3>

            <p>
              If you have any questions about your orders
              or account, feel free to contact us.
            </p>

          </div>

          <Link
            to="/shop"
            className="profile-help-button"
          >
            Explore Shop
          </Link>

        </section>


        {/* Logout */}
        <div className="profile-logout-area">

          <button
            type="button"
            onClick={handleLogout}
            className="profile-logout-button"
          >
            Logout from Account
          </button>

        </div>

      </div>

    </div>
  );
};

export default Profile;