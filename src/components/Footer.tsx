export function Footer() {
  return (
    <footer className="bg-[#090A0C] border-t border-white/[0.08] py-14">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 flex flex-col md:flex-row md:items-center justify-between gap-8">
        <div className="space-y-2">
          <a
            href="#top"
            className="font-display text-2xl tracking-[0.22em] text-[#F4F2EE] inline-block"
          >
            SKALA
          </a>
          <p className="text-xs text-[#787670]">
            Архитектурное бюро частных резиденций · Москва · Сочи · Алматы
          </p>
        </div>

        <nav
          aria-label="Навигация в подвале"
          className="flex flex-wrap items-center gap-6 text-xs text-[#9A9892]"
        >
          <a href="#projects" className="hover:text-[#F4F2EE] transition-colors">
            Проекты
          </a>
          <a href="#architecture" className="hover:text-[#F4F2EE] transition-colors">
            Архитектура
          </a>
          <a href="#process" className="hover:text-[#F4F2EE] transition-colors">
            Процесс
          </a>
          <a href="#contacts" className="hover:text-[#F4F2EE] transition-colors">
            Контакты
          </a>
        </nav>

        <div className="text-xs text-[#9A9892] md:text-right font-mono tabular-nums space-y-1">
          <div>
            <a href="mailto:studio@skala-arch.ru" className="hover:text-[#F4F2EE] transition-colors">
              studio@skala-arch.ru
            </a>
          </div>
          <div className="text-[#787670]">© 2026 SKALA Architecture</div>
        </div>
      </div>
    </footer>
  );
}
