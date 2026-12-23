import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Moon, Sun, Sunrise } from 'lucide-react';
import { HERO_ASSETS } from '../data/residences';
import { ArchitecturalImage } from './ArchitecturalImage';

interface CliffsideScrollHeroProps {
  onExploreProjects: () => void;
  onInspectFlagship: () => void;
}

interface Point {
  x: number;
  y: number;
}

interface HeroGeometry {
  basePoints: Point[];
  center: Point;
  viewportCenter: Point;
  fillScale: number;
}

const HERO_IMAGE_WIDTH = 1376;
const HERO_IMAGE_HEIGHT = 768;

// Bright ground-floor glazing of the night villa, normalized to the source image.
const WINDOW_POLYGON_NORMALIZED: ReadonlyArray<readonly [number, number]> = [
  [0.509, 0.459],
  [0.586, 0.452],
  [0.586, 0.561],
  [0.509, 0.553],
];

const NIGHT_COMPLETE_AT = 0.44;
const ENTRY_COMPLETE_AT = 0.85;

const clamp01 = (value: number) => Math.min(Math.max(value, 0), 1);

const smoothstep = (edge0: number, edge1: number, value: number) => {
  const t = clamp01((value - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};

function computeHeroGeometry(width: number, height: number): HeroGeometry {
  const safeWidth = Math.max(width, 1);
  const safeHeight = Math.max(height, 1);
  const coverScale = Math.max(
    safeWidth / HERO_IMAGE_WIDTH,
    safeHeight / HERO_IMAGE_HEIGHT,
  );
  const displayWidth = HERO_IMAGE_WIDTH * coverScale;
  const displayHeight = HERO_IMAGE_HEIGHT * coverScale;
  const offsetX = (safeWidth - displayWidth) / 2;
  const offsetY = (safeHeight - displayHeight) / 2;

  const basePoints = WINDOW_POLYGON_NORMALIZED.map(([u, v]) => ({
    x: offsetX + u * displayWidth,
    y: offsetY + v * displayHeight,
  }));

  let centerX = 0;
  let centerY = 0;
  for (const point of basePoints) {
    centerX += point.x;
    centerY += point.y;
  }
  centerX /= basePoints.length;
  centerY /= basePoints.length;

  const center = { x: centerX, y: centerY };
  const viewportCenter = { x: safeWidth / 2, y: safeHeight / 2 };

  let fillScale = 1;
  for (let index = 0; index < basePoints.length; index += 1) {
    const a = basePoints[index];
    const b = basePoints[(index + 1) % basePoints.length];
    const edgeX = b.x - a.x;
    const edgeY = b.y - a.y;
    const edgeLength = Math.hypot(edgeX, edgeY) || 1;
    // Clockwise polygon in screen space: (-ey, ex) points inward.
    const normalX = -edgeY / edgeLength;
    const normalY = edgeX / edgeLength;
    const edgeDistance =
      normalX * (center.x - a.x) + normalY * (center.y - a.y);
    if (edgeDistance <= 0) continue;

    const corners: readonly (readonly [number, number])[] = [
      [0, 0],
      [safeWidth, 0],
      [safeWidth, safeHeight],
      [0, safeHeight],
    ];
    for (const [cornerX, cornerY] of corners) {
      const signed =
        normalX * (cornerX - viewportCenter.x) +
        normalY * (cornerY - viewportCenter.y);
      if (signed < 0) {
        fillScale = Math.max(fillScale, -signed / edgeDistance);
      }
    }
  }

  return {
    basePoints,
    center,
    viewportCenter,
    fillScale: Math.max(fillScale * 1.03, 1),
  };
}

export function CliffsideScrollHero({
  onExploreProjects,
  onInspectFlagship,
}: CliffsideScrollHeroProps) {
  const containerRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState(0);
  const [manualLight, setManualLight] = useState<number | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [viewport, setViewport] = useState(() => ({
    width: typeof window === 'undefined' ? 1440 : window.innerWidth,
    height: typeof window === 'undefined' ? 900 : window.innerHeight,
  }));

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const updateViewport = () => {
      const width = stage.clientWidth;
      const height = stage.clientHeight;
      if (width <= 0 || height <= 0) return;
      setViewport((previous) =>
        previous.width === width && previous.height === height
          ? previous
          : { width, height },
      );
    };

    updateViewport();
    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(updateViewport)
        : null;
    observer?.observe(stage);
    window.addEventListener('resize', updateViewport, { passive: true });
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', updateViewport);
    };
  }, []);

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
      if (reducedMotion || Math.abs(delta) < 0.0004) {
        current = target;
        running = false;
        setProgress(target);
        return;
      }
      current += delta * 0.14;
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
      // Release manual override once the user actively scrolls through the hero
      setManualLight(null);
      schedule();
    };

    const handleResize = () => {
      target = measure();
      schedule();
    };

    const initial = measure();
    target = initial;
    current = initial;
    setProgress(initial);
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });
    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
    };
  }, [reducedMotion]);

  const geometry = useMemo(
    () => computeHeroGeometry(viewport.width, viewport.height),
    [viewport.width, viewport.height],
  );

  // Effective architectural lighting blend: 0 = daylight, 0.5 = dusk, 1 = night illumination
  const scrollLight = smoothstep(
    0,
    1,
    clamp01(progress / NIGHT_COMPLETE_AT),
  );
  const lightBlend = manualLight !== null ? manualLight : scrollLight;

  const entryRaw = reducedMotion
    ? 0
    : clamp01(
        (progress - NIGHT_COMPLETE_AT) /
          (ENTRY_COMPLETE_AT - NIGHT_COMPLETE_AT),
      );
  const entryEased = smoothstep(0, 1, entryRaw);

  // Overlays retreat as the camera pushes into the lit interior.
  const overlayVisibility = reducedMotion
    ? 1
    : 1 - smoothstep(0, 0.16, entryRaw);

  let cameraTransform = 'none';
  let cameraOrigin = `${geometry.center.x.toFixed(2)}px ${geometry.center.y.toFixed(2)}px`;
  let clipPathValue = 'none';
  let roomTransform = 'none';

  if (!reducedMotion) {
    const zoomScale = Math.exp(
      entryEased * Math.log(Math.max(geometry.fillScale, 1)),
    );
    const currentCenterX =
      geometry.center.x +
      (geometry.viewportCenter.x - geometry.center.x) * entryEased;
    const currentCenterY =
      geometry.center.y +
      (geometry.viewportCenter.y - geometry.center.y) * entryEased;
    const translateX = currentCenterX - geometry.center.x;
    const translateY = currentCenterY - geometry.center.y;

    cameraTransform = `translate3d(${translateX.toFixed(3)}px, ${translateY.toFixed(
      3,
    )}px, 0) scale(${zoomScale.toFixed(5)})`;
    cameraOrigin = `${geometry.center.x.toFixed(2)}px ${geometry.center.y.toFixed(2)}px`;

    const projected = geometry.basePoints.map((point) => ({
      x: currentCenterX + zoomScale * (point.x - geometry.center.x),
      y: currentCenterY + zoomScale * (point.y - geometry.center.y),
    }));
    clipPathValue = `polygon(${projected
      .map((point) => `${point.x.toFixed(2)}px ${point.y.toFixed(2)}px`)
      .join(', ')})`;

    const panX = geometry.viewportCenter.x - geometry.center.x;
    const panY = geometry.viewportCenter.y - geometry.center.y;
    const roomShiftX = -panX * entryEased * 0.14;
    const roomShiftY = -panY * entryEased * 0.14;
    const roomScale = 1.06 + entryEased * 0.08;
    const rotationCorrection = (1 - entryEased) * -2.4;
    const roomYaw = (1 - entryEased) * -1.8;
    const roomPitch = (1 - entryEased) * 1.1;

    roomTransform = `perspective(1400px) translate3d(${roomShiftX.toFixed(
      2,
    )}px, ${roomShiftY.toFixed(
      2,
    )}px, 0) rotateX(${roomPitch.toFixed(
      3,
    )}deg) rotateY(${roomYaw.toFixed(3)}deg) rotateZ(${rotationCorrection.toFixed(
      3,
    )}deg) scale(${roomScale.toFixed(4)})`;
  }

  const reducedInteriorOpacity = reducedMotion
    ? smoothstep(NIGHT_COMPLETE_AT, NIGHT_COMPLETE_AT + 0.1, progress)
    : 1;

  // Smooth phase opacities for choreographed editorial copy
  const dayCopyOpacity = Math.max(0, Math.min(1, (0.55 - lightBlend) / 0.18));
  const nightCopyOpacity = Math.max(0, Math.min(1, (lightBlend - 0.42) * 2.2));

  // Compositor-only multi-layer parallax math
  const horizonShiftY = reducedMotion ? 0 : lightBlend * 18;
  const frameScale = reducedMotion ? 1 : 1 + lightBlend * 0.025;
  // The heading drops into the photographed horizon: a sloped clipping edge
  // removes its lower strokes before the night chapter replaces it.
  const headingSink = reducedMotion ? 0 : Math.min(progress / 0.3, 1) * 52;
  const headingClip = reducedMotion
    ? 0
    : Math.min(Math.max((progress - 0.06) / 0.18, 0), 1) * 100;

  const activeTimeLabel =
    lightBlend < 0.33
      ? '16:40 · Дневной свет'
      : lightBlend < 0.72
        ? '19:15 · Сумерки'
        : '21:30 · Ночной сценарий';

  return (
    <section
      id="top"
      ref={containerRef}
      className="relative h-[490vh] bg-[#090A0C]"
      aria-label="Вилла Скала 01 — смена дневного и ночного освещения при прокрутке"
    >
      <div ref={stageRef} className="sticky top-0 h-screen w-full overflow-hidden">
        {/* Layer 1: Night cliffside house base — camera target */}
        <div
          className="absolute inset-0 will-change-transform"
          style={{
            transform: cameraTransform,
            transformOrigin: cameraOrigin,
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

        {/* Layer 2: Interior revealed through the projected glazing polygon */}
        <div
          aria-label="Интерьер двухсветной гостиной Виллы Скала 01"
          className="pointer-events-none absolute inset-0 overflow-hidden"
          style={{
            clipPath: reducedMotion ? 'none' : clipPathValue,
            WebkitClipPath: reducedMotion ? 'none' : clipPathValue,
            opacity: reducedInteriorOpacity,
          }}
        >
          <div
            className="absolute inset-0 will-change-transform"
            style={{
              transform: roomTransform,
              transformOrigin: '50% 50%',
            }}
          >
            <ArchitecturalImage
              src={HERO_ASSETS.interior}
              alt="Двухсветная гостиная с камином из сланца и видом на скалистый берег"
              loading="lazy"
              className="w-full h-full object-cover object-center"
              fallbackTitle="Гостиная Виллы Скала 01"
            />
          </div>
        </div>

        {/* Layer 3: Daylight cliffside house base — fades out into night */}
        <div
          className="absolute inset-0 will-change-transform"
          style={{
            opacity: 1 - lightBlend,
            transform: cameraTransform,
            transformOrigin: cameraOrigin,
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

        {/* Layer 4: Dynamic atmospheric depth & warm architectural glow overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            opacity: overlayVisibility,
            background:
              'linear-gradient(105deg, rgba(9,10,12,0.58) 0%, rgba(9,10,12,0.25) 40%, rgba(9,10,12,0.03) 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            opacity: overlayVisibility,
            background:
              'linear-gradient(to top, rgba(9,10,12,0.68) 0%, rgba(9,10,12,0.12) 28%, transparent 58%)',
          }}
        />

        {/* Layer 5: Subtle architectural sightlines moving at distinct parallax depth */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden lg:block absolute inset-x-12 top-24 bottom-24 border-x border-white/[0.06] will-change-transform"
          style={{
            opacity: overlayVisibility,
            transform: `translate3d(0, ${horizonShiftY}px, 0) scale(${frameScale})`,
          }}
        >
          <div className="absolute right-6 top-6 text-right font-mono text-[11px] tracking-wider text-[#F4F2EE]/60 tabular-nums">
            <div>43°35&apos;N · 39°43&apos;E</div>
            <div className="mt-1 text-[#C9975B]">+142,0 М · СОЧИ</div>
          </div>
        </div>

        {/* Main Hero Editorial Content Stage */}
        <div
          className="relative z-10 h-full max-w-[1440px] mx-auto px-6 lg:px-12 flex flex-col justify-between pt-24 pb-24 md:pb-10"
          style={{
            opacity: overlayVisibility,
            visibility: overlayVisibility > 0 ? 'visible' : 'hidden',
          }}
        >
          {/* Top quiet architectural coordinate line */}
          <div
            className="flex items-center justify-end text-xs text-[#D6D3CD]/85"
            style={{ opacity: overlayVisibility }}
          >
            <span className="hidden sm:block font-mono text-xs tabular-nums text-[#D6D3CD]/80">
              {activeTimeLabel}
            </span>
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
              <h1
                className="font-display font-normal text-[#F4F2EE] leading-[1.03] tracking-[-0.015em] text-[clamp(2.65rem,5.4vw,4.9rem)] will-change-transform"
                style={{
                  opacity: overlayVisibility,
                  transform: `translate3d(0, ${headingSink}px, 0)`,
                  clipPath: reducedMotion ? 'none' : `polygon(0 0, 100% 0, 100% ${100 - headingClip}%, 52% ${100 - headingClip + Math.min(headingClip, 100 - headingClip) * 0.15}%, 0 ${100 - headingClip + Math.min(headingClip, 100 - headingClip) * 0.3}%)`,
                }}
              >
                Дома, вписанные в рельеф скал
              </h1>
              <div className="mt-6 flex flex-wrap items-center gap-5">
                <button
                  type="button"
                  onClick={onExploreProjects}
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 text-sm font-semibold text-[#090A0C] bg-[#F4F2EE] hover:bg-[#C9975B] transition-colors duration-150 rounded-sm whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9975B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#090A0C]"
                >
                  Смотреть резиденции
                  <ArrowUpRight className="w-4 h-4" />
                </button>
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
              <div style={{ opacity: overlayVisibility }}>
                <p className="text-xs sm:text-sm font-medium text-[#C9975B] mb-4">
                  Вилла Скала 01 · Вечерний сценарий
                </p>
                <h2 className="font-display font-normal text-[#F4F2EE] leading-[1.05] tracking-[-0.015em] text-[clamp(2.4rem,4.8vw,4.3rem)]">
                  Свет как часть конструкции
                </h2>
                <p className="mt-5 text-sm sm:text-base text-[#D6D3CD] leading-relaxed max-w-md">
                  После заката архитектура раскрывается в новом свете.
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
