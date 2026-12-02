import type { Enquiry, EnquiryStatus } from '../../types';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, Mail, Phone } from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../../components/dashboard/PageHeader';
import FilterTabs from '../../components/dashboard/FilterTabs';
import StatusBadge from '../../components/dashboard/StatusBadge';
import { TableSkeleton } from '../../components/dashboard/Table';
import Pagination from '../../components/Pagination';
import { EmptyState, ErrorState } from '../../components/States';
import usePaginated from '../../hooks/usePaginated';
import api, { getErrorMessage } from '../../services/api';
import { formatDate, timeAgo } from '../../utils/format';

export default function LandlordEnquiries() {
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [openId, setOpenId] = useState<string | null>(null);
  const { data, pagination, loading, error, reload, patchItem } = usePaginated<Enquiry>('/landlord/enquiries', { status, page, limit: 8 });

  const toggle = async (e: Enquiry) => {
    const opening = openId !== e.id;
    setOpenId(opening ? e.id : null);
    // Opening a new enquiry marks it as read on the server
    if (opening && e.status === 'NEW') {
      try { const r = await api.get<{ data: Enquiry }>(`/enquiries/${e.id}`); patchItem(e.id, { status: r.data.data.status }); } catch { /* non-critical */ }
    }
  };

  const setEnquiryStatus = async (e: Enquiry, next: EnquiryStatus) => {
    try {
      await api.put(`/landlord/enquiries/${e.id}`, { status: next });
      patchItem(e.id, { status: next });
      toast.success(`Marked as ${next.toLowerCase()}.`);
    } catch (err) { toast.error(getErrorMessage(err)); }
  };

  return (
    <>
      <PageHeader title="Enquiries" subtitle="Messages from prospective tenants about your properties." />
      <FilterTabs value={status} onChange={(v) => { setStatus(v); setPage(1); }}
        options={[['', 'All'], ['NEW', 'New'], ['READ', 'Read'], ['RESPONDED', 'Responded']]} />

      {error ? <ErrorState message={error} onRetry={reload} />
        : loading ? <TableSkeleton />
        : data.length === 0 ? <EmptyState title="No enquiries" message={status ? 'No enquiries with this status.' : 'Enquiries from tenants will appear here.'} />
        : (
          <ul className="space-y-3">
            {data.map((e) => (
              <li key={e.id} className="card overflow-hidden">
                <button onClick={() => toggle(e)} aria-expanded={openId === e.id} className="flex w-full items-center justify-between gap-4 p-5 text-left hover:bg-canvas">
                  <div className="min-w-0">
                    <p className={`${e.status === 'NEW' ? 'font-semibold' : 'font-medium'}`}>{e.fullName}</p>
                    <p className="line-clamp-1 text-sm text-muted">{e.property.title} · {e.message}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <span className="hidden text-xs text-muted sm:inline">{timeAgo(e.createdAt)}</span>
                    <StatusBadge status={e.status} />
                    <ChevronDown size={18} className={`text-muted transition-transform ${openId === e.id ? 'rotate-180' : ''}`} />
                  </div>
                </button>
                {openId === e.id && (
                  <div className="space-y-5 border-t border-line p-5">
                    <p className="whitespace-pre-line text-sm leading-relaxed">{e.message}</p>
                    <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
                      <a href={`mailto:${e.email}`} className="flex items-center gap-2 text-primary hover:underline"><Mail size={15} /> {e.email}</a>
                      <a href={`tel:${e.phone}`} className="flex items-center gap-2 text-primary hover:underline"><Phone size={15} /> {e.phone}</a>
                      <span className="text-muted">Received {formatDate(e.createdAt)}</span>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-4">
                      <Link to={`/properties/${e.property.id}`} className="text-sm font-medium text-primary hover:underline">View property: {e.property.title}</Link>
                      <div className="flex items-center gap-2">
                        <label htmlFor={`st-${e.id}`} className="text-sm text-muted">Status</label>
                        <select id={`st-${e.id}`} className="input w-auto py-2 text-sm" value={e.status} onChange={(ev) => setEnquiryStatus(e, ev.target.value as EnquiryStatus)}>
                          <option value="NEW">New</option><option value="READ">Read</option><option value="RESPONDED">Responded</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      {pagination && !loading && <Pagination page={pagination.page} totalPages={pagination.totalPages} onChange={setPage} />}
    </>
  );
}
