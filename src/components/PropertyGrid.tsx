import type { PropertySummary } from '../types';
import PropertyCard from './PropertyCard';

export function CardSkeleton() {
  return (
    <div className="card overflow-hidden" aria-hidden="true">
      <div className="aspect-[4/3] animate-pulse bg-line" />
      <div className="space-y-3 p-5">
        <div className="h-3 w-16 animate-pulse rounded bg-line" />
        <div className="h-4 w-4/5 animate-pulse rounded bg-line" />
        <div className="h-3 w-1/2 animate-pulse rounded bg-line" />
        <div className="h-9 w-full animate-pulse rounded-full bg-line" />
      </div>
    </div>
  );
}

const grid = 'grid gap-6 sm:grid-cols-2 lg:grid-cols-3';

interface Props {
  properties: PropertySummary[];
  loading?: boolean;
  count?: number;
  columns?: string;
  onFavouriteChange?: (saved: boolean) => void;
}

export default function PropertyGrid({ properties, loading = false, count = 6, columns = grid, onFavouriteChange }: Props) {
  if (loading) {
    return (
      <div className={columns} role="status" aria-label="Loading properties">
        {Array.from({ length: count }).map((_, i) => <CardSkeleton key={i} />)}
      </div>
    );
  }
  return (
    <div className={columns}>
      {properties.map((p) => <PropertyCard key={p.id} property={p} onFavouriteChange={onFavouriteChange} />)}
    </div>
  );
}
