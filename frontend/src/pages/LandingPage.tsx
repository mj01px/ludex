import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatedCounter } from '../components/landing/AnimatedCounter';
import { FaqAccordion, type FaqItem } from '../components/landing/FaqAccordion';
import { Reveal } from '../components/landing/Reveal';
import { useFeaturedGamesQuery, useGamesQuery } from '../hooks/useGames';
import { STORE_META } from '../lib/store';
import type { GameDetail } from '../types/game';

// Curated hero picks. Swapping the featured games (or replacing this constant
// with a backend "featured" endpoint later) is the only change needed — the
// stack itself just renders whatever list it gets. The gradient doubles as
// the loading skeleton and as the backdrop behind the cover art.
const HERO_PICKS = [
  { slug: 'the-witcher-3-wild-hunt', gradient: 'from-amber-900 to-neutral-900', fallbackGenre: 'RPG' },
  { slug: 'marvel-s-spider-man-2', gradient: 'from-red-950 to-neutral-900', fallbackGenre: 'Ação e aventura' },
  { slug: 'hollow-knight', gradient: 'from-[#0068F5] to-neutral-950', fallbackGenre: 'Metroidvania' },
] as const;

const HERO_SLUGS = HERO_PICKS.map((pick) => pick.slug);

function lowestListing(game: GameDetail): { price: number; currency: string } | null {
  let lowest: { price: number; currency: string } | null = null;
  for (const listing of game.storeListings) {
    if (listing.price !== null && (lowest === null || listing.price < lowest.price)) {
      lowest = { price: listing.price, currency: listing.currency };
    }
  }
  return lowest;
}

function formatPrice({ price, currency }: { price: number; currency: string }): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency }).format(price);
}

// Carousel slots the three cards rotate through, always in the same
// right -> center -> left flow. Every card is anchored at left-1/2 and each
// slot is expressed only as transform (translate/rotate/scale) + opacity —
// compositor-only properties, so the motion never touches layout. `x` uses
// cqw units (% of the stack container's width) to keep the old 16%/50%/84%
// geometry responsive.
const HERO_SLOTS = [
  { x: '34cqw', y: 48, rotate: 6, scale: 0.9, z: 20, opacity: 0.9 },
  { x: '0cqw', y: 0, rotate: 0, scale: 1, z: 30, opacity: 1 },
  { x: '-34cqw', y: 48, rotate: -6, scale: 0.9, z: 10, opacity: 0.9 },
] as const;

const HERO_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

const STEPS = [
  {
    label: 'PASSO 01',
    title: 'Busque o jogo',
    body: 'Digite o nome no catálogo. Sem cadastro, sem paywall. A busca é livre pra qualquer visitante.',
  },
  {
    label: 'PASSO 02',
    title: 'Compare o preço',
    body: 'Veja Steam, Epic, GOG, Nuuvem e o preço da própria Ludex lado a lado, já ordenados do mais barato.',
  },
  {
    label: 'PASSO 03',
    title: 'Veja o resto',
    body: 'Notas de review, jogadores ativos, tags e jogos parecidos, tudo na mesma página, sem abrir mais abas.',
  },
  {
    label: 'PASSO 04',
    title: 'Compre onde quiser',
    body: 'A Ludex só compara. A compra acontece na loja que você escolher, no site de sempre.',
  },
];

// One line icon per step, in the same order as STEPS. Kept monochrome
// (currentColor) so the card's text color drives them.
const STEP_ICONS = [
  // search — busque o jogo
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3-3" />
  </svg>,
  // price tag — compare o preço
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
    <path d="M12.6 2.6A2 2 0 0 0 11.2 2H4a2 2 0 0 0-2 2v7.2a2 2 0 0 0 .6 1.4l8 8a2 2 0 0 0 2.8 0l7.2-7.2a2 2 0 0 0 0-2.8z" />
    <path d="M7 7h.01" />
  </svg>,
  // bars — veja o resto (reviews, players, tags)
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
    <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
  </svg>,
  // bag — compre onde quiser
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
    <path d="M6 8h12l-1 12H7z" />
    <path d="M9 8V6a3 3 0 0 1 6 0v2" />
  </svg>,
];

const ADVANTAGES = [
  { icon: '▯', title: '100% no navegador', body: 'Não precisa instalar nada. Funciona no celular ou no computador, direto pelo navegador.' },
  { icon: '◈', title: 'Preços reais', body: 'Os preços vêm da API pública do IsThereAnyDeal, que agrega Steam, Epic, GOG e Nuuvem.' },
  { icon: '▤', title: 'Sem afiliado escondido', body: 'O preço que você vê é o preço da loja. Nenhum link de afiliado inflando ou escondendo valor.' },
  { icon: '✦', title: 'Recomendações', body: 'Jogos parecidos por gênero aparecem na mesma página, pra ajudar a descobrir o próximo jogo.' },
  { icon: '⟳', title: 'Catálogo crescendo', body: 'Novos jogos são adicionados manualmente toda semana. Projeto ativo, não abandonado.' },
];

const FAQS: FaqItem[] = [
  {
    question: 'Isso é uma loja de verdade?',
    answer:
      'Não. A Ludex é um projeto de portfólio e não vende nada. O preço "Ludex" que aparece no comparador é ilustrativo, definido manualmente, só pra completar a experiência de comparação.',
  },
  {
    question: 'De onde vêm os preços?',
    answer: 'Da API pública do IsThereAnyDeal (ITAD), que agrega preços de Steam, Epic, GOG e Nuuvem.',
  },
  {
    question: 'Precisa criar conta pra comparar preço?',
    answer: 'Não. O catálogo e a comparação de preços são públicos. Conta só é necessária pra área administrativa.',
  },
  {
    question: 'Com que frequência os preços atualizam?',
    answer: 'Um job agendado resincroniza periodicamente os preços dos jogos que já estão no catálogo.',
  },
  {
    question: 'Dá pra sugerir um jogo novo?',
    answer: 'Ainda não existe um formulário público. Por enquanto o catálogo é curado manualmente.',
  },
];

function GamePosterCard({
  pick,
  game,
  slot,
  isWrapping,
}: {
  pick: (typeof HERO_PICKS)[number];
  game: GameDetail | null;
  slot: (typeof HERO_SLOTS)[number];
  isWrapping: boolean;
}) {
  const lowest = game ? lowestListing(game) : null;
  const faceClasses = `relative block h-full w-full overflow-hidden rounded-2xl bg-gradient-to-br ${pick.gradient} p-4 shadow-[0_20px_50px_rgba(0,0,0,.35)] ring-1 ring-white/10`;

  return (
    <div
      className="absolute top-8 left-1/2 aspect-[2/3] w-48 will-change-transform sm:w-56"
      style={{
        // While wrapping the card keeps the lowest z so it slides *behind*
        // the deck — z-index can't animate, and swapping it mid-flight is
        // what made cards visibly "pierce" each other.
        zIndex: isWrapping ? 5 : slot.z,
        opacity: slot.opacity,
        transform: `translateX(calc(-50% + ${slot.x})) translateY(${slot.y}px) rotate(${slot.rotate}deg) scale(${slot.scale})`,
        transition: `transform 1400ms ${HERO_EASE}, opacity 1400ms ${HERO_EASE}`,
      }}
    >
      {game ? (
        <Link to={`/jogos/${game.slug}`} className={faceClasses} draggable={false}>
          {game.coverUrl && (
            <img
              src={game.coverUrl}
              alt=""
              draggable={false}
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}
          <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />
          {lowest && (
            <span className="absolute top-3 right-3 rounded-full bg-[#00E8F5] px-2 py-0.5 text-[11px] font-extrabold text-neutral-900">
              {formatPrice(lowest)}
            </span>
          )}
          <div className="relative flex h-full flex-col justify-end">
            <p className="text-[10px] font-semibold tracking-widest text-white/70 uppercase">
              {game.genres[0] ?? pick.fallbackGenre}
            </p>
            <p className="mt-1 text-lg leading-tight font-extrabold text-white">{game.name}</p>
          </div>
        </Link>
      ) : (
        <div className={`${faceClasses} animate-pulse`} />
      )}
    </div>
  );
}

function HeroGameStack() {
  const [step, setStep] = useState(0);
  const featured = useFeaturedGamesQuery(HERO_SLUGS);
  const count = HERO_PICKS.length;

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // Skipping ticks while the tab is hidden keeps transitions from piling
    // up and firing all at once when the user comes back.
    const id = setInterval(() => {
      if (!document.hidden) setStep((s) => s + 1);
    }, 3500);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="relative h-[440px] w-full max-w-lg [container-type:inline-size] sm:h-[480px]">
      {HERO_PICKS.map((pick, index) => {
        const slotIndex = (index + step) % count;
        const prevSlotIndex = (index + step - 1 + count) % count;
        // The card leaving the leftmost slot has to cross the whole stack to
        // reach the right again. It slides behind the deck (lowest z) with
        // the same transition as every other move — no extra effect on top.
        const isWrapping = prevSlotIndex === count - 1 && slotIndex === 0;
        return (
          <GamePosterCard
            key={pick.slug}
            pick={pick}
            game={featured[index].data?.data ?? null}
            slot={HERO_SLOTS[slotIndex]}
            isWrapping={isWrapping}
          />
        );
      })}
    </div>
  );
}

function AdvantagesCarousel() {
  const scrollerRef = useRef<HTMLDivElement>(null);

  return (
    <div>
      <div className="mb-8">
        <span className="inline-block rounded-full bg-neutral-900 px-6 py-3 text-[11px] font-extrabold tracking-widest text-white">
          POR QUE A LUDEX
        </span>
        <h2 className="mt-6 text-4xl font-bold tracking-tight text-neutral-900 sm:text-[44px]">
          Feito pra ser{' '}
          <span className="animate-[shine_3s_linear_infinite] bg-[length:200%_auto] bg-gradient-to-r from-[#0068F5] via-[#00E8F5] to-[#0068F5] bg-clip-text text-transparent">
            fácil de verdade
          </span>
        </h2>
        <p className="mt-3 text-base text-neutral-600">Comparar preço de jogo não devia dar trabalho.</p>
      </div>
      <div ref={scrollerRef} className="flex gap-6 overflow-x-auto pb-2 [scrollbar-width:none]">
        {ADVANTAGES.map((advantage) => (
          <div
            key={advantage.title}
            className="relative flex min-h-[320px] min-w-[300px] flex-col justify-center overflow-hidden rounded-3xl bg-white p-8 text-center"
          >
            <div className="relative z-10 mb-3 text-2xl font-bold tracking-tight text-neutral-900">
              {advantage.title}
            </div>
            <div className="relative z-10 text-sm leading-relaxed text-neutral-600">{advantage.body}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function LandingPage() {
  const { data: gamesData } = useGamesQuery({ perPage: 1 });
  const totalGames = gamesData?.meta.total;
  const storeCount = Object.keys(STORE_META).length;

  return (
    <div className="min-h-svh overflow-x-hidden bg-white text-neutral-900">
      {/* NAV */}
      <nav className="fixed top-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full bg-neutral-900 py-2.5 pr-2.5 pl-4 whitespace-nowrap shadow-[0_12px_32px_rgba(0,0,0,.28)]">
        <span className="border-r border-white/15 py-1.5 pr-4">
          <img src="/logos/ludex-white.png" alt="Ludex" className="h-5 w-auto" />
        </span>
        <div className="hidden items-center gap-5 px-2 text-[13.5px] font-semibold text-white md:flex">
          <a href="#como" className="hover:text-[#00B8F5]">Como funciona</a>
          <a href="#vantagens" className="hover:text-[#00B8F5]">Vantagens</a>
          <a href="#faq" className="hover:text-[#00B8F5]">FAQ</a>
        </div>
        <Link to="/entrar" className="px-3 text-[13.5px] font-semibold text-white hover:text-[#00B8F5]">
          Entrar
        </Link>
        <Link
          to="/catalog"
          className="rounded-full bg-white px-5 py-2.5 text-sm font-bold text-neutral-900 hover:bg-[#00B8F5]"
        >
          Ver catálogo
        </Link>
      </nav>

      {/* HERO */}
      <header className="mx-auto grid max-w-[1400px] grid-cols-1 items-center gap-10 px-6 pt-48 pb-10 md:grid-cols-2 md:gap-24 md:px-6 md:pt-52">
        <div>
          <h1 className="text-[42px] leading-[1.08] font-bold tracking-[-2px] text-neutral-900 sm:text-[56px]">
            Compare preços.
            <br />
            Ache seu{' '}
            <span className="animate-[shine_3s_linear_infinite] bg-[length:200%_auto] bg-gradient-to-r from-[#0068F5] via-[#00E8F5] to-[#0068F5] bg-clip-text text-transparent">
              próximo jogo
            </span>
            .
          </h1>
          <p className="mt-6 max-w-md text-base leading-relaxed text-neutral-600 sm:text-[17px]">
            Steam, Epic, GOG, Nuuvem e o preço da própria Ludex, <b>lado a lado</b>, num só lugar.{' '}
            <b>Sem cadastro</b> e <b>sem afiliado</b> turvando o preço real.
          </p>
          <Link
            to="/catalog"
            className="mt-8 inline-flex items-center gap-3.5 rounded-full bg-neutral-900 py-2.5 pr-2.5 pl-6 text-[15px] font-bold text-white hover:bg-neutral-800"
          >
            Ver catálogo
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#008DF5] text-lg text-white">
              →
            </span>
          </Link>
        </div>
        <div className="flex items-center justify-center md:justify-end">
          <HeroGameStack />
        </div>
      </header>

      {/* STORE MARQUEE */}
      <div className="mx-auto mt-20 max-w-[1000px] overflow-hidden py-6 [mask-image:linear-gradient(to_right,transparent,#000_15%,#000_85%,transparent)]">
        <div className="flex w-max animate-[marqx_22s_linear_infinite] items-center gap-24 opacity-50 grayscale">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex items-center gap-24">
              <img src="/logos/nuuvem.png" alt="Nuuvem" className="h-6 w-auto" />
              <img src="/logos/epic-games.png" alt="Epic Games" className="h-8 w-auto" />
              <img src="/logos/ludex-black.png" alt="Ludex" className="h-6 w-auto" />
              <img src="/logos/gog.png" alt="GOG" className="h-7 w-auto" />
              <img src="/logos/steam.png" alt="Steam" className="h-6 w-auto" />
            </div>
          ))}
        </div>
      </div>

      {/* STATS */}
      <section className="mx-auto mt-28 grid max-w-5xl grid-cols-2 gap-8 px-6 py-10 text-center md:grid-cols-4">
        <Reveal>
          <div className="animate-[shine_3s_linear_infinite] bg-[length:200%_auto] bg-gradient-to-r from-[#0068F5] via-[#00E8F5] to-[#0068F5] bg-clip-text text-[40px] font-extrabold tracking-tight text-transparent">
            {totalGames !== undefined ? (
              <AnimatedCounter end={totalGames} prefix="+" />
            ) : (
              <span className="inline-block h-10 w-16 animate-pulse rounded bg-neutral-200 align-middle" />
            )}
          </div>
          <p className="mt-1.5 text-sm text-neutral-600">
            jogos no <b>catálogo</b>
          </p>
        </Reveal>
        <Reveal delayMs={80}>
          <div className="animate-[shine_3s_linear_infinite] bg-[length:200%_auto] bg-gradient-to-r from-[#0068F5] via-[#00E8F5] to-[#0068F5] bg-clip-text text-[40px] font-extrabold tracking-tight text-transparent">
            <AnimatedCounter end={storeCount} />
          </div>
          <p className="mt-1.5 text-sm text-neutral-600">
            lojas comparadas por <b>jogo</b>
          </p>
        </Reveal>
        <Reveal delayMs={160}>
          <div className="animate-[shine_3s_linear_infinite] bg-[length:200%_auto] bg-gradient-to-r from-[#0068F5] via-[#00E8F5] to-[#0068F5] bg-clip-text text-[40px] font-extrabold tracking-tight text-transparent">
            <AnimatedCounter end={100} suffix="%" />
          </div>
          <p className="mt-1.5 text-sm text-neutral-600">
            grátis pra <b>comparar</b>
          </p>
        </Reveal>
        <Reveal delayMs={240}>
          <div className="animate-[shine_3s_linear_infinite] bg-[length:200%_auto] bg-gradient-to-r from-[#0068F5] via-[#00E8F5] to-[#0068F5] bg-clip-text text-[40px] font-extrabold tracking-tight text-transparent">0</div>
          <p className="mt-1.5 text-sm text-neutral-600">
            cadastro <b>necessário</b>
          </p>
        </Reveal>
      </section>

      {/* COMO FUNCIONA */}
      <section id="como" className="mx-auto max-w-[1400px] px-6 py-20 md:px-12">
        <Reveal>
          <div className="text-center">
            <span className="inline-block rounded-full bg-neutral-900 px-6 py-3 text-[11px] font-extrabold tracking-widest text-white">
              PASSO A PASSO
            </span>
            <h2 className="mt-6 text-4xl font-bold tracking-tight text-neutral-900 sm:text-[44px]">Como funciona</h2>
            <p className="mx-auto mt-3 max-w-md text-base text-neutral-600">
              Sem burocracia. Só comparação <b>rápida e confiável</b>.
            </p>
          </div>
        </Reveal>
        <div className="mt-16 grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">
          {/* LEFT — lifestyle shot of the catalog in use. Its edges fade to
              white, so it bleeds into the page with no framing/chrome. Lives at
              public/screenshots/como-funciona.jpg. */}
          <Reveal>
            <img
              src="/screenshots/como-funciona.jpg"
              alt="Catálogo da Ludex em uso"
              className="w-full"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          </Reveal>

          {/* RIGHT — steps stacked vertically. */}
          <div className="relative">
            <div className="flex flex-col gap-5">
              {STEPS.map((step, index) => (
                <Reveal key={step.title} delayMs={index * 100}>
                  <div className="relative flex gap-5 rounded-3xl border border-neutral-100 bg-white p-6 shadow-[0_10px_30px_rgba(0,0,0,.05)] transition duration-300 will-change-transform hover:-translate-y-2">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#008DF5]/10 text-[#0068F5]">
                      {STEP_ICONS[index]}
                    </div>
                    <div>
                      <p className="mb-1 text-[11px] font-extrabold tracking-widest text-[#008DF5]">{step.label}</p>
                      <p className="mb-2 text-lg font-bold text-neutral-900">{step.title}</p>
                      <p className="text-sm leading-relaxed text-neutral-600">{step.body}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* VANTAGENS */}
      <section id="vantagens" className="mx-4 rounded-[32px] bg-neutral-100 px-6 py-20 md:px-12">
        <Reveal>
          <AdvantagesCarousel />
        </Reveal>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto grid max-w-[1200px] grid-cols-1 gap-14 px-6 py-24 md:grid-cols-[1fr_1.6fr] md:px-12">
        <Reveal>
          <div>
            <h2 className="text-[34px] font-bold tracking-tight text-neutral-900">Perguntas frequentes</h2>
            <p className="mt-4 text-[15px] leading-relaxed text-neutral-600">
              Tire suas dúvidas sobre como o comparador da Ludex funciona por baixo dos panos.
            </p>
          </div>
        </Reveal>
        <Reveal delayMs={120}>
          <FaqAccordion items={FAQS} />
        </Reveal>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-[1300px] px-6 pb-6">
        <div className="rounded-[32px] bg-gradient-to-br from-[#008DF5] to-[#00B8F5] px-8 py-16 text-white md:px-16">
          <Reveal>
            <div className="max-w-xl">
              <h2 className="text-[34px] leading-tight font-bold tracking-tight sm:text-[42px]">
                Pronto pra parar de abrir <b>10 abas</b> pra comparar preço?
              </h2>
              <p className="mt-4 text-base opacity-95">
                Veja o catálogo, compare Steam, Epic, GOG, Nuuvem e Ludex, e decida onde comprar.
              </p>
              <Link
                to="/catalog"
                className="mt-8 inline-flex items-center gap-3 rounded-full bg-white px-7 py-4 text-[13px] font-extrabold tracking-wide text-[#0068F5] hover:bg-[#00B8F5]"
              >
                VER CATÁLOGO
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#008DF5] text-sm text-white">
                  ↗
                </span>
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="mx-auto max-w-[1300px] px-6 pt-10 pb-16">
        <div className="grid grid-cols-1 gap-6">
          <div className="rounded-3xl bg-neutral-100 p-10">
            <div className="grid grid-cols-2 gap-8 border-b border-neutral-200 pb-7 sm:grid-cols-3">
              <div>
                <p className="mb-4 text-[11px] font-extrabold tracking-widest text-neutral-400">PRODUTO</p>
                <div className="flex flex-col gap-3 text-sm font-semibold text-neutral-700">
                  <a href="#como" className="hover:text-[#008DF5]">Como funciona</a>
                  <a href="#vantagens" className="hover:text-[#008DF5]">Vantagens</a>
                  <Link to="/catalog" className="hover:text-[#008DF5]">Catálogo</Link>
                </div>
              </div>
              <div>
                <p className="mb-4 text-[11px] font-extrabold tracking-widest text-neutral-400">PROJETO</p>
                <div className="flex flex-col gap-3 text-sm font-semibold text-neutral-700">
                  <a href="#faq" className="hover:text-[#008DF5]">FAQ</a>
                </div>
              </div>
              <div>
                <p className="mb-4 text-[11px] font-extrabold tracking-widest text-neutral-400">CONTA</p>
                <div className="flex flex-col gap-3 text-sm font-semibold text-neutral-700">
                  <Link to="/entrar" className="hover:text-[#008DF5]">Entrar</Link>
                  <Link to="/cadastro" className="hover:text-[#008DF5]">Criar conta</Link>
                </div>
              </div>
            </div>
            <p className="mt-6 text-[13px] font-semibold text-neutral-500">© 2026 Ludex.</p>
          </div>
        </div>
      </footer>

      <style>{`
        @keyframes marqx { from { transform: translateX(0); } to { transform: translateX(-50%); } }
        @keyframes shine { to { background-position: -200% center; } }
      `}</style>
    </div>
  );
}
