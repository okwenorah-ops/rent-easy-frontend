import type { AdminDashboard } from '../../types';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, CheckCircle2, Clock, Home, Inbox, UserCheck, Users, UserSquare2 } from 'lucide-react';
import PageHeader from '../../components/dashboard/PageHeader';
import StatCard from '../../components/dashboard/StatCard';
import PropertyThumb from '../../components/dashboard/PropertyThumb';
import { ErrorState } from '../../components/States';
import api, { getErrorMessage } from '../../services/api';
import { formatDate } from '../../utils/format';

const Bar = ({ label, value, max }: { label: string; value: number; max: number }) => (
  <li>
    <div className="mb-1.5 flex justify-between text-sm"><span>{label}</span><span className="text-muted">{value}</span></div>
    <div className="h-2 overflow-hidden rounded-full bg-line"><div className="h-full rounded-full bg-primary" style={{ width: `${max ? (value / max) * 100 : 0}%` }} /></div>
  </li>
);

export default function AdminOverview() {
  const [state, setState] = useState<{ data: AdminDashboard | null; loading: boolean; error: string }>({ data: null, loading: true, error: '' });
  const load = () => {
    setState((s) => ({ ...s, loading: true, error: '' }));
    api.get<{ data: AdminDashboard }>('/admin/dashboard')
      .then((r) => setState({ data: r.data.data, loading: false, error: '' }))
      .catch((e) => setState({ data: null, loading: false, error: getErrorMessage(e) }));
  };
  useEffect(load, []);
  const d = state.data;
  if (state.error) return <ErrorState message={state.error} onRetry={load} />;
  const L = state.loading;

  return (
    <>
      <PageHeader title="Admin overview" subtitle="Live statistics from across the platform." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Users} label="Registered users" value={d?.totalUsers} loading={L} />
        <StatCard icon={UserSquare2} label="Landlords" value={d?.totalLandlords} loading={L} />
        <StatCard icon={UserCheck} label="Tenants" value={d?.totalTenants} loading={L} />
        <StatCard icon={Building2} label="Total properties" value={d?.totalProperties} loading={L} />
        <StatCard icon={Clock} label="Pending approvals" value={d?.pendingApprovals} loading={L} />
        <StatCard icon={CheckCircle2} label="Approved properties" value={d?.approvedProperties} loading={L} />
        <StatCard icon={Home} label="Rented properties" value={d?.rentedProperties} loading={L} />
        <StatCard icon={Inbox} label="Total enquiries" value={d?.totalEnquiries} loading={L} />
      </div>

      <div className="mt-10 grid gap-8 xl:grid-cols-2">
        <section>
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg">Awaiting approval</h2>
            <Link to="/admin/properties" className="text-sm font-medium text-primary hover:underline">Review all</Link>
          </div>
          {!L && d && d.recentPending.length === 0
            ? <div className="card p-8 text-center text-sm text-muted">Nothing waiting. All listings are reviewed.</div>
            : (
              <ul className="card divide-y divide-line">
                {(d?.recentPending || []).map((p) => (
                  <li key={p.id} className="flex items-center justify-between gap-3 p-4">
                    <PropertyThumb property={p} to={`/properties/${p.id}`} />
                    <span className="hidden shrink-0 text-xs text-muted sm:block">{p.landlord.fullName}</span>
                  </li>
                ))}
              </ul>
            )}
        </section>

        <section>
          <h2 className="mb-5 text-lg">Newest users</h2>
          <ul className="card divide-y divide-line">
            {(d?.recentUsers || []).map((u) => (
              <li key={u.id} className="flex items-center justify-between gap-3 p-4 text-sm">
                <div><p className="font-medium">{u.fullName}</p><p className="text-xs text-muted">{u.email}</p></div>
                <div className="text-right"><p className="text-xs">{u.role.charAt(0) + u.role.slice(1).toLowerCase()}</p><p className="text-xs text-muted">{formatDate(u.createdAt)}</p></div>
              </li>
            ))}
          </ul>
        </section>

        <section className="card p-6">
          <h2 className="mb-5 text-lg">Approved listings by type</h2>
          {d && d.propertiesByType.length === 0 ? <p className="text-sm text-muted">No approved listings yet.</p> : (
            <ul className="space-y-4">{(d?.propertiesByType || []).map((r) => <Bar key={r.type} label={r.type} value={r.count} max={Math.max(0, ...(d?.propertiesByType ?? []).map((x) => x.count))} />)}</ul>
          )}
        </section>
        <section className="card p-6">
          <h2 className="mb-5 text-lg">Top cities</h2>
          {d && d.topCities.length === 0 ? <p className="text-sm text-muted">No approved listings yet.</p> : (
            <ul className="space-y-4">{(d?.topCities || []).map((r) => <Bar key={r.city} label={r.city} value={r.count} max={Math.max(0, ...(d?.topCities ?? []).map((x) => x.count))} />)}</ul>
          )}
        </section>
      </div>
    </>
  );
}
