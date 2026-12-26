// The options sheet, the cart drawer, and the hook every "Add" button uses.
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router';
import { ADDONS, RULES, SPICE_LEVELS, type AddonId, type Dish } from '../data/site';
import { count, defaultSpice, describe, dish, hasOptions, makeLine, rupees, totals, unitPrice, type CartLine, type Mode } from '../lib/order';
import { addLine, setQty, useStore } from '../lib/store';
import { Bill, CloseButton, Dialog, DishImage, Heat, Stepper, VegMark } from './bits';

interface Ordering {
  add: (d: Dish) => void;
  openCart: () => void;
}
const Context = createContext<Ordering | null>(null);
export const useOrdering = () => useContext(Context)!;

export function OrderingProvider({ children }: { children: ReactNode }) {
  const [choosing, setChoosing] = useState<Dish | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState<{ text: string; at: number } | null>(null);
  const { pathname } = useLocation();

  const put = useCallback((line: CartLine) => {
    addLine(line);
    setToast({ text: `${line.qty > 1 ? `${line.qty} × ` : ''}${dish(line.dishId).name} added`, at: Date.now() });
  }, []);

  const add = useCallback(
    (d: Dish) => {
      if (hasOptions(d)) setChoosing(d);
      else put(makeLine({ dishId: d.id, half: false, spice: defaultSpice(d), addons: [], note: '', qty: 1 }));
    },
    [put],
  );
  const openCart = useCallback(() => {
    setToast(null);
    setCartOpen(true);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(id);
  }, [toast]);
  useEffect(() => {
    setCartOpen(false);
    setChoosing(null);
  }, [pathname]);

  return (
    <Context.Provider value={{ add, openCart }}>
      {children}
      <Dialog open={!!choosing} onClose={() => setChoosing(null)} kind="sheet" label={choosing ? `Options for ${choosing.name}` : 'Options'}>
        {choosing && (
          <Options
            d={choosing}
            onClose={() => setChoosing(null)}
            onAdd={(line) => {
              put(line);
              setChoosing(null);
            }}
          />
        )}
      </Dialog>
      <Dialog open={cartOpen} onClose={() => setCartOpen(false)} kind="drawer" label="Your order">
        <Cart onClose={() => setCartOpen(false)} />
      </Dialog>
      <div role="status" className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center">
        {toast && (
          <div key={toast.at} className="toast on-dark pointer-events-auto flex w-full items-center justify-between gap-4 bg-kokum py-2 pr-2 pl-5 text-white sm:mb-6 sm:w-auto">
            <span>{toast.text}</span>
            <button type="button" onClick={openCart} className="min-h-11 shrink-0 bg-turmeric px-4 font-semibold text-kokum hover:bg-white">
              View cart
            </button>
          </div>
        )}
      </div>
    </Context.Provider>
  );
}

/** How a chosen spice level compares with the way we cook the dish, from two steps milder to two steps hotter. */
const HEAT_NOTE = ['Far less chilli', 'Less chilli', 'As we cook it', 'More chilli', 'Far more chilli'];

function Options({ d, onClose, onAdd }: { d: Dish; onClose: () => void; onAdd: (line: CartLine) => void }) {
  const [half, setHalf] = useState(false);
  const [spice, setSpice] = useState(defaultSpice(d));
  const [addons, setAddons] = useState<AddonId[]>([]);
  const [note, setNote] = useState('');
  const [qty, setQuantity] = useState(1);
  const line = makeLine({ dishId: d.id, half, spice, addons, note, qty });

  return (
    <form
      className="relative flex max-h-[92dvh] flex-col md:max-h-[88dvh]"
      onSubmit={(e) => {
        e.preventDefault();
        onAdd(line);
      }}
    >
      <div className="grid min-h-0 flex-1 overflow-y-auto md:grid-cols-[19rem_1fr]">
        <div className="relative flex items-center gap-4 bg-turmeric p-5 pr-16 md:block md:p-7">
          <DishImage dish={d} sizes="(min-width: 48rem) 250px, 110px" className="size-28 shrink-0 md:size-auto" eager />
          <div>
            <h2 className="display text-2xl md:mt-5 md:text-3xl">{d.name}</h2>
            <p className="mt-2 hidden leading-snug md:block">{d.description}</p>
            <p className="mt-2 text-sm md:mt-4">{d.contains.length ? `Contains ${d.contains.join(', ').toLowerCase()}` : 'No listed allergens'}</p>
          </div>
        </div>
        <div className="relative space-y-6 p-5 md:p-7 md:pr-20">
          {d.half !== undefined && (
            <fieldset>
              <legend className="mb-2 font-semibold">Portion</legend>
              <div className="grid grid-cols-2 gap-2">
                {([[false, 'Full, for two', d.price], [true, 'Half, for one', d.half]] as const).map(([value, label, price]) => (
                  <label key={label} className="choice">
                    <input type="radio" name="portion" checked={half === value} onChange={() => setHalf(value)} />
                    <span>{label}</span>
                    <span className="font-semibold tabular-nums">{rupees(price)}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}
          {spice !== null && (
            <fieldset>
              <legend className="mb-2 font-semibold">Spice level</legend>
              <div className="grid grid-cols-3 gap-2">
                {SPICE_LEVELS.map((label, i) => (
                  <label key={label} className="choice flex-col !items-start !gap-0.5">
                    <input type="radio" name="spice" checked={spice === i} onChange={() => setSpice(i as 0 | 1 | 2)} />
                    <span className="font-medium">{label}</span>
                    <span className="text-sm leading-tight">{HEAT_NOTE[i - defaultSpice(d)! + 2]}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}
          {d.addons.length > 0 && (
            <fieldset>
              <legend className="mb-2 font-semibold">Add to it</legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {d.addons.map((a) => (
                  <label key={a} className="choice">
                    <input type="checkbox" checked={addons.includes(a)} onChange={() => setAddons((l) => (l.includes(a) ? l.filter((x) => x !== a) : [...l, a]))} />
                    <span>{ADDONS[a].name}</span>
                    <span className="shrink-0 font-semibold tabular-nums">+ {rupees(ADDONS[a].price)}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}
          <div>
            <label htmlFor="note" className="mb-2 block font-semibold">
              Note for the kitchen <span className="font-normal">(optional)</span>
            </label>
            <input id="note" className="field" maxLength={80} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Pack the rassa separately" />
          </div>
        </div>
      </div>
      <CloseButton onClick={onClose} className="absolute top-3 right-3 md:top-4 md:right-4" />
      <div className="flex items-center gap-3 border-t-2 border-kokum bg-steel-light p-4 md:px-7">
        <Stepper value={qty} onChange={setQuantity} label={d.name} />
        <button className="btn btn-order flex-1">
          Add to cart <span className="tabular-nums">{rupees(unitPrice(line) * qty)}</span>
        </button>
      </div>
    </form>
  );
}

export function billRows(lines: CartLine[], mode: Mode): [string, string][] {
  const t = totals(lines, mode);
  const rows: [string, string][] = [['Dishes', rupees(t.items)], ['Packing', rupees(t.packing)], ['GST, 5%', rupees(t.gst)]];
  if (mode === 'delivery') rows.push(['Delivery', t.delivery ? rupees(t.delivery) : 'Free']);
  return rows;
}

export function CartLines({ lines }: { lines: CartLine[] }) {
  return (
    <ul className="divide-y divide-steel-line">
      {lines.map((l) => {
        const d = dish(l.dishId);
        return (
          <li key={l.key} className="py-4">
            <div className="flex items-start justify-between gap-3">
              <p className="flex items-start gap-2 font-semibold">
                <span className="mt-0.5 flex">
                  <VegMark veg={d.veg} />
                </span>
                {d.name}
              </p>
              <span className="font-semibold tabular-nums">{rupees(unitPrice(l) * l.qty)}</span>
            </div>
            <div className="mt-2 flex items-end justify-between gap-3">
              <p className="text-sm leading-snug text-kokum-soft">
                {describe(l)}
                {l.note && <span className="block">“{l.note}”</span>}
              </p>
              <Stepper value={l.qty} min={0} onChange={(n) => setQty(l.key, n)} label={d.name} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function Cart({ onClose }: { onClose: () => void }) {
  const { cart } = useStore();
  const t = totals(cart, 'delivery');
  const short = RULES.freeDeliveryFrom - t.items;
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between bg-turmeric py-3 pr-3 pl-5">
        <h2 className="display text-2xl">Your order{cart.length > 0 && `, ${count(cart)}`}</h2>
        <CloseButton onClick={onClose} />
      </div>
      {cart.length === 0 ? (
        <div className="p-6">
          <p className="text-lg">All seven bowls are empty. Start with a region, or with whatever sounds hottest.</p>
          <Link to="/menu" onClick={onClose} className="btn btn-order mt-5">
            See the menu
          </Link>
        </div>
      ) : (
        <>
          <div className="min-h-0 flex-1 overflow-y-auto px-5">
            <CartLines lines={cart} />
          </div>
          <div className="border-t-2 border-kokum bg-steel-light p-5">
            <p className="mb-3 text-sm">{short > 0 ? `Add ${rupees(short)} more for free delivery. Pickup has no delivery fee.` : 'You have free delivery.'}</p>
            <Bill rows={billRows(cart, 'delivery')} total={rupees(t.total)} />
            <Link to="/checkout" className="btn btn-order mt-4 w-full">
              Go to checkout
            </Link>
          </div>
        </>
      )}
    </div>
  );
}

/** One ruled line of the menu card. */
export function MenuRow({ d, level = 3 }: { d: Dish; level?: 3 | 4 }) {
  const { add } = useOrdering();
  const Heading = `h${level}` as 'h3' | 'h4';
  return (
    <li className="grid grid-cols-[5.5rem_1fr] gap-x-4 border-t border-steel-line py-5 sm:grid-cols-[7.5rem_1fr]">
      <DishImage dish={d} sizes="(min-width: 40rem) 120px, 88px" className="w-full self-start" />
      <div>
        <div className="flex items-start justify-between gap-3">
          <Heading className="text-lg leading-tight font-bold">{d.name}</Heading>
          <span className="shrink-0 text-lg leading-tight font-bold tabular-nums">{rupees(d.price)}</span>
        </div>
        <p className="mt-1.5 leading-snug">{d.description}</p>
        <div className="mt-3 flex items-center justify-between gap-3">
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <VegMark veg={d.veg} />
            <Heat level={d.spice} />
            {d.half !== undefined && <span className="text-sm text-kokum-soft">Half {rupees(d.half)}</span>}
          </span>
          <button type="button" onClick={() => add(d)} aria-label={`Add ${d.name}`} className="min-h-11 shrink-0 bg-kokum px-5 font-semibold text-white transition-colors hover:bg-chilli">
            Add
          </button>
        </div>
      </div>
    </li>
  );
}
