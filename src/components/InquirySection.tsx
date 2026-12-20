import { useEffect, useState, type FormEvent } from 'react';
import { ArrowUpRight, CheckCircle2 } from 'lucide-react';

interface InquirySectionProps {
  preselectedProject: string;
}

type TerrainId = 'cliff' | 'slope' | 'forest' | 'water';

const TERRAINS: { id: TerrainId; label: string; factor: number }[] = [
  { id: 'cliff', label: 'Скала / обрыв', factor: 1.25 },
  { id: 'slope', label: 'Горный склон', factor: 1.12 },
  { id: 'forest', label: 'Хвойный лес', factor: 1.0 },
  { id: 'water', label: 'Берег воды', factor: 1.08 },
];

export function InquirySection({ preselectedProject }: InquirySectionProps) {
  const [terrain, setTerrain] = useState<TerrainId>('cliff');
  const [areaSqm, setAreaSqm] = useState(420);
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (preselectedProject) {
      setComment(`Интересует альбом и конструктив проекта «${preselectedProject}».`);
      setSubmitted(false);
    }
  }, [preselectedProject]);

  const terrainConfig = TERRAINS.find((t) => t.id === terrain) ?? TERRAINS[0];
  const designWeeks = Math.round((8 + (areaSqm - 220) / 90) * terrainConfig.factor);
  const buildMonthsMin = Math.round((12 + (areaSqm - 220) / 85) * terrainConfig.factor);
  const buildMonthsMax = buildMonthsMin + 3;

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    const trimmedName = name.trim();
    const trimmedContact = contact.trim();

    if (trimmedName.length < 2) {
      setError('Укажите, пожалуйста, ваше имя.');
      return;
    }

    const emailLike = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedContact);
    const phoneDigits = trimmedContact.replace(/\D/g, '');
    if (!emailLike && phoneDigits.length < 10) {
      setError('Введите корректный номер телефона (от 10 цифр) или email.');
      return;
    }

    setSubmitted(true);
  };

  return (
    <section
      id="contacts"
      className="py-24 lg:py-32 bg-[#0D0F13] border-t border-white/[0.08]"
    >
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
        {/* Left: Interactive Architectural Brief Calculator */}
        <div className="lg:col-span-5 flex flex-col justify-between space-y-10">
          <div>
            <p className="text-xs font-medium text-[#C9975B] mb-3">
              Предварительный расчёт и встреча
            </p>
            <h2 className="font-display font-normal text-[#F4F2EE] text-[clamp(2rem,3.6vw,3.25rem)] leading-[1.08]">
              Обсудить участок и архитектуру дома
            </h2>
            <p className="mt-4 text-sm text-[#9A9892] leading-relaxed">
              Выберите параметры участка, чтобы увидеть ориентировочный цикл проектирования и
              строительства. Главный архитектор бюро свяжется в течение одного рабочего дня.
            </p>
          </div>

          {/* Interactive Scope Estimator */}
          <div className="space-y-6 pt-6 border-t border-white/[0.08]">
            <div>
              <span className="block text-xs text-[#9A9892] mb-3">Тип рельефа участка</span>
              <div className="grid grid-cols-2 gap-2">
                {TERRAINS.map((item) => {
                  const active = terrain === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTerrain(item.id)}
                      className={`px-3.5 py-2.5 text-xs font-medium text-left rounded-sm border transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#F4F2EE] text-[#090A0C] border-[#F4F2EE]'
                          : 'bg-[#101216] text-[#D6D3CD] border-white/[0.08] hover:border-white/25'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="flex items-baseline justify-between mb-2">
                <label htmlFor="area-range" className="text-xs text-[#9A9892]">
                  Ориентировочная площадь дома
                </label>
                <span className="font-mono text-sm text-[#F4F2EE] tabular-nums">
                  {areaSqm} м²
                </span>
              </div>
              <input
                id="area-range"
                type="range"
                min={220}
                max={900}
                step={20}
                value={areaSqm}
                onChange={(e) => setAreaSqm(Number(e.target.value))}
                className="arch-slider w-full cursor-pointer"
              />
              <div className="mt-1.5 flex justify-between font-mono text-[11px] text-[#787670] tabular-nums">
                <span>220 м²</span>
                <span>900 м²</span>
              </div>
            </div>

            <dl className="grid grid-cols-2 gap-6 pt-5 border-t border-white/[0.08]">
              <div>
                <dt className="text-xs text-[#9A9892]">Проектирование и BIM</dt>
                <dd className="mt-1 font-mono text-xl text-[#F4F2EE] tabular-nums">
                  {designWeeks} нед.
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#9A9892]">Реализация под ключ</dt>
                <dd className="mt-1 font-mono text-xl text-[#C9975B] tabular-nums">
                  {buildMonthsMin}–{buildMonthsMax} мес.
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Right: Minimalist Validated Contact Form */}
        <div className="lg:col-span-7 border border-white/[0.1] bg-[#101216] p-6 sm:p-8 lg:p-10">
          {submitted ? (
            <div className="h-full flex flex-col justify-center py-10 space-y-5">
              <CheckCircle2 className="w-10 h-10 text-[#C9975B]" />
              <h3 className="font-display text-3xl text-[#F4F2EE]">
                Заявка принята, {name.trim()}
              </h3>
              <p className="text-sm text-[#B8B5AE] leading-relaxed max-w-lg">
                Мы зафиксировали параметры вашего запроса ({terrainConfig.label.toLowerCase()},{' '}
                {areaSqm} м²) и свяжемся по контакту{' '}
                <span className="text-[#F4F2EE] font-mono">{contact.trim()}</span> для
                назначения консультации с главным архитектором.
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setName('');
                    setContact('');
                    setComment('');
                  }}
                  className="px-5 py-2.5 text-xs font-medium text-[#F4F2EE] border border-white/20 hover:border-[#C9975B] hover:text-[#C9975B] transition-colors rounded-sm"
                >
                  Отправить ещё один запрос
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label
                    htmlFor="inquiry-name"
                    className="block text-xs font-medium text-[#D6D3CD] mb-2"
                  >
                    Ваше имя
                  </label>
                  <input
                    id="inquiry-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Александр"
                    className="w-full px-4 py-3 text-sm bg-[#090A0C] border border-white/[0.12] text-[#F4F2EE] placeholder:text-[#66645F] rounded-sm focus:outline-none focus:border-[#C9975B] transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="inquiry-contact"
                    className="block text-xs font-medium text-[#D6D3CD] mb-2"
                  >
                    Телефон или email
                  </label>
                  <input
                    id="inquiry-contact"
                    type="text"
                    required
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="+7 (999) 000-00-00"
                    className="w-full px-4 py-3 text-sm bg-[#090A0C] border border-white/[0.12] text-[#F4F2EE] placeholder:text-[#66645F] rounded-sm focus:outline-none focus:border-[#C9975B] transition-colors"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="inquiry-comment"
                  className="block text-xs font-medium text-[#D6D3CD] mb-2"
                >
                  Локация участка и пожелания
                </label>
                <textarea
                  id="inquiry-comment"
                  rows={4}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Расскажите о рельефе, видовых точках или интересующем проекте из портфолио..."
                  className="w-full px-4 py-3 text-sm bg-[#090A0C] border border-white/[0.12] text-[#F4F2EE] placeholder:text-[#66645F] rounded-sm focus:outline-none focus:border-[#C9975B] transition-colors resize-none"
                />
              </div>

              {error && (
                <p role="alert" className="text-xs text-[#E58D7A]">
                  {error}
                </p>
              )}

              <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-xs text-[#787670] max-w-xs">
                  Переданные параметры: {terrainConfig.label.toLowerCase()} · {areaSqm} м².
                  Конфиденциально.
                </p>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-[#090A0C] bg-[#F4F2EE] hover:bg-[#C9975B] transition-colors duration-150 rounded-sm whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9975B]"
                >
                  Запросить консультацию
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
