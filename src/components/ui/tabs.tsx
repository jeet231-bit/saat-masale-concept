import { cn } from 'cn';
import { Tabs as TabsPrimitive } from 'radix-ui';
import type { ComponentProps } from 'react';

export const Tabs = (props: ComponentProps<typeof TabsPrimitive.Root>) => <TabsPrimitive.Root data-slot="tabs" {...props} />;

export function TabsList({ className, ...props }: ComponentProps<typeof TabsPrimitive.List>) {
  return <TabsPrimitive.List data-slot="tabs-list" className={cn('flex', className)} {...props} />;
}

export function TabsTrigger({ className, ...props }: ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      className={cn('min-h-11 shrink-0 cursor-pointer px-3 font-medium underline-offset-4 transition-colors duration-200 hover:underline disabled:pointer-events-none disabled:opacity-40 data-[state=active]:bg-kokum data-[state=active]:text-white data-[state=active]:no-underline', className)}
      {...props}
    />
  );
}

export const TabsContent = (props: ComponentProps<typeof TabsPrimitive.Content>) => <TabsPrimitive.Content data-slot="tabs-content" {...props} />;
