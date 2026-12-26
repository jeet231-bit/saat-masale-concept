import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { DishImage, Heat, VegMark } from '../components/bits';
import { MenuRow, useOrdering } from '../components/ordering';
import { REGIONS, RULES, SIGNATURES, SPECIALS } from '../data/site';
import { Hero } from '../hero/Hero';
import { dish, mumbai, rupees } from '../lib/order';
import { useReady } from '../lib/store';

export function Home() {
  const ready = useReady();
  const special = SPECIALS[ready ? mumbai(Date.now()).weekday : 0];
  const { add } = useOrdering();
  const [lead, ...rest] = SIGNATURES.map(dish);

  return (
    <>
      <Hero />

      <section className="below-fold wrap grid gap-x-16 gap-y-6 py-16 lg:grid-cols-[1fr_1.7fr] lg:py-24">
        <div>
          <h2 className="display text-4xl lg:text-5xl">Today’s specials</h2>
          <p className="mt-4 max-w-sm text-lg">{special.note}</p>
        </div>
        <ul className="border-b border-steel-line">
          {special.dishes.map((id) => (
            <MenuRow key={id} d={dish(id)} />
          ))}
        </ul>
      </section>

      <section className="below-fold bg-steel-light">
        <div className="wrap py-16 lg:py-24">
          <h2 className="display text-4xl lg:text-5xl">Three to start with</h2>
          <div className="mt-8 grid gap-10 lg:grid-cols-[1.45fr_1fr] lg:gap-14">
            <article className="grid items-center gap-6 bg-chilli p-6 text-white sm:grid-cols-[1.1fr_1fr] sm:p-9">
              <DishImage dish={lead} sizes="(min-width: 64rem) 380px, (min-width: 40rem) 45vw, 85vw" className="w-full" />
              <div className="on-dark">
                <h3 className="display text-4xl">{lead.name}</h3>
                <p className="mt-3 text-lg leading-snug">{lead.description} This is the hottest thing we make, and the one people come back for.</p>
                <Button variant="turmeric" onClick={() => add(lead)} className="mt-6">
                  Add<span className="sr-only"> {lead.name}</span> <span className="tabular-nums">{rupees(lead.price)}</span>
                </Button>
              </div>
            </article>
            <div className="grid content-between gap-10">
              {rest.map((d) => (
                <article key={d.id} className="grid grid-cols-[8.5rem_1fr] items-center gap-5 sm:grid-cols-[11rem_1fr]">
                  <DishImage dish={d} sizes="176px" className="w-full" />
                  <div>
                    <h3 className="display text-2xl">{d.name}</h3>
                    <p className="mt-1.5 flex items-center gap-2.5">
                      <VegMark veg={d.veg} />
                      <Heat level={d.spice} />
                    </p>
                    <p className="mt-2 leading-snug">{d.description}</p>
                    <button type="button" onClick={() => add(d)} className="link mt-1 min-h-11 font-semibold text-chilli-dark">
                      Add<span className="sr-only"> {d.name}</span>, {rupees(d.price)}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="below-fold on-dark bg-kokum text-white">
        <div className="wrap py-16 lg:py-24">
          <h2 className="display max-w-3xl text-4xl lg:text-6xl">What’s in the tin</h2>
          <p className="mt-4 max-w-xl text-lg">Every Indian kitchen has a round steel tin with seven bowls in it. Ours holds seven whole regions.</p>
          <ul className="mt-10">
            {REGIONS.map((r) => (
              <li key={r.id} className="border-t border-kokum-soft last:border-b">
                <Link to={`/menu#${r.id}`} className="group grid grid-cols-[2.75rem_1fr] items-center gap-x-4 py-4 transition-colors hover:bg-turmeric hover:text-kokum md:grid-cols-[2.75rem_16rem_15rem_1fr] md:px-3">
                  <span aria-hidden="true" className="size-11 rounded-full border-4 border-steel-line md:row-auto" style={{ background: r.colour }} />
                  <span className="display text-3xl">{r.name}</span>
                  <span className="col-start-2 font-semibold md:col-start-auto">{r.masala}</span>
                  <span className="col-start-2 text-petal group-hover:text-kokum md:col-start-auto">{r.ingredients}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="below-fold wrap grid gap-12 py-16 lg:grid-cols-[1.5fr_1fr] lg:gap-20 lg:py-24">
        <div>
          <h2 className="display text-4xl lg:text-5xl">Eat it here, or there</h2>
          <dl className="mt-7 divide-y divide-steel-line border-y border-steel-line text-lg">
            {[
              ['Delivery', `Bandra to Worli, ${rupees(RULES.deliveryFee)}. Free from ${rupees(RULES.freeDeliveryFrom)}.`],
              ['Pickup', 'Choose a half-hour slot. Breads go on the tawa when you’re close.'],
              ['Dine in', 'Lunch and dinner, for one to ten people. Last table at 9:30 pm.'],
            ].map(([k, v]) => (
              <div key={k} className="grid gap-1 py-4 sm:grid-cols-[9rem_1fr]">
                <dt className="font-bold">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <Button asChild size="lg" className="mt-7">
            <Link to="/menu">Order now</Link>
          </Button>
        </div>
        <div className="self-end bg-turmeric p-7 lg:p-9">
          <h2 className="display text-3xl">Bring people. Order all seven.</h2>
          <p className="mt-3 text-lg">A table of six can get through every region on the menu. We have counted.</p>
          <Button asChild variant="outline" className="mt-6">
            <Link to="/reserve">Reserve a table</Link>
          </Button>
        </div>
      </section>
    </>
  );
}
