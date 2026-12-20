import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight, Moon, Sun, Sunrise } from 'lucide-react';
import { HERO_ASSETS } from '../data/residences';
import { ArchitecturalImage } from './ArchitecturalImage';

interface CliffsideScrollHeroProps {
  onExploreProjects: () => void;
  onInspectFlagship: () => void;
}

export function CliffsideScrollHero({
  onExploreProjects,
  onInspectFlagship,
}: CliffsideScrollHeroProps) {
  const containerRef = useRef<HTMLElement | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [manualLight, setManualLight] = useState<number | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    let rafId = 0;

    const updateProgress = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(el.offsetHeight - window.innerHeight, 1);
      const raw = Math.min(Math.max(-rect.top / scrollable, 0), 1);
      setScrollProgress(raw);
    };

    const handleScroll = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        // Release manual override once the user actively scrolls through the hero
        setManualLight(null);
        updateProgress();
      });
    };

    updateProgress();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', updateProgress);
    };
  }, []);

  // Effective architectural lighting blend: 0 = daylight, 0.5 = dusk, 1 = night illumination
  const lightBlend = manualLight !== null ? manualLight : scrollProgress;

  // Smooth phase opacities for choreographed editorial copy
  const dayCopyOpacity = Math.max(0, Math.min(1, 1 - lightBlend * 2.1));
  const nightCopyOpacity = Math.max(0, Math.min(1, (lightBlend - 0.42) * 2.2));

  // Compositor-only multi-layer parallax math
  const mediaScale = reducedMotion ? 1 : 1 + lightBlend * 0.08;
  const mediaShiftY = reducedMotion ? 0 : -lightBlend * 28;
  const horizonShiftY = reducedMotion ? 0 : lightBlend * 18;
  const frameScale = reducedMotion ? 1 : 1 + lightBlend * 0.025;

  const activeTimeLabel =
    lightBlend < 0.33 ? '16:40 · Дневной свет' : lightBlend < 0.72 ? '19:15 · Сумерки' : '21:30 · Ночной сценарий';

  return (
    <section
      id="top"
      ref={containerRef}
      className="relative h-[195vh] md:h-[235vh] bg-[#090A0C]"
      aria-label="Вилла Скала 01 — смена дневного и ночного освещения при прокрутке"
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {/* Layer 1: Daylight cliffside house base */}
        <div
          className="absolute inset-0 will-change-transform"
          style={{
            transform: `translate3d(0, ${mediaShiftY}px, 0) scale(${mediaScale})`,
          }}
        >
          <ArchitecturalImage
            src={HERO_ASSETS.day}
            alt="Консольная вилла SKALA из архитектурного бетона и стекла на краю скалы при дневном свете"
            loading="eager"
            className="w-full h-full object-cover object-center"
            fallbackTitle="Вилла Скала 01 — Дневной свет"
          />
        </div>

        {/* Layer 2: Pixel-aligned twilight & illuminated night cross-fade */}
        <div
          className="absolute inset-0 will-change-transform"
          style={{
            opacity: lightBlend,
            transform: `translate3d(0, ${mediaShiftY}px, 0) scale(${mediaScale})`,
          }}
        >
          <ArchitecturalImage
            src={HERO_ASSETS.night}
            alt="Консольная вилла SKALA ночью с тёплой архитектурной подсветкой панорамных окон и бассейна"
            loading="eager"
            className="w-full h-full object-cover object-center"
            fallbackTitle="Вилла Скала 01 — Ночной сценарий"
          />
        </div>

        {/* Layer 3: Dynamic atmospheric depth & warm architectural glow overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(105deg, rgba(9,10,12,0.88) 0%, rgba(9,10,12,0.56) 44%, rgba(9,10,12,0.18) 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(to top, rgba(9,10,12,0.94) 0%, rgba(9,10,12,0.28) 38%, rgba(9,10,12,0.22) 100%)',
          }}
        />

        {/* Layer 4: Subtle architectural sightlines moving at distinct parallax depth */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden lg:block absolute inset-x-12 top-24 bottom-24 border-x border-white/[0.06] will-change-transform"
          style={{
            transform: `translate3d(0, ${horizonShiftY}px, 0) scale(${frameScale})`,
          }}
        >
          <div className="absolute right-6 top-6 text-right font-mono text-[11px] tracking-wider text-[#F4F2EE]/60 tabular-nums">
            <div>43°35&apos;N · 39°43&apos;E</div>
            <div className="mt-1 text-[#C9975B]">+142,0 М · СОЧИ</div>
          </div>
        </div>

        {/* Main Hero Editorial Content Stage */}
        <div className="relative z-10 h-full max-w-[1440px] mx-auto px-6 lg:px-12 flex flex-col justify-between pt-24 pb-8 md:pb-10">
          {/* Top quiet architectural coordinate line */}
          <div className="flex items-center justify-between text-xs text-[#D6D3CD]/85">
            <div className="flex items-center gap-2.5">
              <span>Архитектурное бюро</span>
              <span aria-hidden="true" className="text-[#C9975B]">·</span>
              <span>Москва</span>
              <span aria-hidden="true" className="text-[#C9975B]">·</span>
              <span>Сочи</span>
              <span aria-hidden="true" className="text-[#C9975B]">·</span>
              <span>Алматы</span>
            </div>
            <div className="hidden sm:block font-mono text-xs tabular-nums text-[#D6D3CD]/80">
              {activeTimeLabel}
            </div>
          </div>

          {/* Center dual-chapter editorial narrative */}
          <div className="relative max-w-2xl my-auto">
            {/* Chapter 1: Daylight Architectural Manifesto */}
            <div
              className="transition-transform duration-150 will-change-transform"
              style={{
                opacity: dayCopyOpacity,
                transform: reducedMotion
                  ? 'none'
                  : `translate3d(0, ${-lightBlend * 36}px, 0)`,
                pointerEvents: dayCopyOpacity > 0.2 ? 'auto' : 'none',
              }}
            >
              <p className="text-xs sm:text-sm font-medium text-[#C9975B] mb-4">
                Частная архитектура сложного рельефа
              </p>
              <h1 className="font-display font-normal text-[#F4F2EE] leading-[1.03] tracking-[-0.015em] text-[clamp(2.65rem,5.4vw,4.9rem)]">
                Дома, вписанные в рельеф скал
              </h1>
              <p className="mt-6 text-base sm:text-lg text-[#D6D3CD] leading-relaxed max-w-xl">
                Проектируем и возводим консольные резиденции из архитектурного бетона,
                бесрамного стекла и обожжённого кедра на обрывах, горных склонах и берегах озёр.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-5">
                <button
                  type="button"
                  onClick={onExploreProjects}
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 text-sm font-semibold text-[#090A0C] bg-[#F4F2EE] hover:bg-[#C9975B] transition-colors duration-150 rounded-sm whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9975B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#090A0C]"
                >
                  Смотреть резиденции
                  <ArrowUpRight className="w-4 h-4" />
                </button>
                <span className="inline-flex items-center gap-2 text-xs text-[#D6D3CD]/80">
                  <ArrowDown className="w-3.5 h-3.5 text-[#C9975B]" />
                  Листайте вниз для ночного сценария
                </span>
              </div>
            </div>

            {/* Chapter 2: Illuminated Night Reveal */}
            <div
              className="absolute inset-0 flex flex-col justify-center will-change-transform"
              style={{
                opacity: nightCopyOpacity,
                transform: reducedMotion
                  ? 'none'
                  : `translate3d(0, ${(1 - nightCopyOpacity) * 28}px, 0)`,
                pointerEvents: nightCopyOpacity > 0.25 ? 'auto' : 'none',
              }}
            >
              <p className="text-xs sm:text-sm font-medium text-[#C9975B] mb-4">
                Вилла Скала 01 · Вечерний сценарий
              </p>
              <h2 className="font-display font-normal text-[#F4F2EE] leading-[1.05] tracking-[-0.015em] text-[clamp(2.4rem,4.8vw,4.3rem)]">
                Свет как часть конструкции
              </h2>
              <p className="mt-5 text-base sm:text-lg text-[#D6D3CD] leading-relaxed max-w-xl">
                После заката встроенный контур 2700K подчёркивает девятиметровый вылет
                бетонной плиты, оставляя интерьер открытым морскому горизонту.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm font-mono tabular-nums text-[#F4F2EE]/90">
                <span>480 м²</span>
                <span aria-hidden="true" className="text-[#C9975B]">·</span>
                <span>Консоль 9,4 м</span>
                <span aria-hidden="true" className="text-[#C9975B]">·</span>
                <span>Панорама 270°</span>
                <span aria-hidden="true" className="text-[#C9975B]">·</span>
                <span>Свет 2700K</span>
              </div>

              <div className="mt-7">
                <button
                  type="button"
                  onClick={onInspectFlagship}
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 text-sm font-semibold text-[#090A0C] bg-[#C9975B] hover:bg-[#D9A96E] transition-colors duration-150 rounded-sm whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F4F2EE]"
                >
                  Открыть досье виллы
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Bottom interactive lighting & scroll progress bar */}
          <div className="pt-4 border-t border-white/[0.12] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            {/* Interactive Lighting Mode Controls */}
            <div className="flex items-center gap-1 p-1 bg-[#090A0C]/75 backdrop-blur-md border border-white/[0.1] rounded-sm w-fit">
              <button
                type="button"
                onClick={() => setManualLight(0)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 ${
                  lightBlend < 0.33
                    ? 'bg-[#F4F2EE] text-[#090A0C]'
                    : 'text-[#D6D3CD] hover:text-[#F4F2EE]'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
                День
              </button>
              <button
                type="button"
                onClick={() => setManualLight(0.55)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 ${
                  lightBlend >= 0.33 && lightBlend < 0.72
                    ? 'bg-[#F4F2EE] text-[#090A0C]'
                    : 'text-[#D6D3CD] hover:text-[#F4F2EE]'
                }`}
              >
                <Sunrise className="w-3.5 h-3.5" />
                Сумерки
              </button>
              <button
                type="button"
                onClick={() => setManualLight(1)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 ${
                  lightBlend >= 0.72
                    ? 'bg-[#C9975B] text-[#090A0C]'
                    : 'text-[#D6D3CD] hover:text-[#F4F2EE]'
                }`}
              >
                <Moon className="w-3.5 h-3.5" />
                Ночь
              </button>
            </div>

            {/* Smooth Light Scrubber + Percentage */}
            <div className="flex items-center gap-4 flex-1 sm:max-w-xs">
              <label
                htmlFor="hero-light-scrubber"
                className="text-xs text-[#9A9892] whitespace-nowrap shrink-0"
              >
                Сценарий света
              </label>
              <input
                id="hero-light-scrubber"
                type="range"
                min={0}
                max={100}
                value={Math.round(lightBlend * 100)}
                onChange={(e) => setManualLight(Number(e.target.value) / 100)}
                aria-label="Переход между дневным и ночным освещением дома"
                className="arch-slider w-full cursor-pointer"
              />
              <span className="font-mono text-xs tabular-nums text-[#F4F2EE] w-9 text-right shrink-0">
                {Math.round(lightBlend * 100)}%
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
