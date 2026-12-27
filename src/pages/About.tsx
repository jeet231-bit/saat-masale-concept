import { useEffect } from 'react';
import { Link, useLocation } from 'react-router';
import { ArchPhoto, DishImage, Motif } from '../components/bits';
import { CREDITS } from '../data/credits';
import { REGIONS } from '../data/site';
import { dish } from '../lib/order';

const LICENCES = {
  Unsplash: 'https://unsplash.com/license',
  'CC BY 2.0': 'https://creativecommons.org/licenses/by/2.0/',
  'CC BY-SA 4.0': 'https://creativecommons.org/licenses/by-sa/4.0/',
};

export function About() {
  const { hash } = useLocation();
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash]);
  return (
    <>
      <div className="plaster on-dark text-ivory">
        <div className="wrap grid items-center gap-8 py-12 lg:grid-cols-[1.5fr_1fr] lg:py-20">
          <div>
            <h1 tabIndex={-1} className="display text-5xl lg:text-7xl">
              A menu that began as a spice tin
            </h1>
            <p className="mt-6 max-w-2xl text-xl leading-snug">
              The masala dabba sits next to the stove in most Indian homes: one round tin, seven small bowls, one tiny spoon that is always missing. What goes in the bowls changes every few hundred kilometres.
            </p>
          </div>
          <ArchPhoto eager name="spices" sizes="(min-width: 64rem) 400px, 70vw" alt="A steel masala dabba from above, its seven bowls filled with spices" className="mx-auto w-3/4 max-w-sm lg:w-full" />
        </div>
      </div>
      <div className="wrap max-w-3xl space-y-5 py-14 text-lg lg:py-20 lg:text-xl">
        <p>Saat Masale fills each bowl from a different place. We chose seven regions whose food tastes nothing alike, and learned the one masala each of them can’t cook without.</p>
        <p>The rule in our kitchen is that they never mix. Seven masalas means seven grinding stones, seven spoons and a slightly tired morning shift. It also means the garlic of Kathiawar never turns up in a Kashmiri yakhni.</p>
        <Motif className="pt-8" />
      </div>
      <div>
        <div className="wrap pb-14 lg:pb-20">
          <h2 className="display text-4xl lg:text-5xl">The seven</h2>
          <ol className="mt-8">
            {REGIONS.map((r) => {
              const d = dish(r.heroDish);
              return (
                <li key={r.id} className="grid gap-x-10 gap-y-4 border-t border-line py-9 md:grid-cols-[17rem_1fr_1.2fr]">
                  <DishImage dish={d} sizes="(min-width: 48rem) 290px, 92vw" className="aspect-[4/3] w-full object-cover" />
                  <div>
                    <h3 className="display text-3xl">{r.name}</h3>
                    <p lang="hi" className="display mt-1 text-xl text-kokum-soft">
                      {r.devanagari}
                    </p>
                    <p className="mt-4 text-lg font-bold">{r.masala}</p>
                    <p className="mt-1">{r.ingredients}</p>
                  </div>
                  <div>
                    <p className="text-lg">{r.story}</p>
                    <Link to={`/menu#${r.id}`} className="link mt-3 inline-block py-1 font-semibold">
                      Try it in the {d.name}
                    </Link>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
      <section id="photo-credits" aria-labelledby="credits-title" className="wrap border-t border-line py-14">
        <h2 id="credits-title" className="display text-3xl">
          Photo credits
        </h2>
        <p className="mt-3 max-w-2xl">These are free stock photos, chosen because they show the dish named. We cropped them and adjusted their light and colour. The cropped versions of the CC BY-SA photos are shared under the same licence.</p>
        <ul className="mt-6 grid gap-x-10 text-sm sm:grid-cols-2 lg:grid-cols-3">
          {Object.entries(CREDITS).map(([id, c]) => (
            <li key={id} className="border-t border-line py-2.5">
              <span className="font-semibold">{c.use}</span>
              <br />
              <a href={c.link} className="link inline-block py-1">
                {c.by}
              </a>
              {', '}
              <a href={LICENCES[c.licence]} className="link inline-block py-1">
                {c.licence}
              </a>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
