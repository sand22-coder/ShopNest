import React, {
  useState,
  useEffect,
  useContext,
  useCallback
} from 'react';

import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import '../styles/adminUsers.css';

const AdminUsers = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [deletingUserId, setDeletingUserId] = useState(null);

  // Fetch Users
  // Fetch Users
const fetchUsers = useCallback(async () => {
  if (!user?.token) {
    setLoading(false);
    return;
  }

  setLoading(true);
  setError('');

  try {
    const res = await fetch('https://shopnest-backend-399l.onrender.com/api/auth/users', {
      headers: {
        Authorization: `Bearer ${user.token}`
      }
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || 'Failed to fetch users');
    }

    setUsers(Array.isArray(data) ? data : []);

  } catch (error) {
    console.error('Users fetch error:', error);
    setError(error.message || 'Unable to load users');

  } finally {
    setLoading(false);
  }
}, [user?.token]);


// Open User Details
const viewUserDetails = async (userId) => {
  try {
    const res = await fetch(`https://shopnest-backend-399l.onrender.com/api/auth/users/${userId}`, {
      headers: {
        Authorization: `Bearer ${user.token}`
      }
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || 'Unable to get user details');
    }

    setSelectedUser(data);

  } catch (error) {
    setError(error.message || 'Unable to load user details');
  }
};


// Delete User
const handleDeleteUser = async (userId) => {
  const confirmDelete = window.confirm(
    'Are you sure you want to delete this user?'
  );

  if (!confirmDelete) {
    return;
  }

  setDeletingUserId(userId);
  setError('');

  try {
    const res = await fetch(`https://shopnest-backend-399l.onrender.com/api/auth/users/${userId}`, {
      method: 'DELETE',
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${user.token}`
      }
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || 'Failed to delete user');
    }

    setUsers((prevUsers) =>
      prevUsers.filter((item) => item._id !== userId)
    );

    if (selectedUser?._id === userId) {
      setSelectedUser(null);
    }

  } catch (error) {
    setError(error.message || 'Unable to delete user');

  } finally {
    setDeletingUserId(null);
  }
};

  useEffect(() => {
    if (user?.role !== 'superadmin') {
      navigate('/');
      return;
    }
    fetchUsers();
  }, [fetchUsers, user?.role, navigate]);

  // Search Users
  const filteredUsers = users.filter((item) => {
    const name = item.name?.toLowerCase() || '';
    const email = item.email?.toLowerCase() || '';
    const search = searchTerm.toLowerCase();

    return (
      name.includes(search) ||
      email.includes(search)
    );
  });

  // Format Registration Date
  const formatDate = (date) => {
    if (!date) return 'N/A';

    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  if (user?.role !== 'superadmin') return null;

  return (
    <div className="admin-users-container">

      {/* Header */}
      <div className="admin-users-header">
        <div>
          <h2>Users Management</h2>
          <p>View and manage registered customers</p>
        </div>

        <button
          type="button"
          className="users-refresh-button"
          onClick={fetchUsers}
          disabled={loading}
        >
          {loading ? 'Refreshing...' : '↻ Refresh'}
        </button>
      </div>

      {/* Summary Card */}
      <div className="users-summary-grid">
        <div className="users-summary-card">
          <span>Total Registered Users</span>
          <h3>{users.length}</h3>
        </div>
      </div>

      {/* Search */}
      <div className="users-toolbar">
        <input
          type="text"
          placeholder="Search by name or email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="users-search-input"
        />
      </div>

      {/* Error */}
      {error && (
        <div className="users-error-message">
          {error}
        </div>
      )}

      {/* Users Table */}
      <div className="users-table-wrapper">
        <table className="admin-users-table">

          <thead>
            <tr>
              <th>USER</th>
              <th>EMAIL</th>
              <th>ROLE</th>
              <th>REGISTERED DATE</th>
              <th>ACTION</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="5" className="users-table-message">
                  Loading users...
                </td>
              </tr>
            ) : filteredUsers.length === 0 ? (
              <tr>
                <td colSpan="5" className="users-table-message">
                  {users.length === 0
                    ? 'No users found.'
                    : 'No users match your search.'}
                </td>
              </tr>
            ) : (
              filteredUsers.map((item) => (
                <tr key={item._id}>

                  <td>
                    <button
                    type="button"
                    className="users-name-button"
                    onClick={() => viewUserDetails(item._id)}>
                    {item.name || 'Unknown User'}
                    </button>
                  </td>

                  <td>
                    {item.email || 'N/A'}
                  </td>

                  <td>
                    <span
                      className={`users-role-badge ${
                        item.role === 'admin'
                          ? 'admin-role'
                          : 'user-role'
                      }`}
                    >
                      {item.role || 'user'}
                    </span>
                  </td>

                  <td>
                    {formatDate(item.createdAt)}
                  </td>

                  <td>
  {item.role !== 'admin' && (
    <button
      type="button"
      className="users-delete-button"
      onClick={() => handleDeleteUser(item._id)}
      disabled={deletingUserId === item._id}
    >
      {deletingUserId === item._id
        ? 'Deleting...'
        : 'Delete'}
    </button>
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
        <div className="users-table-footer">
          Showing {filteredUsers.length} of {users.length} users
        </div>
      )}


      {/* User Details Modal */}
{selectedUser && (
  <div
    className="user-details-overlay"
    onClick={() => setSelectedUser(null)}
  >
    <div
      className="user-details-modal"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="user-details-header">
        <h3>User Details</h3>

        <button
          type="button"
          className="user-details-close"
          onClick={() => setSelectedUser(null)}
        >
          ×
        </button>
      </div>

      <div className="user-details-body">

        <div className="user-details-item">
          <span>Full Name</span>
          <strong>{selectedUser.name}</strong>
        </div>

        <div className="user-details-item">
          <span>Email Address</span>
          <strong>{selectedUser.email}</strong>
        </div>

        <div className="user-details-item">
          <span>Role</span>
          <strong>{selectedUser.role}</strong>
        </div>

        <div className="user-details-item">
          <span>Registration Date</span>
          <strong>
            {formatDate(selectedUser.createdAt)}
          </strong>
        </div>

      </div>

      <div className="user-details-footer">

        {selectedUser.role !== 'admin' && (
          <button
            type="button"
            className="users-delete-button"
            onClick={() => handleDeleteUser(selectedUser._id)}
            disabled={deletingUserId === selectedUser._id}
          >
            {deletingUserId === selectedUser._id
              ? 'Deleting...'
              : 'Delete User'}
          </button>
        )}

        <button
          type="button"
          className="user-details-cancel"
          onClick={() => setSelectedUser(null)}
        >
          Close
        </button>

      </div>
    </div>
  </div>
)}

    </div>
  );
};

export default AdminUsers;