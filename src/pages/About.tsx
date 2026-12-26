import { Link } from 'react-router';
import { DishImage } from '../components/bits';
import { REGIONS } from '../data/site';
import { dish } from '../lib/order';

export function About() {
  return (
    <>
      <div className="bg-turmeric">
        <div className="wrap grid items-center gap-8 py-12 lg:grid-cols-[1.3fr_1fr] lg:py-16">
          <div>
            <h1 tabIndex={-1} className="display text-5xl lg:text-7xl">
              A menu that began as a spice tin
            </h1>
            <p className="mt-6 max-w-2xl text-xl leading-snug">
              The masala dabba sits next to the stove in most Indian homes: one round tin, seven small bowls, one tiny spoon that is always missing. What goes in the bowls changes every few hundred kilometres.
            </p>
          </div>
          <img src="/hero/tin-560.webp" srcSet="/hero/tin-560.webp 560w, /hero/tin-960.webp 960w" sizes="(min-width: 64rem) 480px, 80vw" width="960" height="960" alt="A closed steel masala dabba" className="mx-auto w-4/5 max-w-md lg:w-full" />
        </div>
      </div>
      <div className="wrap max-w-3xl space-y-5 py-14 text-lg lg:py-20">
        <p>Saat Masale fills each bowl from a different place. We chose seven regions whose food tastes nothing alike, and learned the one masala each of them can’t cook without.</p>
        <p>The rule in our kitchen is that they never mix. Seven masalas means seven grinding stones, seven spoons and a slightly tired morning shift. It also means the garlic of Kathiawar never turns up in a Kashmiri yakhni.</p>
      </div>
      <div className="bg-steel-light">
        <div className="wrap py-14 lg:py-20">
          <h2 className="display text-4xl lg:text-5xl">The seven</h2>
          <ol className="mt-8">
            {REGIONS.map((r) => {
              const d = dish(r.heroDish);
              return (
                <li key={r.id} className="grid gap-x-10 gap-y-4 border-t-2 border-kokum py-9 md:grid-cols-[11rem_1fr_1.2fr]">
                  <DishImage dish={d} sizes="176px" className="w-36 md:w-full" />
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
    </>
  );
}
