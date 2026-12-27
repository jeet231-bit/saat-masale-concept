import { cn } from 'cn';
import { AlertDialog as AlertDialogPrimitive } from 'radix-ui';
import type { ComponentProps } from 'react';
import { Button } from '@/components/ui/button';

export const AlertDialog = AlertDialogPrimitive.Root;
export const AlertDialogTrigger = AlertDialogPrimitive.Trigger;

export function AlertDialogContent({ className, ...props }: ComponentProps<typeof AlertDialogPrimitive.Content>) {
  return (
    <AlertDialogPrimitive.Portal>
      <AlertDialogPrimitive.Overlay data-slot="alert-dialog-overlay" className="overlay fixed inset-0 z-50 bg-kokum-deep/65" />
      <AlertDialogPrimitive.Content data-slot="alert-dialog-content" className={cn('dialog-panel fixed inset-0 z-50 m-auto h-fit w-[min(100%-2.5rem,30rem)] bg-ivory p-6 text-kokum sm:p-8', className)} {...props} />
    </AlertDialogPrimitive.Portal>
  );
}

export function AlertDialogTitle({ className, ...props }: ComponentProps<typeof AlertDialogPrimitive.Title>) {
  return <AlertDialogPrimitive.Title data-slot="alert-dialog-title" className={cn('display text-3xl', className)} {...props} />;
}

export function AlertDialogDescription({ className, ...props }: ComponentProps<typeof AlertDialogPrimitive.Description>) {
  return <AlertDialogPrimitive.Description data-slot="alert-dialog-description" className={cn('mt-3', className)} {...props} />;
}

export function AlertDialogFooter({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="alert-dialog-footer" className={cn('mt-6 flex flex-wrap gap-3', className)} {...props} />;
}

export const AlertDialogAction = (props: ComponentProps<typeof AlertDialogPrimitive.Action>) => (
  <Button asChild>
    <AlertDialogPrimitive.Action data-slot="alert-dialog-action" {...props} />
  </Button>
);

export const AlertDialogCancel = (props: ComponentProps<typeof AlertDialogPrimitive.Cancel>) => (
  <Button variant="outline" asChild>
    <AlertDialogPrimitive.Cancel data-slot="alert-dialog-cancel" {...props} />
  </Button>
);
