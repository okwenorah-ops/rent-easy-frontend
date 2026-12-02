import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { LogOut, Menu, User, X } from 'lucide-react';
import Logo from './Logo';
import { useAuth } from '../context/AuthContext';
import { dashboardPath } from '../utils/roles';

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/about', label: 'About us' },
  { to: '/properties', label: 'Properties' },
  { to: '/contact', label: 'Contact us' },
];

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-full px-4 py-2 text-sm font-medium transition-colors ${isActive ? 'bg-primary-soft text-primary' : 'text-ink/80 hover:text-primary'}`;

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  useEffect(() => setOpen(false), [pathname]);

  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/90 backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between">
        <Logo />

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {links.map((l) => <NavLink key={l.to} {...l} className={linkClass}>{l.label}</NavLink>)}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            <>
              <Link to={dashboardPath(user.role)} className="flex items-center gap-2 rounded-full bg-primary-soft px-4 py-2 text-sm font-medium text-primary hover:bg-sage-soft">
                <User size={16} /> Dashboard
              </Link>
              <button onClick={handleLogout} className="btn-outline"><LogOut size={16} /> Log out</button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-ghost">Log in</Link>
              <Link to="/register" className="btn-primary">Register</Link>
            </>
          )}
        </div>

        <button className="rounded-full p-2 text-ink hover:bg-primary-soft md:hidden" onClick={() => setOpen((o) => !o)}
          aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open}>
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {open && (
        <div className="border-t border-line bg-white md:hidden">
          <nav className="container-page flex flex-col gap-1 py-4" aria-label="Mobile">
            {links.map((l) => <NavLink key={l.to} {...l} className={linkClass}>{l.label}</NavLink>)}
            <div className="mt-3 flex flex-col gap-2 border-t border-line pt-4">
              {user ? (
                <>
                  <p className="px-4 text-sm text-muted">Signed in as {user.fullName}</p>
                  <Link to={dashboardPath(user.role)} className="btn-primary">Go to dashboard</Link>
                  <button onClick={handleLogout} className="btn-outline"><LogOut size={16} /> Log out</button>
                </>
              ) : (
                <>
                  <Link to="/login" className="btn-outline">Log in</Link>
                  <Link to="/register" className="btn-primary">Register</Link>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
