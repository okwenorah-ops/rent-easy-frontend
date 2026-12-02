import type { Enquiry } from '../../types';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../../components/dashboard/PageHeader';
import FilterTabs from '../../components/dashboard/FilterTabs';
import StatusBadge from '../../components/dashboard/StatusBadge';
import { Table, Td, TableSkeleton } from '../../components/dashboard/Table';
import Pagination from '../../components/Pagination';
import { EmptyState, ErrorState } from '../../components/States';
import usePaginated from '../../hooks/usePaginated';
import { formatDate } from '../../utils/format';

export default function AdminEnquiries() {
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const { data, pagination, loading, error, reload } = usePaginated<Enquiry>('/admin/enquiries', { status, page, limit: 10 });

  return (
    <>
      <PageHeader title="Enquiries" subtitle="All tenant enquiries sent across the platform." />
      <FilterTabs value={status} onChange={(v) => { setStatus(v); setPage(1); }}
        options={[['', 'All'], ['NEW', 'New'], ['READ', 'Read'], ['RESPONDED', 'Responded']]} />
      {error ? <ErrorState message={error} onRetry={reload} />
        : loading ? <TableSkeleton />
        : data.length === 0 ? <EmptyState title="No enquiries" message="Nothing matches this filter." />
        : (
          <Table heads={['From', 'Property', 'Landlord', 'Message', 'Date', 'Status']}>
            {data.map((e) => (
              <tr key={e.id}>
                <Td><p className="font-medium">{e.fullName}</p><p className="text-xs text-muted">{e.email}</p></Td>
                <Td><Link to={`/properties/${e.property.id}`} className="hover:text-primary">{e.property.title}</Link></Td>
                <Td className="whitespace-nowrap">{e.landlord?.fullName}</Td>
                <Td className="max-w-xs"><p className="line-clamp-2 text-muted">{e.message}</p></Td>
                <Td className="whitespace-nowrap">{formatDate(e.createdAt)}</Td>
                <Td><StatusBadge status={e.status} /></Td>
              </tr>
            ))}
          </Table>
        )}
      {pagination && !loading && <Pagination page={pagination.page} totalPages={pagination.totalPages} onChange={setPage} />}
    </>
  );
}
