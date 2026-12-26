// Each page is its own file. The page being opened is loaded before React starts, so its pre-built HTML is
// picked up as it stands; the others are fetched after the visitor's first interaction.
import { lazy, useState, type ComponentType } from 'react';
import type { RoutePath } from '../data/site';

const LOADERS: Record<RoutePath, () => Promise<ComponentType>> = {
  '/': () => import('./Home').then((m) => m.Home),
  '/menu': () => import('./Menu').then((m) => m.Menu),
  '/checkout': () => import('./Checkout').then((m) => m.Checkout),
  '/order': () => import('./Order').then((m) => m.Order),
  '/reserve': () => import('./Reserve').then((m) => m.Reserve),
  '/about': () => import('./About').then((m) => m.About),
  '/visit': () => import('./Visit').then((m) => m.Visit),
  '/kitchen': () => import('./Kitchen').then((m) => m.Kitchen),
};

export const ROUTES = Object.keys(LOADERS) as RoutePath[];
const loaded: Partial<Record<RoutePath, ComponentType>> = {};

export async function loadPage(pathname: string) {
  const path = (pathname.replace(/(.)\/+$/, '$1') || '/') as RoutePath;
  if (LOADERS[path]) loaded[path] ??= await LOADERS[path]();
}

export function warmPages() {
  const go = () => ROUTES.forEach((p) => void loadPage(p).catch(() => {}));
  if ('requestIdleCallback' in window) requestIdleCallback(go, { timeout: 3000 });
  else setTimeout(go, 800);
}

export function Page({ path }: { path: RoutePath }) {
  const [Component] = useState(() => loaded[path] ?? lazy(() => LOADERS[path]().then((c) => ({ default: c }))));
  return <Component />;
}
