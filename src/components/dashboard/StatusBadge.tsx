const STYLES: Record<string, [string, string]> = {
  PENDING: ['Pending approval', 'bg-amber-100 text-amber-800'],
  APPROVED: ['Approved', 'bg-primary-soft text-primary'],
  REJECTED: ['Rejected', 'bg-red-100 text-red-700'],
  AVAILABLE: ['Available', 'bg-primary-soft text-primary'],
  RENTED: ['Rented', 'bg-ink/10 text-ink'],
  NEW: ['New', 'bg-amber-100 text-amber-800'],
  READ: ['Read', 'bg-accent-soft text-accent'],
  RESPONDED: ['Responded', 'bg-primary-soft text-primary'],
  ACTIVE: ['Active', 'bg-primary-soft text-primary'],
  SUSPENDED: ['Suspended', 'bg-red-100 text-red-700'],
};
const TENANT_LABELS: Record<string, string> = { NEW: 'Sent', READ: 'Seen by landlord', RESPONDED: 'Responded' };

export default function StatusBadge({ status, tenantView = false }: { status: string; tenantView?: boolean }) {
  const [label, cls] = STYLES[status] || [status, 'bg-line text-ink'];
  return <span className={`badge whitespace-nowrap ${cls}`}>{tenantView ? TENANT_LABELS[status] || label : label}</span>;
}
