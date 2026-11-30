import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import '../styles/accountPages.css';

const ForgotPassword = () => {
  const [email,setEmail]=useState(''); const [busy,setBusy]=useState(false); const [message,setMessage]=useState('');
  const submit = async (e) => {
  e.preventDefault();

  console.log("Forgot Password submit function started");

  setBusy(true);
  setMessage('');

  try {
    console.log("Sending request to backend...");

    const res = await fetch(
      'https://shopnest-backend-399l.onrender.com/api/auth/forgot-password',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email })
      }
    );

    console.log("Backend response status:", res.status);

    const data = await res.json();

    console.log("Backend response received");

    setMessage(
      data.message || 'If the account exists, a reset link has been sent.'
    );

  } catch (error) {
    console.error("Forgot password error:", error);

    setMessage('Unable to request reset right now. Please try again.');

  } finally {
    setBusy(false);
  }
};
  return <main className="account-page account-auth-page"><section className="account-panel account-auth-panel"><span className="account-kicker">SHOPNEST ACCOUNT</span><h1>Forgot password?</h1><p className="account-help">Enter the email address associated with your account. If it exists, we will send a secure reset link.</p><form onSubmit={submit}><label>Email address<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required autoComplete="email"/></label><button disabled={busy}>{busy?'Sending…':'Send reset link'}</button></form>{message&&<div className="account-success">{message}</div>}<p className="account-back"><Link to="/login">Back to login</Link></p></section></main>;
};
export default ForgotPassword;
