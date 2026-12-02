import type { AdminProperty } from '../../types';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Eye, Star, Trash2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../../components/dashboard/PageHeader';
import FilterTabs from '../../components/dashboard/FilterTabs';
import StatusBadge from '../../components/dashboard/StatusBadge';
import PropertyThumb from '../../components/dashboard/PropertyThumb';
import ConfirmDialog from '../../components/dashboard/ConfirmDialog';
import { Table, Td, TableSkeleton } from '../../components/dashboard/Table';
import Pagination from '../../components/Pagination';
import { EmptyState, ErrorState } from '../../components/States';
import usePaginated from '../../hooks/usePaginated';
import api, { getErrorMessage } from '../../services/api';
import { formatPrice, periodLabel } from '../../utils/format';

export default function AdminProperties() {
  const [status, setStatus] = useState('PENDING');
  const [q, setQ] = useState('');
  const [debounced, setDebounced] = useState('');
  const [page, setPage] = useState(1);
  const [toDelete, setToDelete] = useState<AdminProperty | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => { const t = setTimeout(() => { setDebounced(q); setPage(1); }, 350); return () => clearTimeout(t); }, [q]);
  const { data, pagination, loading, error, reload } = usePaginated<AdminProperty>('/admin/properties', { status, q: debounced, page, limit: 8 });

  const act = async (p: AdminProperty, action: string, okMessage: string) => {
    try {
      await api.put(`/admin/properties/${p.id}/${action}`);
      toast.success(okMessage);
      reload();
    } catch (err) { toast.error(getErrorMessage(err)); }
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    setBusy(true);
    try {
      await api.delete(`/properties/${toDelete.id}`);
      toast.success('Listing deleted.');
      setToDelete(null);
      reload();
    } catch (err) { toast.error(getErrorMessage(err)); } finally { setBusy(false); }
  };

  const iconBtn = 'rounded-full p-2 transition-colors';

  return (
    <>
      <PageHeader title="Properties" subtitle="Approve, reject, feature or remove listings." />
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <FilterTabs value={status} onChange={(v) => { setStatus(v); setPage(1); }}
          options={[['PENDING', 'Pending'], ['APPROVED', 'Approved'], ['REJECTED', 'Rejected'], ['', 'All']]} />
        <input className="input max-w-xs" placeholder="Search title or city" aria-label="Search properties" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      {error ? <ErrorState message={error} onRetry={reload} />
        : loading ? <TableSkeleton />
        : data.length === 0 ? <EmptyState title="No properties here" message={status === 'PENDING' ? 'No listings are waiting for approval.' : 'Try a different filter or search.'} />
        : (
          <Table heads={['Property', 'Landlord', 'Price', 'Status', 'Actions']}>
            {data.map((p) => (
              <tr key={p.id}>
                <Td className="min-w-[240px]">
                  <PropertyThumb property={p} />
                  {p.isFeatured && <span className="badge mt-1.5 bg-accent-soft text-accent">Featured</span>}
                </Td>
                <Td><p className="font-medium">{p.landlord.fullName}</p><p className="text-xs text-muted">{p.landlord.email}</p></Td>
                <Td className="whitespace-nowrap">{formatPrice(p.price)}<span className="text-xs text-muted"> / {periodLabel(p.paymentPeriod)}</span></Td>
                <Td><StatusBadge status={p.status} /></Td>
                <Td>
                  <div className="flex flex-wrap gap-1">
                    <Link to={`/properties/${p.id}`} className={`${iconBtn} hover:bg-primary-soft`} aria-label="View listing" title="View"><Eye size={17} /></Link>
                    {p.status !== 'APPROVED' && <button onClick={() => act(p, 'approve', 'Property approved and now live.')} className={`${iconBtn} text-primary hover:bg-primary-soft`} aria-label="Approve" title="Approve"><Check size={17} /></button>}
                    {p.status !== 'REJECTED' && <button onClick={() => act(p, 'reject', 'Property rejected.')} className={`${iconBtn} text-amber-700 hover:bg-amber-50`} aria-label="Reject" title="Reject"><X size={17} /></button>}
                    {p.status === 'APPROVED' && <button onClick={() => act(p, 'feature', p.isFeatured ? 'Property unfeatured.' : 'Property featured.')} className={`${iconBtn} hover:bg-accent-soft ${p.isFeatured ? 'text-accent' : ''}`} aria-label={p.isFeatured ? 'Unfeature' : 'Feature'} title={p.isFeatured ? 'Unfeature' : 'Feature'}><Star size={17} className={p.isFeatured ? 'fill-accent' : ''} /></button>}
                    <button onClick={() => setToDelete(p)} className={`${iconBtn} text-red-600 hover:bg-red-50`} aria-label="Delete" title="Delete"><Trash2 size={17} /></button>
                  </div>
                </Td>
              </tr>
            ))}
          </Table>
        )}
      {pagination && !loading && <Pagination page={pagination.page} totalPages={pagination.totalPages} onChange={setPage} />}

      <ConfirmDialog open={Boolean(toDelete)} danger busy={busy} title="Delete this listing?" confirmLabel="Delete listing"
        message={toDelete ? `"${toDelete.title}" will be permanently removed, along with its photos and enquiries.` : ''}
        onConfirm={confirmDelete} onCancel={() => setToDelete(null)} />
    </>
  );
}
