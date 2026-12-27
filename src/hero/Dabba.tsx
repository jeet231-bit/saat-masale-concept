import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Heat, VegMark } from '../components/bits';
import { useOrdering } from '../components/ordering';
import { REGIONS } from '../data/site';
import { dish, rupees } from '../lib/order';
import type { HeroScene } from './scene';

const still = (name: string) => `/hero/${name}-560.webp 560w, /hero/${name}-960.webp 960w`;

/** The spice tin that opens into a thali, one bowl for each region. The 3D code is fetched when this scrolls into view. */
export function Dabba() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<HeroScene | null>(null);
  const [live, setLive] = useState(false);
  const [fallback, setFallback] = useState(false);
  const [index, setIndex] = useState(0);
  const { add } = useOrdering();
  const region = REGIONS[index];
  const d = dish(region.heroDish);

  useEffect(() => {
    const saveData = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !canvas.current) return;
    if (saveData) {
      setFallback(true);
      return;
    }
    let gone = false;
    let sizes: ResizeObserver | undefined;
    const start = async () => {
      try {
        const { createScene } = await import('./scene');
        if (gone || !canvas.current) return;
        const s = await createScene(canvas.current, REGIONS.map((r) => ({ surface: `/photos/${r.heroDish}-bowl.webp`, colour: r.colour })));
        if (gone) return s.dispose();
        scene.current = s;
        sizes = new ResizeObserver(() => s.resize());
        sizes.observe(canvas.current);
        setLive(true);
        s.play();
      } catch {
        if (!gone) setFallback(true); // No WebGL: show the finished thali instead.
      }
    };
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        start();
      },
      { threshold: 0.3 },
    );
    seen.observe(canvas.current);
    return () => {
      gone = true;
      seen.disconnect();
      sizes?.disconnect();
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  function choose(i: number) {
    setIndex(i);
    scene.current?.select(i);
  }

  function at(e: PointerEvent) {
    const box = e.currentTarget.getBoundingClientRect();
    return [((e.clientX - box.left) / box.width) * 2 - 1, 1 - ((e.clientY - box.top) / box.height) * 2] as const;
  }

  return (
    <Tabs orientation="vertical" value={region.id} onValueChange={(id) => choose(REGIONS.findIndex((r) => r.id === id))} asChild>
      <section aria-labelledby="dabba-title" className="plaster on-dark overflow-hidden text-ivory">
        <div className="wrap grid grid-cols-1 items-center gap-x-6 pt-16 lg:min-h-[44rem] lg:grid-cols-[17rem_minmax(0,1fr)_16rem] lg:pt-20">
          <div>
            <h2 id="dabba-title" className="display text-4xl lg:text-5xl">
              Seven bowls, seven regions
            </h2>
            <p className="mt-4 max-w-[27rem] text-lg leading-snug">Every Indian kitchen has a round spice tin with seven bowls in it. Ours holds seven whole regions. Pick one and see what comes out.</p>
          </div>

          <div className="relative mt-10 self-end lg:mt-0">
            <svg viewBox="0 0 640 660" aria-hidden="true" className="absolute inset-x-0 bottom-0 mx-auto h-[104%] w-auto max-w-none text-turmeric" fill="none" stroke="currentColor">
              <path d="M20 662V300c0-52 30-66 44-98 12-28 40-42 72-56 34-15 44-44 78-60 44-20 76-30 106-72 30 42 62 52 106 72 34 16 44 45 78 60 32 14 60 28 72 56 14 32 44 46 44 98v362" fill="#0f040a" fillOpacity=".45" strokeOpacity=".6" strokeWidth="1.5" />
            </svg>
            <div
              className="relative mx-auto aspect-square w-full max-w-[36rem] translate-y-[5%]"
              onPointerMove={(e) => {
                if (e.pointerType !== 'mouse') return;
                const [x, y] = at(e);
                scene.current?.tilt(x, -y);
              }}
              onPointerLeave={() => scene.current?.tilt(0, 0)}
              onClick={(e) => {
                const hit = scene.current?.pick(...at(e as unknown as PointerEvent));
                if (hit !== null && hit !== undefined) choose(hit);
              }}
            >
              <picture>
                {!fallback && <source media="(prefers-reduced-motion: no-preference)" srcSet={still('tin')} sizes="(min-width: 64rem) 600px, 92vw" />}
                <img
                  src="/hero/thali-960.webp"
                  srcSet={still('thali')}
                  sizes="(min-width: 64rem) 600px, 92vw"
                  width="960"
                  height="960"
                  loading="lazy"
                  alt="A brass spice tin whose seven bowls become a thali of seven regional dishes"
                  className={`size-full ${live ? 'invisible' : ''}`}
                />
              </picture>
              <canvas ref={canvas} aria-hidden="true" className={`absolute inset-0 size-full ${live ? '' : 'invisible'}`} />
            </div>
          </div>

          <div className="relative z-10 pb-14 lg:pb-16">
            <TabsList aria-label="Region" className="scroll-x -mx-5 px-2 lg:mx-0 lg:flex-col lg:border-l lg:border-turmeric/40 lg:px-0">
              {REGIONS.map((r) => (
                <TabsTrigger key={r.id} value={r.id} className="text-left data-[state=active]:bg-transparent data-[state=active]:text-turmeric lg:-ml-px lg:border-l-2 lg:border-transparent lg:px-5 lg:text-lg lg:data-[state=active]:border-turmeric">
                  {r.name}
                </TabsTrigger>
              ))}
            </TabsList>
            <TabsContent value={region.id} className="mt-3 border-t border-turmeric/40 pt-4 lg:mt-6 lg:min-h-52">
              <p className="flex items-start gap-2 text-lg leading-tight font-bold">
                <span className="mt-0.5 flex">
                  <VegMark veg={d.veg} />
                </span>
                {d.name}
              </p>
              <p className="mt-1.5 flex flex-wrap items-center gap-x-3 text-petal">
                {region.masala}
                <Heat level={d.spice} />
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
                <Button onClick={() => add(d)}>
                  Add<span className="sr-only"> {d.name}</span> <span className="tabular-nums">{rupees(d.price)}</span>
                </Button>
                <Link to={`/menu#${region.id}`} className="link py-2 font-medium text-turmeric">
                  All from {region.name}
                </Link>
              </div>
            </TabsContent>
          </div>
        </div>
      </section>
    </Tabs>
  );
}
