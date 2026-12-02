import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="container-page flex flex-col items-center py-28 text-center">
      <p className="text-6xl font-semibold text-primary">404</p>
      <h1 className="mt-4 text-2xl">This page doesn't exist</h1>
      <p className="mt-3 max-w-md text-muted">The link may be broken or the page may have moved. Head back to the homepage or browse available homes.</p>
      <div className="mt-8 flex gap-3">
        <Link to="/" className="btn-primary">Go home</Link>
        <Link to="/properties" className="btn-outline">Browse properties</Link>
      </div>
    </div>
  );
}
