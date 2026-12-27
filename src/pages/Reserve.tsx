import { CalendarIcon } from 'lucide-react';
import { lazy, Suspense, useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { FieldError, FieldLegend, FieldSet } from '@/components/ui/field';
import { controlClass, Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { FormField, Stepper } from '../components/bits';
import { BRAND, RULES } from '../data/site';
import { addDays, longDate, mumbai, tableTimes } from '../lib/order';
import { useReady } from '../lib/store';

// The calendar is only fetched when someone reaches for the date.
const loadCalendar = () => import('@/components/ui/calendar');
const Calendar = lazy(() => loadCalendar().then((m) => ({ default: m.Calendar })));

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
      <div className="plaster on-dark text-ivory">
        <div className="wrap min-h-[70vh] py-14 lg:py-20">
          <h1 ref={heading} tabIndex={-1} className="display max-w-4xl text-5xl lg:text-7xl">
            {booking.name}, your table is set
          </h1>
          <p className="mt-6 text-2xl leading-snug">
            {longDate(booking.date)} at {booking.time}, for {booking.people === 1 ? 'one' : `${booking.people} people`}.
          </p>
          <div className="mt-8 max-w-xl border-t border-turmeric/40 pt-6">
            <p className="text-lg font-bold">{BRAND.conceptDone}</p>
            <p className="mt-1 text-lg">There’s no table to turn up to. On a live site, this is where the guest and the restaurant both get a confirmation.</p>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild>
              <Link to="/menu">Read the menu</Link>
            </Button>
            <Button variant="outline" onClick={() => setBooking(null)}>
              Change the booking
            </Button>
          </div>
        </div>
      </div>
    );

  return (
    <div className="grid lg:grid-cols-[1fr_1.25fr]">
      <div className="on-dark relative isolate flex flex-col justify-end overflow-hidden bg-night px-5 pt-44 pb-10 text-ivory lg:items-end lg:pt-20 lg:pr-16 lg:pb-16">
        <picture>
          <source type="image/avif" srcSet="/photos/tables-640.avif 640w, /photos/tables-1280.avif 1280w" sizes="(min-width: 64rem) 75vw, 130vw" />
          <img src="/photos/tables.webp" width="900" height="600" alt="A narrow dining room with laid tables, a leather banquette and low light" fetchPriority="high" className="absolute inset-0 -z-10 size-full object-cover object-[35%_50%]" />
        </picture>
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-night via-night/60 to-transparent" />
        <div className="lg:w-[30rem]">
          <h1 tabIndex={-1} className="display text-5xl lg:text-7xl">
            Reserve a table
          </h1>
          <p className="mt-5 max-w-md text-lg">Tables are held for 15 minutes. For more than {RULES.maxParty} people, book two tables and we’ll push them together.</p>
        </div>
      </div>
      <div className="px-5 py-12 lg:py-20 lg:pl-16">
        <div className="min-h-[38rem] max-w-[34rem]">{ready && <BookingForm onBook={setBooking} />}</div>
      </div>
    </div>
  );
}

const SITTINGS = [
  { id: 'lunch', name: 'Lunch', from: 12, to: 16 },
  { id: 'afternoon', name: 'Afternoon', from: 16, to: 19 },
  { id: 'dinner', name: 'Dinner', from: 19, to: 24 },
];
const hourOf = (time: string) => (Number(time.split(':')[0]) % 12) + (time.endsWith('pm') ? 12 : 0);

/** The calendar works in local dates; bookings are plain YYYY-MM-DD strings. */
const toDate = (s: string) => new Date(`${s}T12:00:00`);
const toKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

function BookingForm({ onBook }: { onBook: (b: Booking) => void }) {
  const [now] = useState(() => Date.now());
  const today = mumbai(now).date;
  const firstDate = tableTimes(today, now).length ? today : addDays(today, 1);
  const lastDate = addDays(today, RULES.bookingDays);
  const [date, setDate] = useState(firstDate);
  const [picking, setPicking] = useState(false);
  const [sitting, setSitting] = useState('dinner');
  const [time, setTime] = useState('');
  const [people, setPeople] = useState(2);
  const [name, setName] = useState('');
  const [errors, setErrors] = useState<{ time?: string; name?: string }>({});
  const times = tableTimes(date, now);
  const sittings = SITTINGS.map((s) => ({ ...s, times: times.filter((t) => hourOf(t) >= s.from && hourOf(t) < s.to) }));

  function submit(e: FormEvent) {
    e.preventDefault();
    const found: typeof errors = {};
    if (!times.includes(time)) found.time = 'Choose a time.';
    if (!name.trim()) found.name = 'Add a name for the table.';
    setErrors(found);
    if (found.time) document.querySelector<HTMLElement>('[data-state=active] [role=radio]')?.focus();
    else if (found.name) document.getElementById('booking-name')?.focus();
    else onBook({ date, time, people, name: name.trim() });
  }

  return (
    <form noValidate onSubmit={submit} className="space-y-8">
      <div className="grid gap-6 sm:grid-cols-[1fr_auto]">
        <FormField id="date" label="Date">
          {(p) => (
            <Popover open={picking} onOpenChange={setPicking}>
              <PopoverTrigger {...p} aria-label={`Date, ${longDate(date)}`} className={`${controlClass} flex cursor-pointer items-center justify-between gap-3`} onPointerEnter={loadCalendar} onFocus={loadCalendar}>
                {longDate(date)}
                <CalendarIcon className="size-5" />
              </PopoverTrigger>
              <PopoverContent aria-label="Choose a date">
                <Suspense fallback={<div className="h-[22rem] w-[min(19.25rem,100vw-4.5rem)]" />}>
                  <Calendar
                    mode="single"
                    required
                    autoFocus
                    selected={toDate(date)}
                    defaultMonth={toDate(date)}
                    startMonth={toDate(firstDate)}
                    endMonth={toDate(lastDate)}
                    disabled={{ before: toDate(firstDate), after: toDate(lastDate) }}
                    onSelect={(d) => {
                      setDate(toKey(d));
                      setPicking(false);
                    }}
                  />
                </Suspense>
              </PopoverContent>
            </Popover>
          )}
        </FormField>
        <div>
          <p className="mb-1.5 font-semibold">People</p>
          <Stepper value={people} max={RULES.maxParty} onChange={setPeople} label="People at the table" />
        </div>
      </div>

      <FieldSet aria-describedby={errors.time ? 'time-error' : undefined}>
        <FieldLegend>Time{times.includes(time) && <span className="font-normal">, {time}</span>}</FieldLegend>
        <Tabs value={sittings.find((s) => s.id === sitting && s.times.length)?.id ?? sittings.find((s) => s.times.length)?.id} onValueChange={setSitting}>
          <TabsList aria-label="Sitting" className="border-b-2 border-kokum">
            {sittings.map((s) => (
              <TabsTrigger key={s.id} value={s.id} disabled={!s.times.length} className="px-4">
                {s.name}
              </TabsTrigger>
            ))}
          </TabsList>
          {sittings.map((s) => (
            <TabsContent key={s.id} value={s.id} className="min-h-[9.5rem] pt-3">
              <ToggleGroup
                type="single"
                aria-label={`${s.name} times`}
                value={time}
                onValueChange={(t) => {
                  if (!t) return;
                  setTime(t);
                  setErrors((x) => ({ ...x, time: undefined }));
                }}
                className="grid w-full grid-cols-3 gap-2 sm:grid-cols-4"
              >
                {s.times.map((t) => (
                  <ToggleGroupItem key={t} value={t} className="min-h-12 px-1">
                    {t}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </TabsContent>
          ))}
        </Tabs>
        {errors.time && <FieldError id="time-error">{errors.time}</FieldError>}
      </FieldSet>

      <FormField id="booking-name" label="Name" hint="A first name is plenty. It stays in this browser tab." error={errors.name}>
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
      <div>
        <Button type="submit" size="lg" className="w-full sm:w-auto">
          Reserve this table
        </Button>
        <p className="mt-3 text-sm">This is a concept, so no booking is made.</p>
      </div>
    </form>
  );
}
