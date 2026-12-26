import { LayoutGroup } from 'motion/react';
import * as m from 'motion/react-m';
import { useEffect, useRef, type RefObject } from 'react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calm } from '../lib/motion';
import { count, describe, dish, rupees, stageOf, totals, type Order } from '../lib/order';
import { advance, ensureBoard, resetBoard, useNow, useReady, useStore } from '../lib/store';

const COLUMNS = ['New', 'On the stove', 'Ready or on the way'];

export function Kitchen() {
  const ready = useReady();
  useEffect(ensureBoard, []);
  return (
    <div className="on-dark min-h-[80vh] bg-kokum text-white">
      <div className="px-5 py-8 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
          <div>
            <h1 tabIndex={-1} className="display text-4xl lg:text-5xl">
              Kitchen screen
            </h1>
            <p className="mt-2 max-w-2xl text-petal">The restaurant’s side of the demo. Place an order in another tab and it lands here. Move a ticket along and the customer’s tracker follows.</p>
          </div>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline">Reset the board</Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogTitle>Reset the board?</AlertDialogTitle>
              <AlertDialogDescription>This clears any orders you placed and brings back the four sample tickets.</AlertDialogDescription>
              <AlertDialogFooter>
                <AlertDialogAction onClick={resetBoard}>Reset the board</AlertDialogAction>
                <AlertDialogCancel>Keep my orders</AlertDialogCancel>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
        {ready ? (
          <Calm moves>
            <Board />
          </Calm>
        ) : (
          <p className="mt-10 min-h-[70vh]">Opening the board…</p>
        )}
      </div>
    </div>
  );
}

function Board() {
  const { orders } = useStore();
  const now = useNow();
  const moved = useRef('');
  const staged = orders.map((o) => ({ o, stage: stageOf(o, now) }));
  const done = staged.filter((s) => s.stage === 3).map((s) => s.o);

  function move(o: Order, stage: number) {
    moved.current = o.id; // Focus follows the ticket to its new column.
    advance(o.id);
    if (stage === 2) document.getElementById('finished-tab')?.focus();
  }

  return (
    <Tabs defaultValue="board" className="mt-7">
      <p role="status" className="sr-only">
        {staged.filter((s) => s.stage === 0).length} new orders
      </p>
      <TabsList aria-label="Orders" className="border-b-2 border-turmeric">
        <TabsTrigger value="board" className="px-5 text-lg data-[state=active]:bg-turmeric data-[state=active]:text-kokum">
          Board
        </TabsTrigger>
        <TabsTrigger value="finished" id="finished-tab" className="px-5 text-lg data-[state=active]:bg-turmeric data-[state=active]:text-kokum">
          Finished, {done.length}
        </TabsTrigger>
      </TabsList>

      <TabsContent value="board" className="pt-6">
        <LayoutGroup>
          <div className="grid items-start gap-6 lg:grid-cols-3">
            {COLUMNS.map((title, stage) => {
              const list = staged.filter((s) => s.stage === stage).sort((a, b) => a.o.placedAt - b.o.placedAt);
              return (
                <section key={title} aria-label={title} className="bg-kokum-deep p-3 lg:min-h-[28rem]">
                  <h2 className="flex items-center justify-between px-1 pt-1 pb-3 text-xl font-bold">
                    {title}
                    <Badge>{list.length}</Badge>
                  </h2>
                  <ul className="space-y-3">
                    {list.map(({ o }) => (
                      <m.li key={o.id} layout="position" layoutId={o.id} className="relative">
                        <Ticket o={o} stage={stage} now={now} moved={moved} onMove={() => move(o, stage)} />
                      </m.li>
                    ))}
                  </ul>
                  {!list.length && <p className="px-1 pb-2 text-petal">{stage === 0 ? 'No new tickets. Someone wipe down the pass.' : 'Nothing here right now.'}</p>}
                </section>
              );
            })}
          </div>
        </LayoutGroup>
      </TabsContent>

      <TabsContent value="finished" className="min-h-[28rem] pt-6">
        {done.length ? (
          <Table>
            <TableHeader>
              <TableRow>
                {['Order', 'Dishes', 'Total'].map((h) => (
                  <TableHead key={h}>{h}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {done.map((o) => (
                <TableRow key={o.id}>
                  <TableCell>
                    <span className="block font-bold whitespace-nowrap">{o.id}</span>
                    {o.name}
                    <span className="block text-petal">{o.mode === 'delivery' ? `Delivered to ${o.area}` : 'Collected'}</span>
                  </TableCell>
                  <TableCell>{o.lines.map((l) => `${l.qty} × ${dish(l.dishId).name}`).join(', ')}</TableCell>
                  <TableCell className="font-bold tabular-nums">{rupees(totals(o.lines, o.mode).total)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <p className="text-petal">No finished orders yet. Move a ticket all the way along and it will be listed here.</p>
        )}
      </TabsContent>
    </Tabs>
  );
}

function Ticket({ o, stage, now, moved, onMove }: { o: Order; stage: number; now: number; moved: RefObject<string>; onMove: () => void }) {
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (moved.current !== o.id) return;
    moved.current = '';
    button.current?.focus({ preventScroll: true });
  }, [moved, o.id]);

  const minutes = Math.max(0, Math.floor((now - o.placedAt) / 60000));
  const action = ['Start cooking', o.mode === 'delivery' ? 'Send it out' : 'Mark as ready', o.mode === 'delivery' ? 'Mark as delivered' : 'Mark as collected'][stage];
  const late = stage < 2 && minutes >= 20;
  return (
    <Card>
      <CardHeader className={late ? 'bg-chilli text-white' : stage === 0 ? 'bg-turmeric' : 'bg-steel-line'}>
        <span>{o.id}</span>
        <span className="tabular-nums">{minutes < 1 ? 'Just now' : `${minutes} min`}</span>
      </CardHeader>
      <CardContent>
        <p className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
          <span className="font-semibold">
            {o.name}, {o.mode === 'delivery' ? `delivery to ${o.area}` : 'pickup'}
          </span>
          <Badge variant="outline">{o.channel === 'whatsapp' ? 'WhatsApp' : 'Website'}</Badge>
        </p>
        {o.slot !== 'As soon as possible' && <p className="font-semibold text-chilli-dark">For {o.slot.toLowerCase()}</p>}
        <ul className="mt-3 divide-y divide-steel-line border-y border-steel-line">
          {o.lines.map((l) => (
            <li key={l.key} className="grid grid-cols-[1.75rem_1fr] py-2">
              <span className="text-lg leading-tight font-bold tabular-nums">{l.qty}</span>
              <span>
                <span className="block text-lg leading-tight font-bold">{dish(l.dishId).name}</span>
                {describe(l)}
                {l.note && <span className="mt-1 block bg-turmeric px-2 py-0.5 font-medium">{l.note}</span>}
              </span>
            </li>
          ))}
        </ul>
      </CardContent>
      <CardFooter>
        <span>
          {count(o.lines)} {count(o.lines) === 1 ? 'item' : 'items'}
        </span>
        <Button ref={button} variant="leaf" size="sm" onClick={onMove} aria-label={`${action}, ${o.id}`}>
          {action}
        </Button>
      </CardFooter>
    </Card>
  );
}
