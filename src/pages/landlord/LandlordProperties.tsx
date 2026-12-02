import type { Availability, Property } from '../../types';
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Eye, Pencil, Plus, Trash2 } from 'lucide-react';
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

export default function LandlordProperties() {
  const [params, setParams] = useSearchParams();
  const status = params.get('status') || '';
  const [page, setPage] = useState(1);
  const [toDelete, setToDelete] = useState<Property | null>(null);
  const [busy, setBusy] = useState(false);
  const { data, pagination, loading, error, reload, patchItem } = usePaginated<Property>('/landlord/properties', { status, page, limit: 8 });

  const setStatus = (v: string) => { setPage(1); setParams(v ? { status: v } : {}); };

  const changeAvailability = async (p: Property, availability: Availability) => {
    try {
      await api.put(`/properties/${p.id}`, { availability });
      patchItem(p.id, { availability });
      toast.success(availability === 'RENTED' ? 'Marked as rented.' : 'Marked as available.');
    } catch (err) { toast.error(getErrorMessage(err)); }
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    setBusy(true);
    try {
      await api.delete(`/properties/${toDelete.id}`);
      toast.success('Property deleted.');
      setToDelete(null);
      reload();
    } catch (err) { toast.error(getErrorMessage(err)); } finally { setBusy(false); }
  };

  return (
    <>
      <PageHeader title="My properties" subtitle="Manage your listings, availability and approval status."
        action={<Link to="/landlord/properties/new" className="btn-primary"><Plus size={16} /> Add property</Link>} />

      <FilterTabs value={status} onChange={setStatus}
        options={[['', 'All'], ['APPROVED', 'Approved'], ['PENDING', 'Pending'], ['REJECTED', 'Rejected']]} />

      {error ? <ErrorState message={error} onRetry={reload} />
        : loading ? <TableSkeleton />
        : data.length === 0 ? <EmptyState title={status ? 'No properties with this status' : 'No properties yet'}
            message={status ? 'Try a different filter.' : 'Add your first property to start receiving enquiries.'}
            action={!status && <Link to="/landlord/properties/new" className="btn-primary">Add property</Link>} />
        : (
          <Table heads={['Property', 'Price', 'Approval', 'Availability', 'Enquiries', 'Actions']}>
            {data.map((p) => (
              <tr key={p.id}>
                <Td className="min-w-[240px]"><PropertyThumb property={p} /></Td>
                <Td className="whitespace-nowrap">{formatPrice(p.price)}<span className="text-xs text-muted"> / {periodLabel(p.paymentPeriod)}</span></Td>
                <Td><StatusBadge status={p.status} /></Td>
                <Td>
                  <select aria-label={`Availability for ${p.title}`} className="input w-auto py-2 text-xs" value={p.availability} onChange={(e) => changeAvailability(p, e.target.value as Availability)}>
                    <option value="AVAILABLE">Available</option><option value="RENTED">Rented</option>
                  </select>
                </Td>
                <Td>{p._count?.enquiries ?? 0}</Td>
                <Td>
                  <div className="flex gap-1">
                    <Link to={`/properties/${p.id}`} className="rounded-full p-2 hover:bg-primary-soft" aria-label="View property"><Eye size={17} /></Link>
                    <Link to={`/landlord/properties/${p.id}/edit`} className="rounded-full p-2 hover:bg-primary-soft" aria-label="Edit property"><Pencil size={17} /></Link>
                    <button onClick={() => setToDelete(p)} className="rounded-full p-2 text-red-600 hover:bg-red-50" aria-label="Delete property"><Trash2 size={17} /></button>
                  </div>
                </Td>
              </tr>
            ))}
          </Table>
        )}
      {pagination && !loading && <Pagination page={pagination.page} totalPages={pagination.totalPages} onChange={setPage} />}

      <ConfirmDialog open={Boolean(toDelete)} danger busy={busy} title="Delete this property?" confirmLabel="Delete property"
        message={toDelete ? `"${toDelete.title}" and its photos and enquiries will be permanently removed.` : ''}
        onConfirm={confirmDelete} onCancel={() => setToDelete(null)} />
    </>
  );
}
