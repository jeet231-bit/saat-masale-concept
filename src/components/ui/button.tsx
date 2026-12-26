import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from 'cn';
import { Slot } from 'radix-ui';
import type { ComponentProps } from 'react';

export const buttonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 text-center leading-tight font-semibold transition-[background-color,color,translate] duration-200 active:translate-y-px disabled:pointer-events-none disabled:opacity-40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5",
  {
    variants: {
      variant: {
        default: 'bg-chilli text-white hover:bg-chilli-dark',
        dark: 'bg-kokum text-white hover:bg-chilli',
        turmeric: 'bg-turmeric text-kokum hover:bg-white',
        leaf: 'bg-leaf text-white hover:bg-kokum',
        outline: 'shadow-[inset_0_0_0_2px_currentColor] hover:bg-kokum hover:text-white in-[.on-dark]:hover:bg-turmeric in-[.on-dark]:hover:text-kokum',
        ghost: 'hover:bg-turmeric',
        surface: 'bg-white text-kokum hover:bg-turmeric',
      },
      size: {
        default: 'min-h-12 px-5.5 py-2',
        sm: 'min-h-11 px-4 py-1.5',
        lg: 'min-h-12 px-6 py-2.5 text-lg',
        icon: 'size-11',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  },
);

export function Button({ className, variant, size, asChild = false, ...props }: ComponentProps<'button'> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : 'button';
  return <Comp data-slot="button" className={cn(buttonVariants({ variant, size }), className)} {...(asChild ? {} : { type: 'button' as const })} {...props} />;
}
