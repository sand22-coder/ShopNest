import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import '../styles/accountPages.css';

const ResetPassword = () => {
  const [params]=useSearchParams(); const token=params.get('token')||'';
  const [password,setPassword]=useState(''); const [confirm,setConfirm]=useState(''); const [busy,setBusy]=useState(false); const [message,setMessage]=useState(''); const [success,setSuccess]=useState(false); const navigate=useNavigate();
  const submit=async(e)=>{e.preventDefault();setMessage('');if(password!==confirm){setMessage('Passwords do not match.');return;}setBusy(true);try{const res=await fetch('https://shopnest-backend-399l.onrender.com/api/auth/reset-password',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token,password})});const data=await res.json();if(!res.ok)throw new Error(data.message||'Could not reset password');setSuccess(true);setMessage(data.message);setTimeout(()=>navigate('/login'),1800);}catch(e){setMessage(e.message);}finally{setBusy(false);}};
  return <main className="account-page account-auth-page"><section className="account-panel account-auth-panel"><span className="account-kicker">SHOPNEST ACCOUNT</span><h1>Set new password</h1><p className="account-help">Choose a new password with at least 8 characters.</p>{!token?<div className="account-error">Reset link is missing. <Link to="/forgot-password">Request a new link</Link>.</div>:<form onSubmit={submit}><label>New password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} minLength="8" required autoComplete="new-password"/></label><label>Confirm password<input type="password" value={confirm} onChange={e=>setConfirm(e.target.value)} minLength="8" required autoComplete="new-password"/></label><button disabled={busy||success}>{busy?'Updating…':'Reset password'}</button></form>}{message&&<div className={success?'account-success':'account-error'}>{message}</div>}<p className="account-back"><Link to="/login">Back to login</Link></p></section></main>;
};
export default ResetPassword;
