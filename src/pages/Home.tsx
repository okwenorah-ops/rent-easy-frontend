import type { PublicStats } from '../types';
import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Clock, MessageSquareText, Search, ShieldCheck, Wallet, ClipboardList, KeyRound } from 'lucide-react';
import SearchForm from '../components/SearchForm';
import SectionHeading from '../components/SectionHeading';
import PropertyGrid from '../components/PropertyGrid';
import { EmptyState, ErrorState } from '../components/States';
import useProperties from '../hooks/useProperties';
import { fetchStats } from '../services/propertyService';

const HERO_IMG = 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=2000&q=80';

const steps = [
  { icon: Search, title: 'Search and filter', text: 'Enter a location, choose a property type and set your budget to see homes that match.' },
  { icon: MessageSquareText, title: 'Contact the landlord', text: 'Send an enquiry from the listing page and get a reply directly from the landlord or agent.' },
  { icon: KeyRound, title: 'Inspect and move in', text: 'Arrange a viewing, agree the terms and move into your new home with confidence.' },
];

const benefits = [
  { icon: ShieldCheck, title: 'Reviewed listings', text: 'Every property is checked by our team before it goes live, so you browse with fewer surprises.' },
  { icon: Wallet, title: 'Clear pricing', text: 'See the rent and payment period upfront. No hidden listing fees for tenants.' },
  { icon: MessageSquareText, title: 'Direct contact', text: 'Talk to landlords and agents without middlemen, and track every enquiry you send.' },
  { icon: Clock, title: 'Save time', text: 'Filter by price, bedrooms and type, and save favourites to compare later.' },
];

const testimonials = [
  { quote: 'I found a two bedroom flat in Surulere within a week. The filters made it easy to stay inside my budget.', name: 'Chioma Eze', role: 'Tenant, Lagos' },
  { quote: 'Listing my apartments took minutes, and the enquiries come straight to my dashboard. No more missed calls.', name: 'Adaeze Okafor', role: 'Landlord, Lekki' },
  { quote: 'Moving to Abuja for work was stressful, but RentEasy let me shortlist places before I even arrived.', name: 'Ibrahim Musa', role: 'Tenant, Abuja' },
];

export default function Home() {
  const featured = useProperties({ featured: 'true', limit: 3 });
  const recent = useProperties({ sort: 'newest', limit: 6 });
  const [stats, setStats] = useState<PublicStats | null>(null);
  useEffect(() => { fetchStats().then(setStats).catch(() => {}); }, []);

  return (
    <>
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-primary-dark">
        <img src={HERO_IMG} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink/85 via-ink/55 to-ink/20" />
        <div className="container-page pb-32 pt-20 sm:pb-40 sm:pt-28">
          <h1 className="max-w-2xl text-4xl leading-[1.15] text-white sm:text-5xl lg:text-6xl">Find a Place You'll Love to Call Home.</h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg">
            Browse reviewed houses and apartments from landlords and agents across Nigeria, and send your enquiry in minutes.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/properties" className="btn bg-white text-primary hover:bg-canvas btn-lg">Browse properties</Link>
            <Link to="/register?role=LANDLORD" className="btn btn-lg border border-white/50 text-white hover:bg-white/10">List your property</Link>
          </div>
        </div>
      </section>

      {/* Search panel overlaps the hero edge */}
      <div className="container-page relative z-10 -mt-24 sm:-mt-28">
        <SearchForm />
        {stats && (
          <p className="mt-4 text-center text-sm text-muted">
            {stats.properties} homes listed across {stats.cities} {stats.cities === 1 ? 'city' : 'cities'} by {stats.landlords} landlords and agents.
          </p>
        )}
      </div>

      {/* Featured */}
      {(featured.loading || featured.data.length > 0) && (
        <section className="section">
          <div className="container-page">
            <SectionHeading title="Featured properties" subtitle="Hand-picked homes from our best-reviewed listings."
              action={<Link to="/properties" className="btn-outline">View all properties</Link>} />
            <PropertyGrid properties={featured.data} loading={featured.loading} count={3} />
          </div>
        </section>
      )}

      {/* Recently added */}
      <section className={`section ${featured.data.length ? 'bg-white' : ''}`}>
        <div className="container-page">
          <SectionHeading title="Recently added" subtitle="The newest listings, fresh from landlords and agents."
            action={<Link to="/properties?sort=newest" className="btn-outline">See more</Link>} />
          {recent.error ? <ErrorState message={recent.error} />
            : !recent.loading && recent.data.length === 0
              ? <EmptyState title="No listings yet" message="New properties will appear here as soon as landlords publish them." />
              : <PropertyGrid properties={recent.data} loading={recent.loading} />}
        </div>
      </section>

      {/* How it works: a real sequence, so steps are numbered */}
      <section className="section">
        <div className="container-page">
          <SectionHeading align="center" title="How RentEasy works" subtitle="From first search to the day you collect your keys, in three steps." />
          <ol className="grid gap-8 md:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s.title} className="relative">
                <div className="flex items-center gap-4">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-white"><s.icon size={22} /></span>
                  <span className="text-sm font-medium text-muted">Step {i + 1}</span>
                </div>
                <h3 className="mt-5 text-lg">{s.title}</h3>
                <p className="mt-2 leading-relaxed text-muted">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Benefits */}
      <section className="section bg-white">
        <div className="container-page grid gap-12 lg:grid-cols-[1fr_1.4fr] lg:items-start">
          <div>
            <h2 className="text-2xl sm:text-3xl">Why people rent with RentEasy</h2>
            <p className="mt-4 max-w-md leading-relaxed text-muted">We keep renting calm and transparent for tenants, landlords and agents alike.</p>
            <Link to="/about" className="btn-outline mt-8">Learn about us</Link>
          </div>
          <div className="grid gap-x-10 gap-y-9 sm:grid-cols-2">
            {benefits.map((b) => (
              <div key={b.title} className="flex gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary"><b.icon size={20} /></span>
                <div>
                  <h3 className="text-base">{b.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">{b.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Landlord CTA */}
      <section className="section">
        <div className="container-page">
          <div className="flex flex-col items-start justify-between gap-8 rounded-xl2 bg-primary px-8 py-12 text-white sm:px-12 md:flex-row md:items-center">
            <div className="max-w-xl">
              <h2 className="text-2xl sm:text-3xl">Own a property? Reach tenants who are ready to rent.</h2>
              <p className="mt-3 leading-relaxed text-white/80">Create a free landlord account, upload photos and manage every enquiry from one dashboard.</p>
            </div>
            <Link to="/register?role=LANDLORD" className="btn btn-lg shrink-0 bg-white text-primary hover:bg-canvas">Become a landlord</Link>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="section bg-white">
        <div className="container-page">
          <SectionHeading align="center" title="What our users say" />
          <div className="grid gap-10 md:grid-cols-3">
            {testimonials.map((t) => (
              <figure key={t.name} className="border-l-2 border-sage pl-6">
                <blockquote className="leading-relaxed text-ink/90">“{t.quote}”</blockquote>
                <figcaption className="mt-5">
                  <p className="text-sm font-semibold">{t.name}</p>
                  <p className="text-sm text-muted">{t.role}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
