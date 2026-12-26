// Small shared pieces: marks, pictures, steppers, form fields and the bill.
import { MinusIcon, PlusIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field';
import type { Dish } from '../data/site';

export function Mark({ className = 'size-9' }: { className?: string }) {
  return <img src="/favicon.svg" alt="" width="36" height="36" className={className} />;
}

/** The square-and-dot marks used on Indian menus: a green dot for veg, a red triangle for non-veg. */
export function VegMark({ veg }: { veg: boolean }) {
  return (
    <span role="img" aria-label={veg ? 'Vegetarian' : 'Non-vegetarian'} title={veg ? 'Vegetarian' : 'Non-vegetarian'} className={`inline-grid size-[1.1rem] shrink-0 place-items-center border-2 bg-white ${veg ? 'border-leaf' : 'border-chilli'}`}>
      <svg viewBox="0 0 10 10" className={`size-2 ${veg ? 'fill-leaf' : 'fill-chilli'}`} aria-hidden="true">
        {veg ? <circle cx="5" cy="5" r="5" /> : <path d="M5 .5 10 9.5H0Z" />}
      </svg>
    </span>
  );
}

const HEAT = ['No heat', 'Mild', 'Medium', 'Hot'];
export function Heat({ level }: { level: Dish['spice'] }) {
  return (
    <span className="inline-flex items-center gap-1 text-sm">
      {level > 0 && (
        <span aria-hidden="true" className="inline-flex">
          {Array.from({ length: level }, (_, i) => (
            <svg key={i} viewBox="0 0 16 16" className="-mr-0.5 size-4 fill-chilli">
              <path d="M11 4.2C12.6 8.6 9.6 13.6 2 14.4c4-1.6 5.4-4.4 5.6-9.4.7-1.2 2.6-1.6 3.4-.8Z" />
              <path d="M9.4 4c.2-1.3.9-2.2 2.2-2.8l.7 1c-1 .5-1.5 1.1-1.6 2Z" className="fill-leaf" />
            </svg>
          ))}
        </span>
      )}
      {HEAT[level]}
    </span>
  );
}

export function DishImage({ dish, sizes, className = '', eager = false }: { dish: Dish; sizes: string; className?: string; eager?: boolean }) {
  return (
    <img
      src={`/dishes/${dish.id}-280.webp`}
      srcSet={`/dishes/${dish.id}-280.webp 280w, /dishes/${dish.id}-640.webp 640w`}
      sizes={sizes}
      width="640"
      height="640"
      alt={`Illustration of ${dish.name}, seen from above`}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      className={className}
    />
  );
}

export function Stepper({ value, onChange, min = 1, max = 20, label }: { value: number; onChange: (n: number) => void; min?: number; max?: number; label: string }) {
  return (
    <div role="group" aria-label={label} className="inline-flex min-h-12 shrink-0 items-center border-[1.5px] border-kokum bg-white">
      <Button variant="ghost" size="icon" onClick={() => onChange(value - 1)} disabled={value <= min} aria-label={value === 1 && min === 0 ? `Remove, ${label}` : `One fewer, ${label}`}>
        <MinusIcon />
      </Button>
      <output className="min-w-8 text-center font-semibold tabular-nums">{value}</output>
      <Button variant="ghost" size="icon" onClick={() => onChange(value + 1)} disabled={value >= max} aria-label={`One more, ${label}`}>
        <PlusIcon />
      </Button>
    </div>
  );
}

/** A label, a control, and either its hint or its error. */
export function FormField({ id, label, hint, error, children }: { id: string; label: string; hint?: string; error?: string; children: (props: { id: string; 'aria-invalid'?: true; 'aria-describedby'?: string }) => ReactNode }) {
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      {children({ id, 'aria-invalid': error ? true : undefined, 'aria-describedby': describedBy })}
      {error ? <FieldError id={`${id}-error`}>{error}</FieldError> : hint && <FieldDescription id={`${id}-hint`}>{hint}</FieldDescription>}
    </Field>
  );
}

export function Bill({ rows, total }: { rows: [string, string][]; total: ReactNode }) {
  return (
    <dl className="tabular-nums">
      {rows.map(([k, v]) => (
        <div key={k} className="flex justify-between gap-4 py-1">
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
      <div className="mt-2 flex justify-between gap-4 border-t-2 border-kokum pt-3 text-xl font-bold">
        <dt>Total</dt>
        <dd>{total}</dd>
      </div>
    </dl>
  );
}
