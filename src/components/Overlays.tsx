// The options dialog, the cart and the "added" toast. Loaded on demand by ordering.tsx.
import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import { useState, type RefObject } from 'react';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Field, FieldLabel, FieldLegend, FieldSet } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Sheet, SheetContent, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { ADDONS, RULES, SPICE_LEVELS, type AddonId, type Dish } from '../data/site';
import { count, defaultSpice, makeLine, rupees, totals, unitPrice, type CartLine } from '../lib/order';
import { Calm } from '../lib/motion';
import { useStore } from '../lib/store';
import { Bill, DishImage, Stepper } from './bits';
import { Amount, billRows, CartLines, Tile } from './cart-parts';

export interface OverlaysProps {
  choosing: Dish | null;
  setChoosing: (d: Dish | null) => void;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  toast: { text: string; at: number } | null;
  put: (line: CartLine) => void;
  openCart: () => void;
  opener: RefObject<HTMLElement | null>;
}

export function Overlays({ choosing, setChoosing, cartOpen, setCartOpen, toast, put, openCart, opener }: OverlaysProps) {
  // Keep the last dish on screen while the dialog slides away.
  const [shown, setShown] = useState(choosing);
  if (choosing && choosing !== shown) setShown(choosing);
  const returnFocus = (e: Event) => {
    e.preventDefault();
    opener.current?.focus({ preventScroll: true });
  };

  return (
    <Calm>
      <Dialog open={!!choosing} onOpenChange={(open) => !open && setChoosing(null)}>
        <DialogContent onCloseAutoFocus={returnFocus}>
          {shown && (
            <Options
              d={shown}
              onAdd={(line) => {
                put(line);
                setChoosing(null);
              }}
            />
          )}
        </DialogContent>
      </Dialog>

      <Sheet open={cartOpen} onOpenChange={setCartOpen}>
        <SheetContent aria-describedby={undefined} onCloseAutoFocus={returnFocus}>
          <Cart onLeave={() => setCartOpen(false)} />
        </SheetContent>
      </Sheet>

      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center">
        <AnimatePresence>
          {toast && (
            <m.div key="toast" initial={{ y: '100%', opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: '50%', opacity: 0 }} className="on-dark pointer-events-auto flex w-full items-center justify-between gap-4 bg-kokum py-2 pr-2 pl-5 text-white sm:mb-6 sm:w-auto">
              <span aria-hidden="true">{toast.text}</span>
              <Button variant="turmeric" size="sm" onClick={openCart}>
                View cart
              </Button>
            </m.div>
          )}
        </AnimatePresence>
      </div>
    </Calm>
  );
}

/** How a chosen spice level compares with the way we cook the dish, from two steps milder to two steps hotter. */
const HEAT_NOTE = ['Far less chilli', 'Less chilli', 'As we cook it', 'More chilli', 'Far more chilli'];

function Options({ d, onAdd }: { d: Dish; onAdd: (line: CartLine) => void }) {
  const [half, setHalf] = useState(false);
  const [spice, setSpice] = useState(defaultSpice(d));
  const [addons, setAddons] = useState<AddonId[]>([]);
  const [note, setNote] = useState('');
  const [qty, setQuantity] = useState(1);
  const line = makeLine({ dishId: d.id, half, spice, addons, note, qty });

  return (
    <form
      className="flex min-h-0 flex-1 flex-col"
      onSubmit={(e) => {
        e.preventDefault();
        onAdd(line);
      }}
    >
      <div className="grid min-h-0 flex-1 overflow-y-auto overscroll-contain md:grid-cols-[19rem_1fr]">
        <div className="flex items-center gap-4 bg-turmeric p-5 pr-16 md:block md:p-7">
          <DishImage dish={d} sizes="(min-width: 48rem) 250px, 110px" className="size-28 shrink-0 md:size-auto" eager />
          <div>
            <DialogTitle className="md:mt-5">{d.name}</DialogTitle>
            <DialogDescription className="mt-2 text-sm leading-snug md:text-base">{d.description}</DialogDescription>
            <p className="mt-2 text-sm md:mt-4">{d.contains.length ? `Contains ${d.contains.join(', ').toLowerCase()}` : 'No listed allergens'}</p>
          </div>
        </div>
        <div className="space-y-6 p-5 md:p-7 md:pr-20">
          {d.half !== undefined && (
            <FieldSet>
              <FieldLegend>Portion</FieldLegend>
              <RadioGroup aria-label="Portion" value={half ? 'half' : 'full'} onValueChange={(v) => setHalf(v === 'half')} className="sm:grid-cols-2">
                {([['full', 'Full, for two', d.price], ['half', 'Half, for one', d.half]] as const).map(([value, label, price]) => (
                  <Tile key={value} htmlFor={`portion-${value}`}>
                    <RadioGroupItem id={`portion-${value}`} value={value} />
                    <span className="mr-auto">{label}</span>
                    <span className="font-semibold tabular-nums">{rupees(price)}</span>
                  </Tile>
                ))}
              </RadioGroup>
            </FieldSet>
          )}
          {spice !== null && (
            <FieldSet>
              <FieldLegend>Spice level</FieldLegend>
              <RadioGroup aria-label="Spice level" value={String(spice)} onValueChange={(v) => setSpice(Number(v) as 0 | 1 | 2)} className="grid-cols-3">
                {SPICE_LEVELS.map((label, i) => (
                  <Tile key={label} htmlFor={`spice-${i}`} className="!flex-wrap content-start !gap-x-2 !gap-y-1 !px-2.5 py-2.5">
                    <RadioGroupItem id={`spice-${i}`} value={String(i)} />
                    <span className="w-full font-semibold sm:w-auto">{label}</span>
                    <span className="w-full text-sm leading-tight">{HEAT_NOTE[i - defaultSpice(d)! + 2]}</span>
                  </Tile>
                ))}
              </RadioGroup>
            </FieldSet>
          )}
          {d.addons.length > 0 && (
            <FieldSet>
              <FieldLegend>Add to it</FieldLegend>
              <div className="grid gap-2 sm:grid-cols-2">
                {d.addons.map((a) => (
                  <Tile key={a} htmlFor={`addon-${a}`}>
                    <Checkbox id={`addon-${a}`} checked={addons.includes(a)} onCheckedChange={(on) => setAddons((l) => (on ? [...l, a] : l.filter((x) => x !== a)))} />
                    <span className="mr-auto">{ADDONS[a].name}</span>
                    <span className="shrink-0 font-semibold tabular-nums">+ {rupees(ADDONS[a].price)}</span>
                  </Tile>
                ))}
              </div>
            </FieldSet>
          )}
          <Field>
            <FieldLabel htmlFor="note">
              Note for the kitchen <span className="font-normal">(optional)</span>
            </FieldLabel>
            <Input id="note" maxLength={80} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Pack the rassa separately" />
          </Field>
        </div>
      </div>
      <div className="flex items-center gap-3 border-t-2 border-kokum bg-steel-light p-4 md:px-7">
        <Stepper value={qty} onChange={setQuantity} label={d.name} />
        <Button type="submit" className="flex-1">
          Add to cart <Amount value={unitPrice(line) * qty} />
        </Button>
      </div>
    </form>
  );
}

function Cart({ onLeave }: { onLeave: () => void }) {
  const { cart } = useStore();
  const t = totals(cart, 'delivery');
  const short = RULES.freeDeliveryFrom - t.items;
  return (
    <>
      <SheetHeader>
        <SheetTitle>Your order{cart.length > 0 && `, ${count(cart)}`}</SheetTitle>
      </SheetHeader>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5">
        <CartLines lines={cart} />
        {cart.length === 0 && (
          <div className="py-6">
            <p className="text-lg">All seven bowls are empty. Start with a region, or with whatever sounds hottest.</p>
            <Button asChild className="mt-5">
              <Link to="/menu" onClick={onLeave}>
                See the menu
              </Link>
            </Button>
          </div>
        )}
      </div>
      {cart.length > 0 && (
        <SheetFooter>
          <p className="mb-3 text-sm">{short > 0 ? `Add ${rupees(short)} more for free delivery. Pickup has no delivery fee.` : 'You have free delivery.'}</p>
          <Bill rows={billRows(cart, 'delivery')} total={<Amount value={t.total} />} />
          <Button asChild className="mt-4 w-full">
            <Link to="/checkout" onClick={onLeave}>
              Go to checkout
            </Link>
          </Button>
        </SheetFooter>
      )}
    </>
  );
}
