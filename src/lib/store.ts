// Cart and concept orders. Everything stays in this browser (localStorage), and tabs keep each other up to date.
import { useEffect, useState, useSyncExternalStore } from 'react';
import { SEED_ORDERS } from '../data/site';
import { defaultSpice, dish, isDish, makeLine, stageOf, type CartLine, type Order } from './order';

interface State {
  cart: CartLine[];
  orders: Order[];
}

const KEY = 'saat-masale:v1';
const EMPTY: State = { cart: [], orders: [] };
let state: State | null = null;
const listeners = new Set<() => void>();

function read(): State {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? 'null') as State | null;
    if (!raw || !Array.isArray(raw.cart) || !Array.isArray(raw.orders)) return EMPTY;
    const known = (l: CartLine) => isDish(l.dishId);
    return { cart: raw.cart.filter(known), orders: raw.orders.filter((o) => o.lines.every(known)) };
  } catch {
    return EMPTY;
  }
}

const get = () => (state ??= read());

function set(next: State) {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage is blocked or full: the site still works until the tab closes.
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY && e.key !== null) return;
    state = read();
    listener();
  };
  listeners.add(listener);
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

export const useStore = () => useSyncExternalStore(subscribe, get, () => EMPTY);

/** False on the pre-built page and the first render, true once the browser has taken over. */
export const useReady = () => useSyncExternalStore(() => () => {}, () => true, () => false);

/** Current time, refreshed every `ms`. */
export function useNow(ms = 1000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(id);
  }, [ms]);
  return now;
}

export function addLine(line: CartLine) {
  const s = get();
  const same = s.cart.find((l) => l.key === line.key);
  set({ ...s, cart: same ? s.cart.map((l) => (l === same ? { ...l, qty: Math.min(20, l.qty + line.qty) } : l)) : [...s.cart, line] });
}

export function setQty(key: string, qty: number) {
  const s = get();
  set({ ...s, cart: qty < 1 ? s.cart.filter((l) => l.key !== key) : s.cart.map((l) => (l.key === key ? { ...l, qty: Math.min(20, qty) } : l)) });
}

function seeds(now: number): Order[] {
  return SEED_ORDERS.map((s, i) => ({
    id: `SM-${701 + i}`,
    placedAt: now - s.minutesAgo * 60000,
    mode: s.mode,
    channel: s.channel,
    name: s.name,
    area: s.area,
    slot: 'As soon as possible',
    stage: s.stage,
    auto: false,
    lines: s.lines.map((l) => makeLine({ dishId: l.dish, qty: l.qty, half: l.half ?? false, spice: l.spice ?? defaultSpice(dish(l.dish)), addons: l.addons ?? [], note: l.note ?? '' })),
  }));
}

/** Puts the sample orders on the board the first time it is needed. */
export function ensureBoard() {
  const s = get();
  if (!s.orders.length) set({ ...s, orders: seeds(Date.now()) });
}

export function placeOrder(details: Omit<Order, 'id' | 'placedAt' | 'stage' | 'auto' | 'lines'>): string {
  ensureBoard();
  const s = get();
  const last = Math.max(...s.orders.map((o) => Number(o.id.slice(3))));
  const id = `SM-${last + 1}`;
  set({ cart: [], orders: [...s.orders, { ...details, id, placedAt: Date.now(), stage: 0, auto: true, lines: s.cart }] });
  return id;
}

export function advance(id: string) {
  const s = get();
  const now = Date.now();
  set({ ...s, orders: s.orders.map((o) => (o.id === id ? { ...o, stage: Math.min(3, stageOf(o, now) + 1), auto: false } : o)) });
}

export function resetBoard() {
  set({ ...get(), orders: seeds(Date.now()) });
}
