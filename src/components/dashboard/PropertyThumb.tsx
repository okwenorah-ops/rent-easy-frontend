import type { PropertyImage } from '../../types';

import { Link } from 'react-router-dom';
import { FALLBACK_IMAGE, imageUrl, locationLabel } from '../../utils/format';

interface Props {
  property: { id: string; title: string; city?: string; area?: string; state?: string; images?: PropertyImage[] };
  to?: string;
}

export default function PropertyThumb({ property: p, to }: Props) {
  return (
    <div className="flex items-center gap-3">
      <img src={imageUrl(p.images?.[0]?.imageUrl)} alt="" onError={(e) => { e.currentTarget.src = FALLBACK_IMAGE; }} className="h-12 w-16 shrink-0 rounded-lg object-cover" />
      <div className="min-w-0">
        <Link to={to || `/properties/${p.id}`} className="line-clamp-1 font-medium hover:text-primary">{p.title}</Link>
        {p.city && <p className="line-clamp-1 text-xs text-muted">{locationLabel(p)}</p>}
      </div>
    </div>
  );
}
