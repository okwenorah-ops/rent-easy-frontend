import type { Category } from '../../types';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Check, Pencil, Trash2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../../components/dashboard/PageHeader';
import ConfirmDialog from '../../components/dashboard/ConfirmDialog';
import StatusBadge from '../../components/dashboard/StatusBadge';
import { ErrorState, Spinner } from '../../components/States';
import api, { getErrorMessage } from '../../services/api';

export default function AdminCategories() {
  const [state, setState] = useState<{ data: Category[]; loading: boolean; error: string }>({ data: [], loading: true, error: '' });
  const [name, setName] = useState('');
  const [adding, setAdding] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [toDelete, setToDelete] = useState<Category | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    api.get<{ data: Category[] }>('/admin/categories')
      .then((r) => setState({ data: r.data.data, loading: false, error: '' }))
      .catch((e) => setState({ data: [], loading: false, error: getErrorMessage(e) }));
  }, []);
  useEffect(load, [load]);

  const add = async (e: FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) return toast.error('Category name must be at least 2 characters.');
    setAdding(true);
    try { await api.post('/admin/categories', { name }); toast.success('Category created.'); setName(''); load(); }
    catch (err) { toast.error(getErrorMessage(err)); } finally { setAdding(false); }
  };

  const save = async (c: Category) => {
    if (editName.trim().length < 2) return toast.error('Category name must be at least 2 characters.');
    try { await api.put(`/admin/categories/${c.id}`, { name: editName }); toast.success('Category updated.'); setEditId(null); load(); }
    catch (err) { toast.error(getErrorMessage(err)); }
  };

  const toggle = async (c: Category) => {
    try { await api.put(`/admin/categories/${c.id}`, { isActive: !c.isActive }); toast.success(c.isActive ? 'Category deactivated.' : 'Category activated.'); load(); }
    catch (err) { toast.error(getErrorMessage(err)); }
  };

  const remove = async () => {
    if (!toDelete) return;
    setBusy(true);
    try { await api.delete(`/admin/categories/${toDelete.id}`); toast.success('Category deleted.'); setToDelete(null); load(); }
    catch (err) { toast.error(getErrorMessage(err)); setToDelete(null); } finally { setBusy(false); }
  };

  if (state.loading) return <Spinner />;
  if (state.error) return <ErrorState message={state.error} onRetry={load} />;

  return (
    <>
      <PageHeader title="Property categories" subtitle="These are the property types landlords can choose and tenants can filter by." />

      <form onSubmit={add} className="card mb-6 flex max-w-xl flex-wrap gap-3 p-5">
        <label htmlFor="cat-name" className="sr-only">New category name</label>
        <input id="cat-name" className="input min-w-[200px] flex-1" placeholder="New category, e.g. Penthouse" value={name} onChange={(e) => setName(e.target.value)} />
        <button type="submit" className="btn-primary" disabled={adding}>{adding ? 'Adding…' : 'Add category'}</button>
      </form>

      <ul className="card max-w-xl divide-y divide-line">
        {state.data.map((c) => (
          <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
            {editId === c.id ? (
              <div className="flex flex-1 items-center gap-2">
                <input className="input py-2" value={editName} onChange={(e) => setEditName(e.target.value)} aria-label="Category name" autoFocus
                  onKeyDown={(e) => { if (e.key === 'Enter') save(c); if (e.key === 'Escape') setEditId(null); }} />
                <button onClick={() => save(c)} className="rounded-full p-2 text-primary hover:bg-primary-soft" aria-label="Save"><Check size={17} /></button>
                <button onClick={() => setEditId(null)} className="rounded-full p-2 hover:bg-line" aria-label="Cancel"><X size={17} /></button>
              </div>
            ) : (
              <>
                <div>
                  <p className="font-medium">{c.name}</p>
                  <p className="text-xs text-muted">{c.propertyCount} {c.propertyCount === 1 ? 'listing' : 'listings'}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => toggle(c)} title={c.isActive ? 'Click to deactivate' : 'Click to activate'}><StatusBadge status={c.isActive ? 'ACTIVE' : 'SUSPENDED'} /></button>
                  <button onClick={() => { setEditId(c.id); setEditName(c.name); }} className="rounded-full p-2 hover:bg-primary-soft" aria-label={`Rename ${c.name}`}><Pencil size={16} /></button>
                  <button onClick={() => setToDelete(c)} className="rounded-full p-2 text-red-600 hover:bg-red-50" aria-label={`Delete ${c.name}`}><Trash2 size={16} /></button>
                </div>
              </>
            )}
          </li>
        ))}
      </ul>
      <p className="mt-3 max-w-xl text-xs text-muted">A category in use by listings can't be deleted. Deactivate it instead to hide it from new listings.</p>

      <ConfirmDialog open={Boolean(toDelete)} danger busy={busy} title="Delete this category?" confirmLabel="Delete category"
        message={toDelete ? `"${toDelete.name}" will be removed.` : ''} onConfirm={remove} onCancel={() => setToDelete(null)} />
    </>
  );
}
