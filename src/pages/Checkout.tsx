import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { Bill, CloseButton, Dialog, Field } from '../components/bits';
import { billRows, CartLines } from '../components/ordering';
import { DELIVERY_AREAS, SAMPLE_CUSTOMER } from '../data/site';
import { orderSlots, rupees, totals, whatsappMessage, type Mode } from '../lib/order';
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
        <CheckoutForm />
      ) : (
        <div className="mt-6 min-h-[40vh]">
          <p className="max-w-md text-lg">There’s nothing in your cart yet. Add a dish and this page will do the sums.</p>
          <Link to="/menu" className="btn btn-order mt-6">
            See the menu
          </Link>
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
  const [message, setMessage] = useState(false);
  const [copied, setCopied] = useState(false);
  const slot = slots.includes(chosen) ? chosen : slots[0];
  const t = totals(cart, mode);
  const text = whatsappMessage({ lines: cart, mode, name, address, area, slot });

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
    <form noValidate onSubmit={submit} className="mt-8 grid items-start gap-10 lg:grid-cols-[1fr_25rem] lg:gap-16">
      <div className="space-y-8">
        <fieldset>
          <legend className="mb-2 font-semibold">How would you like it?</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {([['delivery', 'Delivery', 'To your door'], ['pickup', 'Pickup', 'No delivery fee']] as const).map(([value, label, note]) => (
              <label key={value} className="choice">
                <input type="radio" name="mode" checked={mode === value} onChange={() => setMode(value)} />
                <span className="text-lg font-bold">{label}</span>
                <span>{note}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="flex flex-wrap items-center justify-between gap-3 border-l-4 border-turmeric bg-steel-light p-4">
          <p className="max-w-md">Please don’t enter real details. Whatever you type stays in this browser.</p>
          <button
            type="button"
            className="btn btn-line"
            onClick={() => {
              setName(SAMPLE_CUSTOMER.name);
              setAddress(SAMPLE_CUSTOMER.address);
              setArea(SAMPLE_CUSTOMER.area);
              setErrors({});
            }}
          >
            Use sample details
          </button>
        </div>

        <Field id="name" label="Name" error={errors.name}>
          {(p) => <input {...p} className="field" autoComplete="off" maxLength={40} value={name} onChange={(e) => {
                setName(e.target.value);
                setErrors((x) => ({ ...x, name: undefined }));
              }} />}
        </Field>
        {mode === 'delivery' && (
          <div className="grid gap-6 sm:grid-cols-2">
            <Field id="address" label="Flat and building" error={errors.address}>
              {(p) => <input {...p} className="field" autoComplete="off" maxLength={80} value={address} onChange={(e) => {
                    setAddress(e.target.value);
                    setErrors((x) => ({ ...x, address: undefined }));
                  }} />}
            </Field>
            <Field id="area" label="Area">
              {(p) => (
                <select {...p} className="field" value={area} onChange={(e) => setArea(e.target.value)}>
                  {DELIVERY_AREAS.map((a) => (
                    <option key={a}>{a}</option>
                  ))}
                </select>
              )}
            </Field>
          </div>
        )}
        <Field id="slot" label={mode === 'delivery' ? 'Delivery time' : 'Pickup time'} hint="Mumbai time. The kitchen runs from 12 noon to 11 pm.">
          {(p) => (
            <select {...p} className="field" value={slot} onChange={(e) => setSlot(e.target.value)}>
              {slots.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          )}
        </Field>
        <div>
          <h2 className="font-semibold">Payment</h2>
          <p className="mt-1 max-w-lg">On a live site, UPI and card payment would go here. This concept skips it and takes you straight to the order tracker.</p>
        </div>
      </div>

      <aside aria-label="Order summary" className="bg-steel-light p-5 sm:p-7 lg:sticky lg:top-24">
        <h2 className="display text-2xl">Your order</h2>
        <CartLines lines={cart} />
        <div className="border-t-2 border-kokum pt-4">
          <Bill rows={billRows(cart, mode)} total={rupees(t.total)} />
        </div>
        <button className="btn btn-order mt-5 w-full text-lg">Place concept order</button>
        <button
          type="button"
          className="btn btn-line mt-3 w-full"
          onClick={() => {
            setCopied(false);
            setMessage(true);
          }}
        >
          Order on WhatsApp instead
        </button>
        <p className="mt-4 text-sm">Nothing is charged, and no message is sent.</p>
      </aside>

      <Dialog open={message} onClose={() => setMessage(false)} kind="sheet" label="WhatsApp order message">
        <div className="flex max-h-[92dvh] flex-col md:max-h-[88dvh]">
          <div className="flex items-start justify-between gap-4 p-5 md:p-7 md:pb-5">
            <div>
              <h2 className="display text-3xl">Your WhatsApp order, ready to send</h2>
              <p className="mt-2 max-w-xl">On a live site this opens in WhatsApp, already filled in. This is a concept, so WhatsApp hasn’t opened and nothing was sent.</p>
            </div>
            <CloseButton onClick={() => setMessage(false)} />
          </div>
          <div tabIndex={0} role="region" aria-label="Message preview" className="min-h-0 flex-1 overflow-y-auto bg-leaf p-5 md:p-7">
            <p className="ml-auto max-w-xl bg-white p-4 whitespace-pre-wrap">{text}</p>
          </div>
          <div className="p-5 md:px-7">
            <button
              type="button"
              className="btn btn-line w-full sm:w-auto"
              onClick={() =>
                navigator.clipboard?.writeText(text).then(
                  () => setCopied(true),
                  () => setCopied(false),
                )
              }
            >
              {copied ? 'Copied' : 'Copy message'}
            </button>
          </div>
        </div>
      </Dialog>
    </form>
  );
}
