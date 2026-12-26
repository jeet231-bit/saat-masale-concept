import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from 'cn';
import type { ComponentProps } from 'react';

const badgeVariants = cva('inline-flex items-center justify-center px-2 leading-6 font-bold tabular-nums', {
  variants: {
    variant: { default: 'bg-turmeric text-kokum', late: 'bg-chilli text-white', quiet: 'bg-steel-line text-kokum', outline: 'px-1.5 text-sm shadow-[inset_0_0_0_1.5px_currentColor]' },
  },
  defaultVariants: { variant: 'default' },
});

export function Badge({ className, variant, ...props }: ComponentProps<'span'> & VariantProps<typeof badgeVariants>) {
  return <span data-slot="badge" className={cn(badgeVariants({ variant }), className)} {...props} />;
}
