import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { HERO_ASSETS } from '../data/residences';
import { ArchitecturalImage } from './ArchitecturalImage';

interface CliffsideScrollHeroProps {
  onExploreProjects?: () => void;
  onInspectFlagship: () => void;
}

const clamp01 = (value: number) => Math.min(Math.max(value, 0), 1);

const smoothstep = (edge0: number, edge1: number, value: number) => {
  const t = clamp01((value - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};

const smootherstep = (edge0: number, edge1: number, value: number) => {
  const t = clamp01((value - edge0) / (edge1 - edge0));
  return t * t * t * (t * (t * 6 - 15) + 10);
};

// Constant optical velocity zoom interpolation: d(ln scale)/dt = const
const expLerp = (from: number, to: number, t: number) =>
  from * Math.pow(to / from, clamp01(t));

const CAMERA_STOPS = [
  { id: 'horizon', label: 'Горизонт', target: 0 },
  { id: 'night', label: 'Вечер', target: 0.36 },
  { id: 'threshold', label: 'Порог', target: 0.65 },
  { id: 'interior', label: 'Салон', target: 0.95 },
] as const;

export function CliffsideScrollHero({
  onInspectFlagship,
}: CliffsideScrollHeroProps) {
  const containerRef = useRef<HTMLElement | null>(null);
  const [progress, setProgress] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Steadicam damped scroll tracker (smooth inertia so mouse wheel steps glide like a film dolly)
  useEffect(() => {
    let rafId = 0;
    let running = false;
    let disposed = false;
    let target = 0;
    let current = 0;

    const measure = () => {
      const el = containerRef.current;
      if (!el) return target;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(el.offsetHeight - window.innerHeight, 1);
      return clamp01(-rect.top / scrollable);
    };

    const tick = () => {
      rafId = 0;
      if (disposed) return;
      const delta = target - current;
      if (reducedMotion || Math.abs(delta) < 0.00035) {
        current = target;
        running = false;
        setProgress(target);
        return;
      }
      current += delta * 0.11;
      setProgress(current);
      rafId = requestAnimationFrame(tick);
    };

    const schedule = () => {
      if (disposed) return;
      if (reducedMotion) {
        current = target;
        setProgress(target);
        return;
      }
      if (running) return;
      running = true;
      rafId = requestAnimationFrame(tick);
    };

    const handleScroll = () => {
      target = measure();
      schedule();
    };

    const initial = measure();
    target = initial;
    current = initial;
    setProgress(initial);

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [reducedMotion]);

  const scrollToCameraTarget = (targetFraction: number) => {
    const el = containerRef.current;
    if (!el) return;
    const containerTop = el.getBoundingClientRect().top + window.scrollY;
    const scrollable = Math.max(el.offsetHeight - window.innerHeight, 1);
    window.scrollTo({
      top: containerTop + scrollable * clamp01(targetFraction),
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  };

  const p = progress;

  // =========================================================================
  // STAGE 1 (0.00 -> 0.30): Monumental "SKALA" Sinking Behind Horizon & Roof
  // =========================================================================
  const horizonSink = smootherstep(0.0, 0.3, p);
  const titleTranslateYVh = reducedMotion ? 0 : horizonSink * 50;
  const titleScale = reducedMotion ? 1 : 1 - horizonSink * 0.08;
  const titleOpacity = 1 - smoothstep(0.24, 0.31, p);

  // Smooth daylight -> twilight/night architectural illumination (0.12 -> 0.38)
  const nightBlend = smootherstep(0.12, 0.38, p);

  // Pixel-locked foreground cutout active while title descends behind roof & sea horizon
  const fgCutoutOpacity = 1 - smoothstep(0.3, 0.38, p);

  // =========================================================================
  // STAGE 2 (0.32 -> 0.63): Exterior Establishing Shot Glides Toward Pool Deck
  // =========================================================================
  const exteriorScale = reducedMotion
    ? 1
    : expLerp(1.0, 1.07, smoothstep(0, 0.34, p)) *
      expLerp(1.0, 2.22, smootherstep(0.32, 0.63, p));
  const exteriorOpacity = 1 - smootherstep(0.47, 0.63, p);
  const exteriorBlurPx = reducedMotion ? 0 : smoothstep(0.5, 0.63, p) * 3.5;

  // =========================================================================
  // STAGE 3 (0.47 -> 0.87): Poolside Terrace Threshold Match-Move Dolly
  // =========================================================================
  const thresholdFadeIn = smootherstep(0.47, 0.62, p);
  const thresholdFadeOut = 1 - smootherstep(0.73, 0.87, p);
  const thresholdOpacity = thresholdFadeIn * thresholdFadeOut;
  const thresholdTravel = clamp01((p - 0.47) / (0.87 - 0.47));
  const thresholdScale = reducedMotion ? 1 : expLerp(0.92, 1.82, thresholdTravel);
  const thresholdBlurPx = reducedMotion ? 0 : smoothstep(0.76, 0.87, p) * 3.5;

  // =========================================================================
  // STAGE 4 (0.73 -> 1.00): Entering & Settling Inside Double-Height Salon
  // =========================================================================
  const interiorFadeIn = smootherstep(0.73, 0.87, p);
  const interiorTravel = clamp01((p - 0.73) / (1.0 - 0.73));
  const interiorEase = 1 - Math.pow(1 - interiorTravel, 2.4);
  const interiorScale = reducedMotion ? 1 : expLerp(0.94, 1.07, interiorEase);

  // Subtle warm atmospheric exposure iris as camera crosses into 2700K salon
  const thresholdWarmth =
    Math.sin(smoothstep(0.68, 0.88, p) * Math.PI) * 0.16;

  // Inspiring bottom-left hero line visible at rest, fading out smoothly as scroll begins
  const introCaptionOpacity = 1 - smoothstep(0.05, 0.2, p);

  // Micro-scale & quiet interior action appear ONLY once scrolling begins
  const microScaleOpacity = smoothstep(0.025, 0.09, p);
  const interiorCtaOpacity = smoothstep(0.88, 0.96, p);

  const activeStopId =
    p < 0.24
      ? 'horizon'
      : p < 0.54
        ? 'night'
        : p < 0.82
          ? 'threshold'
          : 'interior';

  return (
    <section
      id="top"
      ref={containerRef}
      className="relative h-[430vh] md:h-[470vh] bg-[#090A0C]"
      aria-label="Вилла Скала 01 — панорама горизонта и вход камеры в дом при скролле"
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden bg-[#090A0C]">
        {/* ===============================================================
            LAYER 1 (Z-10): Establishing Exterior Villa (Day -> Night)
            =============================================================== */}
        {exteriorOpacity > 0.005 && (
          <div
            className="absolute inset-0 z-10 will-change-transform"
            style={{
              transformOrigin: '55.5% 49.5%',
              transform: `scale(${exteriorScale.toFixed(4)})`,
              opacity: exteriorOpacity,
              filter:
                exteriorBlurPx > 0.05
                  ? `blur(${exteriorBlurPx.toFixed(2)}px)`
                  : 'none',
            }}
          >
            <ArchitecturalImage
              src={HERO_ASSETS.day}
              alt="Консольная вилла SKALA из архитектурного бетона на краю скалы при дневном свете"
              loading="eager"
              className="absolute inset-0 w-full h-full object-cover object-center"
              fallbackTitle="Вилла Скала 01 — Дневной свет"
            />
            {nightBlend > 0.005 && (
              <ArchitecturalImage
                src={HERO_ASSETS.night}
                alt="Консольная вилла SKALA вечером с тёплой архитектурной подсветкой"
                loading="eager"
                className="absolute inset-0 w-full h-full object-cover object-center"
                style={{ opacity: nightBlend }}
                fallbackTitle="Вилла Скала 01 — Ночной сценарий"
              />
            )}
          </div>
        )}

        {/* ===============================================================
            LAYER 2 (Z-20): Pure Monumental "SKALA" Headline Only
            Sinks physically behind the sea horizon & concrete villa roof.
            =============================================================== */}
        {titleOpacity > 0.005 && (
          <div
            className="pointer-events-none absolute inset-x-0 top-[14vh] sm:top-[15vh] md:top-[16vh] z-20 flex justify-center px-6 text-center will-change-transform"
            style={{
              transform: `translate3d(0, ${titleTranslateYVh.toFixed(2)}vh, 0) scale(${titleScale.toFixed(4)})`,
              opacity: titleOpacity,
            }}
          >
            <h1
              className="font-display font-medium leading-[0.86] tracking-[0.08em] select-none transition-colors duration-200 text-[clamp(4.4rem,13.5vw,12.5rem)]"
              style={{
                color: nightBlend > 0.48 ? '#F4F2EE' : '#12151B',
                textShadow:
                  nightBlend > 0.48
                    ? '0 10px 36px rgba(0,0,0,0.45)'
                    : '0 2px 24px rgba(255,255,255,0.38)',
              }}
            >
              SKALA
            </h1>
          </div>
        )}

        {/* ===============================================================
            LAYER 3 (Z-25): Pixel-Locked Foreground Cutout (Sea Horizon,
            Cliff & Villa Roof) Occluding the Descending Headline
            =============================================================== */}
        {fgCutoutOpacity > 0.005 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[25] will-change-transform"
            style={{
              transformOrigin: '55.5% 49.5%',
              transform: `scale(${exteriorScale.toFixed(4)})`,
              opacity: fgCutoutOpacity,
            }}
          >
            <img
              src={HERO_ASSETS.dayFg}
              alt=""
              loading="eager"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
            {nightBlend > 0.005 && (
              <img
                src={HERO_ASSETS.nightFg}
                alt=""
                loading="eager"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover object-center"
                style={{ opacity: nightBlend }}
              />
            )}
          </div>
        )}

        {/* ===============================================================
            LAYER 4 (Z-30): Poolside Threshold Bridge Shot
            =============================================================== */}
        {thresholdOpacity > 0.005 && (
          <div
            className="pointer-events-none absolute inset-0 z-30 will-change-transform"
            style={{
              transformOrigin: '50% 48%',
              transform: `scale(${thresholdScale.toFixed(4)})`,
              opacity: thresholdOpacity,
              filter:
                thresholdBlurPx > 0.05
                  ? `blur(${thresholdBlurPx.toFixed(2)}px)`
                  : 'none',
            }}
          >
            <ArchitecturalImage
              src={HERO_ASSETS.threshold}
              alt="Терраса у бассейна Виллы Скала 01 с открытым панорамным порталом в гостиную"
              loading="eager"
              className="w-full h-full object-cover object-center"
              fallbackTitle="Терраса у бассейна"
            />
          </div>
        )}

        {/* ===============================================================
            LAYER 5 (Z-32): Interior Double-Height Fireplace Salon
            =============================================================== */}
        {interiorFadeIn > 0.005 && (
          <div
            className="pointer-events-none absolute inset-0 z-[32] will-change-transform"
            style={{
              transformOrigin: '50% 52%',
              transform: `scale(${interiorScale.toFixed(4)})`,
              opacity: interiorFadeIn,
            }}
          >
            <ArchitecturalImage
              src={HERO_ASSETS.interior}
              alt="Внутри Виллы Скала 01: двухсветная гостиная с камином из сланца и панорамным видом на океанские утёсы"
              loading="eager"
              className="w-full h-full object-cover object-center"
              fallbackTitle="Главный каминный салон"
            />
          </div>
        )}

        {/* Subtle warm 2700K exposure adaptation glow while crossing threshold */}
        {thresholdWarmth > 0.005 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[34]"
            style={{
              opacity: thresholdWarmth,
              background:
                'radial-gradient(ellipse at 50% 50%, rgba(232, 180, 114, 0.35) 0%, rgba(201, 151, 91, 0.1) 48%, transparent 78%)',
            }}
          />
        )}

        {/* Subtle bottom-left inspiring statement on the initial frame */}
        {introCaptionOpacity > 0.01 && (
          <>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[35]"
              style={{
                opacity: introCaptionOpacity,
                background:
                  'radial-gradient(ellipse 52% 38% at 12% 94%, rgba(9, 10, 12, 0.72) 0%, rgba(9, 10, 12, 0.28) 55%, transparent 100%)',
              }}
            />
            <div
              className="pointer-events-none absolute bottom-8 sm:bottom-11 left-6 lg:left-12 z-40 max-w-md will-change-transform"
              style={{
                opacity: introCaptionOpacity,
                transform: reducedMotion
                  ? 'none'
                  : `translate3d(0, ${((1 - introCaptionOpacity) * 14).toFixed(2)}px, 0)`,
              }}
            >
              <p className="font-display italic font-normal text-2xl sm:text-3xl lg:text-[2.1rem] leading-[1.15] text-[#F4F2EE] drop-shadow-[0_2px_16px_rgba(0,0,0,0.55)]">
                Там, где заканчивается земля, начинается горизонт
              </p>
              <p className="mt-2 text-xs sm:text-sm text-[#D6D3CD]/85 tracking-wide">
                Пространство тишины, высоты и личной свободы
              </p>
            </div>
          </>
        )}

        {/* Quiet single-action button only after camera settles inside salon */}
        {interiorCtaOpacity > 0.01 && (
          <div
            className="absolute inset-x-0 bottom-14 z-40 flex justify-center px-6 pointer-events-none"
            style={{
              opacity: interiorCtaOpacity,
              transform: reducedMotion
                ? 'none'
                : `translate3d(0, ${(1 - interiorCtaOpacity) * 10}px, 0)`,
            }}
          >
            <button
              type="button"
              onClick={onInspectFlagship}
              className="pointer-events-auto inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium tracking-wide text-[#F4F2EE] bg-[#090A0C]/65 hover:bg-[#C9975B] hover:text-[#090A0C] backdrop-blur-md border border-white/15 hover:border-[#C9975B] transition-colors duration-200 rounded-sm whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9975B]"
            >
              Досье виллы
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Whisper-minimal camera stage micro-scale — hidden at scroll 0, barely noticeable on scroll */}
        {microScaleOpacity > 0.01 && (
          <nav
            aria-label="Этапы пролёта камеры"
            className="absolute inset-x-0 bottom-4 z-40 flex justify-center px-4 pointer-events-none"
            style={{ opacity: microScaleOpacity }}
          >
            <div className="pointer-events-auto group flex flex-col items-center gap-1.5 opacity-45 hover:opacity-95 transition-opacity duration-200">
              <div className="flex items-center gap-4 sm:gap-5">
                {CAMERA_STOPS.map((stop) => {
                  const isActive = activeStopId === stop.id;
                  return (
                    <button
                      key={stop.id}
                      type="button"
                      onClick={() => scrollToCameraTarget(stop.target)}
                      className={`text-[10px] tracking-[0.14em] uppercase transition-colors duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C9975B] rounded-sm ${
                        isActive
                          ? 'text-[#F4F2EE] font-medium'
                          : 'text-[#F4F2EE]/55 hover:text-[#F4F2EE]'
                      }`}
                    >
                      {stop.label}
                    </button>
                  );
                })}
              </div>
              <div className="w-44 sm:w-52 h-px bg-white/15 overflow-hidden">
                <div
                  className="h-full bg-[#C9975B]/85 origin-left will-change-transform"
                  style={{ transform: `scaleX(${p.toFixed(4)})` }}
                />
              </div>
            </div>
          </nav>
        )}
      </div>
    </section>
  );
}
