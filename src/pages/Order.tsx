import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import type { ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router';
import { Button } from '@/components/ui/button';
import { Bill } from '../components/bits';
import { billRows } from '../components/cart-parts';
import { BRAND } from '../data/site';
import { Calm } from '../lib/motion';
import { describe, dish, rupees, stageOf, stagesFor, totals, unitPrice, type Order as OrderType } from '../lib/order';
import { useNow, useReady, useStore } from '../lib/store';

export function Order() {
  const ready = useReady();
  const { orders } = useStore();
  const [params] = useSearchParams();
  const id = params.get('id');
  const order = id ? orders.find((o) => o.id === id) : undefined;

  if (ready && order)
    return (
      <Calm>
        <Tracker order={order} />
      </Calm>
    );
  return (
    <div className="wrap min-h-[60vh] py-10 lg:py-14">
      <h1 tabIndex={-1} className="display text-5xl lg:text-6xl">
        Track your order
      </h1>
      {ready ? (
        <>
          <p className="mt-6 max-w-md text-lg">{id ? `We can’t find order ${id} in this browser. Concept orders are only saved on the device that placed them.` : 'Place a concept order and you can follow it from the kitchen to the door here.'}</p>
          <Button asChild className="mt-6">
            <Link to="/menu">See the menu</Link>
          </Button>
        </>
      ) : (
        <p className="mt-6 text-lg">Looking up your order…</p>
      )}
    </div>
  );
}

const ICONS: ReactNode[] = [
  <path key="0" d="M10 5h20v30l-4-3-3 3-3-3-3 3-3-3-4 3ZM15 13h10M15 20h10" />,
  <path key="1" d="M5 20h24a12 12 0 0 1-24 0ZM29 23h8M12 14c-2-3 2-4 0-8M20 14c-2-3 2-4 0-8" />,
  <path key="2" d="M4 27h18l5-12h5M27 15l4 12M6 27V17h11v10M8 31a4 4 0 1 0 8 0 4 4 0 1 0-8 0M28 31a4 4 0 1 0 8 0 4 4 0 1 0-8 0" />,
  <path key="3" d="M6 19 20 7l14 12M10 17v17h20V17M16 26l3 3 6-7" />,
];
const PICKUP_ICON = <path d="M8 14h24l-2 21H10ZM14 14c0-11 12-11 12 0" />;

const SAYING = {
  delivery: ['The ticket is on the rail.', 'Your dishes are on the stove.', 'It’s on the road, lids taped down.', 'It’s at the door. Eat the breads first.'],
  pickup: ['The ticket is on the rail.', 'Your dishes are on the stove.', 'It’s packed and waiting at the counter.', 'Collected. Eat the breads first.'],
};

function Tracker({ order }: { order: OrderType }) {
  const stage = stageOf(order, useNow());
  const stages = stagesFor(order.mode);
  const t = totals(order.lines, order.mode);

  return (
    <>
      <section className="plaster on-dark text-ivory">
        <div className="wrap py-10 lg:py-14">
          <p className="text-lg">
            Order {order.id} for {order.name}
          </p>
          <h1 tabIndex={-1} className="display mt-1 text-5xl lg:text-7xl">
            <AnimatePresence mode="wait" initial={false}>
              <m.span key={stage} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }} className="block">
                {stages[stage]}
              </m.span>
            </AnimatePresence>
          </h1>
          <p aria-live="polite" className="mt-3 text-xl">
            <span className="sr-only">Status: {stages[stage]}. </span>
            {SAYING[order.mode][stage]}
          </p>

          <ol className="relative mt-10 grid grid-cols-4">
            <li aria-hidden="true" className="absolute top-7 right-[12.5%] left-[12.5%] h-1 bg-kokum-soft sm:top-9">
              <m.span initial={false} animate={{ scaleX: stage / 3 }} transition={{ duration: 0.9 }} className="block h-full origin-left bg-turmeric" />
            </li>
            {stages.map((s, i) => (
              <li key={s} aria-current={i === stage ? 'step' : undefined} className="relative flex flex-col items-center gap-3 px-1 text-center">
                <span className={`grid size-15 place-items-center rounded-full border-2 transition-colors duration-700 sm:size-19 ${i < stage ? 'border-turmeric bg-turmeric text-night' : i === stage ? 'border-chilli bg-chilli text-white' : 'border-kokum-soft bg-night text-petal'}`}>
                  <svg viewBox="0 0 40 40" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className={`size-8 sm:size-10 ${i === stage && i < 3 ? 'simmer' : ''}`}>
                    {i === 2 && order.mode === 'pickup' ? PICKUP_ICON : ICONS[i]}
                  </svg>
                </span>
                <span className={`text-sm leading-tight sm:text-lg ${i === stage ? 'font-bold' : 'font-medium'}`}>
                  {s}
                  <span className="sr-only">{i < stage ? ', done' : i > stage ? ', not yet' : ''}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <div className="wrap grid gap-12 py-12 lg:grid-cols-[1fr_25rem] lg:gap-16 lg:py-16">
        <div>
          <h2 className="display text-3xl">{BRAND.conceptDone}</h2>
          <p className="mt-3 max-w-xl text-lg">Nobody is cooking, sadly. The tracker runs on a fast clock so you can see every stage in under a minute.</p>
          <div className="on-dark mt-8 max-w-xl bg-night p-6 text-ivory">
            <h2 className="text-xl font-bold">Now see it from the kitchen</h2>
            <p className="mt-2">Open the kitchen screen in a second tab and move this order along yourself. This page follows.</p>
            <Button asChild variant="turmeric" className="mt-5">
              <a href="/kitchen" target="_blank" rel="noreferrer">
              Open the kitchen screen
              <span className="sr-only"> in a new tab</span>
            </a>
            </Button>
          </div>
          <Link to="/menu" className="link mt-8 inline-block font-semibold">
            Order something else
          </Link>
        </div>
        <section aria-label="Receipt" className="self-start border border-line p-5 sm:p-7">
          <h2 className="display text-2xl">What you ordered</h2>
          <ul className="my-4 divide-y divide-line border-y border-line">
            {order.lines.map((l) => (
              <li key={l.key} className="flex justify-between gap-4 py-3">
                <span>
                  <span className="font-semibold">
                    {l.qty} × {dish(l.dishId).name}
                  </span>
                  <span className="block text-sm text-kokum-soft">
                    {describe(l)}
                    {l.note && <span className="block">“{l.note}”</span>}
                  </span>
                </span>
                <span className="tabular-nums">{rupees(unitPrice(l) * l.qty)}</span>
              </li>
            ))}
          </ul>
          <Bill rows={billRows(order.lines, order.mode)} total={rupees(t.total)} />
          <p className="mt-4 border-t border-line pt-4 text-sm">
            {order.mode === 'delivery' ? `Delivery to ${[order.address, order.area].filter(Boolean).join(', ')}` : 'Pickup from the counter'}. {order.slot}.
          </p>
        </section>
      </div>
    </>
  );
}
