import type { LandlordDashboard } from '../../types';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, CheckCircle2, Clock, Inbox, Plus } from 'lucide-react';
import PageHeader from '../../components/dashboard/PageHeader';
import StatCard from '../../components/dashboard/StatCard';
import StatusBadge from '../../components/dashboard/StatusBadge';
import { ErrorState } from '../../components/States';
import { useRequiredUser } from '../../context/AuthContext';
import api, { getErrorMessage } from '../../services/api';
import { timeAgo } from '../../utils/format';

export default function LandlordOverview() {
  const user = useRequiredUser();
  const [state, setState] = useState<{ data: LandlordDashboard | null; loading: boolean; error: string }>({ data: null, loading: true, error: '' });
  const load = () => {
    setState((s) => ({ ...s, loading: true, error: '' }));
    api.get<{ data: LandlordDashboard }>('/landlord/dashboard')
      .then((r) => setState({ data: r.data.data, loading: false, error: '' }))
      .catch((e) => setState({ data: null, loading: false, error: getErrorMessage(e) }));
  };
  useEffect(load, []);
  const d = state.data;
  if (state.error) return <ErrorState message={state.error} onRetry={load} />;

  return (
    <>
      <PageHeader title={`Welcome, ${user.fullName.split(' ')[0]}`} subtitle="An overview of your listings and enquiries."
        action={<Link to="/landlord/properties/new" className="btn-primary"><Plus size={16} /> Add property</Link>} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Building2} label="Total properties" value={d?.totalProperties} loading={state.loading} />
        <StatCard icon={CheckCircle2} label="Active listings" value={d?.activeListings} loading={state.loading} />
        <StatCard icon={Clock} label="Pending listings" value={d?.pendingListings} loading={state.loading} />
        <StatCard icon={Inbox} label="Total enquiries" value={d?.totalEnquiries} loading={state.loading} />
      </div>

      {d && d.rejectedListings > 0 && (
        <p className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {d.rejectedListings} of your listings {d.rejectedListings === 1 ? 'was' : 'were'} rejected. <Link to="/landlord/properties?status=REJECTED" className="font-medium underline">Review and resubmit</Link>.
        </p>
      )}

      <section className="mt-10">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg">Recent enquiries {d && d.newEnquiries > 0 && <span className="ml-2 badge bg-amber-100 text-amber-800">{d.newEnquiries} new</span>}</h2>
          <Link to="/landlord/enquiries" className="text-sm font-medium text-primary hover:underline">View all</Link>
        </div>
        {!state.loading && d && d.recentEnquiries.length === 0
          ? <div className="card p-8 text-center text-sm text-muted">No enquiries yet. They'll appear here once tenants contact you.</div>
          : (
            <ul className="card divide-y divide-line">
              {(d?.recentEnquiries || []).map((e) => (
                <li key={e.id} className="flex flex-wrap items-center justify-between gap-3 p-5">
                  <div className="min-w-0">
                    <p className="font-medium">{e.fullName} <span className="font-normal text-muted">on</span> {e.property.title}</p>
                    <p className="line-clamp-1 text-sm text-muted">{e.message}</p>
                  </div>
                  <div className="flex items-center gap-3"><span className="text-xs text-muted">{timeAgo(e.createdAt)}</span><StatusBadge status={e.status} /></div>
                </li>
              ))}
            </ul>
          )}
      </section>
    </>
  );
}
