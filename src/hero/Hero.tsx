import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { Link } from 'react-router';
import { Heat, VegMark } from '../components/bits';
import { useOrdering } from '../components/ordering';
import { REGIONS } from '../data/site';
import { dish, rupees } from '../lib/order';
import type { HeroScene } from './scene';

const still = (name: string) => `/hero/${name}-560.webp 560w, /hero/${name}-960.webp 960w`;

export function Hero() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<HeroScene | null>(null);
  const [live, setLive] = useState(false);
  const [fallback, setFallback] = useState(false);
  const [index, setIndex] = useState(0);
  const { add } = useOrdering();
  const region = REGIONS[index];
  const d = dish(region.heroDish);

  // Load the 3D scene only after the page is up, and never when motion or data should be saved.
  useEffect(() => {
    const saveData = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (saveData) {
      setFallback(true);
      return;
    }
    let gone = false;
    let timer = 0;
    let observer: ResizeObserver | undefined;
    const start = async () => {
      try {
        const { createScene } = await import('./scene');
        if (gone || !canvas.current) return;
        const s = await createScene(canvas.current, REGIONS.map((r) => ({ surface: `/dishes/${r.heroDish}-surface.webp`, colour: r.colour })));
        if (gone) return s.dispose();
        scene.current = s;
        observer = new ResizeObserver(() => s.resize());
        observer.observe(canvas.current);
        setLive(true);
        s.play();
      } catch {
        if (!gone) setFallback(true); // No WebGL: show the finished thali instead.
      }
    };
    const queue = () => {
      // A beat with the closed tin. It also lets the browser finish tearing down the last page before the GPU gets busy.
      timer = window.setTimeout(start, 1400);
    };
    if (document.readyState === 'complete') queue();
    else window.addEventListener('load', queue, { once: true });
    return () => {
      gone = true;
      clearTimeout(timer);
      window.removeEventListener('load', queue);
      observer?.disconnect();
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
    <section className="overflow-hidden bg-turmeric">
      <div className="wrap grid grid-cols-1 items-center gap-x-8 pt-9 pb-8 lg:min-h-[min(46rem,calc(100dvh-6.5rem))] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] lg:py-6">
        <div className="relative z-10">
          <h1 tabIndex={-1} className="display text-[clamp(3.1rem,7.4vw,6.4rem)] !leading-[0.94]">
            Seven masalas. One kitchen in Mumbai.
          </h1>
          <p className="mt-5 max-w-[34rem] text-lg leading-snug lg:text-xl">
            Kolhapur’s red rassa, Bengal’s mustard fish, Kashmir’s lotus stem. Each region is cooked with its own masala, ground here every morning.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link to="/menu" className="btn btn-order text-lg">
              Order now
            </Link>
            <Link to="/reserve" className="btn btn-line text-lg">
              Reserve a table
            </Link>
          </div>
        </div>

        <div className="mt-6 lg:mt-0">
          <div
            className="relative mx-auto aspect-square w-full max-w-[40rem] lg:-mt-8 lg:-mb-12 lg:max-w-[min(40rem,68dvh)]"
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
                fetchPriority="high"
                alt="A steel spice tin whose seven bowls become a thali of seven regional dishes"
                className={`size-full ${live ? 'invisible' : ''}`}
              />
            </picture>
            <canvas ref={canvas} aria-hidden="true" className={`absolute inset-0 size-full ${live ? '' : 'invisible'}`} />
          </div>

          <div className="relative z-10 mx-auto max-w-[36rem]">
            <div role="group" aria-label="Show a dish from" className="scroll-x -mx-5 flex gap-1 px-5 py-1 sm:mx-0 sm:flex-wrap sm:justify-center sm:px-0">
              {REGIONS.map((r, i) => (
                <button key={r.id} type="button" aria-pressed={i === index} onClick={() => choose(i)} className="min-h-11 shrink-0 px-3 font-medium sm:px-2 hover:underline aria-pressed:bg-kokum aria-pressed:text-white">
                  {r.name}
                </button>
              ))}
            </div>
            <div aria-live="polite" className="mt-2 flex items-center justify-between gap-4 border-t-2 border-kokum pt-3">
              <div>
                <p className="flex items-center gap-2 text-lg leading-tight font-bold">
                  <VegMark veg={d.veg} />
                  {d.name}
                </p>
                <p className="mt-1 flex flex-wrap items-center gap-x-3 text-kokum">
                  <span>{region.masala}</span>
                  <Heat level={d.spice} />
                </p>
              </div>
              <button type="button" onClick={() => add(d)} className="btn shrink-0 bg-kokum text-white hover:bg-kokum-deep">
                Add<span className="sr-only"> {d.name}</span> <span className="tabular-nums">{rupees(d.price)}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
