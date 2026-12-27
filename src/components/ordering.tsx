// What every "Add" button uses. The options dialog, cart and toast (and Motion with them) are a separate
// file, fetched on the visitor's first interaction so the first paint never waits for them.
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ComponentType, type ReactNode } from 'react';
import { useLocation } from 'react-router';
import { Button } from '@/components/ui/button';
import type { Dish } from '../data/site';
import { defaultSpice, dish, hasOptions, makeLine, rupees, type CartLine } from '../lib/order';
import { addLine } from '../lib/store';
import { warmPages } from '../pages/registry';
import { DishImage, Heat, VegMark } from './bits';
import type { OverlaysProps } from './Overlays';

interface Ordering {
  add: (d: Dish) => void;
  openCart: () => void;
}
const Context = createContext<Ordering | null>(null);
export const useOrdering = () => useContext(Context)!;

export function OrderingProvider({ children }: { children: ReactNode }) {
  const [Overlays, setOverlays] = useState<ComponentType<OverlaysProps> | null>(null);
  const [choosing, setChoosing] = useState<Dish | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState<{ text: string; at: number } | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const { pathname } = useLocation();

  const load = useCallback(() => {
    import('./Overlays').then((m) => setOverlays(() => m.Overlays));
  }, []);

  useEffect(() => {
    const signs = ['pointerdown', 'pointermove', 'keydown', 'scroll', 'touchstart'] as const;
    const wake = () => {
      signs.forEach((s) => window.removeEventListener(s, wake));
      load();
      warmPages();
    };
    signs.forEach((s) => window.addEventListener(s, wake, { passive: true }));
    return () => signs.forEach((s) => window.removeEventListener(s, wake));
  }, [load]);

  const put = useCallback((line: CartLine) => {
    addLine(line);
    setToast({ text: `${line.qty > 1 ? `${line.qty} × ` : ''}${dish(line.dishId).name} added`, at: Date.now() });
  }, []);
  const remember = () => {
    opener.current = document.activeElement as HTMLElement | null;
  };
  const add = useCallback(
    (d: Dish) => {
      load();
      remember();
      if (hasOptions(d)) setChoosing(d);
      else put(makeLine({ dishId: d.id, half: false, spice: defaultSpice(d), addons: [], note: '', qty: 1 }));
    },
    [load, put],
  );
  const openCart = useCallback(() => {
    load();
    remember();
    setToast(null);
    setCartOpen(true);
  }, [load]);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(id);
  }, [toast]);
  useEffect(() => {
    opener.current = null; // On a new page, focus belongs to its heading.
    setCartOpen(false);
    setChoosing(null);
  }, [pathname]);

  return (
    <Context.Provider value={{ add, openCart }}>
      {children}
      <p role="status" className="sr-only">
        {toast?.text}
      </p>
      {Overlays && <Overlays choosing={choosing} setChoosing={setChoosing} cartOpen={cartOpen} setCartOpen={setCartOpen} toast={toast} put={put} openCart={openCart} opener={opener} />}
    </Context.Provider>
  );
}

/** A dish on the menu: a large picture, then what it is and what it costs. */
export function DishCard({ d, eager }: { d: Dish; eager?: boolean }) {
  const { add } = useOrdering();
  return (
    <li className="flex flex-col">
      <DishImage dish={d} eager={eager} sizes="(min-width: 80rem) 340px, (min-width: 48rem) 45vw, 92vw" className="aspect-[3/2] w-full object-cover sm:aspect-[4/3]" />
      <div className="mt-4 flex items-start justify-between gap-3">
        <h3 className="display text-2xl">{d.name}</h3>
        <span className="mt-0.5 shrink-0 text-lg font-bold tabular-nums">{rupees(d.price)}</span>
      </div>
      <p className="mt-2 leading-snug">{d.description}</p>
      <div className="mt-auto flex items-center justify-between gap-3 pt-4">
        <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <VegMark veg={d.veg} />
          <Heat level={d.spice} />
          {d.half !== undefined && <span className="text-sm text-kokum-soft">Half {rupees(d.half)}</span>}
        </span>
        <Button size="sm" onClick={() => add(d)} aria-label={`Add ${d.name}`} className="px-6">
          Add
        </Button>
      </div>
    </li>
  );
}
