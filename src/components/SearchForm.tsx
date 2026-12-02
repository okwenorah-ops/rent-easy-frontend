import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Search, Home, Banknote } from 'lucide-react';
import useCategories from '../hooks/useCategories';

export default function SearchForm() {
  const navigate = useNavigate();
  const categories = useCategories();
  const [q, setQ] = useState('');
  const [type, setType] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (q.trim()) params.set('q', q.trim());
    if (type) params.set('type', type);
    if (maxPrice) params.set('maxPrice', maxPrice);
    navigate(`/properties${params.toString() ? `?${params}` : ''}`);
  };

  const field = 'flex items-center gap-3 rounded-xl border border-line bg-canvas px-4 py-3 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20';
  const bare = 'w-full bg-transparent text-sm text-ink placeholder:text-muted focus:outline-none';

  return (
    <form onSubmit={submit} className="card grid gap-3 p-4 shadow-lift sm:p-5 md:grid-cols-[1.4fr_1fr_1fr_auto] md:items-end" role="search">
      <label className="block">
        <span className="label">Location</span>
        <span className={field}><MapPin size={18} className="shrink-0 text-muted" />
          <input className={bare} value={q} onChange={(e) => setQ(e.target.value)} placeholder="City, area or street" />
        </span>
      </label>
      <label className="block">
        <span className="label">Property type</span>
        <span className={field}><Home size={18} className="shrink-0 text-muted" />
          <select className={bare} value={type} onChange={(e) => setType(e.target.value)}>
            <option value="">All types</option>
            {categories.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
          </select>
        </span>
      </label>
      <label className="block">
        <span className="label">Maximum price (₦)</span>
        <span className={field}><Banknote size={18} className="shrink-0 text-muted" />
          <input className={bare} type="number" min="0" inputMode="numeric" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} placeholder="Any price" />
        </span>
      </label>
      <button type="submit" className="btn-primary h-[50px] px-7"><Search size={18} /> Search</button>
    </form>
  );
}
