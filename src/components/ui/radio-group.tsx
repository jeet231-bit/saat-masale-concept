import { cn } from 'cn';
import { RadioGroup as RadioGroupPrimitive } from 'radix-ui';
import type { ComponentProps } from 'react';

export function RadioGroup({ className, ...props }: ComponentProps<typeof RadioGroupPrimitive.Root>) {
  return <RadioGroupPrimitive.Root data-slot="radio-group" className={cn('grid gap-2', className)} {...props} />;
}

export function RadioGroupItem({ className, ...props }: ComponentProps<typeof RadioGroupPrimitive.Item>) {
  return (
    <RadioGroupPrimitive.Item data-slot="radio-group-item" className={cn('grid size-5 shrink-0 cursor-pointer place-items-center rounded-full border-2 border-kokum bg-white', className)} {...props}>
      <RadioGroupPrimitive.Indicator className="size-2.5 rounded-full bg-kokum" />
    </RadioGroupPrimitive.Item>
  );
}
