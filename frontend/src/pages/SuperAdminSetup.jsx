import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import '../styles/accountPages.css';

const SuperAdminSetup = () => {
 const [form,setForm]=useState({setupKey:'',name:'',email:'',password:''}); const [busy,setBusy]=useState(false); const [error,setError]=useState(''); const navigate=useNavigate(); const {login}=useContext(AuthContext);
 const submit=async(e)=>{e.preventDefault();setBusy(true);setError('');try{const res=await fetch('https://shopnest-backend-399l.onrender.com/api/auth/setup-superadmin',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(form)});const data=await res.json();if(!res.ok)throw new Error(data.message||'Setup failed');login(data.user);navigate('/admin');}catch(e){setError(e.message);}finally{setBusy(false);}};
 return <main className="account-page account-auth-page"><section className="account-panel account-auth-panel"><span className="account-kicker">ONE-TIME SECURE SETUP</span><h1>Create Super Admin</h1><p className="account-help">This page works only before a Super Admin exists and requires the setup key configured in your backend environment.</p><form onSubmit={submit}><label>Setup key<input type="password" value={form.setupKey} onChange={e=>setForm({...form,setupKey:e.target.value})} required/></label><label>Your name<input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required/></label><label>Email address<input type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} required/></label><label>Password (8+ characters)<input type="password" minLength="8" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} required autoComplete="new-password"/></label><button disabled={busy}>{busy?'Creating…':'Create Super Admin'}</button></form>{error&&<div className="account-error">{error}</div>}</section></main>;
};
export default SuperAdminSetup;
