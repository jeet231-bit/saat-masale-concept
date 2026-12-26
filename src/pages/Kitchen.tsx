import { useEffect } from 'react';
import { count, describe, dish, stageOf, type Order } from '../lib/order';
import { advance, ensureBoard, resetBoard, useNow, useReady, useStore } from '../lib/store';

const COLUMNS = ['New', 'On the stove', 'Ready or on the way'];

export function Kitchen() {
  const ready = useReady();
  useEffect(ensureBoard, []);
  return (
    <div className="on-dark min-h-[80vh] bg-kokum text-white">
      <div className="px-5 py-8 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
          <div>
            <h1 tabIndex={-1} className="display text-4xl lg:text-5xl">
              Kitchen screen
            </h1>
            <p className="mt-2 max-w-2xl text-petal">The restaurant’s side of the demo. Place an order in another tab and it lands here. Move a ticket along and the customer’s tracker follows.</p>
          </div>
          <button type="button" onClick={resetBoard} className="btn btn-line">
            Reset the board
          </button>
        </div>
        {ready ? <Board /> : <p className="mt-10">Opening the board…</p>}
      </div>
    </div>
  );
}

function Board() {
  const { orders } = useStore();
  const now = useNow();
  const staged = orders.map((o) => ({ o, stage: stageOf(o, now) }));
  const done = staged.filter((s) => s.stage === 3);
  return (
    <>
      <p role="status" className="sr-only">
        {staged.filter((s) => s.stage === 0).length} new orders
      </p>
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-3">
        {COLUMNS.map((title, stage) => {
          const list = staged.filter((s) => s.stage === stage).sort((a, b) => a.o.placedAt - b.o.placedAt);
          return (
            <section key={title} aria-label={title} className="bg-kokum-deep p-3 lg:min-h-[28rem]">
              <h2 className="flex items-center justify-between px-1 pt-1 pb-3 text-xl font-bold">
                {title}
                <span className="min-w-8 bg-turmeric px-2 text-center text-kokum tabular-nums">{list.length}</span>
              </h2>
              <ul className="space-y-3">
                {list.map(({ o }) => (
                  <Ticket key={o.id} o={o} stage={stage} now={now} />
                ))}
              </ul>
              {!list.length && <p className="px-1 pb-2 text-petal">{stage === 0 ? 'No new tickets. Someone wipe down the pass.' : 'Nothing here right now.'}</p>}
            </section>
          );
        })}
      </div>
      <p className="mt-6 text-petal">{done.length ? `Finished: ${done.map(({ o }) => `${o.id} (${o.name})`).join(', ')}` : 'No finished orders yet.'}</p>
    </>
  );
}

function Ticket({ o, stage, now }: { o: Order; stage: number; now: number }) {
  const minutes = Math.max(0, Math.floor((now - o.placedAt) / 60000));
  const action = ['Start cooking', o.mode === 'delivery' ? 'Send it out' : 'Mark as ready', o.mode === 'delivery' ? 'Mark as delivered' : 'Mark as collected'][stage];
  const late = stage < 2 && minutes >= 20;
  return (
    <li className="bg-steel-light text-kokum">
      <div className={`flex items-center justify-between gap-3 px-4 py-2 font-bold ${late ? 'bg-chilli text-white' : stage === 0 ? 'bg-turmeric' : 'bg-steel-line'}`}>
        <span>{o.id}</span>
        <span className="tabular-nums">{minutes < 1 ? 'Just now' : `${minutes} min`}</span>
      </div>
      <div className="p-4">
        <p className="flex flex-wrap justify-between gap-x-4">
          <span className="font-semibold">
            {o.name}, {o.mode === 'delivery' ? `delivery to ${o.area}` : 'pickup'}
          </span>
          <span>{o.channel === 'whatsapp' ? 'WhatsApp' : 'Website'}</span>
        </p>
        {o.slot !== 'As soon as possible' && <p className="font-semibold text-chilli-dark">For {o.slot.toLowerCase()}</p>}
        <ul className="my-3 divide-y divide-steel-line border-y border-steel-line">
          {o.lines.map((l) => (
            <li key={l.key} className="grid grid-cols-[1.75rem_1fr] py-2">
              <span className="text-lg leading-tight font-bold tabular-nums">{l.qty}</span>
              <span>
                <span className="block text-lg leading-tight font-bold">{dish(l.dishId).name}</span>
                {describe(l)}
                {l.note && <span className="mt-1 block bg-turmeric px-2 py-0.5 font-medium">{l.note}</span>}
              </span>
            </li>
          ))}
        </ul>
        <div className="flex items-center justify-between gap-3">
          <span>
            {count(o.lines)} {count(o.lines) === 1 ? 'item' : 'items'}
          </span>
          <button type="button" onClick={() => advance(o.id)} aria-label={`${action}, ${o.id}`} className="min-h-11 bg-leaf px-4 font-semibold text-white hover:bg-kokum">
            {action}
          </button>
        </div>
      </div>
    </li>
  );
}
