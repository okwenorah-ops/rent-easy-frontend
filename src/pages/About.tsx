import { Link } from 'react-router-dom';
import { Eye, Target, Building2, Users } from 'lucide-react';
import SectionHeading from '../components/SectionHeading';

const reasons = [
  ['Listings are reviewed', 'Our team approves every property before it appears, which keeps the marketplace trustworthy.'],
  ['Search that works', 'Filter by location, price, type and bedrooms to find homes that fit, not just homes that exist.'],
  ['Direct communication', 'Enquiries go straight to the landlord or agent, and both sides can track their status.'],
  ['Built for Nigeria', 'Prices in naira, yearly and monthly rent periods, and the neighbourhoods people actually search for.'],
];

export default function About() {
  return (
    <>
      <section className="bg-white">
        <div className="container-page grid gap-10 py-16 sm:py-20 lg:grid-cols-2 lg:items-center">
          <div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl">Renting a home should feel simple.</h1>
            <p className="mt-6 max-w-xl leading-relaxed text-muted">
              RentEasy is an online platform that connects landlords and property agents with people searching for houses and apartments to rent.
              We started with a simple idea: finding a home should not mean endless phone calls, outdated listings and unclear prices.
            </p>
            <Link to="/properties" className="btn-primary btn-lg mt-8">Browse properties</Link>
          </div>
          <img src="https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80" alt="A bright, comfortable apartment living room"
            className="aspect-[4/3] w-full rounded-xl2 object-cover shadow-card" loading="lazy" />
        </div>
      </section>

      <section className="section">
        <div className="container-page grid gap-6 md:grid-cols-2">
          {([[Target, 'Our mission', 'To make renting a home transparent, fast and stress-free by giving tenants honest information and giving landlords an easy way to reach serious renters.'],
            [Eye, 'Our vision', 'A rental market where every listing is trustworthy, every enquiry gets a response, and finding a home takes days rather than months.']] as const).map(([Icon, title, text]) => (
            <div key={title} className="card p-8">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-soft text-primary"><Icon size={22} /></span>
              <h2 className="mt-5 text-xl">{title}</h2>
              <p className="mt-3 leading-relaxed text-muted">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section bg-white">
        <div className="container-page">
          <SectionHeading title="Why choose RentEasy" subtitle="A calmer, more reliable way to find and list homes." />
          <dl className="grid gap-x-12 gap-y-8 sm:grid-cols-2">
            {reasons.map(([t, d]) => (
              <div key={t} className="border-t border-line pt-5">
                <dt className="font-semibold">{t}</dt>
                <dd className="mt-2 leading-relaxed text-muted">{d}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="section">
        <div className="container-page grid gap-6 md:grid-cols-2">
          <div className="card p-8">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-soft text-primary"><Users size={22} /></span>
            <h2 className="mt-5 text-xl">For tenants</h2>
            <ul className="mt-4 space-y-2.5 text-muted">
              <li>Search and filter real, approved listings.</li>
              <li>Save favourites and compare them later.</li>
              <li>Send enquiries and see when the landlord responds.</li>
            </ul>
            <Link to="/register?role=TENANT" className="btn-outline mt-6">Create a tenant account</Link>
          </div>
          <div className="card p-8">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-soft text-primary"><Building2 size={22} /></span>
            <h2 className="mt-5 text-xl">For landlords and agents</h2>
            <ul className="mt-4 space-y-2.5 text-muted">
              <li>List properties with photos, pricing and amenities.</li>
              <li>Manage availability and see each listing's approval status.</li>
              <li>Receive and organise enquiries in one place.</li>
            </ul>
            <Link to="/register?role=LANDLORD" className="btn-primary mt-6">List your property</Link>
          </div>
        </div>
      </section>
    </>
  );
}
