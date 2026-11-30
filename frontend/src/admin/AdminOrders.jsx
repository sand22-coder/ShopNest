import React, {
  useEffect,
  useState,
  useContext,
  useCallback
} from 'react';

import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import '../styles/adminOrders.css';

const AdminOrders = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingOrderId, setUpdatingOrderId] = useState(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Sorting state
  const [sortBy, setSortBy] = useState('newest');

  // Fetch orders
  const fetchOrders = useCallback(async (showLoader = true) => {
  if (!user?.token) {
    setLoading(false);
    return;
  }

  if (showLoader) {
    setLoading(true);
  }

  setError('');

  try {
    const res = await fetch('https://shopnest-backend-399l.onrender.com/api/orders', {
      headers: {
        Authorization: `Bearer ${user.token}`
      }
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || 'Failed to fetch orders');
    }

    setOrders(Array.isArray(data) ? data : []);

  } catch (error) {
    console.error('Orders fetch error:', error);
    setError(error.message || 'Unable to load orders');

  } finally {
    if (showLoader) {
      setLoading(false);
    }
  }
}, [user?.token]);

useEffect(() => {
  if (user?.role !== 'superadmin') {
    navigate('/');
    return undefined;
  }
  fetchOrders();
  const intervalId = setInterval(() => fetchOrders(false), 10000);
  return () => clearInterval(intervalId);
}, [fetchOrders, user?.role, navigate]);

  // Update order status
  const updateStatus = async (id, status) => {
    setUpdatingOrderId(id);
    setError('');

    try {
      const res = await fetch(`https://shopnest-backend-399l.onrender.com/api/orders/${id}/status`, {
  method: 'PUT',
  headers: {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${user.token}`
  },
  body: JSON.stringify({ status })
});

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Failed to update order status');
      }

      setOrders((prevOrders) =>
        prevOrders.map((order) =>
          order._id === id
            ? { ...order, status }
            : order
        )
      );
    } catch (error) {
      console.error('Status update error:', error);
      setError(error.message || 'Unable to update order status');
    } finally {
      setUpdatingOrderId(null);
    }
  };

  // Search and filter orders
  const filteredOrders = orders.filter((order) => {
    const orderId = order._id?.toLowerCase() || '';
    const customerName = order.userId?.name?.toLowerCase() || '';
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      orderId.includes(search) ||
      customerName.includes(search);

    const matchesStatus =
      statusFilter === 'All' ||
      order.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Sort orders
  const sortedOrders = [...filteredOrders].sort((a, b) => {
    switch (sortBy) {
      case 'oldest':
        return new Date(a.createdAt) - new Date(b.createdAt);

      case 'newest':
        return new Date(b.createdAt) - new Date(a.createdAt);

      case 'amountLow':
        return Number(a.totalAmount || 0) - Number(b.totalAmount || 0);

      case 'amountHigh':
        return Number(b.totalAmount || 0) - Number(a.totalAmount || 0);

      case 'idAsc':
        return a._id.localeCompare(b._id);

      case 'idDesc':
        return b._id.localeCompare(a._id);

      default:
        return 0;
    }
  });


  // Status count
  const pendingCount = orders.filter(
    (order) => order.status === 'Pending'
  ).length;

  const shippedCount = orders.filter(
    (order) => order.status === 'Shipped'
  ).length;

  const deliveredCount = orders.filter(
    (order) => order.status === 'Delivered'
  ).length;

  // Format date
  const formatDate = (date) => {
    if (!date) return 'N/A';

    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  // Format amount
  const formatAmount = (amount) => {
    return Number(amount || 0).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  return (
    <div className="admin-orders-container">

      {/* Page Header */}
      <div className="admin-orders-header">
        <div>
          <h2>Manage Orders</h2>
          <p>View and manage customer orders</p>
        </div>

        <button
          type="button"
          onClick={fetchOrders}
          disabled={loading}
          className="orders-refresh-button"
        >
          {loading ? 'Refreshing...' : '↻ Refresh'}
        </button>
      </div>

      {/* Order Summary Cards */}
      <div className="orders-summary-grid">

        <div className="orders-summary-card">
          <span>Total Orders</span>
          <h3>{orders.length}</h3>
        </div>

        <div className="orders-summary-card pending-card">
          <span>Pending</span>
          <h3>{pendingCount}</h3>
        </div>

        <div className="orders-summary-card shipped-card">
          <span>Shipped</span>
          <h3>{shippedCount}</h3>
        </div>

        <div className="orders-summary-card delivered-card">
          <span>Delivered</span>
          <h3>{deliveredCount}</h3>
        </div>

      </div>

      {/* Search and Filter */}
      <div className="orders-toolbar">

        {/* Search */}
        <input
          type="text"
          placeholder="Search by Order ID or Customer Name..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="orders-search-input"
        />

        {/* Status Filter */}
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="orders-status-filter"
        >
          <option value="All">All Status</option>
          <option value="Pending">Pending</option>
          <option value="Shipped">Shipped</option>
          <option value="Delivered">Delivered</option>
        </select>

        {/* Sorting */}
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="orders-status-filter"
        >
          <option value="newest">Date: Newest First</option>
          <option value="oldest">Date: Oldest First</option>
          <option value="amountLow">Amount: Low to High</option>
          <option value="amountHigh">Amount: High to Low</option>
          <option value="idAsc">Order ID: Ascending</option>
          <option value="idDesc">Order ID: Descending</option>
        </select>

      </div>

      {/* Error Message */}
      {error && (
        <div className="orders-error-message">
          {error}
        </div>
      )}

      {/* Orders Table */}
      <div className="orders-table-wrapper">

        <table className="admin-orders-table">

          <thead>
            <tr>
              <th>ORDER ID</th>
              <th>CUSTOMER</th>
              <th>TOTAL</th>
              <th>DATE</th>
              <th>STATUS</th>
            </tr>
          </thead>

          <tbody>

            {loading ? (
              <tr>
                <td colSpan="5" className="orders-table-message">
                  Loading orders...
                </td>
              </tr>
            ) : sortedOrders.length === 0 ? (
              <tr>
                <td colSpan="5" className="orders-table-message">
                  {orders.length === 0
                    ? 'No orders found.'
                    : 'No orders match your search.'}
                </td>
              </tr>
            ) : (
              sortedOrders.map((order) => (
                <tr key={order._id}>

                  {/* Order ID */}
                  <td>
                    <span className="orders-id">
                      #{order._id.substring(0, 8)}
                    </span>
                  </td>

                  {/* Customer */}
                  <td>
                    {order.userId?.name || 'Deleted User'}
                  </td>

                  {/* Total Amount */}
                  <td className="orders-amount">
                    ₹{formatAmount(order.totalAmount)}
                  </td>

                  {/* Date */}
                  <td>
                    {formatDate(order.createdAt)}
                  </td>

                  {/* Status */}
                  <td>
                    <select
                      value={order.status || 'Pending'}
                      disabled={updatingOrderId === order._id}
                      onChange={(e) =>
                        updateStatus(order._id, e.target.value)
                      }
                      className={`orders-status-select ${
                        order.status?.toLowerCase() || 'pending'
                      }`}
                    >
                      <option value="Pending">Pending</option>
                      <option value="Shipped">Shipped</option>
                      <option value="Delivered">Delivered</option>
                    </select>

                    {updatingOrderId === order._id && (
                      <small className="orders-updating-text">
                        Updating...
                      </small>
                    )}
                  </td>

                </tr>
              ))
            )}

          </tbody>

        </table>

      </div>

      {/* Footer */}
      {!loading && (
        <div className="orders-table-footer">
          Showing {sortedOrders.length} of {orders.length} orders
        </div>
      )}

    </div>
  );
};

export default AdminOrders;