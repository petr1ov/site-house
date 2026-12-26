import { useEffect, useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { HERO_ASSETS } from '../data/residences';

interface CliffsideScrollHeroProps {
  onExploreProjects?: () => void;
  onInspectFlagship: () => void;
}

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

const smoothstep = (e0: number, e1: number, x: number) => {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};

// Quintic Ken Perlin smootherstep: zero 1st AND 2nd derivative at both ends
const smootherstep = (e0: number, e1: number, x: number) => {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * t * (t * (t * 6 - 15) + 10);
};

// Constant optical velocity zoom interpolation: d(ln scale)/dt = const
const expLerp = (from: number, to: number, t: number) =>
  from * Math.pow(to / from, clamp01(t));

const CAMERA_STOPS = [
  { id: 'day', label: 'День', target: 0 },
  { id: 'evening', label: 'Вечер', target: 0.3 },
  { id: 'night', label: 'Ночь', target: 0.49 },
  { id: 'interior', label: 'Внутри', target: 0.96 },
] as const;

export function CliffsideScrollHero({
  onInspectFlagship,
}: CliffsideScrollHeroProps) {
  const spacerRef = useRef<HTMLElement | null>(null);

  // Direct DOM refs — zero React re-renders during scroll for liquid 120fps motion
  const extWrapRef = useRef<HTMLDivElement | null>(null);
  const eveningImgRef = useRef<HTMLImageElement | null>(null);
  const nightImgRef = useRef<HTMLImageElement | null>(null);

  const titleWrapRef = useRef<HTMLDivElement | null>(null);
  const titleHeadingRef = useRef<HTMLHeadingElement | null>(null);

  const fgWrapRef = useRef<HTMLDivElement | null>(null);
  const fgEveningRef = useRef<HTMLImageElement | null>(null);
  const fgNightRef = useRef<HTMLImageElement | null>(null);

  const portalGroupRef = useRef<HTMLDivElement | null>(null);
  const interiorLayerRef = useRef<HTMLDivElement | null>(null);
  const portalApertureRef = useRef<HTMLDivElement | null>(null);
  const warmVeilRef = useRef<HTMLDivElement | null>(null);

  const introScrimRef = useRef<HTMLDivElement | null>(null);
  const introCaptionRef = useRef<HTMLDivElement | null>(null);
  const interiorCtaRef = useRef<HTMLDivElement | null>(null);

  const microNavRef = useRef<HTMLElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const stopBtnRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Pre-decode all layer textures after mount so transitions never flash
  useEffect(() => {
    const urls = [
      HERO_ASSETS.day,
      HERO_ASSETS.dayFg,
      HERO_ASSETS.evening,
      HERO_ASSETS.eveningFg,
      HERO_ASSETS.night,
      HERO_ASSETS.nightFg,
      HERO_ASSETS.portalAperture,
      HERO_ASSETS.interior,
    ];
    urls.forEach((src) => {
      const img = new Image();
      img.src = src;
      if (typeof img.decode === 'function') {
        img.decode().catch(() => {});
      }
    });
  }, []);

  useEffect(() => {
    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mqCoarse = window.matchMedia('(pointer: coarse)');
    const params = new URLSearchParams(window.location.search);
    const forceReduced = params.get('reducedMotion') === '1';
    const instantScreenshot = params.get('screenshot') === '1';
    const queryP = params.get('p');

    let reducedMotion = forceReduced || mqReduced.matches;
    let coarsePointer = mqCoarse.matches;

    const onReducedChange = (e: MediaQueryListEvent) => {
      reducedMotion = forceReduced || e.matches;
    };
    const onCoarseChange = (e: MediaQueryListEvent) => {
      coarsePointer = e.matches;
    };
    mqReduced.addEventListener('change', onReducedChange);
    mqCoarse.addEventListener('change', onCoarseChange);

    let rafId = 0;
    let disposed = false;
    let lastTime = performance.now();

    let targetP = 0;
    let currentP = 0;

    // Fine-pointer opposing 2.5D parallax (disabled on touch & reduced motion)
    let targetPtrX = 0;
    let targetPtrY = 0;
    let ptrX = 0;
    let ptrY = 0;

    const measureScrollP = () => {
      const el = spacerRef.current;
      if (!el) return 0;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(el.offsetHeight - window.innerHeight, 1);
      return clamp01(-rect.top / scrollable);
    };

    const applyFrame = (p: number, px: number, py: number) => {
      // =====================================================================
      // ULTRA-SMOOTH CINEMA TIMELINE (600vh track, velvet gimbal damping)
      // 0.00 - 0.25 : Day + Monumental SKALA glides smoothly behind horizon
      // 0.14 - 0.37 : Pixel-locked Day -> Evening (lights ignite on same photo)
      // 0.34 - 0.54 : Pixel-locked Evening -> Night (starry sky + cliff light)
      // 0.38 - 0.78 : Long unhurried optical approach into lit glass facade
      //               with natural f/1.4 shallow-DOF near-lens softening
      // 0.54 - 0.94 : Generous 40% rack-focus & 2.5D concrete doorway pass-through
      //               straight into the double-height living salon
      // 0.90 - 1.00 : Weightless deceleration & calm settle facing fireplace
      // =====================================================================

      const horizonSink = smootherstep(0.0, 0.25, p);
      const eveningBlend = smootherstep(0.14, 0.37, p);
      const nightBlend = smootherstep(0.34, 0.54, p);

      const titleOpacity = 1 - smootherstep(0.19, 0.26, p);
      const fgCutoutOpacity = 1 - smootherstep(0.25, 0.32, p);

      // Subtle opposing pointer parallax on rest frames (fades cleanly before dolly)
      const ptrWeight = reducedMotion || coarsePointer ? 0 : 1 - smootherstep(0.22, 0.44, p);
      const bgPtrX = -px * 5 * ptrWeight;
      const bgPtrY = -py * 3 * ptrWeight;
      const fgPtrX = px * 8 * ptrWeight;
      const fgPtrY = py * 4 * ptrWeight;

      // 1) Exterior Base Layer (Day -> Evening -> Night on exact same house)
      // Long, gradual dolly straight into the glowing double-height glass bay (81% 45%)
      const baseOverscan = reducedMotion ? 1.0 : 1.035;
      const extBreath = expLerp(1.0, 1.055, smootherstep(0.0, 0.42, p));
      const extPush = expLerp(1.0, 3.05, smootherstep(0.38, 0.78, p));
      const extScale = reducedMotion ? 1.0 : baseOverscan * extBreath * extPush;

      // Long 24% silky cross-dissolve + gentle near-lens DOF blur as concrete passes lens
      const extOpacity = 1 - smootherstep(0.54, 0.78, p);
      const extBlur = reducedMotion ? 0 : smootherstep(0.52, 0.78, p) * 6.5;

      const extWrap = extWrapRef.current;
      if (extWrap) {
        if (extOpacity <= 0.002) {
          extWrap.style.visibility = 'hidden';
          extWrap.style.willChange = 'auto';
          extWrap.style.filter = 'none';
        } else {
          extWrap.style.visibility = 'visible';
          extWrap.style.willChange = 'transform, opacity';
          extWrap.style.opacity = extOpacity.toFixed(4);
          extWrap.style.transform = `translate3d(${bgPtrX.toFixed(2)}px, ${bgPtrY.toFixed(2)}px, 0) scale(${extScale.toFixed(4)})`;
          extWrap.style.filter = extBlur > 0.08 ? `blur(${extBlur.toFixed(2)}px)` : 'none';
        }
      }

      if (eveningImgRef.current) {
        eveningImgRef.current.style.opacity = eveningBlend.toFixed(4);
        eveningImgRef.current.style.visibility = eveningBlend > 0.002 ? 'visible' : 'hidden';
      }
      if (nightImgRef.current) {
        nightImgRef.current.style.opacity = nightBlend.toFixed(4);
        nightImgRef.current.style.visibility = nightBlend > 0.002 ? 'visible' : 'hidden';
      }

      // 2) Monumental "SKALA" Headline Behind Roof & Sea Horizon
      const titleWrap = titleWrapRef.current;
      if (titleWrap) {
        if (titleOpacity <= 0.002) {
          titleWrap.style.visibility = 'hidden';
          titleWrap.style.willChange = 'auto';
        } else {
          const sinkVh = reducedMotion ? 0 : horizonSink * 48;
          const tScale = reducedMotion ? 1 : 1 - horizonSink * 0.08;
          const tPtrX = -px * 3 * ptrWeight;
          const tPtrY = -py * 2 * ptrWeight;
          titleWrap.style.visibility = 'visible';
          titleWrap.style.willChange = 'transform, opacity';
          titleWrap.style.opacity = titleOpacity.toFixed(4);
          titleWrap.style.transform = `translate3d(${tPtrX.toFixed(2)}px, calc(${sinkVh.toFixed(2)}vh + ${tPtrY.toFixed(2)}px), 0) scale(${tScale.toFixed(4)})`;
        }
      }
      if (titleHeadingRef.current) {
        titleHeadingRef.current.style.color = eveningBlend > 0.42 ? '#F4F2EE' : '#14171D';
      }

      // 3) Pixel-Locked Foreground Cutout (Horizon + Roof + Cliff)
      const fgWrap = fgWrapRef.current;
      if (fgWrap) {
        if (fgCutoutOpacity <= 0.002) {
          fgWrap.style.visibility = 'hidden';
          fgWrap.style.willChange = 'auto';
        } else {
          fgWrap.style.visibility = 'visible';
          fgWrap.style.willChange = 'transform, opacity';
          fgWrap.style.opacity = fgCutoutOpacity.toFixed(4);
          fgWrap.style.transform = `translate3d(${fgPtrX.toFixed(2)}px, ${fgPtrY.toFixed(2)}px, 0) scale(${extScale.toFixed(4)})`;
        }
      }
      if (fgEveningRef.current) {
        fgEveningRef.current.style.opacity = eveningBlend.toFixed(4);
        fgEveningRef.current.style.visibility = eveningBlend > 0.002 ? 'visible' : 'hidden';
      }
      if (fgNightRef.current) {
        fgNightRef.current.style.opacity = nightBlend.toFixed(4);
        fgNightRef.current.style.visibility = nightBlend > 0.002 ? 'visible' : 'hidden';
      }

      // 4) Ultra-Smooth 2.5D Doorway Pass-Through & Optical Rack-Focus Into Living Salon
      // Generous 24% fade-in (0.54 -> 0.78) fully overlapping the exterior approach
      const portalGroupOpacity = smootherstep(0.54, 0.78, p);
      const portalGroup = portalGroupRef.current;
      if (portalGroup) {
        if (portalGroupOpacity <= 0.002) {
          portalGroup.style.visibility = 'hidden';
          portalGroup.style.willChange = 'auto';
        } else {
          portalGroup.style.visibility = 'visible';
          portalGroup.style.willChange = 'opacity';
          portalGroup.style.opacity = portalGroupOpacity.toFixed(4);
        }
      }

      // z-scene: Interior living salon — gently pulls from soft rack-focus (3.2px -> 0px)
      // while moving continuously forward and smoothly decelerating to rest
      const interiorLayer = interiorLayerRef.current;
      if (interiorLayer && portalGroupOpacity > 0.002) {
        const roomT = clamp01((p - 0.54) / 0.46);
        const roomEase = 1 - Math.pow(1 - roomT, 2.35);
        const roomScale = reducedMotion ? 1.0 : expLerp(0.93, 1.075, roomEase);
        const roomRackBlur = reducedMotion ? 0 : (1 - smootherstep(0.56, 0.8, p)) * 3.2;
        const roomPtrWeight = reducedMotion || coarsePointer ? 0 : smootherstep(0.84, 0.96, p);
        const roomPtrX = -px * 4 * roomPtrWeight;
        const roomPtrY = -py * 2.5 * roomPtrWeight;
        interiorLayer.style.transform = `translate3d(${roomPtrX.toFixed(2)}px, ${roomPtrY.toFixed(2)}px, 0) scale(${roomScale.toFixed(4)})`;
        interiorLayer.style.filter = roomRackBlur > 0.08 ? `blur(${roomRackBlur.toFixed(2)}px)` : 'none';
      } else if (interiorLayer) {
        interiorLayer.style.filter = 'none';
      }

      // z-near: Concrete Doorway Aperture Shell — starts already past the pool edge (1.28x)
      // so the warm concrete piers align naturally with the exterior facade and glide cleanly
      // off all 4 sides of the frame over a long 38% runway (0.54 -> 0.92).
      const portalAperture = portalApertureRef.current;
      if (portalAperture) {
        const apertureDone = p >= 0.93 || portalGroupOpacity <= 0.002 || reducedMotion;
        if (apertureDone) {
          portalAperture.style.visibility = 'hidden';
          portalAperture.style.willChange = 'auto';
          portalAperture.style.filter = 'none';
        } else {
          const apT = clamp01((p - 0.54) / 0.38);
          const apScale = expLerp(1.28, 2.65, smootherstep(0, 1, apT));
          const apOpacity = (1 - smootherstep(0.76, 0.92, p)) * 0.92;
          const apBlur = smootherstep(0.68, 0.92, p) * 4.5;
          portalAperture.style.visibility = 'visible';
          portalAperture.style.willChange = 'transform, opacity';
          portalAperture.style.opacity = apOpacity.toFixed(4);
          portalAperture.style.transform = `scale(${apScale.toFixed(4)})`;
          portalAperture.style.filter = apBlur > 0.08 ? `blur(${apBlur.toFixed(2)}px)` : 'none';
        }
      }

      // Warm 2700K golden exposure veil bridging the exterior glass glow into the salon
      const warmVeil = warmVeilRef.current;
      if (warmVeil) {
        const veilBell = Math.sin(smootherstep(0.5, 0.82, p) * Math.PI);
        const veilOp = veilBell * 0.28;
        if (veilOp <= 0.003) {
          warmVeil.style.visibility = 'hidden';
        } else {
          warmVeil.style.visibility = 'visible';
          warmVeil.style.opacity = veilOp.toFixed(4);
        }
      }

      // 5) Bottom-Left Inspiring Quote (visible on opening frame, dissolves smoothly on scroll)
      const introOp = 1 - smootherstep(0.03, 0.16, p);
      if (introScrimRef.current) {
        introScrimRef.current.style.visibility = introOp > 0.003 ? 'visible' : 'hidden';
        introScrimRef.current.style.opacity = introOp.toFixed(4);
      }
      if (introCaptionRef.current) {
        if (introOp <= 0.003) {
          introCaptionRef.current.style.visibility = 'hidden';
        } else {
          const driftY = reducedMotion ? 0 : (1 - introOp) * 14;
          introCaptionRef.current.style.visibility = 'visible';
          introCaptionRef.current.style.opacity = introOp.toFixed(4);
          introCaptionRef.current.style.transform = `translate3d(0, ${driftY.toFixed(2)}px, 0)`;
        }
      }

      // 6) Quiet single CTA revealed only once calmly settled inside the living salon
      const ctaOp = smootherstep(0.9, 0.97, p);
      if (interiorCtaRef.current) {
        if (ctaOp <= 0.003) {
          interiorCtaRef.current.style.visibility = 'hidden';
          interiorCtaRef.current.style.pointerEvents = 'none';
        } else {
          const driftY = reducedMotion ? 0 : (1 - ctaOp) * 8;
          interiorCtaRef.current.style.visibility = 'visible';
          interiorCtaRef.current.style.pointerEvents = 'auto';
          interiorCtaRef.current.style.opacity = ctaOp.toFixed(4);
          interiorCtaRef.current.style.transform = `translate3d(0, ${driftY.toFixed(2)}px, 0)`;
        }
      }

      // 7) Whisper-minimal micro-scale: hidden at p = 0, barely noticeable during scroll
      const microOp = smoothstep(0.02, 0.08, p);
      if (microNavRef.current) {
        microNavRef.current.style.visibility = microOp > 0.003 ? 'visible' : 'hidden';
        microNavRef.current.style.opacity = microOp.toFixed(4);
      }
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
      }

      const activeIdx = p < 0.2 ? 0 : p < 0.42 ? 1 : p < 0.72 ? 2 : 3;
      stopBtnRefs.current.forEach((btn, idx) => {
        if (!btn) return;
        const isActive = idx === activeIdx;
        btn.style.color = isActive ? '#F4F2EE' : 'rgba(244, 242, 238, 0.5)';
        btn.style.fontWeight = isActive ? '500' : '400';
      });
    };

    const tick = (now: number) => {
      rafId = 0;
      if (disposed) return;

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      // Velvet cinema-gimbal exponential damping (5.4s^-1): turns discrete wheel steps into pure silk
      const scrollAlpha = reducedMotion || instantScreenshot ? 1 : 1 - Math.exp(-dt * 5.4);
      const ptrAlpha = 1 - Math.exp(-dt * 5.5);

      currentP += (targetP - currentP) * scrollAlpha;
      ptrX += (targetPtrX - ptrX) * ptrAlpha;
      ptrY += (targetPtrY - ptrY) * ptrAlpha;

      const settledScroll = Math.abs(targetP - currentP) < 0.00018;
      const settledPtr = Math.abs(targetPtrX - ptrX) < 0.001 && Math.abs(targetPtrY - ptrY) < 0.001;

      if (settledScroll) currentP = targetP;
      if (settledPtr) {
        ptrX = targetPtrX;
        ptrY = targetPtrY;
      }

      applyFrame(currentP, ptrX, ptrY);

      if (!settledScroll || !settledPtr) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const wakeLoop = () => {
      if (disposed || rafId) return;
      lastTime = performance.now();
      rafId = requestAnimationFrame(tick);
    };

    const handleScroll = () => {
      targetP = measureScrollP();
      wakeLoop();
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (reducedMotion || coarsePointer) return;
      targetPtrX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetPtrY = (e.clientY / window.innerHeight - 0.5) * 2;
      wakeLoop();
    };

    if (queryP !== null && !Number.isNaN(Number(queryP))) {
      const clamped = clamp01(Number(queryP));
      targetP = clamped;
      currentP = clamped;
      const el = spacerRef.current;
      if (el) {
        const scrollable = Math.max(el.offsetHeight - window.innerHeight, 1);
        window.scrollTo({ top: scrollable * clamped, behavior: 'auto' });
      }
    } else {
      targetP = measureScrollP();
      currentP = targetP;
    }

    applyFrame(currentP, 0, 0);

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      window.removeEventListener('pointermove', handlePointerMove);
      mqReduced.removeEventListener('change', onReducedChange);
      mqCoarse.removeEventListener('change', onCoarseChange);
    };
  }, []);

  const scrollToStop = (targetFraction: number) => {
    const el = spacerRef.current;
    if (!el) return;
    const containerTop = el.getBoundingClientRect().top + window.scrollY;
    const scrollable = Math.max(el.offsetHeight - window.innerHeight, 1);
    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
      top: containerTop + scrollable * clamp01(targetFraction),
      behavior: mqReduced ? 'auto' : 'smooth',
    });
  };

  return (
    <section
      id="top"
      ref={spacerRef}
      className="relative h-[560vh] md:h-[620vh] bg-[#090A0C]"
      aria-label="Вилла Скала 01 — смена дня, вечера, ночи и плавный вход камеры внутрь дома"
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden bg-[#090A0C]">
        {/* PLANE 1 (z-10): Pixel-Locked Exterior Sequence (Day -> Evening -> Night) */}
        <div
          ref={extWrapRef}
          className="absolute inset-0 z-10"
          style={{ transformOrigin: '81% 45%' }}
        >
          <img
            src={HERO_ASSETS.day}
            alt="Консольная вилла SKALA на краю скалы при дневном свете"
            loading="eager"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <img
            ref={eveningImgRef}
            src={HERO_ASSETS.evening}
            alt="Консольная вилла SKALA на закате с включённой вечерней подсветкой"
            loading="eager"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-center"
            style={{ opacity: 0, visibility: 'hidden' }}
          />
          <img
            ref={nightImgRef}
            src={HERO_ASSETS.night}
            alt="Консольная вилла SKALA ночью с подсветкой окон, бассейна и скалы"
            loading="eager"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-center"
            style={{ opacity: 0, visibility: 'hidden' }}
          />
        </div>

        {/* PLANE 2 (z-20): Pure Monumental "SKALA" Headline Behind Horizon */}
        <div
          ref={titleWrapRef}
          className="pointer-events-none absolute inset-x-0 top-[14vh] sm:top-[15vh] md:top-[16vh] z-20 flex justify-center px-6 text-center"
        >
          <h1
            ref={titleHeadingRef}
            className="font-display font-medium leading-[0.86] tracking-[0.08em] select-none transition-colors duration-300 text-[clamp(4.4rem,13.5vw,12.5rem)]"
            style={{ color: '#14171D' }}
          >
            SKALA
          </h1>
        </div>

        {/* PLANE 3 (z-25): Pixel-Locked Foreground Cutout (Horizon + Roof + Cliff) */}
        <div
          ref={fgWrapRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[25]"
          style={{ transformOrigin: '81% 45%' }}
        >
          <img
            src={HERO_ASSETS.dayFg}
            alt=""
            loading="eager"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <img
            ref={fgEveningRef}
            src={HERO_ASSETS.eveningFg}
            alt=""
            loading="eager"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-center"
            style={{ opacity: 0, visibility: 'hidden' }}
          />
          <img
            ref={fgNightRef}
            src={HERO_ASSETS.nightFg}
            alt=""
            loading="eager"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-center"
            style={{ opacity: 0, visibility: 'hidden' }}
          />
        </div>

        {/* PLANE 4 (z-30): Rack-Focus & 2.5D Doorway Pass-Through Into Living Salon */}
        <div
          ref={portalGroupRef}
          className="pointer-events-none absolute inset-0 z-30"
          style={{ opacity: 0, visibility: 'hidden' }}
        >
          {/* z-scene: Interior Fireplace Salon pulling gently into crisp focus */}
          <div
            ref={interiorLayerRef}
            className="absolute inset-0"
            style={{ transformOrigin: '50% 52%' }}
          >
            <img
              src={HERO_ASSETS.interior}
              alt="Внутри Виллы Скала 01: двухсветная гостиная с камином из колотого сланца и панорамой океана"
              loading="eager"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
          </div>

          {/* z-near: Concrete Doorway Aperture (anchored past pool so concrete piers glide cleanly offscreen) */}
          <div
            ref={portalApertureRef}
            aria-hidden="true"
            className="absolute inset-0"
            style={{ transformOrigin: '54.5% 36%', visibility: 'hidden' }}
          >
            <img
              src={HERO_ASSETS.portalAperture}
              alt=""
              loading="eager"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
          </div>
        </div>

        {/* Warm 2700K golden atmospheric veil softening the exterior-to-interior glass crossing */}
        <div
          ref={warmVeilRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[34]"
          style={{
            opacity: 0,
            visibility: 'hidden',
            background:
              'radial-gradient(ellipse 75% 70% at 54% 48%, rgba(236, 184, 118, 0.55) 0%, rgba(196, 140, 76, 0.22) 52%, rgba(9, 10, 12, 0.14) 100%)',
          }}
        />

        {/* Inspiring bottom-left statement on initial opening frame */}
        <div
          ref={introScrimRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[35]"
          style={{
            background:
              'radial-gradient(ellipse 52% 38% at 12% 94%, rgba(9, 10, 12, 0.72) 0%, rgba(9, 10, 12, 0.28) 55%, transparent 100%)',
          }}
        />
        <div
          ref={introCaptionRef}
          className="pointer-events-none absolute bottom-8 sm:bottom-11 left-6 lg:left-12 z-40 max-w-md"
        >
          <p className="font-display italic font-normal text-2xl sm:text-3xl lg:text-[2.1rem] leading-[1.15] text-[#F4F2EE]">
            Там, где заканчивается земля, начинается горизонт
          </p>
          <p className="mt-2 text-xs sm:text-sm text-[#D6D3CD]/85 tracking-wide">
            Пространство тишины, высоты и личной свободы
          </p>
        </div>

        {/* Clean single action revealed only once settled inside the living salon */}
        <div
          ref={interiorCtaRef}
          className="absolute inset-x-0 bottom-14 z-40 flex justify-center px-6"
          style={{ opacity: 0, visibility: 'hidden', pointerEvents: 'none' }}
        >
          <button
            type="button"
            onClick={onInspectFlagship}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium tracking-wide text-[#F4F2EE] bg-[#090A0C]/65 hover:bg-[#C9975B] hover:text-[#090A0C] backdrop-blur-md border border-white/15 hover:border-[#C9975B] transition-colors duration-200 rounded-sm whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9975B]"
          >
            Досье виллы
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Whisper-minimal micro-scale: hidden at p = 0, barely noticeable during scroll */}
        <nav
          ref={microNavRef}
          aria-label="Этапы пролёта камеры"
          className="absolute inset-x-0 bottom-4 z-40 flex justify-center px-4 pointer-events-none"
          style={{ opacity: 0, visibility: 'hidden' }}
        >
          <div className="pointer-events-auto flex flex-col items-center gap-1.5 opacity-45 hover:opacity-95 transition-opacity duration-200">
            <div className="flex items-center gap-4 sm:gap-5">
              {CAMERA_STOPS.map((stop, idx) => (
                <button
                  key={stop.id}
                  ref={(el) => {
                    stopBtnRefs.current[idx] = el;
                  }}
                  type="button"
                  onClick={() => scrollToStop(stop.target)}
                  className="text-[10px] tracking-[0.14em] uppercase transition-colors duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C9975B] rounded-sm"
                  style={{ color: idx === 0 ? '#F4F2EE' : 'rgba(244, 242, 238, 0.5)' }}
                >
                  {stop.label}
                </button>
              ))}
            </div>
            <div className="w-40 sm:w-48 h-px bg-white/15 overflow-hidden">
              <div
                ref={progressBarRef}
                className="h-full bg-[#C9975B]/85 origin-left"
                style={{ transform: 'scaleX(0)' }}
              />
            </div>
          </div>
        </nav>
      </div>
    </section>
  );
}
