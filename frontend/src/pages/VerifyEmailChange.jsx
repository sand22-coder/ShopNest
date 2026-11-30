import React, { useEffect, useState, useContext } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import '../styles/accountPages.css';

const VerifyEmailChange = () => {
 const { logout } = useContext(AuthContext);
 const [params]=useSearchParams(); const [message,setMessage]=useState('Verifying your new email…'); const [ok,setOk]=useState(false);
 useEffect(()=>{const id=params.get('id');const token=params.get('token');if(!id||!token){setMessage('Verification link is invalid or incomplete.');return;}fetch(`https://shopnest-backend-399l.onrender.com/api/auth/verify-email-change?id=${encodeURIComponent(id)}&token=${encodeURIComponent(token)}`).then(async r=>{const d=await r.json();if(!r.ok)throw new Error(d.message||'Verification failed');setOk(true);logout();setMessage(d.message);}).catch(e=>setMessage(e.message));},[params,logout]);
 return <main className="account-page account-auth-page"><section className="account-panel account-auth-panel"><h1>Email verification</h1><p className={ok?'account-success':'account-help'}>{message}</p><p className="account-back"><Link to="/login">Go to login</Link></p></section></main>;
};
export default VerifyEmailChange;
