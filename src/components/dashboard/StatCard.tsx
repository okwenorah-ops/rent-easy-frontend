import type { LucideIcon } from 'lucide-react';

interface Props {
  icon: LucideIcon;
  label: string;
  value?: number | string;
  loading?: boolean;
}

export default function StatCard({ icon: Icon, label, value, loading }: Props) {
  return (
    <div className="card flex items-center gap-4 p-5">
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary"><Icon size={22} /></span>
      <div>
        <p className="text-2xl font-semibold leading-none">{loading ? <span className="inline-block h-6 w-10 animate-pulse rounded bg-line" /> : value}</p>
        <p className="mt-1.5 text-sm text-muted">{label}</p>
      </div>
    </div>
  );
}
