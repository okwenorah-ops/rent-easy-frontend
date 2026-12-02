import { Link } from 'react-router-dom';

export default function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link to="/" className="inline-flex items-center gap-2.5" aria-label="RentEasy home">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary">
        <svg viewBox="0 0 32 32" className="h-5 w-5" aria-hidden="true">
          <path d="M6 15.5 16 7l10 8.5V25a1 1 0 0 1-1 1h-5v-6h-8v6H7a1 1 0 0 1-1-1z" fill="#F7F9F8" />
        </svg>
      </span>
      <span className={`text-lg font-semibold tracking-tight ${light ? 'text-white' : 'text-ink'}`}>RentEasy</span>
    </Link>
  );
}
