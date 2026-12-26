import { cn } from 'cn';
import type { ComponentProps } from 'react';

export function Table({ className, ...props }: ComponentProps<'table'>) {
  return (
    <div data-slot="table-container" className="overflow-x-auto">
      <table data-slot="table" className={cn('w-full border-collapse text-left', className)} {...props} />
    </div>
  );
}

export const TableHeader = (props: ComponentProps<'thead'>) => <thead data-slot="table-header" {...props} />;
export const TableBody = (props: ComponentProps<'tbody'>) => <tbody data-slot="table-body" {...props} />;

export function TableRow({ className, ...props }: ComponentProps<'tr'>) {
  return <tr data-slot="table-row" className={cn('border-b border-kokum-soft', className)} {...props} />;
}

export function TableHead({ className, ...props }: ComponentProps<'th'>) {
  return <th data-slot="table-head" scope="col" className={cn('px-2.5 py-3 sm:px-4 font-semibold text-petal', className)} {...props} />;
}

export function TableCell({ className, ...props }: ComponentProps<'td'>) {
  return <td data-slot="table-cell" className={cn('px-2.5 py-3 sm:px-4 align-top', className)} {...props} />;
}
