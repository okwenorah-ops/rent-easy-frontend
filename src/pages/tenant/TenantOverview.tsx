import type { TenantDashboard } from '../../types';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MailCheck, MessageSquare, Send } from 'lucide-react';
import PageHeader from '../../components/dashboard/PageHeader';
import StatCard from '../../components/dashboard/StatCard';
import StatusBadge from '../../components/dashboard/StatusBadge';
import PropertyGrid from '../../components/PropertyGrid';
import PropertyCard from '../../components/PropertyCard';
import { ErrorState } from '../../components/States';
import { useRequiredUser } from '../../context/AuthContext';
import api, { getErrorMessage } from '../../services/api';
import { formatDate } from '../../utils/format';
import { getRecentlyViewed } from '../../utils/recentlyViewed';

export default function TenantOverview() {
  const user = useRequiredUser();
  const [state, setState] = useState<{ data: TenantDashboard | null; loading: boolean; error: string }>({ data: null, loading: true, error: '' });
  const recent = getRecentlyViewed();

  const load = () => {
    setState((s) => ({ ...s, loading: true, error: '' }));
    api.get<{ data: TenantDashboard }>('/tenant/dashboard')
      .then((r) => setState({ data: r.data.data, loading: false, error: '' }))
      .catch((e) => setState({ data: null, loading: false, error: getErrorMessage(e) }));
  };
  useEffect(load, []);

  const d = state.data;
  if (state.error) return <ErrorState message={state.error} onRetry={load} />;

  return (
    <>
      <PageHeader title={`Welcome, ${user.fullName.split(' ')[0]}`} subtitle="Here's what's happening with your search."
        action={<Link to="/properties" className="btn-primary">Browse properties</Link>} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Heart} label="Saved properties" value={d?.favouritesCount} loading={state.loading} />
        <StatCard icon={Send} label="Enquiries sent" value={d?.enquiriesCount} loading={state.loading} />
        <StatCard icon={MessageSquare} label="Awaiting reply" value={d?.pendingEnquiries} loading={state.loading} />
        <StatCard icon={MailCheck} label="Responded" value={d?.respondedEnquiries} loading={state.loading} />
      </div>

      <section className="mt-10">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg">Saved properties</h2>
          <Link to="/tenant/favourites" className="text-sm font-medium text-primary hover:underline">View all</Link>
        </div>
        {!state.loading && d && d.recentFavourites.length === 0
          ? <div className="card p-8 text-center text-sm text-muted">You haven't saved any properties yet. Tap the heart on a listing to save it.</div>
          : <PropertyGrid properties={d?.recentFavourites || []} loading={state.loading} count={2} columns="grid gap-6 sm:grid-cols-2 xl:grid-cols-3" />}
      </section>

      <section className="mt-10">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg">Enquiry status</h2>
          <Link to="/tenant/enquiries" className="text-sm font-medium text-primary hover:underline">View all</Link>
        </div>
        {!state.loading && d && d.recentEnquiries.length === 0
          ? <div className="card p-8 text-center text-sm text-muted">No enquiries yet. Open a property and use "Contact landlord" to get started.</div>
          : (
            <ul className="card divide-y divide-line">
              {(d?.recentEnquiries || []).map((e) => (
                <li key={e.id} className="flex flex-wrap items-center justify-between gap-3 p-5">
                  <div>
                    <Link to={`/properties/${e.property.id}`} className="font-medium hover:text-primary">{e.property.title}</Link>
                    <p className="text-xs text-muted">Sent {formatDate(e.createdAt)}</p>
                  </div>
                  <StatusBadge status={e.status} tenantView />
                </li>
              ))}
            </ul>
          )}
      </section>

      <section className="mt-10">
        <h2 className="mb-5 text-lg">Recently viewed</h2>
        {recent.length === 0
          ? <div className="card p-8 text-center text-sm text-muted">Properties you view will show up here.</div>
          : <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">{recent.slice(0, 3).map((p) => <PropertyCard key={p.id} property={p} />)}</div>}
      </section>
    </>
  );
}
