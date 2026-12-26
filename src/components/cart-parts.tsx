// Pieces shared by the cart, the checkout and the options dialog.
import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import type { ReactNode } from 'react';
import Counter from '@/components/ui/counter';
import { Label } from '@/components/ui/label';
import { describe, dish, rupees, totals, unitPrice, type CartLine, type Mode } from '../lib/order';
import { setQty } from '../lib/store';
import { Stepper, VegMark } from './bits';

const INR: Intl.NumberFormatOptions = { style: 'currency', currency: 'INR', maximumFractionDigits: 0 };

/** A rupee amount whose digits roll to the new value. */
export const Amount = ({ value }: { value: number }) => (
  <Counter value={value} locale="en-IN" format={INR} fontSize="1em" duration={0.45} bounce={0} stagger={0.02} fade={0.12} motionBlur={false} intro={false} />
);

/** A radio or checkbox drawn as a tile; the whole tile is the target. */
export function Tile({ htmlFor, children, className = '' }: { htmlFor: string; children: ReactNode; className?: string }) {
  return (
    <Label htmlFor={htmlFor} className={`tile font-normal ${className}`}>
      {children}
    </Label>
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
    <ul>
      <AnimatePresence initial={false}>
        {lines.map((l) => {
          const d = dish(l.dishId);
          return (
            <m.li key={l.key} exit={{ opacity: 0, height: 0 }} className="overflow-hidden border-b border-steel-line last:border-0">
              <div className="px-0.5 py-4">
                <div className="flex items-start justify-between gap-3">
                  <p className="flex items-start gap-2 font-semibold">
                    <span className="mt-0.5 flex">
                      <VegMark veg={d.veg} />
                    </span>
                    {d.name}
                  </p>
                  <span className="font-semibold">
                    <Amount value={unitPrice(l) * l.qty} />
                  </span>
                </div>
                <div className="mt-2 flex items-end justify-between gap-3">
                  <p className="text-sm leading-snug text-kokum-soft">
                    {describe(l)}
                    {l.note && <span className="block">“{l.note}”</span>}
                  </p>
                  <Stepper value={l.qty} min={0} onChange={(n) => setQty(l.key, n)} label={d.name} />
                </div>
              </div>
            </m.li>
          );
        })}
      </AnimatePresence>
    </ul>
  );
}
