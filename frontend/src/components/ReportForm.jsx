import { useState } from 'react';
import { X, UploadCloud, MapPin, Image as ImageIcon } from 'lucide-react';
const categories = ['Garbage', 'Road Damage', 'Water Leakage', 'Electricity', 'Streetlight', 'Other'];
export default function ReportForm({ onClose, onSubmit }) {
  const [file, setFile] = useState(null); const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  async function submit(event) { event.preventDefault(); setError(''); setBusy(true); try { const body = new FormData(event.currentTarget); if (file) body.set('image', file); await onSubmit(body); } catch (err) { setError(err.message); } finally { setBusy(false); } }
  return <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}><div className="report-card">
    <div className="flex items-start justify-between border-b border-slate-100 px-6 py-5 sm:px-8"><div><p className="eyebrow">MAKE A DIFFERENCE</p><h2 className="mt-1 text-xl font-semibold text-ink">Report a local issue</h2><p className="mt-1 text-sm text-slate-500">Share the details. We’ll make sure it reaches the right team.</p></div><button className="icon-button" aria-label="Close" onClick={onClose}><X size={20} /></button></div>
    <form onSubmit={submit} className="space-y-4 px-6 py-6 sm:px-8">
      <label className="field-label">Issue title<input className="text-input" name="title" placeholder="e.g. Pothole on Oak Street" required minLength="5" maxLength="120" /></label>
      <div className="grid gap-4 sm:grid-cols-2"><label className="field-label">Category<select className="text-input" name="category" required defaultValue=""><option value="" disabled>Select category</option>{categories.map((item) => <option key={item}>{item}</option>)}</select></label>
        <label className="field-label">Location<div className="input-wrap"><MapPin size={17} /><input name="location" placeholder="Street, neighborhood, or landmark" maxLength="240" required /></div></label></div>
      <label className="field-label">Description<textarea className="text-input min-h-28 resize-y" name="description" placeholder="Describe the issue and why it needs attention…" required minLength="15" maxLength="2000" /></label>
      <label className="field-label">Photo <span className="font-normal text-slate-400">(optional, up to 5 MB)</span><span className="upload-zone"><UploadCloud size={19} /><span>{file ? file.name : 'Choose an image or drag it here'}</span><input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0])} /></span></label>
      {file && <div className="flex items-center gap-2 text-xs text-slate-500"><ImageIcon size={14} /> Photo selected</div>}
      {error && <p role="alert" className="form-error">{error}</p>}
      <div className="flex justify-end gap-3 border-t border-slate-100 pt-4"><button type="button" className="button-quiet" onClick={onClose}>Cancel</button><button className="button-primary" disabled={busy}>{busy ? 'Submitting…' : 'Submit report'}</button></div>
    </form>
  </div></div>;
}
