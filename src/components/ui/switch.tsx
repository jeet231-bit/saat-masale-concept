import { cn } from 'cn';
import { Switch as SwitchPrimitive } from 'radix-ui';
import type { ComponentProps } from 'react';

export function Switch({ className, ...props }: ComponentProps<typeof SwitchPrimitive.Root>) {
  return (
    <SwitchPrimitive.Root data-slot="switch" className={cn('inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-kokum bg-white p-0.5 transition-colors duration-200 data-[state=checked]:bg-leaf', className)} {...props}>
      <SwitchPrimitive.Thumb data-slot="switch-thumb" className="block size-4 rounded-full bg-kokum transition-transform duration-200 data-[state=checked]:translate-x-5 data-[state=checked]:bg-white" />
    </SwitchPrimitive.Root>
  );
}
