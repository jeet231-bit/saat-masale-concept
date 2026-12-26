import { ADDONS, BRAND, DISHES, RULES, SPICE_LEVELS, type AddonId, type Dish } from '../data/site';

export type Mode = 'delivery' | 'pickup';

export interface CartLine {
  key: string;
  dishId: string;
  half: boolean;
  /** Index into SPICE_LEVELS, or null for dishes with no spice choice. */
  spice: 0 | 1 | 2 | null;
  addons: AddonId[];
  note: string;
  qty: number;
}

export interface Order {
  id: string;
  placedAt: number;
  mode: Mode;
  channel: 'website' | 'whatsapp';
  name: string;
  address?: string;
  area?: string;
  slot: string;
  lines: CartLine[];
  stage: number;
  /** True while the demo clock moves the order along; the kitchen screen turns it off. */
  auto: boolean;
}

const byId = new Map(DISHES.map((d) => [d.id, d]));
export function dish(id: string): Dish {
  const found = byId.get(id);
  if (!found) throw new Error(`Unknown dish: ${id}`);
  return found;
}
export const isDish = (id: string) => byId.has(id);

export const rupees = (n: number) => `₹${n.toLocaleString('en-IN')}`;

/** Dishes with a size, heat or add-on choice open the options sheet; the rest go straight in the cart. */
export const hasOptions = (d: Dish) => d.half !== undefined || d.addons.length > 0;

export const defaultSpice = (d: Dish) => (d.spice === 0 ? null : ((d.spice - 1) as 0 | 1 | 2));

export function makeLine(input: Omit<CartLine, 'key'>): CartLine {
  const addons = [...input.addons].sort();
  const note = input.note.trim();
  return { ...input, addons, note, key: [input.dishId, input.half ? 'half' : 'full', input.spice ?? '-', addons.join('+'), note].join('|') };
}

export function unitPrice(line: Pick<CartLine, 'dishId' | 'half' | 'addons'>): number {
  const d = dish(line.dishId);
  return (line.half && d.half !== undefined ? d.half : d.price) + line.addons.reduce((sum, a) => sum + ADDONS[a].price, 0);
}

export function totals(lines: CartLine[], mode: Mode) {
  const items = lines.reduce((sum, l) => sum + unitPrice(l) * l.qty, 0);
  const packing = items ? RULES.packing : 0;
  const gst = Math.round((items + packing) * RULES.gstRate);
  const delivery = mode === 'delivery' && items > 0 && items < RULES.freeDeliveryFrom ? RULES.deliveryFee : 0;
  return { items, packing, gst, delivery, total: items + packing + gst + delivery };
}

export const count = (lines: CartLine[]) => lines.reduce((n, l) => n + l.qty, 0);

export function describe(line: CartLine): string {
  const d = dish(line.dishId);
  return [
    d.half !== undefined ? (line.half ? 'Half' : 'Full') : null,
    line.spice === null ? null : SPICE_LEVELS[line.spice],
    ...line.addons.map((a) => ADDONS[a].name),
  ]
    .filter(Boolean)
    .join(', ');
}

// ---------- status ----------
export const stagesFor = (mode: Mode) =>
  mode === 'delivery' ? ['Received', 'Preparing', 'Out for delivery', 'Delivered'] : ['Received', 'Preparing', 'Ready to collect', 'Collected'];

export function stageOf(order: Order, now: number): number {
  if (!order.auto) return order.stage;
  const seconds = (now - order.placedAt) / 1000;
  let stage = 0;
  RULES.demoStageSeconds.forEach((at, i) => {
    if (seconds >= at) stage = i;
  });
  return stage;
}

// ---------- time, always in Mumbai ----------
export function mumbai(now: number) {
  const shifted = new Date(now + 330 * 60000); // India has no daylight saving
  return {
    date: shifted.toISOString().slice(0, 10),
    weekday: shifted.getUTCDay(),
    minutes: shifted.getUTCHours() * 60 + shifted.getUTCMinutes(),
  };
}

export function clock(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
}

/** Delivery and pickup times still open today, or tomorrow's when the kitchen has closed. */
export function orderSlots(now: number): string[] {
  const { minutes } = mumbai(now);
  const open = RULES.opens * 60;
  const last = RULES.closes * 60 - 30;
  const step = RULES.slotMinutes;
  const isOpen = minutes >= open && minutes <= last;
  const day = minutes > last ? 'Tomorrow' : 'Today';
  const first = isOpen ? Math.ceil((minutes + 40) / step) * step : open + step;
  const slots = isOpen ? ['As soon as possible'] : [];
  for (let t = first; t <= last && slots.length < 9; t += step) slots.push(`${day}, ${clock(t)}`);
  return slots;
}

export function tableTimes(date: string, now: number): string[] {
  const today = mumbai(now);
  const times: string[] = [];
  for (let t = RULES.opens * 60; t <= 21 * 60 + 30; t += 30) {
    if (date !== today.date || t > today.minutes + 30) times.push(clock(t));
  }
  return times;
}

export function longDate(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
}

export function addDays(date: string, days: number): string {
  return new Date(Date.parse(`${date}T00:00:00Z`) + days * 86400000).toISOString().slice(0, 10);
}

// ---------- WhatsApp message ----------
export function whatsappMessage(o: { lines: CartLine[]; mode: Mode; name: string; address: string; area: string; slot: string }): string {
  const t = totals(o.lines, o.mode);
  const out = [`Hi ${BRAND.name}, I'd like to order for ${o.mode}:`, ''];
  for (const l of o.lines) {
    out.push(`${l.qty} × ${dish(l.dishId).name}, ${rupees(unitPrice(l) * l.qty)}`);
    const extra = describe(l);
    if (extra) out.push(`   ${extra}`);
    if (l.note) out.push(`   Note: ${l.note}`);
  }
  out.push('', `Packing: ${rupees(t.packing)}`, `GST (5%): ${rupees(t.gst)}`);
  if (o.mode === 'delivery') out.push(`Delivery: ${t.delivery ? rupees(t.delivery) : 'free'}`);
  out.push(`Total: ${rupees(t.total)}`, '', `Name: ${o.name.trim() || '(to confirm)'}`);
  if (o.mode === 'delivery') out.push(`Address: ${o.address.trim() ? `${o.address.trim()}, ${o.area}` : '(to confirm)'}`);
  out.push(`Time: ${o.slot}`);
  return out.join('\n');
}
