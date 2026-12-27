import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { MenuIcon, XIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BRAND, NAV, PAGES, type RoutePath } from '../data/site';
import { count } from '../lib/order';
import { useStore } from '../lib/store';
import { Mark, Motif } from './bits';
import { useOrdering } from './ordering';

export function Layout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const first = useRef(true);

  // Keep the title, scroll position and focus right when moving between pages without a reload.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const page = PAGES[(pathname.replace(/(.)\/$/, '$1') as RoutePath)] ?? PAGES['/404'];
    document.title = page.title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', page.description);
    if (!window.location.hash) window.scrollTo({ top: 0, behavior: 'instant' });
    document.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true });
  }, [pathname]);

  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="sr-only z-50 bg-white p-3 font-semibold focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
        Skip to content
      </a>
      <p className="on-dark bg-kokum-deep px-4 py-2 text-center text-sm leading-snug text-white">
        {BRAND.name} is a concept site designed and built by{' '}
        <a href={BRAND.makerUrl} className="link font-semibold text-turmeric">
          {BRAND.maker}
        </a>
        . It’s not a real business.
      </p>
      <Header />
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
      <Footer />
    </div>
  );
}

function Header() {
  const { cart } = useStore();
  const { openCart } = useOrdering();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const n = count(cart);
  useEffect(() => setOpen(false), [pathname]);

  return (
    <header className="on-dark sticky top-0 z-30 border-b border-turmeric/30 bg-night text-ivory" onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      <div className="wrap flex h-16 items-center gap-2 sm:gap-3">
        <Link to="/" className="mr-auto flex items-center gap-2 sm:gap-2.5" aria-label={`${BRAND.name}, home`}>
          <Mark />
          <span className="display text-[1.2rem] whitespace-nowrap sm:text-[1.45rem]">{BRAND.name}</span>
        </Link>
        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex">
            {NAV.map((n) => (
              <li key={n.to}>
                <NavLink to={n.to} className={({ isActive }) => `flex h-16 items-center border-b-4 px-4 font-medium hover:border-turmeric ${isActive ? 'border-turmeric' : 'border-transparent'}`}>
                  {n.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <Button size="sm" onClick={openCart} aria-label={`Cart ${n} ${n === 1 ? 'item' : 'items'}, open`} className="px-3 sm:px-4">
          Cart{' '}
          <span className="min-w-6 bg-white px-1.5 text-center text-kokum tabular-nums">{n}</span>
        </Button>
        <Button variant="outline" size="icon" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="mobile-nav" aria-label="Pages" className="md:hidden">
          {open ? <XIcon /> : <MenuIcon />}
        </Button>
      </div>
      <nav id="mobile-nav" aria-label="Main, mobile" hidden={!open} className="border-t border-turmeric/30 md:hidden">
        <ul className="wrap pb-3">
          {NAV.map((n) => (
            <li key={n.to} className="border-b border-turmeric/20 last:border-0">
              <NavLink to={n.to} onClick={() => setOpen(false)} className="display block py-3.5 text-2xl aria-[current=page]:text-turmeric">
                {n.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}

function Footer() {
  return (
    <footer className="on-dark bg-night text-ivory">
      <Motif className="wrap pt-12" />
      <div className="wrap grid gap-10 py-12 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p lang="hi" className="display text-5xl text-turmeric">
            {BRAND.devanagari}
          </p>
          <p className="mt-4 max-w-sm">Seven regional masalas, ground for one kitchen in Mumbai. Open every day, 12 noon to 11 pm.</p>
        </div>
        <ul className="space-y-1">
          {NAV.map((n) => (
            <li key={n.to}>
              <Link to={n.to} className="inline-block py-1.5 hover:underline">
                {n.label}
              </Link>
            </li>
          ))}
        </ul>
        <div>
          <p className="font-semibold">Run a restaurant?</p>
          <p className="mt-1.5">
            See where the orders land on the{' '}
            <Link to="/kitchen" className="link text-turmeric">
              kitchen screen demo
            </Link>
            .
          </p>
        </div>
      </div>
      <p className="wrap border-t border-turmeric/25 py-5 text-sm text-petal">
        The restaurant, its people, address and prices are invented. Orders and bookings stay in your browser. The food photos are free stock pictures, not our kitchen’s:{' '}
        <Link to="/about#photo-credits" className="link">
          see who took them
        </Link>
        .
      </p>
    </footer>
  );
}
