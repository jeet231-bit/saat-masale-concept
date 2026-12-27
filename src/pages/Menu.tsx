import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { DishCard } from '../components/ordering';
import { DISHES, REGIONS, SECTIONS, type SectionId } from '../data/site';

const HEATS = [
  ['any', 'Any heat'],
  ['mild', 'Mild'],
  ['medium', 'Medium'],
  ['hot', 'Hot'],
] as const;
type HeatFilter = (typeof HEATS)[number][0];
const matches = (spice: number, f: HeatFilter) => f === 'any' || (f === 'mild' ? spice <= 1 : f === 'medium' ? spice === 2 : spice === 3);

export function Menu() {
  const [veg, setVeg] = useState(false);
  const [heat, setHeat] = useState<HeatFilter>('any');
  const [active, setActive] = useState<SectionId>('kolhapur');
  const { hash } = useLocation();
  const strip = useRef<HTMLUListElement>(null);

  const sections = SECTIONS.map((s) => ({ ...s, dishes: DISHES.filter((d) => d.section === s.id && (!veg || d.veg) && matches(d.spice, heat)) })).filter((s) => s.dishes.length);
  const shown = sections.map((s) => s.id).join();
  const total = sections.reduce((n, s) => n + s.dishes.length, 0);

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash]);

  // Mark the section being read, and keep its tab in view on phones.
  useEffect(() => {
    const seen = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id as SectionId)),
      { rootMargin: '-25% 0px -70%' },
    );
    shown.split(',').forEach((id) => {
      const el = document.getElementById(id);
      if (el) seen.observe(el);
    });
    return () => seen.disconnect();
  }, [shown]);
  useEffect(() => {
    const list = strip.current;
    const tab = list?.querySelector<HTMLElement>('[aria-current]');
    if (list && tab && list.scrollWidth > list.clientWidth) list.scrollTo({ left: tab.offsetLeft - 20 });
  }, [active]);

  return (
    <>
      <div className="plaster on-dark text-ivory">
        <div className="wrap flex flex-wrap items-end justify-between gap-x-12 gap-y-6 py-10 lg:py-14">
          <h1 tabIndex={-1} className="display text-5xl lg:text-7xl">
            The menu
          </h1>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <Label className="flex min-h-11 cursor-pointer items-center gap-3">
              <Switch checked={veg} onCheckedChange={setVeg} />
              Veg only
            </Label>
            <ToggleGroup type="single" aria-label="Spice level" value={heat} onValueChange={(v) => v && setHeat(v as HeatFilter)}>
              {HEATS.map(([v, l]) => (
                <ToggleGroupItem key={v} value={v} className="-ml-[1.5px] border-kokum first:ml-0">
                  {l}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>
        </div>
      </div>
      <p role="status" className="sr-only">
        {total} dishes shown
      </p>

      <div className="wrap lg:grid lg:grid-cols-[13rem_1fr] lg:gap-14">
        <nav aria-label="Menu sections" className="sticky top-[4.1rem] z-20 -mx-5 border-b border-line bg-ivory lg:top-20 lg:mx-0 lg:self-start lg:border-0 lg:py-12">
          <ul ref={strip} className="scroll-x relative flex px-3 lg:flex-col lg:px-0">
            {sections.map((s) => (
              <li key={s.id} className="shrink-0">
                <a
                  href={`#${s.id}`}
                  aria-current={active === s.id ? 'true' : undefined}
                  className="flex min-h-12 items-center border-b-4 border-transparent px-3 font-medium hover:border-kokum aria-[current]:border-chilli aria-[current]:font-bold lg:min-h-11 lg:border-b-0 lg:border-l-4 lg:py-2"
                >
                  {s.name}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="pb-20">
          {sections.map((s) => {
            const region = REGIONS.find((r) => r.id === s.id);
            return (
              <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className="below-fold scroll-mt-10 border-b border-line py-12 last:border-0 lg:scroll-mt-0">
                <div className="mb-8 flex items-start gap-4">
                  {region && <span aria-hidden="true" className="mt-1 size-12 shrink-0 rounded-full border-4 border-line" style={{ background: region.colour }} />}
                  <div>
                    <h2 id={`${s.id}-title`} className="display text-4xl">
                      {s.name}{' '}
                      {region && (
                        <span lang="hi" className="ml-1 inline-block text-2xl text-kokum-soft">
                          {region.devanagari}
                        </span>
                      )}
                    </h2>
                    <p className="mt-1.5 max-w-xl">{s.note}</p>
                  </div>
                </div>
                <ul className={`grid gap-x-7 gap-y-12 sm:grid-cols-2 ${s.dishes.length % 3 ? '' : 'xl:grid-cols-3'}`}>
                  {s.dishes.map((d) => (
                    <DishCard key={d.id} d={d} eager={d === DISHES[0]} />
                  ))}
                </ul>
              </section>
            );
          })}
          {!total && (
            <div className="pt-14">
              <h2 className="display text-3xl">Nothing matches both of those</h2>
              <Button
                variant="outline"
                className="mt-5"
                onClick={() => {
                  setVeg(false);
                  setHeat('any');
                }}
              >
                Show the whole menu
              </Button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
