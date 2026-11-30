import React, {
  useEffect,
  useState,
  useContext,
  useCallback
} from 'react';

import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import '../styles/adminDashboard.css';

const AdminDashboard = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchStats = useCallback(async () => {
    if (!user?.token) return;

    try {
      setLoading(true);
      setError('');

      const res = await fetch('https://shopnest-backend-399l.onrender.com/api/analytics', {
        headers: {
          Authorization: `Bearer ${user.token}`
        }
      });

      const data = await res.json();

      if (!res.ok) {
        if (res.status === 401) {
          navigate('/login');
          return;
        }

        throw new Error(data.message || 'Failed to load dashboard');
      }

      setStats(data);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }, [user, navigate]);

  useEffect(() => {
    if (!user || user.role !== 'superadmin') {
      navigate(user?.role === 'admin' ? '/admin/products' : '/');
      return;
    }

    fetchStats();
  }, [user, navigate, fetchStats]);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2
    }).format(Number(amount) || 0);
  };

  const dashboardCards = [
    {
      title: 'Total Orders',
      value: stats?.totalOrders ?? 0,
      icon: '📦',
      color: 'orange',
      description: 'Orders placed'
    },
    {
      title: 'Total Products',
      value: stats?.totalProducts ?? 0,
      icon: '🛍️',
      color: 'blue',
      description: 'Products in store'
    },
    {
      title: 'Total Customers',
      value: stats?.totalUsers ?? 0,
      icon: '👥',
      color: 'purple',
      description: 'Registered customers'
    },
    {
      title: 'Total Revenue',
      value: formatCurrency(stats?.totalRevenue),
      icon: '💰',
      color: 'green',
      description: 'Order amount total'
    }
  ];

  const quickActions = [
    {
      title: 'Add New Product',
      description: 'Add a product to your store',
      icon: '➕',
      path: '/admin/add-product'
    },
    {
      title: 'Manage Products',
      description: 'Edit, update or remove products',
      icon: '📦',
      path: '/admin/products'
    },
    {
      title: 'Manage Orders',
      description: 'View and update customer orders',
      icon: '🚚',
      path: '/admin/orders'
    },
    {
      title: 'Customers',
      description: 'View registered customers',
      icon: '👥',
      path: '/admin/users'
    },
    {
      title: 'Admin Management',
      description: 'Add or remove product team admins',
      icon: '🛡️',
      path: '/admin/management'
    },
    {
      title: 'Account Settings',
      description: 'Change your profile, email or password',
      icon: '⚙️',
      path: '/account-settings'
    }
  ];

  return (
    <div className="admin-dashboard">

      {/* Dashboard Header */}
      <div className="dashboard-header">

        <div className="dashboard-heading">
          <div className="dashboard-logo">
            <img
              src="/ShopNestLogo.png"
              alt="ShopNest"
            />
          </div>

          <div>
            <span className="dashboard-label">
              SHOPNEST ADMIN
            </span>

            <h1>Dashboard</h1>

            <p>
              Welcome back, {user?.name || 'Admin'}!
              Here's what's happening with your store.
            </p>
          </div>
        </div>

        <button
          className="dashboard-refresh-btn"
          onClick={fetchStats}
          disabled={loading}
        >
          <span className={loading ? 'refresh-icon spinning' : 'refresh-icon'}>
            ↻
          </span>
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>

      </div>

      {/* Error Message */}
      {error && (
        <div className="dashboard-error">
          <span>⚠️ {error}</span>

          <button onClick={fetchStats}>
            Try Again
          </button>
        </div>
      )}

      {/* Statistics */}
      <section className="dashboard-stats-section">

        <div className="dashboard-section-heading">
          <div>
            <h2>Store Overview</h2>
            <p>Your store performance at a glance</p>
          </div>
        </div>

        {loading && !stats ? (
          <div className="dashboard-loading">
            <div className="dashboard-spinner"></div>
            <p>Loading dashboard statistics...</p>
          </div>
        ) : (
          <div className="dashboard-stats-grid">

            {dashboardCards.map((card) => (
              <div
                className="dashboard-stat-card"
                key={card.title}
              >
                <div className="stat-card-top">
                  <div className={`stat-icon ${card.color}`}>
                    {card.icon}
                  </div>

                  <span className="stat-card-dot"></span>
                </div>

                <p className="stat-title">
                  {card.title}
                </p>

                <h3 className="stat-value">
                  {card.value}
                </h3>

                <p className="stat-description">
                  {card.description}
                </p>
              </div>
            ))}

          </div>
        )}

      </section>

      {/* Quick Actions */}
      <section className="dashboard-actions-section">

        <div className="dashboard-section-heading">
          <div>
            <h2>Quick Actions</h2>
            <p>Manage your store easily</p>
          </div>
        </div>

        <div className="dashboard-actions-grid">

          {quickActions.map((action) => (
            <button
              className="dashboard-action-card"
              key={action.title}
              onClick={() => navigate(action.path)}
            >
              <div className="action-icon">
                {action.icon}
              </div>

              <div className="action-content">
                <h3>{action.title}</h3>
                <p>{action.description}</p>
              </div>

              <span className="action-arrow">→</span>
            </button>
          ))}

        </div>

      </section>

      {/* Footer */}
      <div className="dashboard-footer">
        <span>🛍️ ShopNest Admin Panel</span>
        <span>Store Management</span>
      </div>

    </div>
  );
};

export default AdminDashboard;