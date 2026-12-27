import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { FieldLegend, FieldSet } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Bill, FormField } from '../components/bits';
import { Amount, billRows, CartLines, Tile } from '../components/cart-parts';
import { DELIVERY_AREAS, SAMPLE_CUSTOMER } from '../data/site';
import { Calm } from '../lib/motion';
import { orderSlots, totals, whatsappMessage, type Mode } from '../lib/order';
import { placeOrder, useNow, useReady, useStore } from '../lib/store';

export function Checkout() {
  const ready = useReady();
  const { cart } = useStore();
  return (
    <div className="wrap py-10 lg:py-14">
      <h1 tabIndex={-1} className="display text-5xl lg:text-6xl">
        Checkout
      </h1>
      {!ready ? (
        <p className="mt-6 min-h-[60vh] text-lg">Fetching your cart…</p>
      ) : cart.length ? (
        <Calm>
          <CheckoutForm />
        </Calm>
      ) : (
        <div className="mt-6 min-h-[60vh]">
          <p className="max-w-md text-lg">There’s nothing in your cart yet. Add a dish and this page will do the sums.</p>
          <Button asChild className="mt-6">
            <Link to="/menu">See the menu</Link>
          </Button>
        </div>
      )}
    </div>
  );
}

function CheckoutForm() {
  const { cart } = useStore();
  const navigate = useNavigate();
  const slots = orderSlots(useNow(60000));
  const [mode, setMode] = useState<Mode>('delivery');
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [area, setArea] = useState(DELIVERY_AREAS[0]);
  const [chosen, setSlot] = useState('');
  const [errors, setErrors] = useState<{ name?: string; address?: string }>({});
  const slot = slots.includes(chosen) ? chosen : slots[0];
  const t = totals(cart, mode);

  function submit(e: FormEvent) {
    e.preventDefault();
    const found: typeof errors = {};
    if (!name.trim()) found.name = 'Add a name so the kitchen knows whose order it is.';
    if (mode === 'delivery' && !address.trim()) found.address = 'Add a flat and building, or use the sample details.';
    setErrors(found);
    const firstBad = Object.keys(found)[0];
    if (firstBad) {
      document.getElementById(firstBad)?.focus();
      return;
    }
    const id = placeOrder({ mode, channel: 'website', name: name.trim(), slot, ...(mode === 'delivery' ? { address: address.trim(), area } : {}) });
    navigate(`/order?id=${id}`);
  }

  return (
    <form noValidate onSubmit={submit} className="mt-8 grid grid-cols-1 items-start gap-10 lg:grid-cols-[1fr_25rem] lg:gap-16">
      <div className="space-y-8">
        <FieldSet>
          <FieldLegend>How would you like it?</FieldLegend>
          <RadioGroup aria-label="How would you like it?" value={mode} onValueChange={(v) => setMode(v as Mode)} className="sm:grid-cols-2">
            {([['delivery', 'Delivery', 'To your door'], ['pickup', 'Pickup', 'No delivery fee']] as const).map(([value, label, note]) => (
              <Tile key={value} htmlFor={`mode-${value}`}>
                <RadioGroupItem id={`mode-${value}`} value={value} />
                <span className="mr-auto text-lg font-bold">{label}</span>
                <span>{note}</span>
              </Tile>
            ))}
          </RadioGroup>
        </FieldSet>

        <div className="flex flex-wrap items-center justify-between gap-3 border border-l-4 border-line border-l-turmeric p-4">
          <p className="max-w-md">Please don’t enter real details. Whatever you type stays in this browser.</p>
          <Button
            variant="outline"
            onClick={() => {
              setName(SAMPLE_CUSTOMER.name);
              setAddress(SAMPLE_CUSTOMER.address);
              setArea(SAMPLE_CUSTOMER.area);
              setErrors({});
            }}
          >
            Use sample details
          </Button>
        </div>

        <FormField id="name" label="Name" error={errors.name}>
          {(p) => (
            <Input
              {...p}
              autoComplete="off"
              maxLength={40}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setErrors((x) => ({ ...x, name: undefined }));
              }}
            />
          )}
        </FormField>
        {mode === 'delivery' && (
          <div className="grid gap-6 sm:grid-cols-2">
            <FormField id="address" label="Flat and building" error={errors.address}>
              {(p) => (
                <Input
                  {...p}
                  autoComplete="off"
                  maxLength={80}
                  value={address}
                  onChange={(e) => {
                    setAddress(e.target.value);
                    setErrors((x) => ({ ...x, address: undefined }));
                  }}
                />
              )}
            </FormField>
            <FormField id="area" label="Area">
              {(p) => <Choice {...p} value={area} onChange={setArea} options={DELIVERY_AREAS} />}
            </FormField>
          </div>
        )}
        <FormField id="slot" label={mode === 'delivery' ? 'Delivery time' : 'Pickup time'} hint="Mumbai time. The kitchen runs from 12 noon to 11 pm.">
          {(p) => <Choice {...p} value={slot} onChange={setSlot} options={slots} />}
        </FormField>
        <div>
          <h2 className="font-semibold">Payment</h2>
          <p className="mt-1 max-w-lg">On a live site, UPI and card payment would go here. This concept skips it and takes you straight to the order tracker.</p>
        </div>
      </div>

      <aside aria-label="Order summary" className="border border-line p-5 sm:p-7 lg:sticky lg:top-24">
        <h2 className="display text-2xl">Your order</h2>
        <CartLines lines={cart} />
        <div className="border-t-2 border-kokum pt-4">
          <Bill rows={billRows(cart, mode)} total={<Amount value={t.total} />} />
        </div>
        <Button type="submit" size="lg" className="mt-5 w-full">
          Place concept order
        </Button>
        <WhatsApp text={whatsappMessage({ lines: cart, mode, name, address, area, slot })} />
        <p className="mt-4 text-sm">Nothing is charged, and no message is sent.</p>
      </aside>
    </form>
  );
}

function Choice({ value, onChange, options, ...trigger }: { value: string; onChange: (v: string) => void; options: string[]; id: string; 'aria-describedby'?: string }) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger {...trigger}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={o} value={o}>
            {o}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function WhatsApp({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Dialog onOpenChange={() => setCopied(false)}>
      <DialogTrigger asChild>
        <Button variant="outline" className="mt-3 w-full">
          Order on WhatsApp instead
        </Button>
      </DialogTrigger>
      <DialogContent>
        <div className="p-5 md:p-7 md:pr-20 md:pb-5">
          <DialogTitle>Your WhatsApp order, ready to send</DialogTitle>
          <DialogDescription className="mt-2 max-w-xl">On a live site this opens in WhatsApp, already filled in. This is a concept, so WhatsApp hasn’t opened and nothing was sent.</DialogDescription>
        </div>
        <div tabIndex={0} role="region" aria-label="Message preview" className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-leaf p-5 md:p-7">
          <p className="ml-auto max-w-xl bg-white p-4 whitespace-pre-wrap">{text}</p>
        </div>
        <div className="p-5 md:px-7">
          <Button
            variant="outline"
            className="w-full sm:w-auto"
            onClick={() =>
              navigator.clipboard?.writeText(text).then(
                () => setCopied(true),
                () => setCopied(false),
              )
            }
          >
            {copied ? 'Copied' : 'Copy message'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
