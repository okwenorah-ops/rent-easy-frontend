import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ page, totalPages, onChange }: { page: number; totalPages: number; onChange: (page: number) => void }) {
  if (totalPages <= 1) return null;
  const pages: (number | '…')[] = [];
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || Math.abs(i - page) <= 1) pages.push(i);
    else if (pages[pages.length - 1] !== '…') pages.push('…');
  }
  const base = 'flex h-10 min-w-10 items-center justify-center rounded-full px-3 text-sm font-medium transition-colors';
  return (
    <nav className="mt-10 flex items-center justify-center gap-1.5" aria-label="Pagination">
      <button className={`${base} border border-line bg-white hover:border-primary disabled:opacity-40`} disabled={page <= 1}
        onClick={() => onChange(page - 1)} aria-label="Previous page"><ChevronLeft size={16} /></button>
      {pages.map((p, i) => p === '…'
        ? <span key={`gap${i}`} className="px-1 text-muted">…</span>
        : <button key={p} onClick={() => onChange(p)} aria-current={p === page ? 'page' : undefined}
            className={`${base} ${p === page ? 'bg-primary text-white' : 'border border-line bg-white hover:border-primary'}`}>{p}</button>)}
      <button className={`${base} border border-line bg-white hover:border-primary disabled:opacity-40`} disabled={page >= totalPages}
        onClick={() => onChange(page + 1)} aria-label="Next page"><ChevronRight size={16} /></button>
    </nav>
  );
}
