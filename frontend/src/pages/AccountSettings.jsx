import React, { useContext, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Navigate } from 'react-router-dom';
import '../styles/accountSetting.css';

const AccountSettings = () => {
  const { user, login, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [nameBusy, setNameBusy] = useState(false);

  const [email, setEmail] = useState('');
  const [emailPassword, setEmailPassword] = useState('');
  const [emailBusy, setEmailBusy] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordBusy, setPasswordBusy] = useState(false);

  if (!user) return <Navigate to="/login" replace />;

  const request = async (url, options) => {
    const res = await fetch(url, {
      ...options,
      headers: {
        ...(options.headers || {}),
        Authorization: `Bearer ${user.token}`,
      },
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || 'Request failed');
    }

    return data;
  };

  const saveName = async (e) => {
    e.preventDefault();
    setNameBusy(true);

    try {
      const data = await request('https://shopnest-backend-399l.onrender.com/api/auth/account/name', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name }),
      });

      login({ ...user, ...data.account });
      alert(data.message);
    } catch (e) {
      alert(e.message);
    } finally {
      setNameBusy(false);
    }
  };

  const changeEmail = async (e) => {
    e.preventDefault();
    setEmailBusy(true);

    try {
      const data = await request('https://shopnest-backend-399l.onrender.com/api/auth/account/email/request', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          newEmail: email,
          currentPassword: emailPassword,
        }),
      });

      alert(data.message);

      setEmail('');
      setEmailPassword('');
    } catch (e) {
      alert(e.message);
    } finally {
      setEmailBusy(false);
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      alert('New password और confirm password match नहीं कर रहे हैं।');
      return;
    }

    if (newPassword.length < 8) {
      alert('Password कम से कम 8 characters का होना चाहिए।');
      return;
    }

    setPasswordBusy(true);

    try {
      const data = await request('https://shopnest-backend-399l.onrender.com/api/auth/account/password', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      });

      alert(data.message);

      logout();
      navigate('/login');
    } catch (e) {
      alert(e.message);
    } finally {
      setPasswordBusy(false);
    }
  };

  return (
    <main className="account-page">

      {/* Page Header */}
      <header className="account-page-header">
        <div className="account-header-icon">⚙</div>

        <div>
          <span className="account-eyebrow">
            ACCOUNT & SECURITY
          </span>

          <h1>Account Settings</h1>

          <p>
            Manage your profile, email address and password
            from one secure place.
          </p>
        </div>
      </header>

      <div className="account-settings-grid">

        {/* Profile Card */}
        <section className="account-panel profile-panel">

          <div className="account-panel-header">
            <div className="account-section-icon profile-icon">
              👤
            </div>

            <div>
              <span className="account-section-label">
                PERSONAL INFORMATION
              </span>

              <h2>Profile Details</h2>

              <p>
                Update the information displayed on your account.
              </p>
            </div>
          </div>

          <form onSubmit={saveName} className="account-form">

            <label>
              Full Name

              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                required
                maxLength="80"
              />
            </label>

            <label>
              Email Address

              <input
                type="email"
                value={user?.email || ''}
                readOnly
              />

              <small>
                To update your email, use the Change Email section.
              </small>
            </label>

            <div className="account-form-footer">
              <button
                type="submit"
                className="account-primary-btn"
                disabled={nameBusy}
              >
                {nameBusy ? 'Saving...' : 'Save Profile'}
              </button>
            </div>

          </form>
        </section>

        {/* Email Card */}
        <section className="account-panel email-panel">

          <div className="account-panel-header">
            <div className="account-section-icon email-icon">
              ✉
            </div>

            <div>
              <span className="account-section-label">
                EMAIL SECURITY
              </span>

              <h2>Change Email Address</h2>

              <p>
                Verify your new email address to complete the change.
              </p>
            </div>
          </div>

          <div className="account-info-note">
            <span>ⓘ</span>

            <p>
              A verification link will be sent to your new email.
              Your email will change only after verification.
            </p>
          </div>

          <form onSubmit={changeEmail} className="account-form">

            <label>
              New Email Address

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your new email"
                required
              />
            </label>

            <label>
              Current Password

              <input
                type="password"
                value={emailPassword}
                onChange={(e) => setEmailPassword(e.target.value)}
                placeholder="Enter current password"
                required
                autoComplete="current-password"
              />
            </label>

            <div className="account-form-footer">
              <button
                type="submit"
                className="account-primary-btn"
                disabled={emailBusy}
              >
                {emailBusy
                  ? 'Sending...'
                  : 'Send Verification Link'}
              </button>
            </div>

          </form>
        </section>

        {/* Password Card */}
        <section className="account-panel password-panel">

          <div className="account-panel-header">
            <div className="account-section-icon password-icon">
              🔒
            </div>

            <div>
              <span className="account-section-label">
                PASSWORD SECURITY
              </span>

              <h2>Change Password</h2>

              <p>
                Choose a strong password to protect your account.
              </p>
            </div>
          </div>

          <div className="account-info-note">
            <span>ⓘ</span>

            <p>
              Use at least 8 characters. After changing your
              password, you will need to log in again.
            </p>
          </div>

          <form onSubmit={changePassword} className="account-form">

            <label>
              Current Password

              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
                required
                autoComplete="current-password"
              />
            </label>

            <label>
              New Password

              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password"
                minLength="8"
                required
                autoComplete="new-password"
              />
            </label>

            <label>
              Confirm New Password

              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                minLength="8"
                required
                autoComplete="new-password"
              />
            </label>

            <div className="account-form-footer">
              <button
                type="submit"
                className="account-primary-btn"
                disabled={passwordBusy}
              >
                {passwordBusy
                  ? 'Updating...'
                  : 'Update Password'}
              </button>
            </div>

          </form>
        </section>

      </div>
    </main>
  );
};

export default AccountSettings;