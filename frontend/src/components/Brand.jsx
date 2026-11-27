import { ScanEye } from 'lucide-react';
export default function Brand({ small = false }) { return <div className="flex items-center gap-2.5"><div className={`brand-icon ${small ? 'brand-small' : ''}`}><ScanEye size={small ? 18 : 21} strokeWidth={2.2} /></div><span className="font-bold tracking-tight text-ink">Civic<span className="text-moss">Lens</span></span></div>; }
