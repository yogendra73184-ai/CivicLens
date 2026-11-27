import { useState } from 'react';
import { X, Mail, Lock, UserRound, ArrowRight } from 'lucide-react';
import Brand from './Brand.jsx';

export default function AuthModal({ mode: initialMode, onClose, onSubmit }) {
  const [mode, setMode] = useState(initialMode || 'login');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError('');
    const form = new FormData(event.currentTarget);
    try { await onSubmit(mode, Object.fromEntries(form)); } catch (err) { setError(err.message); } finally { setBusy(false); }
  }
  return <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}><div className="auth-card">
    <button className="icon-button modal-close" aria-label="Close" onClick={onClose}><X size={20} /></button>
    <div className="mb-7"><Brand /><p className="mt-5 text-sm text-slate-500">{mode === 'login' ? 'Welcome back to your neighborhood.' : 'Join your neighbors in making a difference.'}</p><h2 className="mt-1 text-2xl font-semibold text-ink">{mode === 'login' ? 'Sign in' : 'Create your account'}</h2></div>
    <form onSubmit={submit} className="space-y-4">
      {mode === 'register' && <label className="field-label">Full name<div className="input-wrap"><UserRound size={17} /><input name="name" placeholder="Jordan Lee" required maxLength="80" /></div></label>}
      <label className="field-label">Email address<div className="input-wrap"><Mail size={17} /><input type="email" name="email" placeholder="you@example.com" required /></div></label>
      <label className="field-label">Password<div className="input-wrap"><Lock size={17} /><input type="password" name="password" placeholder="At least 8 characters" required minLength="8" /></div></label>
      {error && <p role="alert" className="form-error">{error}</p>}
      <button disabled={busy} className="button-primary w-full justify-center py-3">{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'} <ArrowRight size={17} /></button>
    </form>
    <p className="mt-6 text-center text-sm text-slate-500">{mode === 'login' ? 'New to CivicLens?' : 'Already have an account?'} <button className="font-semibold text-moss hover:underline" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}>{mode === 'login' ? 'Create an account' : 'Sign in'}</button></p>
  </div></div>;
}
