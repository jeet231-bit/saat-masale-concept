import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { ArchPhoto, DishImage, Heat, Motif, VegMark } from '../components/bits';
import { DishCard, useOrdering } from '../components/ordering';
import { RULES, SIGNATURES, SPECIALS, type Dish } from '../data/site';
import { Dabba } from '../hero/Dabba';
import { Hero } from '../hero/Hero';
import { dish, mumbai, rupees } from '../lib/order';
import { useReady } from '../lib/store';

export function Home() {
  const ready = useReady();
  const special = SPECIALS[ready ? mumbai(Date.now()).weekday : 0];
  const [lead, ...rest] = SIGNATURES.map(dish);

  return (
    <>
      <Hero />
      <Dabba />

      <section className="below-fold wrap py-16 lg:py-24">
        <h2 className="display text-4xl lg:text-5xl">Three to start with</h2>
        <div className="mt-8 grid gap-x-12 gap-y-10 lg:grid-cols-[1.55fr_1fr]">
          <article>
            <DishImage dish={lead} sizes="(min-width: 64rem) 760px, 92vw" className="aspect-[4/3] w-full object-cover" />
            <div className="mt-5 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
              <div className="max-w-xl">
                <h3 className="display text-3xl lg:text-4xl">{lead.name}</h3>
                <Marks d={lead} />
                <p className="mt-2 text-lg leading-snug">{lead.description} The hottest thing we make, and the one people come back for.</p>
              </div>
              <AddButton d={lead} />
            </div>
          </article>
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-1">
            {rest.map((d) => (
              <article key={d.id}>
                <DishImage dish={d} sizes="(min-width: 64rem) 480px, (min-width: 40rem) 45vw, 92vw" className="aspect-[4/3] w-full object-cover lg:aspect-[16/9]" />
                <div className="mt-4 flex items-end justify-between gap-4">
                  <div>
                    <h3 className="display text-2xl">{d.name}</h3>
                    <Marks d={d} />
                  </div>
                  <AddButton d={d} />
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="below-fold">
        <div className="wrap border-t border-line py-16 lg:py-24">
          <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
            <h2 className="display text-4xl lg:text-5xl">Today’s specials</h2>
            <p className="max-w-sm text-lg leading-snug">{special.note}</p>
          </div>
          <ul className="mt-8 grid gap-x-8 gap-y-12 md:grid-cols-3">
            {special.dishes.map((id) => (
              <DishCard key={id} d={dish(id)} />
            ))}
          </ul>
        </div>
      </section>

      <section className="below-fold plaster on-dark text-ivory">
        <div className="wrap grid items-center gap-x-20 gap-y-10 py-16 md:grid-cols-[minmax(0,24rem)_1fr] lg:py-24">
          <ArchPhoto name="room" sizes="(min-width: 48rem) 380px, 80vw" alt="A dim dining room with brass lamps glowing over set tables" className="mx-auto w-4/5 max-w-sm md:w-full" />
          <div className="max-w-xl">
            <h2 className="display text-4xl lg:text-6xl">Dine with us</h2>
            <p className="mt-5 text-lg leading-snug lg:text-xl">Low lamps, brass plates and nobody hurrying you. Bring six people and you can get through every region on the menu. We have counted.</p>
            <dl className="mt-7 divide-y divide-turmeric/25 border-y border-turmeric/25 text-lg">
              {[
                ['Tables', `For one to ${RULES.maxParty} people`],
                ['Open', 'Every day, 12 noon to 11 pm'],
                ['Last table', '9:30 pm'],
              ].map(([k, v]) => (
                <div key={k} className="grid grid-cols-[7.5rem_1fr] py-3">
                  <dt className="text-petal">{k}</dt>
                  <dd className="font-semibold">{v}</dd>
                </div>
              ))}
            </dl>
            <Button asChild size="lg" variant="turmeric" className="mt-8">
              <Link to="/reserve">Reserve a table</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="below-fold wrap py-16 text-center lg:py-20">
        <Motif className="mx-auto max-w-md" />
        <h2 className="display mt-8 text-4xl lg:text-5xl">Or have it at home</h2>
        <p className="mx-auto mt-4 max-w-xl text-lg">
          We deliver from Bandra to Worli for {rupees(RULES.deliveryFee)}, free from {rupees(RULES.freeDeliveryFrom)}. Or choose a half-hour pickup slot, and the breads go on the tawa when you’re close.
        </p>
        <Button asChild size="lg" className="mt-7">
          <Link to="/menu">Order now</Link>
        </Button>
      </section>
    </>
  );
}

const Marks = ({ d }: { d: Dish }) => (
  <p className="mt-2 flex items-center gap-2.5">
    <VegMark veg={d.veg} />
    <Heat level={d.spice} />
  </p>
);

function AddButton({ d }: { d: Dish }) {
  const { add } = useOrdering();
  return (
    <Button onClick={() => add(d)}>
      Add<span className="sr-only"> {d.name}</span> <span className="tabular-nums">{rupees(d.price)}</span>
    </Button>
  );
}
