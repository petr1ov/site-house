import { useEffect, useState } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import type { ResidenceProject } from '../data/residences';
import { ArchitecturalImage } from './ArchitecturalImage';

interface ResidenceModalProps {
  project: ResidenceProject | null;
  onClose: () => void;
  onRequestDossier: (projectName: string) => void;
}

export function ResidenceModal({
  project,
  onClose,
  onRequestDossier,
}: ResidenceModalProps) {
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);

  useEffect(() => {
    setActiveSlideIndex(0);
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, onClose]);

  if (!project) return null;

  const activeMedia = project.gallery[activeSlideIndex] ?? project.gallery[0];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="residence-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 lg:p-10 bg-[#050608]/85 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl max-h-[92vh] overflow-y-auto bg-[#101216] border border-white/[0.12] text-[#F4F2EE]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div className="sticky top-0 z-20 flex items-center justify-between gap-4 px-6 lg:px-8 py-4 bg-[#101216]/95 backdrop-blur-md border-b border-white/[0.08]">
          <div className="flex items-center gap-3 text-xs text-[#9A9892] font-mono tabular-nums">
            <span className="text-[#C9975B]">{project.index}</span>
            <span aria-hidden="true">·</span>
            <span className="font-sans text-[#D6D3CD]">{project.location}</span>
            <span aria-hidden="true">·</span>
            <span>{project.areaSqm} м²</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть карточку проекта"
            className="inline-flex items-center justify-center w-10 h-10 text-[#D6D3CD] hover:text-[#F4F2EE] hover:bg-white/[0.06] rounded-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9975B]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Interactive Photo Stage */}
        <div className="relative aspect-[16/9] w-full bg-[#090A0C] overflow-hidden">
          <ArchitecturalImage
            src={activeMedia.src}
            alt={activeMedia.alt}
            loading="eager"
            className="w-full h-full object-cover"
            fallbackTitle={project.name}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#101216] to-transparent"
          />
        </div>

        {/* Gallery Switcher Tabs */}
        {project.gallery.length > 1 && (
          <div className="px-6 lg:px-8 pt-4 flex flex-wrap items-center gap-2 border-b border-white/[0.08] pb-4">
            {project.gallery.map((item, index) => {
              const isSelected = index === activeSlideIndex;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => setActiveSlideIndex(index)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9975B] ${
                    isSelected
                      ? 'bg-[#C9975B] text-[#090A0C]'
                      : 'bg-[#171A21] text-[#D6D3CD] hover:text-[#F4F2EE]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        )}

        {/* Dossier Content Grid */}
        <div className="p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
          <div className="lg:col-span-7 space-y-6">
            <div>
              <h2
                id="residence-modal-title"
                className="font-display text-3xl lg:text-4xl font-normal text-[#F4F2EE]"
              >
                {project.name}
              </h2>
              <p className="mt-3 text-base text-[#D6D3CD] leading-relaxed">
                {project.summary}
              </p>
            </div>

            <div className="pt-5 border-t border-white/[0.08]">
              <h3 className="text-xs font-medium text-[#C9975B] mb-2">
                Конструктивное решение
              </h3>
              <p className="text-sm text-[#B8B5AE] leading-relaxed">
                {project.architecturalNote}
              </p>
            </div>

            {/* Minimal Architectural Plan Schematic */}
            <div className="pt-5 border-t border-white/[0.08]">
              <div className="flex items-center justify-between text-xs text-[#9A9892] mb-3">
                <span>Схема объёмно-планировочного решения</span>
                <span className="font-mono tabular-nums">М 1:250</span>
              </div>
              <svg
                viewBox="0 0 520 130"
                className="w-full h-auto border border-white/[0.08] bg-[#0B0D11] p-3"
                role="img"
                aria-label={`Архитектурный разрез резиденции ${project.name}`}
              >
                <line x1="20" y1="104" x2="500" y2="104" stroke="rgba(244,242,238,0.18)" strokeDasharray="3 3" />
                <path
                  d="M210 104 L265 76 L360 72 L490 72 L490 104 Z"
                  fill="rgba(201,151,91,0.08)"
                  stroke="rgba(244,242,238,0.28)"
                  strokeWidth="1"
                />
                <rect x="115" y="56" width="230" height="18" fill="none" stroke="#C9975B" strokeWidth="1.5" />
                <rect x="225" y="24" width="185" height="32" fill="none" stroke="#F4F2EE" strokeWidth="1.2" />
                <line x1="115" y1="74" x2="215" y2="74" stroke="#C9975B" strokeWidth="2" />
                <line x1="115" y1="88" x2="215" y2="88" stroke="rgba(201,151,91,0.65)" strokeWidth="1" />
                <text x="122" y="99" fill="#C9975B" fontSize="9" fontFamily="IBM Plex Mono, monospace">
                  КОНСОЛЬ {project.cantileverM || '5,0 м'}
                </text>
                <text x="242" y="44" fill="#F4F2EE" fontSize="9" fontFamily="IBM Plex Mono, monospace">
                  САЛОН · H {project.rooms.ceilingHeight}
                </text>
                <text x="366" y="92" fill="#9A9892" fontSize="9" fontFamily="IBM Plex Mono, monospace">
                  АНКЕРЫ В ПОРОДУ
                </text>
              </svg>
            </div>
          </div>

          {/* Right Specifications Column */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-8">
            <dl className="divide-y divide-white/[0.08] border-y border-white/[0.08] text-sm">
              <div className="py-3.5 flex items-baseline justify-between gap-4">
                <dt className="text-[#9A9892]">Общая площадь</dt>
                <dd className="font-mono tabular-nums text-[#F4F2EE]">{project.areaSqm} м²</dd>
              </div>
              <div className="py-3.5 flex items-baseline justify-between gap-4">
                <dt className="text-[#9A9892]">Участок</dt>
                <dd className="font-mono tabular-nums text-[#F4F2EE]">{project.plotSotki} соток</dd>
              </div>
              <div className="py-3.5 flex items-baseline justify-between gap-4">
                <dt className="text-[#9A9892]">Террасы и палуба</dt>
                <dd className="font-mono tabular-nums text-[#F4F2EE]">{project.rooms.terraceSqm} м²</dd>
              </div>
              <div className="py-3.5 flex items-baseline justify-between gap-4">
                <dt className="text-[#9A9892]">Спален / высота потолков</dt>
                <dd className="font-mono tabular-nums text-[#F4F2EE]">
                  {project.rooms.bedrooms} · {project.rooms.ceilingHeight}
                </dd>
              </div>
              <div className="py-3.5 flex items-baseline justify-between gap-4">
                <dt className="text-[#9A9892]">Отметка рельефа</dt>
                <dd className="font-mono tabular-nums text-[#F4F2EE] text-right">{project.elevationM}</dd>
              </div>
              <div className="py-3.5 flex items-baseline justify-between gap-4">
                <dt className="text-[#9A9892]">Срок реализации</dt>
                <dd className="font-mono tabular-nums text-[#F4F2EE]">{project.durationMonths}</dd>
              </div>
              <div className="py-3.5 flex flex-col gap-1">
                <dt className="text-[#9A9892]">Материалы фасада</dt>
                <dd className="text-[#D6D3CD] text-xs leading-relaxed">{project.materials}</dd>
              </div>
              <div className="py-3.5 flex flex-col gap-1">
                <dt className="text-[#9A9892]">Остекление</dt>
                <dd className="text-[#D6D3CD] text-xs leading-relaxed">{project.glazing}</dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={() => onRequestDossier(project.name)}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-[#090A0C] bg-[#F4F2EE] hover:bg-[#C9975B] transition-colors duration-150 rounded-sm whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9975B]"
            >
              Запросить альбом проекта
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
