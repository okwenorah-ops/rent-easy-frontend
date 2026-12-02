import type { PropertySummary, PropertyWithLandlord } from '../types';
import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Bath, BedDouble, Check, ChevronLeft, ChevronRight, MapPin, Phone, ShowerHead, User } from 'lucide-react';
import FavouriteButton from '../components/FavouriteButton';
import EnquiryForm from '../components/EnquiryForm';
import PropertyGrid from '../components/PropertyGrid';
import { ErrorState, Spinner } from '../components/States';
import { fetchProperty, fetchSimilar } from '../services/propertyService';
import { getErrorMessage, getStatus } from '../services/api';
import { FALLBACK_IMAGE, formatDate, formatPrice, imageUrl, periodLabel } from '../utils/format';
import { addRecentlyViewed } from '../utils/recentlyViewed';

export default function PropertyDetails() {
  const { id = '' } = useParams();
  const [property, setProperty] = useState<PropertyWithLandlord | null>(null);
  const [similar, setSimilar] = useState<PropertySummary[]>([]);
  const [state, setState] = useState({ loading: true, error: '', notFound: false });
  const [active, setActive] = useState(0);
  const enquiryRef = useRef<HTMLElement>(null);

  useEffect(() => {
    let live = true;
    setState({ loading: true, error: '', notFound: false });
    setActive(0);
    fetchProperty(id)
      .then((p) => { if (!live) return; setProperty(p); addRecentlyViewed(p); setState({ loading: false, error: '', notFound: false }); })
      .catch((err) => live && setState({ loading: false, error: getErrorMessage(err), notFound: getStatus(err) === 404 || getStatus(err) === 422 }));
    fetchSimilar(id).then((s) => live && setSimilar(s)).catch(() => live && setSimilar([]));
    return () => { live = false; };
  }, [id]);

  if (state.loading) return <Spinner label="Loading property" />;
  if (state.error) {
    return (
      <div className="container-page py-16">
        <ErrorState message={state.notFound ? 'This property is no longer available or the link is incorrect.' : state.error} />
        <div className="mt-6 text-center"><Link to="/properties" className="btn-primary">Browse properties</Link></div>
      </div>
    );
  }

  if (!property) return <Spinner label="Loading property" />;
  const p = property;
  const images: { id: string; imageUrl: string | null }[] = p.images?.length ? p.images : [{ id: 'none', imageUrl: null }];
  const available = p.availability === 'AVAILABLE';
  const go = (d: number) => setActive((i) => (i + d + images.length) % images.length);
  const goEnquiry = () => {
    enquiryRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(() => enquiryRef.current?.querySelector<HTMLElement>('input, textarea')?.focus({ preventScroll: true }), 500);
  };

  return (
    <div className="container-page py-8 sm:py-12">
      <nav className="mb-5 text-sm text-muted" aria-label="Breadcrumb">
        <Link to="/properties" className="hover:text-primary">Properties</Link> <span aria-hidden="true">/</span> <span className="text-ink">{p.title}</span>
      </nav>

      {/* Gallery */}
      <div className="grid gap-3 lg:grid-cols-[1fr_120px]">
        <div className="relative aspect-[16/10] overflow-hidden rounded-xl2 bg-line">
          <img src={imageUrl(images[active].imageUrl)} alt={`${p.title}, photo ${active + 1} of ${images.length}`}
            onError={(e) => { e.currentTarget.src = FALLBACK_IMAGE; }} className="h-full w-full object-cover" />
          {images.length > 1 && (
            <>
              <button onClick={() => go(-1)} aria-label="Previous photo" className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 shadow-card hover:bg-white"><ChevronLeft size={20} /></button>
              <button onClick={() => go(1)} aria-label="Next photo" className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 shadow-card hover:bg-white"><ChevronRight size={20} /></button>
              <span className="badge absolute bottom-3 right-3 bg-ink/70 text-white">{active + 1} / {images.length}</span>
            </>
          )}
        </div>
        {images.length > 1 && (
          <div className="lg:relative">
          <div className="flex gap-3 overflow-x-auto lg:absolute lg:inset-0 lg:flex-col lg:overflow-y-auto lg:overflow-x-hidden">
            {images.map((img, i) => (
              <button key={img.id} onClick={() => setActive(i)} aria-label={`Show photo ${i + 1}`} aria-current={i === active}
                className={`h-20 w-28 shrink-0 overflow-hidden rounded-xl border-2 lg:h-[84px] lg:w-full ${i === active ? 'border-primary' : 'border-transparent opacity-80 hover:opacity-100'}`}>
                <img src={imageUrl(img.imageUrl)} alt="" className="h-full w-full object-cover" loading="lazy" onError={(e) => { e.currentTarget.src = FALLBACK_IMAGE; }} />
              </button>
            ))}
          </div>
          </div>
        )}
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_360px]">
        {/* Main column */}
        <div>
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap gap-2">
                <span className="badge bg-primary-soft text-primary">{p.propertyType}</span>
                <span className={`badge ${available ? 'bg-primary-soft text-primary' : 'bg-ink text-white'}`}>{available ? 'Available' : 'Rented'}</span>
                {p.status !== 'APPROVED' && <span className="badge bg-amber-100 text-amber-800">{p.status === 'PENDING' ? 'Pending approval' : 'Rejected'}</span>}
              </div>
              <h1 className="mt-3 text-2xl sm:text-3xl">{p.title}</h1>
              <p className="mt-2 flex items-center gap-1.5 text-muted"><MapPin size={16} /> {p.address}, {p.area}, {p.city}, {p.state}</p>
            </div>
            <FavouriteButton propertyId={p.id} initial={p.isFavourite} className="border border-line" />
          </div>

          <dl className="mt-8 grid grid-cols-3 divide-x divide-line rounded-xl2 border border-line bg-white">
            {([[BedDouble, 'Bedrooms', p.bedrooms], [Bath, 'Bathrooms', p.bathrooms], [ShowerHead, 'Toilets', p.toilets]] as const).map(([Icon, label, v]) => (
              <div key={label} className="flex flex-col items-center gap-1 px-2 py-5 text-center">
                <Icon size={22} className="text-primary" />
                <dd className="text-xl font-semibold">{v}</dd>
                <dt className="text-xs text-muted">{label}</dt>
              </div>
            ))}
          </dl>

          <section className="mt-10">
            <h2 className="text-xl">About this property</h2>
            <p className="mt-4 whitespace-pre-line leading-relaxed text-ink/85">{p.description}</p>
          </section>

          {p.amenities?.length > 0 && (
            <section className="mt-10">
              <h2 className="text-xl">Amenities</h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {p.amenities.map((a) => <li key={a} className="flex items-center gap-2.5 text-sm"><Check size={16} className="shrink-0 text-primary" /> {a}</li>)}
              </ul>
            </section>
          )}
        </div>

        {/* Sidebar */}
        <aside>
          <div className="card sticky top-24 p-6">
            <p className="text-3xl font-semibold text-primary">{formatPrice(p.price)}</p>
            <p className="text-sm text-muted">per {periodLabel(p.paymentPeriod)}</p>

            <div className="mt-6 flex items-center gap-3 border-t border-line pt-6">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-soft text-primary"><User size={22} /></span>
              <div>
                <p className="font-semibold">{p.landlord.fullName}</p>
                <p className="text-xs text-muted">Landlord or agent · member since {formatDate(p.landlord.createdAt)}</p>
              </div>
            </div>

            <div className="mt-6 space-y-3">
              <button onClick={goEnquiry} className="btn-primary w-full btn-lg">Contact landlord</button>
              <a href={`tel:${p.landlord.phone}`} className="btn-outline w-full"><Phone size={16} /> Call {p.landlord.phone}</a>
            </div>
            {!available && <p className="mt-4 rounded-xl bg-canvas p-3 text-xs text-muted">This property is currently rented. You can still enquire in case it becomes available again.</p>}
          </div>
        </aside>
      </div>

      <section ref={enquiryRef} id="enquiry" className="card mt-12 scroll-mt-24 p-6 sm:p-8">
        <h2 className="text-xl">Send an enquiry</h2>
        <p className="mb-6 mt-2 text-sm text-muted">Your message goes straight to {p.landlord.fullName}.</p>
        <EnquiryForm propertyId={p.id} propertyTitle={p.title} />
      </section>

      {similar.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6 text-xl">Similar properties</h2>
          <PropertyGrid properties={similar} columns="grid gap-6 sm:grid-cols-2 lg:grid-cols-4" />
        </section>
      )}
    </div>
  );
}
