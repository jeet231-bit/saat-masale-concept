import { cn } from 'cn';
import { ToggleGroup as ToggleGroupPrimitive } from 'radix-ui';
import type { ComponentProps } from 'react';

export function ToggleGroup({ className, ...props }: ComponentProps<typeof ToggleGroupPrimitive.Root>) {
  return <ToggleGroupPrimitive.Root data-slot="toggle-group" className={cn('flex w-fit', className)} {...props} />;
}

export function ToggleGroupItem({ className, ...props }: ComponentProps<typeof ToggleGroupPrimitive.Item>) {
  return (
    <ToggleGroupPrimitive.Item
      data-slot="toggle-group-item"
      className={cn('min-h-11 cursor-pointer border-[1.5px] border-kokum-soft bg-white px-3 text-kokum font-medium tabular-nums transition-colors duration-200 hover:border-kokum focus-visible:z-10 data-[state=on]:border-kokum data-[state=on]:bg-kokum data-[state=on]:text-white', className)}
      {...props}
    />
  );
}
