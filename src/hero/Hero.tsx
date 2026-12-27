import { Link } from 'react-router';
import { Button } from '@/components/ui/button';

/** One dish, photographed close, filling the room. */
export function Hero() {
  return (
    <section className="on-dark relative isolate overflow-hidden bg-night text-ivory">
      <picture>
        <source media="(min-width: 40rem)" type="image/avif" srcSet="/photos/hero-1100.avif 1100w, /photos/hero-1920.avif 1920w" sizes="(min-width: 64rem) 80vw, 100vw" />
        <source media="(min-width: 40rem)" srcSet="/photos/hero.webp" />
        <source type="image/avif" srcSet="/photos/hero-phone-480.avif 480w, /photos/hero-phone-820.avif 820w" sizes="100vw" />
        <img
          src="/photos/hero-phone.webp"
          width="640"
          height="647"
          fetchPriority="high"
          alt="Rogan josh in a copper handi, topped with a red chilli and fresh coriander"
          className="hero-photo absolute inset-x-0 top-0 -z-10 h-[23.5rem] w-full object-cover lg:inset-x-auto lg:inset-y-0 lg:right-0 lg:h-full lg:w-[80%] lg:object-[50%_45%]"
        />
      </picture>
      <div className="wrap relative flex flex-col pt-[14.25rem] pb-10 lg:min-h-[min(50rem,calc(100dvh-6.5rem))] lg:justify-center lg:py-16">
        <h1 tabIndex={-1} className="display max-w-[7.2em] text-[clamp(3.2rem,7vw,6.3rem)] !leading-[0.94]">
          Seven masalas. One kitchen in Mumbai.
        </h1>
        <p className="mt-5 max-w-[27rem] text-lg leading-snug">Kolhapur’s red rassa, Bengal’s mustard fish, Kashmir’s rogan josh. Each is cooked with its own masala, ground here every morning.</p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link to="/menu">Order now</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link to="/reserve">Reserve a table</Link>
          </Button>
        </div>
        <p className="absolute top-4 right-0 bg-night/75 px-2.5 py-1 text-sm lg:top-auto lg:bottom-6">Rogan Josh, Kashmir</p>
      </div>
    </section>
  );
}
