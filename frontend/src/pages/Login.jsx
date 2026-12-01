import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import Swal from 'sweetalert2';
import '../styles/auth.css';

const Login = () => {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
  e.preventDefault();

  setLoading(true);

  try {
    const res = await fetch(
      'https://shopnest-backend-399l.onrender.com/api/auth/login',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
      }
    );

    const data = await res.json();

    // Login failed
    if (!res.ok || !data.token) {
      await Swal.fire({
        icon: 'error',
        title: 'Oops! Something went wrong',
        text: 'We couldn’t sign you in. Please check your connection and try again.',
        confirmButtonText: 'Try Again',
        confirmButtonColor: '#2563eb',
        background: '#ffffff',
        color: '#1e293b',
        backdrop: 'rgba(15, 23, 42, 0.45)',
        customClass: {
        popup: 'modern-swal-popup',
        title: 'modern-swal-title',
        confirmButton: 'modern-swal-button'
      }
    });

      return;
    }

    // Save user and token in AuthContext
    await login(data);

    // Login successful
    await Swal.fire({
      icon: 'success',
      title: 'Login Successful',
      text: `Welcome ${data.name}!`,
      confirmButtonColor: '#2563eb'
    });

    // Redirect after login
    navigate('/');

  } catch (error) {
    console.error('Login Error:', error);

    Swal.fire({
      icon: 'error',
      title: 'Something went wrong',
      text: 'Please try again later.',
      confirmButtonColor: '#2563eb'
    });

  } finally {
    setLoading(false);
  }
};

  return (
    <div className="auth-container">
      <form onSubmit={handleSubmit} className="auth-form">
        <h2>Login</h2>
        <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <button type="submit" className="btn" disabled={loading}>
        {loading ? (
          <>
            <span className="spinner"></span>
            Processing...
          </>
          ) : (
            "Login"
          )}
        </button>
        <p><Link to="/forgot-password">Forgot Password?</Link></p>
        <p>Don't have an account? <Link to="/register">Register</Link></p>
      </form>
    </div>
  );
};

export default Login;
