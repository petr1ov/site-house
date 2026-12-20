import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import {
  RESIDENCES,
  type LandscapeCategory,
  type ResidenceProject,
} from '../data/residences';
import { ArchitecturalImage } from './ArchitecturalImage';

interface ResidencesShowcaseProps {
  onSelectResidence: (project: ResidenceProject) => void;
}

const FILTER_OPTIONS: { id: LandscapeCategory; label: string }[] = [
  { id: 'all', label: 'Все проекты' },
  { id: 'cliff', label: 'На скале' },
  { id: 'forest', label: 'В лесу' },
  { id: 'water', label: 'У воды' },
];

export function ResidencesShowcase({ onSelectResidence }: ResidencesShowcaseProps) {
  const [activeCategory, setActiveCategory] = useState<LandscapeCategory>('all');

  const filtered =
    activeCategory === 'all'
      ? RESIDENCES
      : RESIDENCES.filter((item) => item.category === activeCategory);

  return (
    <section
      id="projects"
      className="py-24 lg:py-32 bg-[#090A0C] border-t border-white/[0.08]"
    >
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12">
        {/* Section Header + Functional Segmented Filter */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-12 border-b border-white/[0.08]">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#C9975B] mb-3">
              Избранные резиденции · 2024–2026
            </p>
            <h2 className="font-display font-normal text-[#F4F2EE] text-[clamp(2rem,3.6vw,3.25rem)] leading-[1.08] tracking-[-0.01em]">
              Архитектура, подчинённая ландшафту
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Фильтр проектов по типу ландшафта"
            className="flex flex-wrap items-center gap-1 p-1 bg-[#121418] border border-white/[0.08] rounded-sm w-fit"
          >
            {FILTER_OPTIONS.map((option) => {
              const isActive = activeCategory === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(option.id)}
                  className={`px-4 py-2 text-xs font-medium rounded-sm transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9975B] ${
                    isActive
                      ? 'bg-[#F4F2EE] text-[#090A0C]'
                      : 'text-[#9A9892] hover:text-[#F4F2EE]'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Asymmetric Editorial Grid */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
          {filtered.map((project, idx) => {
            const isWide =
              activeCategory === 'all'
                ? project.layoutSpan === 'wide'
                : filtered.length === 1 || idx === 0;

            return (
              <article
                key={project.id}
                className={`group flex flex-col border border-white/[0.08] bg-[#101216] hover:border-[#C9975B]/50 transition-colors duration-200 ${
                  isWide ? 'lg:col-span-7' : 'lg:col-span-5'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectResidence(project)}
                  className="text-left flex flex-col h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9975B]"
                >
                  {/* Visual Media Frame */}
                  <div
                    className={`relative w-full overflow-hidden bg-[#14171D] ${
                      isWide ? 'aspect-[16/10]' : 'aspect-[4/3]'
                    }`}
                  >
                    <ArchitecturalImage
                      src={project.heroImage}
                      alt={`${project.name} — ${project.location}`}
                      className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                      fallbackTitle={project.name}
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101216]/75 via-transparent to-transparent"
                    />
                  </div>

                  {/* Clean Editorial Copy & Unboxed Metadata */}
                  <div className="p-6 lg:p-8 flex flex-col flex-1 justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#9A9892] font-mono tabular-nums">
                        <span className="text-[#C9975B]">{project.index}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-sans">{project.location}</span>
                        <span aria-hidden="true">·</span>
                        <span>{project.areaSqm} м²</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-sans">
                          {project.status} {project.year}
                        </span>
                      </div>

                      <div className="mt-3 flex items-start justify-between gap-4">
                        <h3 className="font-display text-2xl lg:text-3xl font-normal text-[#F4F2EE] group-hover:text-[#C9975B] transition-colors duration-150">
                          {project.name}
                        </h3>
                        <ArrowUpRight className="w-5 h-5 text-[#9A9892] group-hover:text-[#C9975B] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-150 shrink-0 mt-1" />
                      </div>

                      <p className="mt-3 text-sm text-[#B8B5AE] leading-relaxed">
                        {project.summary}
                      </p>
                    </div>

                    <div className="mt-6 pt-5 border-t border-white/[0.07] flex flex-wrap items-center justify-between gap-4 text-xs text-[#9A9892]">
                      <span className="font-mono tabular-nums">
                        {project.cantileverM
                          ? `Консоль ${project.cantileverM}`
                          : project.elevationM}
                        {' · '}
                        Потолки {project.rooms.ceilingHeight}
                      </span>
                      <span className="text-[#F4F2EE] font-medium group-hover:text-[#C9975B] transition-colors">
                        Подробнее о проекте
                      </span>
                    </div>
                  </div>
                </button>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
