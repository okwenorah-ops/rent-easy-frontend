import type { ContactMessage } from '../../types';
import { useState } from 'react';
import { Mail } from 'lucide-react';
import PageHeader from '../../components/dashboard/PageHeader';
import { TableSkeleton } from '../../components/dashboard/Table';
import Pagination from '../../components/Pagination';
import { EmptyState, ErrorState } from '../../components/States';
import usePaginated from '../../hooks/usePaginated';
import { formatDate } from '../../utils/format';

export default function AdminMessages() {
  const [page, setPage] = useState(1);
  const { data, pagination, loading, error, reload } = usePaginated<ContactMessage>('/admin/messages', { page, limit: 8 });

  return (
    <>
      <PageHeader title="Contact messages" subtitle="Messages sent through the Contact us form." />
      {error ? <ErrorState message={error} onRetry={reload} />
        : loading ? <TableSkeleton />
        : data.length === 0 ? <EmptyState title="No messages yet" message="Messages from the contact form will appear here." />
        : (
          <ul className="space-y-4">
            {data.map((m) => (
              <li key={m.id} className="card p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div><p className="font-semibold">{m.subject}</p><p className="text-sm text-muted">{m.fullName} · {formatDate(m.createdAt)}</p></div>
                  <a href={`mailto:${m.email}?subject=Re: ${encodeURIComponent(m.subject)}`} className="btn-outline px-4 py-2"><Mail size={15} /> Reply by email</a>
                </div>
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink/80">{m.message}</p>
              </li>
            ))}
          </ul>
        )}
      {pagination && !loading && <Pagination page={pagination.page} totalPages={pagination.totalPages} onChange={setPage} />}
    </>
  );
}
