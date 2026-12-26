import { cn } from 'cn';
import { CheckIcon } from 'lucide-react';
import { Checkbox as CheckboxPrimitive } from 'radix-ui';
import type { ComponentProps } from 'react';

export function Checkbox({ className, ...props }: ComponentProps<typeof CheckboxPrimitive.Root>) {
  return (
    <CheckboxPrimitive.Root data-slot="checkbox" className={cn('grid size-5 shrink-0 cursor-pointer place-items-center border-2 border-kokum bg-white data-[state=checked]:bg-kokum', className)} {...props}>
      <CheckboxPrimitive.Indicator>
        <CheckIcon className="size-4 text-white" strokeWidth={3.5} />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}
