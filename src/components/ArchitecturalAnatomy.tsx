import { useRef, useState, type PointerEvent } from 'react';
import { MoveHorizontal } from 'lucide-react';
import { HERO_ASSETS, STRUCTURAL_HOTSPOTS } from '../data/residences';
import { ArchitecturalImage } from './ArchitecturalImage';

type AnatomyMode = 'split' | 'interior' | 'section';

export function ArchitecturalAnatomy() {
  const [mode, setMode] = useState<AnatomyMode>('split');
  const [splitPercent, setSplitPercent] = useState(52);
  const [activeHotspotId, setActiveHotspotId] = useState(STRUCTURAL_HOTSPOTS[0].id);
  const splitStageRef = useRef<HTMLDivElement | null>(null);
  const isDraggingRef = useRef(false);

  const activeHotspot =
    STRUCTURAL_HOTSPOTS.find((h) => h.id === activeHotspotId) ?? STRUCTURAL_HOTSPOTS[0];

  const updateSplitFromClientX = (clientX: number) => {
    const el = splitStageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplitPercent(Math.max(8, Math.min(92, pct)));
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    isDraggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateSplitFromClientX(e.clientX);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    updateSplitFromClientX(e.clientX);
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
  };

  return (
    <section
      id="architecture"
      className="py-24 lg:py-32 bg-[#0D0F13] border-t border-white/[0.08]"
    >
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12">
        {/* Header & Interactive View Mode Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-10 border-b border-white/[0.08]">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#C9975B] mb-3">
              Анатомия объекта · Слои архитектуры
            </p>
            <h2 className="font-display font-normal text-[#F4F2EE] text-[clamp(2rem,3.6vw,3.25rem)] leading-[1.08]">
              Как работает конструкция дома на краю скалы
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Режим просмотра архитектуры"
            className="flex flex-wrap items-center gap-1 p-1 bg-[#090A0C] border border-white/[0.08] rounded-sm w-fit"
          >
            {(
              [
                { id: 'split', label: 'День / Ночь' },
                { id: 'interior', label: 'Интерьер салона' },
                { id: 'section', label: 'Инженерный разрез' },
              ] as const
            ).map((tab) => {
              const active = mode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setMode(tab.id)}
                  className={`px-4 py-2 text-xs font-medium rounded-sm transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9975B] ${
                    active
                      ? 'bg-[#F4F2EE] text-[#090A0C]'
                      : 'text-[#9A9892] hover:text-[#F4F2EE]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Architectural Stage */}
        <div className="mt-10">
          {mode === 'split' && (
            <div>
              <div
                ref={splitStageRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                className="relative aspect-[16/9] w-full overflow-hidden border border-white/[0.1] bg-[#090A0C] select-none touch-none cursor-ew-resize"
              >
                {/* Underlayer: Night Illumination */}
                <ArchitecturalImage
                  src={HERO_ASSETS.night}
                  alt="Ночное освещение виллы на скале"
                  className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                  fallbackTitle="Ночной сценарий"
                />

                {/* Overlayer: Daylight clipped dynamically */}
                <div
                  className="absolute inset-0 overflow-hidden pointer-events-none"
                  style={{ clipPath: `inset(0 ${100 - splitPercent}% 0 0)` }}
                >
                  <ArchitecturalImage
                    src={HERO_ASSETS.day}
                    alt="Дневное освещение виллы на скале"
                    className="w-full h-full object-cover"
                    fallbackTitle="Дневной свет"
                  />
                </div>

                {/* Vertical Hairline Divider & Handle */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 bottom-0 w-px bg-[#F4F2EE]/80"
                  style={{ left: `${splitPercent}%` }}
                >
                  <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#090A0C]/90 border border-[#C9975B] flex items-center justify-center text-[#F4F2EE]">
                    <MoveHorizontal className="w-4 h-4 text-[#C9975B]" />
                  </div>
                </div>

                {/* Quiet Corner Labels */}
                <div className="pointer-events-none absolute left-5 bottom-5 px-3 py-1.5 bg-[#090A0C]/75 backdrop-blur-sm text-xs text-[#F4F2EE] font-mono">
                  16:40 · Дневной свет
                </div>
                <div className="pointer-events-none absolute right-5 bottom-5 px-3 py-1.5 bg-[#090A0C]/75 backdrop-blur-sm text-xs text-[#C9975B] font-mono">
                  21:30 · Ночной сценарий
                </div>
              </div>

              <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#9A9892]">
                <span>
                  Потяните разделитель по кадру, чтобы сравнить фасад из архитектурного бетона при дневном свете и вечерней подсветке 2700K.
                </span>
                <div className="flex items-center gap-3 sm:w-56 shrink-0">
                  <label htmlFor="split-slider" className="sr-only">
                    Положение разделителя день-ночь
                  </label>
                  <input
                    id="split-slider"
                    type="range"
                    min={8}
                    max={92}
                    value={Math.round(splitPercent)}
                    onChange={(e) => setSplitPercent(Number(e.target.value))}
                    className="arch-slider w-full cursor-pointer"
                  />
                  <span className="font-mono tabular-nums text-[#D6D3CD] w-9 text-right">
                    {Math.round(splitPercent)}%
                  </span>
                </div>
              </div>
            </div>
          )}

          {mode === 'interior' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              <div className="lg:col-span-8 relative aspect-[16/9] lg:aspect-auto lg:min-h-[460px] overflow-hidden border border-white/[0.1] bg-[#090A0C]">
                <ArchitecturalImage
                  src={HERO_ASSETS.interior}
                  alt="Двухсветная гостиная с панорамными окнами на океанские утёсы и каменным камином"
                  className="w-full h-full object-cover"
                  fallbackTitle="Интерьер главного салона"
                />
              </div>
              <div className="lg:col-span-4 flex flex-col justify-between p-6 lg:p-8 border border-white/[0.08] bg-[#101216]">
                <div>
                  <p className="text-xs font-mono text-[#C9975B] mb-3">
                    Внутреннее пространство · H 6,2 м
                  </p>
                  <h3 className="font-display text-3xl text-[#F4F2EE]">
                    Главный каминный салон
                  </h3>
                  <p className="mt-4 text-sm text-[#B8B5AE] leading-relaxed">
                    Потолочные ламели из американского ореха гасят реверберацию в двухсветном
                    пространстве, а монолитный портал камина из колотого сланца служит
                    единственной вертикалью на линии панорамного остекления.
                  </p>
                </div>

                <dl className="mt-8 pt-6 border-t border-white/[0.08] space-y-3 text-xs">
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#9A9892]">Площадь гостиной</dt>
                    <dd className="font-mono tabular-nums text-[#F4F2EE]">118 м²</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#9A9892]">Высота стеклопакета</dt>
                    <dd className="font-mono tabular-nums text-[#F4F2EE]">5,8 м без импостов</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#9A9892]">Акустический комфорт</dt>
                    <dd className="font-mono tabular-nums text-[#F4F2EE]">RT60 0,48 сек</dd>
                  </div>
                </dl>
              </div>
            </div>
          )}

          {mode === 'section' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              {/* Interactive Cross-Section Architectural Blueprint SVG */}
              <div className="lg:col-span-8 border border-white/[0.1] bg-[#090A0C] p-6 lg:p-8 flex flex-col justify-between">
                <div className="flex items-center justify-between text-xs text-[#9A9892] font-mono mb-4">
                  <span>ПРОДОЛЬНЫЙ РАЗРЕЗ А–А · ВИЛЛА СКАЛА 01</span>
                  <span className="tabular-nums">МАСШТАБ 1:100</span>
                </div>

                <svg
                  viewBox="0 0 760 410"
                  className="w-full h-auto"
                  role="img"
                  aria-label="Интерактивная конструктивная схема дома на скале"
                >
                  {/* Subtle engineering grid */}
                  <defs>
                    <pattern id="archGrid" width="40" height="40" patternUnits="userSpaceOnUse">
                      <path
                        d="M 40 0 L 0 0 0 40"
                        fill="none"
                        stroke="rgba(255,255,255,0.04)"
                        strokeWidth="1"
                      />
                    </pattern>
                  </defs>
                  <rect width="760" height="410" fill="url(#archGrid)" />

                  {/* Sea horizon & cliff rock mass */}
                  <line x1="20" y1="355" x2="220" y2="355" stroke="rgba(148,185,220,0.35)" strokeDasharray="4 4" />
                  <text x="28" y="346" fill="rgba(148,185,220,0.55)" fontSize="10" fontFamily="IBM Plex Mono, monospace">
                    УРОВЕНЬ МОРЯ 0,00
                  </text>

                  <path
                    d="M170 390 L225 320 L275 268 L355 250 L490 250 L680 225 L735 225 L735 390 Z"
                    fill="rgba(255,255,255,0.03)"
                    stroke="rgba(244,242,238,0.28)"
                    strokeWidth="1.2"
                  />

                  {/* Deep rock anchor piles */}
                  <g stroke="#C9975B" strokeWidth="1.4" strokeDasharray="3 2" opacity="0.8">
                    <line x1="295" y1="262" x2="295" y2="375" />
                    <line x1="345" y1="252" x2="345" y2="370" />
                    <line x1="420" y1="252" x2="420" y2="365" />
                    <line x1="510" y1="248" x2="510" y2="355" />
                  </g>

                  {/* Cantilevered post-tensioned pool deck & slab */}
                  <path
                    d="M95 222 H460 V252 H275 L95 244 Z"
                    fill="rgba(201,151,91,0.12)"
                    stroke="#C9975B"
                    strokeWidth="1.6"
                  />
                  {/* Waterline in cantilevered infinity pool */}
                  <line x1="102" y1="227" x2="265" y2="227" stroke="#94B9DC" strokeWidth="2" />

                  {/* Lower glass pavilion */}
                  <rect
                    x="325"
                    y="150"
                    width="320"
                    height="72"
                    fill="rgba(244,242,238,0.03)"
                    stroke="#F4F2EE"
                    strokeWidth="1.2"
                  />
                  {/* Upper cantilevered volume */}
                  <rect
                    x="270"
                    y="84"
                    width="355"
                    height="66"
                    fill="rgba(244,242,238,0.05)"
                    stroke="#F4F2EE"
                    strokeWidth="1.5"
                  />
                  {/* Concealed 2700K architectural soffit lighting strip */}
                  <line x1="274" y1="150" x2="622" y2="150" stroke="#C9975B" strokeWidth="2.5" />
                  <line x1="274" y1="88" x2="622" y2="88" stroke="#C9975B" strokeWidth="1.5" opacity="0.7" />

                  {/* Dimension callouts */}
                  <g stroke="rgba(244,242,238,0.4)" strokeWidth="0.9">
                    <line x1="95" y1="274" x2="275" y2="274" />
                    <line x1="95" y1="268" x2="95" y2="280" />
                    <line x1="275" y1="268" x2="275" y2="280" />
                  </g>
                  <text x="135" y="290" fill="#F4F2EE" fontSize="10" fontFamily="IBM Plex Mono, monospace">
                    ВЫЛЕТ 9,4 М
                  </text>

                  {/* Interactive clickable hotspots */}
                  {STRUCTURAL_HOTSPOTS.map((spot) => {
                    const isSelected = spot.id === activeHotspot.id;
                    return (
                      <g
                        key={spot.id}
                        role="button"
                        tabIndex={0}
                        aria-label={`${spot.number}. ${spot.title}`}
                        onClick={() => setActiveHotspotId(spot.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setActiveHotspotId(spot.id);
                          }
                        }}
                        className="cursor-pointer focus:outline-none"
                      >
                        <circle
                          cx={spot.cx}
                          cy={spot.cy}
                          r={isSelected ? 19 : 14}
                          fill={isSelected ? '#C9975B' : '#090A0C'}
                          stroke="#C9975B"
                          strokeWidth="1.5"
                        />
                        <text
                          x={spot.cx}
                          y={spot.cy + 4}
                          textAnchor="middle"
                          fill={isSelected ? '#090A0C' : '#F4F2EE'}
                          fontSize="11"
                          fontWeight="600"
                          fontFamily="IBM Plex Mono, monospace"
                        >
                          {spot.number}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Active Hotspot Engineering Inspector */}
              <div className="lg:col-span-4 flex flex-col justify-between p-6 lg:p-8 border border-white/[0.08] bg-[#101216]">
                <div>
                  <p className="text-xs font-mono text-[#C9975B]">
                    Узел {activeHotspot.number} · {activeHotspot.spec}
                  </p>
                  <h3 className="mt-3 font-display text-3xl text-[#F4F2EE]">
                    {activeHotspot.title}
                  </h3>
                  <p className="mt-4 text-sm text-[#B8B5AE] leading-relaxed">
                    {activeHotspot.description}
                  </p>
                </div>

                <div className="mt-8 pt-6 border-t border-white/[0.08] space-y-2">
                  {STRUCTURAL_HOTSPOTS.map((spot) => {
                    const isSelected = spot.id === activeHotspot.id;
                    return (
                      <button
                        key={spot.id}
                        type="button"
                        onClick={() => setActiveHotspotId(spot.id)}
                        className={`w-full text-left px-3.5 py-2.5 text-xs flex items-center justify-between gap-3 rounded-sm transition-colors ${
                          isSelected
                            ? 'bg-[#F4F2EE] text-[#090A0C] font-semibold'
                            : 'text-[#D6D3CD] hover:bg-white/[0.05]'
                        }`}
                      >
                        <span>
                          {spot.number}. {spot.title}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Numbered Engineering Principles */}
        <div className="mt-16 pt-12 border-t border-white/[0.08] grid grid-cols-1 md:grid-cols-3 gap-10">
          <div>
            <h3 className="text-base font-semibold text-[#F4F2EE]">
              01. Посадка без разрушения рельефа
            </h3>
            <p className="mt-2.5 text-sm text-[#9A9892] leading-relaxed">
              Каждая вилла проектируется по облаку точек с дрона и буровой геологии, сохраняя
              естественные скальные выходы и взрослые деревья.
            </p>
          </div>
          <div>
            <h3 className="text-base font-semibold text-[#F4F2EE]">
              02. Честные материалы и патина
            </h3>
            <p className="mt-2.5 text-sm text-[#9A9892] leading-relaxed">
              Архитектурный бетон, колотый базальт, травертин и обожжённый кедр не требуют
              обновления фасада и с годами сливаются с ландшафтом.
            </p>
          </div>
          <div>
            <h3 className="text-base font-semibold text-[#F4F2EE]">
              03. Свет как архитектурный материал
            </h3>
            <p className="mt-2.5 text-sm text-[#9A9892] leading-relaxed">
              Проектируем дневную инсоляцию и вечерний контур 2700K одновременно с конструктивом,
              исключая видимые светильники и засветку неба.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
