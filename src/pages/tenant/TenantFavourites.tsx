import type { PropertySummary } from '../../types';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../../components/dashboard/PageHeader';
import PropertyGrid from '../../components/PropertyGrid';
import Pagination from '../../components/Pagination';
import { EmptyState, ErrorState } from '../../components/States';
import usePaginated from '../../hooks/usePaginated';

export default function TenantFavourites() {
  const [page, setPage] = useState(1);
  const { data, pagination, loading, error, reload } = usePaginated<PropertySummary>('/tenant/favourites', { page, limit: 9 });

  return (
    <>
      <PageHeader title="Saved properties" subtitle="Homes you've saved to compare later." />
      {error ? <ErrorState message={error} onRetry={reload} />
        : !loading && data.length === 0
          ? <EmptyState title="No saved properties" message="Tap the heart on any listing to save it here."
              action={<Link to="/properties" className="btn-primary">Browse properties</Link>} />
          : <PropertyGrid properties={data} loading={loading} count={6} columns="grid gap-6 sm:grid-cols-2 xl:grid-cols-3"
              onFavouriteChange={(saved) => { if (!saved) setTimeout(reload, 300); }} />}
      {pagination && !loading && <Pagination page={pagination.page} totalPages={pagination.totalPages} onChange={setPage} />}
    </>
  );
}
