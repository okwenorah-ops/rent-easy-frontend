import type { ReactNode } from 'react';
import { AlertCircle, SearchX } from 'lucide-react';

export function EmptyState({ title = 'No properties found', message = 'Try adjusting your search or clearing some filters.', action }: { title?: string; message?: string; action?: ReactNode }) {
  return (
    <div className="card flex flex-col items-center px-6 py-16 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary-soft text-primary"><SearchX size={26} /></span>
      <h3 className="mt-5 text-lg font-semibold">{title}</h3>
      <p className="mt-2 max-w-sm text-sm text-muted">{message}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="card flex flex-col items-center px-6 py-14 text-center" role="alert">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600"><AlertCircle size={26} /></span>
      <h3 className="mt-5 text-lg font-semibold">We couldn't load this</h3>
      <p className="mt-2 max-w-sm text-sm text-muted">{message}</p>
      {onRetry && <button onClick={onRetry} className="btn-outline mt-6">Try again</button>}
    </div>
  );
}

export function Spinner({ label = 'Loading' }: { label?: string }) {
  return (
    <div className="flex items-center justify-center py-24" role="status" aria-label={label}>
      <span className="h-9 w-9 animate-spin rounded-full border-[3px] border-line border-t-primary" />
    </div>
  );
}
