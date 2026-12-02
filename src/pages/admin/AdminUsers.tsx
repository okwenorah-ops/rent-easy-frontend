import type { AdminUser } from '../../types';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import PageHeader from '../../components/dashboard/PageHeader';
import FilterTabs from '../../components/dashboard/FilterTabs';
import StatusBadge from '../../components/dashboard/StatusBadge';
import ConfirmDialog from '../../components/dashboard/ConfirmDialog';
import { Table, Td, TableSkeleton } from '../../components/dashboard/Table';
import Pagination from '../../components/Pagination';
import { EmptyState, ErrorState } from '../../components/States';
import usePaginated from '../../hooks/usePaginated';
import api, { getErrorMessage } from '../../services/api';
import { useRequiredUser } from '../../context/AuthContext';
import { formatDate } from '../../utils/format';

export default function AdminUsers() {
  const me = useRequiredUser();
  const [role, setRole] = useState('');
  const [q, setQ] = useState('');
  const [debounced, setDebounced] = useState('');
  const [page, setPage] = useState(1);
  const [target, setTarget] = useState<AdminUser | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => { const t = setTimeout(() => { setDebounced(q); setPage(1); }, 350); return () => clearTimeout(t); }, [q]);
  const { data, pagination, loading, error, reload, patchItem } = usePaginated<AdminUser>('/admin/users', { role, q: debounced, page, limit: 10 });

  const confirm = async () => {
    if (!target) return;
    setBusy(true);
    try {
      const { data: res } = await api.put(`/admin/users/${target.id}/status`, { isActive: !target.isActive });
      patchItem(target.id, { isActive: !target.isActive });
      toast.success(res.message);
      setTarget(null);
    } catch (err) { toast.error(getErrorMessage(err)); } finally { setBusy(false); }
  };

  return (
    <>
      <PageHeader title="Users" subtitle="View accounts and suspend or reactivate access." />
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <FilterTabs value={role} onChange={(v) => { setRole(v); setPage(1); }}
          options={[['', 'All'], ['TENANT', 'Tenants'], ['LANDLORD', 'Landlords'], ['ADMIN', 'Admins']]} />
        <input className="input max-w-xs" placeholder="Search name or email" aria-label="Search users" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      {error ? <ErrorState message={error} onRetry={reload} />
        : loading ? <TableSkeleton />
        : data.length === 0 ? <EmptyState title="No users found" message="Try a different search or filter." />
        : (
          <Table heads={['User', 'Phone', 'Role', 'Properties', 'Joined', 'Status', 'Action']}>
            {data.map((u) => (
              <tr key={u.id}>
                <Td><p className="font-medium">{u.fullName}</p><p className="text-xs text-muted">{u.email}</p></Td>
                <Td className="whitespace-nowrap">{u.phone}</Td>
                <Td>{u.role.charAt(0) + u.role.slice(1).toLowerCase()}</Td>
                <Td>{u.role === 'LANDLORD' ? u._count.properties : '-'}</Td>
                <Td className="whitespace-nowrap">{formatDate(u.createdAt)}</Td>
                <Td><StatusBadge status={u.isActive ? 'ACTIVE' : 'SUSPENDED'} /></Td>
                <Td>
                  {u.role === 'ADMIN' || u.id === me.id ? <span className="text-xs text-muted">-</span> : (
                    <button onClick={() => setTarget(u)} className={`text-sm font-medium hover:underline ${u.isActive ? 'text-red-600' : 'text-primary'}`}>
                      {u.isActive ? 'Suspend' : 'Activate'}
                    </button>
                  )}
                </Td>
              </tr>
            ))}
          </Table>
        )}
      {pagination && !loading && <Pagination page={pagination.page} totalPages={pagination.totalPages} onChange={setPage} />}

      <ConfirmDialog open={Boolean(target)} busy={busy} danger={target?.isActive}
        title={target?.isActive ? 'Suspend this account?' : 'Activate this account?'}
        confirmLabel={target?.isActive ? 'Suspend account' : 'Activate account'}
        message={target ? (target.isActive ? `${target.fullName} will no longer be able to log in or use the platform.` : `${target.fullName} will regain access to their account.`) : ''}
        onConfirm={confirm} onCancel={() => setTarget(null)} />
    </>
  );
}
