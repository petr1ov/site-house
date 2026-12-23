import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';

interface NavbarProps {
  onOpenInquiry: () => void;
}

const NAV_LINKS = [
  { href: '#projects', label: 'Проекты' },
  { href: '#architecture', label: 'Архитектура' },
  { href: '#process', label: 'Процесс' },
  { href: '#contacts', label: 'Контакты' },
];

export function Navbar({ onOpenInquiry }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 120);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isVisible = scrolled || mobileMenuOpen;

  return (
    <header
      aria-hidden={!isVisible}
      className={`fixed top-0 inset-x-0 z-50 bg-[#090A0C]/88 backdrop-blur-md border-b border-white/[0.08] transition-all duration-300 ease-out ${
        isVisible
          ? 'translate-y-0 opacity-100 pointer-events-auto'
          : '-translate-y-full opacity-0 pointer-events-none'
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          className="font-display text-2xl font-medium tracking-[0.22em] text-[#F4F2EE] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9975B] rounded-sm"
        >
          SKALA
        </a>

        {/* Zone 2: 4 concise single-line navigation links */}
        <nav
          aria-label="Основная навигация"
          className="hidden md:flex items-center gap-8 text-sm font-medium text-[#D6D3CD]"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="relative py-1 whitespace-nowrap shrink-0 hover:text-[#F4F2EE] transition-colors duration-150 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-px after:w-0 after:bg-[#C9975B] hover:after:w-full after:transition-all after:duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9975B] rounded-sm"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenInquiry}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-xs font-semibold tracking-wide text-[#090A0C] bg-[#F4F2EE] hover:bg-[#C9975B] transition-colors duration-150 rounded-sm whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9975B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#090A0C]"
          >
            Обсудить проект
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Закрыть меню' : 'Открыть меню'}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 text-[#F4F2EE] hover:text-[#C9975B] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9975B] rounded-sm"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#090A0C]/98 border-t border-white/[0.08] px-6 py-6">
          <nav className="flex flex-col gap-4" aria-label="Мобильная навигация">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="text-base font-medium text-[#D6D3CD] hover:text-[#F4F2EE] py-2 border-b border-white/[0.06] whitespace-nowrap"
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenInquiry();
              }}
              className="mt-2 w-full py-3 px-4 text-sm font-semibold text-[#090A0C] bg-[#F4F2EE] hover:bg-[#C9975B] transition-colors rounded-sm whitespace-nowrap"
            >
              Обсудить проект
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
