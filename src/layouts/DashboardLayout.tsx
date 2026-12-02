import type { LucideIcon } from 'lucide-react';
import type { Role } from '../types';
import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import { Building2, FolderTree, Heart, LayoutDashboard, LogOut, Mail, MessageSquare, User, Users } from 'lucide-react';
import Logo from '../components/Logo';
import ScrollToTop from '../components/ScrollToTop';
import { useAuth, useRequiredUser } from '../context/AuthContext';

const NAV: Record<Role, [string, string, LucideIcon, boolean?][]> = {
  TENANT: [
    ['/tenant', 'Overview', LayoutDashboard, true], ['/tenant/favourites', 'Saved properties', Heart],
    ['/tenant/enquiries', 'My enquiries', MessageSquare], ['/tenant/profile', 'Profile', User],
  ],
  LANDLORD: [
    ['/landlord', 'Overview', LayoutDashboard, true], ['/landlord/properties', 'My properties', Building2],
    ['/landlord/enquiries', 'Enquiries', MessageSquare], ['/landlord/profile', 'Profile', User],
  ],
  ADMIN: [
    ['/admin', 'Overview', LayoutDashboard, true], ['/admin/users', 'Users', Users], ['/admin/properties', 'Properties', Building2],
    ['/admin/enquiries', 'Enquiries', MessageSquare], ['/admin/messages', 'Messages', Mail],
    ['/admin/categories', 'Categories', FolderTree], ['/admin/profile', 'Profile', User],
  ],
};

const cls = ({ isActive }: { isActive: boolean }) =>
  `flex shrink-0 items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${isActive ? 'bg-primary text-white' : 'text-ink/80 hover:bg-primary-soft hover:text-primary'}`;

export default function DashboardLayout() {
  const { logout } = useAuth();
  const user = useRequiredUser();
  const navigate = useNavigate();
  const items = NAV[user.role] || [];

  return (
    <div className="min-h-screen bg-canvas">
      <ScrollToTop />
      <header className="sticky top-0 z-40 border-b border-line bg-white/90 backdrop-blur">
        <div className="container-page flex h-16 items-center justify-between">
          <Logo />
          <div className="flex items-center gap-2 sm:gap-3">
            <Link to="/properties" className="btn-ghost hidden sm:inline-flex">View website</Link>
            <span className="hidden text-sm text-muted md:inline">{user.fullName}</span>
            <button onClick={() => { logout(); navigate('/'); }} className="btn-outline"><LogOut size={16} /> <span className="hidden sm:inline">Log out</span></button>
          </div>
        </div>
      </header>

      <div className="container-page grid gap-6 py-6 lg:grid-cols-[240px_1fr] lg:gap-10 lg:py-10">
        <nav aria-label="Dashboard" className="flex gap-2 overflow-x-auto pb-2 lg:sticky lg:top-24 lg:flex-col lg:self-start lg:overflow-visible lg:pb-0">
          {items.map(([to, label, Icon, end]) => (
            <NavLink key={to} to={to} end={end} className={cls}><Icon size={18} /> {label}</NavLink>
          ))}
        </nav>
        <main className="min-w-0"><Outlet /></main>
      </div>
    </div>
  );
}
