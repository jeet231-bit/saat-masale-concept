import { cn } from 'cn';
import type { ComponentProps } from 'react';

/** Shared by every text-like control, so inputs, selects and the date button line up. */
export const controlClass =
  'min-h-12 w-full border-[1.5px] border-kokum-soft bg-white px-3.5 py-2 text-left transition-colors hover:border-kokum aria-invalid:border-chilli aria-invalid:shadow-[inset_0_-3px_0_var(--color-chilli)] disabled:opacity-40';

export function Input({ className, ...props }: ComponentProps<'input'>) {
  return <input data-slot="input" className={cn(controlClass, 'placeholder:text-kokum-soft', className)} {...props} />;
}
