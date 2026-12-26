import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { Field, Stepper } from '../components/bits';
import { BRAND, RULES } from '../data/site';
import { addDays, longDate, mumbai, tableTimes } from '../lib/order';
import { useReady } from '../lib/store';

interface Booking {
  date: string;
  time: string;
  people: number;
  name: string;
}

export function Reserve() {
  const ready = useReady();
  const [booking, setBooking] = useState<Booking | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (!booking) return;
    window.scrollTo({ top: 0, behavior: 'instant' });
    heading.current?.focus({ preventScroll: true });
  }, [booking]);

  if (booking)
    return (
      <div className="bg-turmeric">
        <div className="wrap min-h-[70vh] py-14 lg:py-20">
          <h1 ref={heading} tabIndex={-1} className="display max-w-4xl text-5xl lg:text-7xl">
            {booking.name}, your table is set
          </h1>
          <p className="mt-6 text-2xl leading-snug">
            {longDate(booking.date)} at {booking.time}, for {booking.people === 1 ? 'one' : `${booking.people} people`}.
          </p>
          <div className="mt-8 max-w-xl border-t-2 border-kokum pt-6">
            <p className="text-lg font-bold">{BRAND.conceptDone}</p>
            <p className="mt-1 text-lg">There’s no table to turn up to. On a live site, this is where the guest and the restaurant both get a confirmation.</p>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/menu" className="btn btn-order">
              Read the menu
            </Link>
            <button type="button" onClick={() => setBooking(null)} className="btn btn-line">
              Change the booking
            </button>
          </div>
        </div>
      </div>
    );

  return (
    <div className="grid lg:grid-cols-[1fr_1.25fr]">
      <div className="bg-turmeric px-5 py-12 lg:flex lg:justify-end lg:py-20 lg:pr-16">
        <div className="lg:w-[30rem]">
          <h1 tabIndex={-1} className="display text-5xl lg:text-7xl">
            Reserve a table
          </h1>
          <p className="mt-5 max-w-md text-lg">Tables are held for 15 minutes. For more than {RULES.maxParty} people, book two tables and we’ll push them together.</p>
          <img src="/hero/thali-560.webp" alt="" width="560" height="560" className="mt-6 hidden w-full lg:block" />
        </div>
      </div>
      <div className="px-5 py-12 lg:py-20 lg:pl-16">
        <div className="min-h-[38rem] max-w-[34rem]">{ready && <BookingForm onBook={setBooking} />}</div>
      </div>
    </div>
  );
}

function BookingForm({ onBook }: { onBook: (b: Booking) => void }) {
  const [now] = useState(() => Date.now());
  const today = mumbai(now).date;
  const firstDate = tableTimes(today, now).length ? today : addDays(today, 1);
  const lastDate = addDays(today, RULES.bookingDays);
  const [date, setDate] = useState(firstDate);
  const [time, setTime] = useState('');
  const [people, setPeople] = useState(2);
  const [name, setName] = useState('');
  const [errors, setErrors] = useState<{ date?: string; time?: string; name?: string }>({});
  const validDate = /^\d{4}-\d{2}-\d{2}$/.test(date) && date >= firstDate && date <= lastDate;
  const times = validDate ? tableTimes(date, now) : [];

  function submit(e: FormEvent) {
    e.preventDefault();
    const found: typeof errors = {};
    if (!validDate) found.date = `Choose a date from ${longDate(firstDate)} to ${longDate(lastDate)}.`;
    if (!times.includes(time)) found.time = 'Choose a time.';
    if (!name.trim()) found.name = 'Add a name for the table.';
    setErrors(found);
    if (found.date) document.getElementById('date')?.focus();
    else if (found.time) document.querySelector<HTMLElement>('input[name="time"]')?.focus();
    else if (found.name) document.getElementById('booking-name')?.focus();
    else onBook({ date, time, people, name: name.trim() });
  }

  return (
    <form noValidate onSubmit={submit} className="space-y-8">
      <div className="grid gap-6 sm:grid-cols-2">
        <Field id="date" label="Date" error={errors.date}>
          {(p) => <input {...p} type="date" className="field" min={firstDate} max={lastDate} value={date} onChange={(e) => {
                setDate(e.target.value);
                setErrors((x) => ({ ...x, date: undefined }));
              }} />}
        </Field>
        <div>
          <p className="mb-1.5 font-semibold">People</p>
          <Stepper value={people} max={RULES.maxParty} onChange={setPeople} label="People at the table" />
        </div>
      </div>
      <fieldset aria-describedby={errors.time ? 'time-error' : undefined}>
        <legend className="mb-2 font-semibold">Time</legend>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {times.map((t) => (
            <label key={t} className="choice !justify-center !px-1 tabular-nums">
              <input type="radio" name="time" checked={time === t} onChange={() => {
                  setTime(t);
                  setErrors((x) => ({ ...x, time: undefined }));
                }} />
              {t}
            </label>
          ))}
        </div>
        {!validDate && <p>Choose a date to see the times.</p>}
        {errors.time && (
          <p id="time-error" className="mt-2 font-medium text-chilli-dark">
            {errors.time}
          </p>
        )}
      </fieldset>
      <Field id="booking-name" label="Name" hint="A first name is plenty. It stays in this browser tab." error={errors.name}>
        {(p) => <input {...p} className="field" autoComplete="off" maxLength={40} value={name} onChange={(e) => {
              setName(e.target.value);
              setErrors((x) => ({ ...x, name: undefined }));
            }} />}
      </Field>
      <div>
        <button className="btn btn-order w-full text-lg sm:w-auto">Reserve this table</button>
        <p className="mt-3 text-sm">This is a concept, so no booking is made.</p>
      </div>
    </form>
  );
}
