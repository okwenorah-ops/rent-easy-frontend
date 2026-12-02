import type { Enquiry } from '../../types';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../../components/dashboard/PageHeader';
import StatusBadge from '../../components/dashboard/StatusBadge';
import Pagination from '../../components/Pagination';
import { EmptyState, ErrorState } from '../../components/States';
import { TableSkeleton } from '../../components/dashboard/Table';
import usePaginated from '../../hooks/usePaginated';
import { formatDate, locationLabel } from '../../utils/format';

export default function TenantEnquiries() {
  const [page, setPage] = useState(1);
  const { data, pagination, loading, error, reload } = usePaginated<Enquiry>('/tenant/enquiries', { page, limit: 8 });

  return (
    <>
      <PageHeader title="My enquiries" subtitle="Track the messages you've sent to landlords." />
      {error ? <ErrorState message={error} onRetry={reload} />
        : loading ? <TableSkeleton />
        : data.length === 0 ? <EmptyState title="No enquiries yet" message="When you contact a landlord, the message and its status will appear here."
            action={<Link to="/properties" className="btn-primary">Find a property</Link>} />
        : (
          <ul className="space-y-4">
            {data.map((e) => (
              <li key={e.id} className="card p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <Link to={`/properties/${e.property.id}`} className="font-semibold hover:text-primary">{e.property.title}</Link>
                    <p className="text-xs text-muted">{locationLabel(e.property)} · Sent {formatDate(e.createdAt)}</p>
                  </div>
                  <StatusBadge status={e.status} tenantView />
                </div>
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink/80">{e.message}</p>
              </li>
            ))}
          </ul>
        )}
      {pagination && !loading && <Pagination page={pagination.page} totalPages={pagination.totalPages} onChange={setPage} />}
    </>
  );
}
