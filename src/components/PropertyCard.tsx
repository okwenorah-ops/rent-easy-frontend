import type { PropertySummary } from '../types';
import { Link } from 'react-router-dom';
import { Bath, BedDouble, MapPin } from 'lucide-react';
import FavouriteButton from './FavouriteButton';
import { FALLBACK_IMAGE, formatPrice, imageUrl, locationLabel, periodLabel } from '../utils/format';

interface Props {
  property: PropertySummary;
  onFavouriteChange?: (saved: boolean) => void;
}

export default function PropertyCard({ property: p, onFavouriteChange }: Props) {
  const available = p.availability === 'AVAILABLE';
  return (
    <article className="card group flex flex-col overflow-hidden transition-shadow duration-300 hover:shadow-lift">
      <div className="relative aspect-[4/3] overflow-hidden bg-line">
        <Link to={`/properties/${p.id}`} tabIndex={-1} aria-hidden="true">
          <img src={imageUrl(p.images?.[0]?.imageUrl)} alt="" loading="lazy"
            onError={(e) => { e.currentTarget.src = FALLBACK_IMAGE; }}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
        </Link>
        <span className={`badge absolute left-3 top-3 ${available ? 'bg-white/95 text-primary' : 'bg-ink/80 text-white'}`}>
          {available ? 'Available' : 'Rented'}
        </span>
        <FavouriteButton propertyId={p.id} initial={p.isFavourite} onChange={onFavouriteChange} className="absolute right-3 top-3" />
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-medium text-accent">{p.propertyType}</p>
        <h3 className="mt-1 line-clamp-2 text-base font-semibold leading-snug">
          <Link to={`/properties/${p.id}`} className="hover:text-primary">{p.title}</Link>
        </h3>
        <p className="mt-2 flex items-center gap-1.5 text-sm text-muted">
          <MapPin size={14} className="shrink-0" /> <span className="truncate">{locationLabel(p)}</span>
        </p>

        <div className="mt-4 flex items-center gap-4 text-sm text-ink/80">
          <span className="flex items-center gap-1.5"><BedDouble size={16} className="text-muted" /> {p.bedrooms} {p.bedrooms === 1 ? 'bed' : 'beds'}</span>
          <span className="flex items-center gap-1.5"><Bath size={16} className="text-muted" /> {p.bathrooms} {p.bathrooms === 1 ? 'bath' : 'baths'}</span>
        </div>

        <div className="mt-5 flex items-end justify-between gap-3 border-t border-line pt-4">
          <p className="text-lg font-semibold text-primary">
            {formatPrice(p.price)} <span className="text-xs font-normal text-muted">/ {periodLabel(p.paymentPeriod)}</span>
          </p>
          <Link to={`/properties/${p.id}`} className="btn-outline px-4 py-2">View details</Link>
        </div>
      </div>
    </article>
  );
}
