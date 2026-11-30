import React, { useCallback, useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import '../styles/adminManagement.css';

const AdminManagement = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ name: '', email: '', password: '' });

  const fetchAdmins = useCallback(async () => {
    if (!user?.token) return;
    setLoading(true); setError('');
    try {
      const res = await fetch('https://shopnest-backend-399l.onrender.com/api/auth/admins', { headers: { Authorization: `Bearer ${user.token}` } });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Could not load Admins');
      setAdmins(Array.isArray(data) ? data : []);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, [user?.token]);

  useEffect(() => {
    if (user?.role !== 'superadmin') { navigate('/'); return; }
    fetchAdmins();
  }, [user, navigate, fetchAdmins]);

  const submit = async (e) => {
    e.preventDefault(); setSaving(true); setError('');
    try {
      const res = await fetch('https://shopnest-backend-399l.onrender.com/api/auth/admins', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${user.token}` },
        body: JSON.stringify(form)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Could not create Admin');
      setForm({ name: '', email: '', password: '' });
      await fetchAdmins();
      alert(data.message || 'Admin created successfully');
    } catch (e) { setError(e.message); }
    finally { setSaving(false); }
  };

  const remove = async (admin) => {
    if (!window.confirm(`Remove Admin access from ${admin.name}? They will become a normal customer account.`)) return;
    setError('');
    try {
      const res = await fetch(`https://shopnest-backend-399l.onrender.com/api/auth/admins/${admin._id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${user.token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Could not remove Admin');
      setAdmins((list) => list.filter((item) => item._id !== admin._id));
    } catch (e) { setError(e.message); }
  };

  if (user?.role !== 'superadmin') return null;

  return (
    <main className="admin-management-page">
      <header className="management-header">
        <div><span className="management-eyebrow">SUPER ADMIN</span><h1>Admin Management</h1>
          <p>Create and manage the team members who maintain ShopNest products.</p></div>
        <button className="management-refresh" onClick={fetchAdmins} disabled={loading}>↻ Refresh</button>
      </header>

      {error && <div className="management-error" role="alert">{error}</div>}

      <section className="management-card">
        <div className="management-card-heading"><div><h2>Add a team Admin</h2><p>Admin accounts can add, edit and remove products.</p></div><span className="management-count">{admins.length} / 3 team admins</span></div>
        <form className="management-form" onSubmit={submit}>
          <label>Full name<input value={form.name} onChange={e => setForm({...form, name:e.target.value})} required maxLength="80" placeholder="Member name"/></label>
          <label>Email address<input type="email" value={form.email} onChange={e => setForm({...form, email:e.target.value})} required placeholder="member@example.com"/></label>
          <label>Temporary password<input type="password" value={form.password} onChange={e => setForm({...form, password:e.target.value})} minLength="8" required autoComplete="new-password" placeholder="At least 8 characters"/></label>
          <button type="submit" disabled={saving || admins.length >= 3}>{saving ? 'Creating...' : admins.length >= 3 ? 'Team limit reached' : '+ Create Admin'}</button>
        </form>
        <p className="management-note">Share the temporary password privately. Ask each member to change it after their first login.</p>
      </section>

      <section className="management-card">
        <div className="management-card-heading"><div><h2>Current Admins</h2><p>Removing an Admin changes their role to customer; it does not delete their account.</p></div></div>
        {loading ? <p className="management-empty">Loading Admin accounts…</p> : admins.length === 0 ? <p className="management-empty">No additional Admins have been added yet.</p> : (
          <div className="management-table-wrap"><table className="management-table"><thead><tr><th>NAME</th><th>EMAIL</th><th>ADDED</th><th>ACTION</th></tr></thead><tbody>
            {admins.map(a => <tr key={a._id}><td><strong>{a.name}</strong><span className="management-role">Product Admin</span></td><td>{a.email}</td><td>{a.createdAt ? new Date(a.createdAt).toLocaleDateString('en-IN') : '—'}</td><td><button className="management-remove" onClick={() => remove(a)}>Remove access</button></td></tr>)}
          </tbody></table></div>
        )}
      </section>
    </main>
  );
};
export default AdminManagement;
