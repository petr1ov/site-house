import {
  PROCESS_STAGES,
  STUDIO_METRICS,
  TESTIMONIALS,
} from '../data/residences';

export function ProcessAndProof() {
  return (
    <section
      id="process"
      className="py-24 lg:py-32 bg-[#090A0C] border-t border-white/[0.08]"
    >
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12">
        {/* Full-Width 4-Column Quantified Proof Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-20 border-b border-white/[0.08]">
          {STUDIO_METRICS.map((metric) => (
            <div key={metric.label} className="space-y-2">
              <div className="font-display text-4xl lg:text-5xl text-[#F4F2EE] tabular-nums">
                {metric.value}
              </div>
              <div className="text-sm font-medium text-[#C9975B]">
                {metric.label}
              </div>
              <p className="text-xs text-[#9A9892] leading-relaxed">
                {metric.detail}
              </p>
            </div>
          ))}
        </div>

        {/* 4-Stage Architectural Delivery Process */}
        <div className="pt-20 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-4">
            <p className="text-xs font-medium text-[#C9975B] mb-3">
              Этапы реализации
            </p>
            <h2 className="font-display font-normal text-[#F4F2EE] text-[clamp(2rem,3.4vw,3rem)] leading-[1.08]">
              От бурения скалы до первого вечера у камина
            </h2>
            <p className="mt-4 text-sm text-[#9A9892] leading-relaxed">
              Единая команда архитекторов, конструкторов и инженеров ведёт проект от первичной
              оценки участка до полной комплектации и настройки света.
            </p>
          </div>

          <div className="lg:col-span-8 divide-y divide-white/[0.08] border-y border-white/[0.08]">
            {PROCESS_STAGES.map((stage) => (
              <div
                key={stage.number}
                className="py-7 grid grid-cols-1 sm:grid-cols-12 gap-4 items-baseline"
              >
                <div className="sm:col-span-2 font-mono text-xs text-[#C9975B] tabular-nums">
                  {stage.number}.
                </div>
                <div className="sm:col-span-7">
                  <h3 className="text-base font-semibold text-[#F4F2EE]">
                    {stage.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#9A9892] leading-relaxed">
                    {stage.description}
                  </p>
                </div>
                <div className="sm:col-span-3 sm:text-right font-mono text-xs text-[#D6D3CD] tabular-nums">
                  {stage.duration}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Attributable Client Proof Adjacent to Process */}
        <div className="mt-20 pt-16 border-t border-white/[0.08] grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">
          {TESTIMONIALS.map((item) => (
            <blockquote key={item.author} className="flex flex-col justify-between space-y-6">
              <p className="font-display text-2xl lg:text-[1.7rem] text-[#F4F2EE]/95 leading-snug">
                «{item.quote}»
              </p>
              <footer className="pt-4 border-t border-white/[0.08]">
                <div className="text-sm font-medium text-[#F4F2EE]">{item.author}</div>
                <div className="text-xs text-[#9A9892] mt-0.5">{item.role}</div>
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}
