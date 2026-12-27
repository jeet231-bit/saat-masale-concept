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
            <svg key={i} viewBox="0 0 16 16" className="-mr-0.5 size-4 fill-chilli in-[.on-dark]:fill-ember">
              <path d="M11 4.2C12.6 8.6 9.6 13.6 2 14.4c4-1.6 5.4-4.4 5.6-9.4.7-1.2 2.6-1.6 3.4-.8Z" />
              <path d="M9.4 4c.2-1.3.9-2.2 2.2-2.8l.7 1c-1 .5-1.5 1.1-1.6 2Z" className="fill-leaf in-[.on-dark]:fill-ember" />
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
    <picture className="block">
      <source type="image/avif" srcSet={`/dishes/${dish.id}-480.avif 480w, /dishes/${dish.id}-720.avif 720w, /dishes/${dish.id}-960.avif 960w`} sizes={sizes} />
      <img src={`/dishes/${dish.id}.webp`} width="640" height="480" alt={dish.name} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined} decoding="async" className={className} />
    </picture>
  );
}

export function ArchPhoto({ name, alt, sizes, className = '', eager = false }: { name: string; alt: string; sizes: string; className?: string; eager?: boolean }) {
  return (
    <div className={`relative p-3 ${className}`}>
      <picture>
        <source type="image/avif" srcSet={`/photos/${name}-480.avif 480w, /photos/${name}-960.avif 960w`} sizes={sizes} />
        <img src={`/photos/${name}.webp`} width="720" height="900" alt={alt} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined} decoding="async" className="arch w-full" />
      </picture>
      <svg viewBox="19 11 602 756" preserveAspectRatio="none" aria-hidden="true" fill="none" stroke="currentColor" className="absolute inset-0 size-full text-turmeric">
        <path d="M20 766V300c0-52 30-66 44-98 12-28 40-42 72-56 34-15 44-44 78-60 44-20 76-30 106-72 30 42 62 52 106 72 34 16 44 45 78 60 32 14 60 28 72 56 14 32 44 46 44 98v466Z" strokeOpacity=".6" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  );
}

/** The seven bowls of the tin, seen from above, on a thin rule. */
export function Motif({ className = '' }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`flex items-center gap-4 text-turmeric ${className}`}>
      <span className="h-px flex-1 bg-current opacity-60" />
      <svg viewBox="0 0 40 40" className="size-7 fill-current">
        <circle cx="20" cy="20" r="4" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <circle key={i} cx={20 + 12 * Math.cos((i * Math.PI) / 3 + Math.PI / 6)} cy={20 + 12 * Math.sin((i * Math.PI) / 3 + Math.PI / 6)} r="4" />
        ))}
      </svg>
      <span className="h-px flex-1 bg-current opacity-60" />
    </div>
  );
}

export function Stepper({ value, onChange, min = 1, max = 20, label }: { value: number; onChange: (n: number) => void; min?: number; max?: number; label: string }) {
  return (
    <div role="group" aria-label={label} className="inline-flex min-h-12 shrink-0 items-center border-[1.5px] border-kokum bg-white text-kokum">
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
