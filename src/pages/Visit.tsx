import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { BRAND, DELIVERY_AREAS, RULES, VISIT } from '../data/site';
import { rupees } from '../lib/order';

export function Visit() {
  return (
    <>
      <div className="plaster on-dark text-ivory">
        <div className="wrap grid gap-10 py-12 lg:grid-cols-[1.2fr_1fr] lg:py-20">
          <div>
            <h1 tabIndex={-1} className="display text-5xl lg:text-7xl">
              Find us, or have us find you
            </h1>
            <p className="mt-6 max-w-lg border-l-4 border-turmeric bg-night/60 p-4 text-lg">These details are fictional. {BRAND.name} is a concept, so there is no door to knock on.</p>
          </div>
          <dl className="self-end text-lg lg:text-xl">
            {VISIT.hours.map((h) => (
              <div key={h.days} className="flex justify-between gap-6 border-t border-turmeric/30 py-4 last:border-b">
                <dt>{h.days}</dt>
                <dd className="text-right font-bold">{h.time}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <div className="wrap grid gap-12 py-14 md:grid-cols-2 lg:gap-20 lg:py-20">
        <section>
          <h2 className="display text-3xl">Location</h2>
          <address className="mt-4 text-lg not-italic">
            {VISIT.address.map((l) => (
              <span key={l} className="block">
                {l}
              </span>
            ))}
          </address>
          <p className="mt-4 max-w-md">On a live site, this is where the map, parking notes and nearest station would go.</p>
          <Button asChild className="mt-6">
            <Link to="/reserve">Reserve a table</Link>
          </Button>
        </section>
        <section>
          <h2 className="display text-3xl">Contact</h2>
          <p className="mt-4 text-lg">
            <span className="font-bold">{VISIT.email}</span>
            <span className="block">An example address that can’t receive mail.</span>
          </p>
          <p className="mt-6 text-lg">
            Want a site like this for a real restaurant?{' '}
            <a href={BRAND.makerUrl} className="link font-semibold">
              Talk to {BRAND.maker}
            </a>
            , who built it.
          </p>
        </section>
        <section className="border-t border-line pt-8 md:col-span-2">
          <h2 className="display text-3xl">Where we deliver</h2>
          <p className="mt-4 max-w-3xl text-lg">
            {DELIVERY_AREAS.slice(0, -1).join(', ')} and {DELIVERY_AREAS.at(-1)}. Delivery is {rupees(RULES.deliveryFee)}, and free when your dishes come to {rupees(RULES.freeDeliveryFrom)} or more.
          </p>
        </section>
      </div>
    </>
  );
}
