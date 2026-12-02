import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone } from 'lucide-react';
import Logo from './Logo';

const col = 'text-sm text-white/70 transition-colors hover:text-white';

export default function Footer() {
  return (
    <footer className="mt-auto bg-ink text-white">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-1">
          <Logo light />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/70">
            RentEasy connects tenants with landlords and agents, so finding or listing a home is simple and transparent.
          </p>
        </div>
        <div>
          <h3 className="mb-4 text-sm font-semibold">Explore</h3>
          <ul className="space-y-2.5">
            <li><Link className={col} to="/properties">Browse properties</Link></li>
            <li><Link className={col} to="/about">About us</Link></li>
            <li><Link className={col} to="/contact">Contact us</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="mb-4 text-sm font-semibold">Account</h3>
          <ul className="space-y-2.5">
            <li><Link className={col} to="/login">Log in</Link></li>
            <li><Link className={col} to="/register">Create an account</Link></li>
            <li><Link className={col} to="/register?role=LANDLORD">List your property</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="mb-4 text-sm font-semibold">Get in touch</h3>
          <ul className="space-y-3 text-sm text-white/70">
            <li className="flex gap-2.5"><MapPin size={16} className="mt-0.5 shrink-0" /> 24 Admiralty Way, Lekki Phase 1, Lagos</li>
            <li className="flex gap-2.5"><Phone size={16} className="mt-0.5 shrink-0" /> +234 800 000 0000</li>
            <li className="flex gap-2.5"><Mail size={16} className="mt-0.5 shrink-0" /> hello@renteasy.com</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-page py-5 text-xs text-white/50">© {new Date().getFullYear()} RentEasy. All rights reserved.</div>
      </div>
    </footer>
  );
}
