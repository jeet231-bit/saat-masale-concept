import { cn } from 'cn';
import { XIcon } from 'lucide-react';
import { Dialog as DialogPrimitive } from 'radix-ui';
import type { ComponentProps } from 'react';
import { Button } from '@/components/ui/button';

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;

export function DialogOverlay({ className, ...props }: ComponentProps<typeof DialogPrimitive.Overlay>) {
  return <DialogPrimitive.Overlay data-slot="dialog-overlay" className={cn('overlay fixed inset-0 z-50 bg-kokum-deep/65', className)} {...props} />;
}

/** A sheet that rises from the bottom on phones and a centred dialog on wider screens. */
export function DialogContent({ className, children, ...props }: ComponentProps<typeof DialogPrimitive.Content>) {
  return (
    <DialogPrimitive.Portal>
      <DialogOverlay />
      <DialogPrimitive.Content
        data-slot="dialog-content"
        className={cn('dialog-panel fixed inset-x-0 bottom-0 z-50 flex max-h-[92dvh] flex-col bg-ivory md:inset-0 md:m-auto md:h-fit md:max-h-[88dvh] md:w-[min(100%-4rem,56rem)]', className)}
        {...props}
      >
        {children}
        <DialogClose asChild>
          <Button variant="surface" size="icon" aria-label="Close" className="absolute -top-12 right-3 md:top-4 md:right-4">
            <XIcon />
          </Button>
        </DialogClose>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

export function DialogTitle({ className, ...props }: ComponentProps<typeof DialogPrimitive.Title>) {
  return <DialogPrimitive.Title data-slot="dialog-title" className={cn('display text-2xl md:text-3xl', className)} {...props} />;
}

export const DialogDescription = (props: ComponentProps<typeof DialogPrimitive.Description>) => <DialogPrimitive.Description data-slot="dialog-description" {...props} />;
