import { cn } from 'cn';
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';
import type { ComponentProps } from 'react';
import { DayPicker } from 'react-day-picker';
import { buttonVariants } from '@/components/ui/button';

export function Calendar({ className, ...props }: ComponentProps<typeof DayPicker>) {
  const arrow = cn(buttonVariants({ variant: 'ghost', size: 'icon' }), 'aria-disabled:pointer-events-none aria-disabled:opacity-30');
  return (
    <DayPicker
      weekStartsOn={1}
      className={cn('w-[min(19.25rem,100vw-4.5rem)]', className)}
      classNames={{
        months: 'relative',
        nav: 'absolute inset-x-0 top-0 flex justify-between',
        button_previous: arrow,
        button_next: arrow,
        month_caption: 'flex h-11 items-center justify-center',
        caption_label: 'display text-xl',
        month_grid: 'mt-2 w-full border-collapse',
        weekdays: 'flex',
        weekday: 'flex-1 py-1 text-sm font-medium text-kokum-soft',
        week: 'flex',
        day: 'flex-1 p-0 text-center',
        day_button: 'grid h-11 w-full cursor-pointer place-items-center font-medium tabular-nums transition-colors hover:bg-turmeric disabled:pointer-events-none',
        selected: '[&_button]:bg-kokum [&_button]:text-white',
        today: '[&_button]:underline [&_button]:decoration-2 [&_button]:underline-offset-4',
        disabled: 'opacity-35',
        outside: 'invisible',
        hidden: 'invisible',
      }}
      components={{ Chevron: ({ orientation }) => (orientation === 'left' ? <ChevronLeftIcon /> : <ChevronRightIcon />) }}
      {...props}
    />
  );
}
