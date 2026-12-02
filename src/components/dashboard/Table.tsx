import type { ReactNode } from 'react';

export const Table = ({ heads, children }: { heads: string[]; children: ReactNode }) => (
  <div className="card overflow-x-auto">
    <table className="w-full min-w-[640px] text-left text-sm">
      <thead className="border-b border-line bg-canvas text-xs text-muted">
        <tr>{heads.map((h) => <th key={h} className="px-5 py-3.5 font-medium">{h}</th>)}</tr>
      </thead>
      <tbody className="divide-y divide-line">{children}</tbody>
    </table>
  </div>
);
export const Td = ({ children, className = '' }: { children?: ReactNode; className?: string }) => <td className={`px-5 py-4 align-middle ${className}`}>{children}</td>;

export const TableSkeleton = ({ rows = 5 }: { rows?: number }) => (
  <div className="card divide-y divide-line" role="status" aria-label="Loading">
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="flex items-center gap-4 p-5"><div className="h-12 w-16 animate-pulse rounded-lg bg-line" /><div className="h-4 flex-1 animate-pulse rounded bg-line" /></div>
    ))}
  </div>
);
