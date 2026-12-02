import { useEffect, useState, type ChangeEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X } from 'lucide-react';
import PropertyGrid from '../components/PropertyGrid';
import Pagination from '../components/Pagination';
import { EmptyState, ErrorState } from '../components/States';
import useProperties from '../hooks/useProperties';
import useCategories from '../hooks/useCategories';

const KEYS = ['q', 'type', 'minPrice', 'maxPrice', 'bedrooms', 'sort'];
const PAGE_SIZE = 9;

export default function Properties() {
  const [params, setParams] = useSearchParams();
  const categories = useCategories();
  const [showFilters, setShowFilters] = useState(false);

  const current: Record<string, string> = Object.fromEntries(KEYS.map((k) => [k, params.get(k) || (k === 'sort' ? 'newest' : '')]));
  const page = Number(params.get('page')) || 1;
  const [form, setForm] = useState(current);
  const paramString = params.toString();
  useEffect(() => { setForm(current); }, [paramString]); // eslint-disable-line react-hooks/exhaustive-deps

  const { data, pagination, loading, error } = useProperties({ ...current, page, limit: PAGE_SIZE });

  const apply = (values: Record<string, string>, nextPage = 1) => {
    const sp = new URLSearchParams();
    KEYS.forEach((k) => { if (values[k] && !(k === 'sort' && values[k] === 'newest')) sp.set(k, values[k]); });
    if (nextPage > 1) sp.set('page', String(nextPage));
    setParams(sp);
  };
  const set = (k: string) => (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const clear = () => { setParams(new URLSearchParams()); setShowFilters(false); };
  const hasFilters = KEYS.some((k) => k !== 'sort' && current[k]);

  const filters = (
    <form onSubmit={(e) => { e.preventDefault(); apply(form); setShowFilters(false); }} className="space-y-5">
      <div>
        <label className="label" htmlFor="f-q">Location</label>
        <input id="f-q" className="input" placeholder="City, area or street" value={form.q} onChange={set('q')} />
      </div>
      <div>
        <label className="label" htmlFor="f-type">Property type</label>
        <select id="f-type" className="input" value={form.type} onChange={set('type')}>
          <option value="">All types</option>
          {categories.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
        </select>
      </div>
      <div>
        <span className="label">Price range (₦)</span>
        <div className="grid grid-cols-2 gap-3">
          <input className="input" type="number" min="0" placeholder="Min" aria-label="Minimum price" value={form.minPrice} onChange={set('minPrice')} />
          <input className="input" type="number" min="0" placeholder="Max" aria-label="Maximum price" value={form.maxPrice} onChange={set('maxPrice')} />
        </div>
      </div>
      <div>
        <label className="label" htmlFor="f-beds">Bedrooms</label>
        <select id="f-beds" className="input" value={form.bedrooms} onChange={set('bedrooms')}>
          <option value="">Any</option>
          {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}+ bedrooms</option>)}
        </select>
      </div>
      <div className="flex gap-3 pt-1">
        <button type="submit" className="btn-primary flex-1">Apply filters</button>
        {hasFilters && <button type="button" onClick={clear} className="btn-outline">Clear</button>}
      </div>
    </form>
  );

  return (
    <div className="container-page py-10 sm:py-14">
      <header className="mb-8">
        <h1 className="text-3xl">Available properties</h1>
        <p className="mt-2 text-muted">Search real listings approved by our team.</p>
      </header>

      <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
        {/* Desktop filters */}
        <aside className="hidden lg:block">
          <div className="card sticky top-24 p-6">
            <h2 className="mb-5 text-base">Filters</h2>
            {filters}
          </div>
        </aside>

        <section aria-live="polite">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted">
              {loading ? 'Searching…' : pagination ? `${pagination.total} ${pagination.total === 1 ? 'property' : 'properties'} found` : ''}
            </p>
            <div className="flex items-center gap-3">
              <button className="btn-outline lg:hidden" onClick={() => setShowFilters(true)}><SlidersHorizontal size={16} /> Filters</button>
              <label className="flex items-center gap-2 text-sm">
                <span className="text-muted">Sort by</span>
                <select className="input w-auto py-2.5" value={current.sort} onChange={(e) => apply({ ...current, sort: e.target.value })}>
                  <option value="newest">Newest</option>
                  <option value="price_asc">Lowest price</option>
                  <option value="price_desc">Highest price</option>
                </select>
              </label>
            </div>
          </div>

          {error ? <ErrorState message={error} onRetry={() => setParams(new URLSearchParams(params))} />
            : !loading && data.length === 0
              ? <EmptyState action={hasFilters && <button onClick={clear} className="btn-primary">Clear all filters</button>} />
              : <PropertyGrid properties={data} loading={loading} count={PAGE_SIZE} />}

          {pagination && !loading && (
            <Pagination page={pagination.page} totalPages={pagination.totalPages}
              onChange={(p) => { apply(current, p); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />
          )}
        </section>
      </div>

      {/* Mobile filter drawer */}
      {showFilters && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Filters">
          <div className="absolute inset-0 bg-ink/40" onClick={() => setShowFilters(false)} />
          <div className="absolute inset-x-0 bottom-0 max-h-[88vh] overflow-y-auto rounded-t-3xl bg-white p-6">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg">Filters</h2>
              <button onClick={() => setShowFilters(false)} className="rounded-full p-2 hover:bg-primary-soft" aria-label="Close filters"><X size={20} /></button>
            </div>
            {filters}
          </div>
        </div>
      )}
    </div>
  );
}
