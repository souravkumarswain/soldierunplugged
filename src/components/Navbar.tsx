import { useEffect, useState } from 'react';
import { Bell, Menu, ShieldCheck, X } from 'lucide-react';

const NAV_LINKS = [
  { href: '#vision', label: 'Vision' },
  { href: '#training', label: 'Training' },
  { href: '#rules', label: 'Rules' },
  { href: '#gallery', label: 'Gallery' },
  { href: '#reviews', label: 'Reviews' },
  { href: '#travel', label: 'Travel' },
];

interface NavbarProps {
  isAdmin: boolean;
  onOpenAdmin: () => void;
  brandName: string;
  logoSrc: string;
  noticeCount: number;
}

export function Navbar({ isAdmin, onOpenAdmin, brandName, logoSrc, noticeCount }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [progress, setProgress] = useState(0);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const top = window.scrollY;
      const height = document.documentElement.scrollHeight - window.innerHeight;
      setScrolled(top > 24);
      setProgress(height > 0 ? Math.min(100, (top / height) * 100) : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (!href.startsWith('#')) return;
    e.preventDefault();
    setMenuOpen(false);
    if (href === '#top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-colors duration-200 ${
        scrolled || menuOpen
          ? 'bg-[#100B0A]/95 backdrop-blur-md border-b border-white/10'
          : 'bg-gradient-to-b from-[#100B0A]/90 to-transparent'
      }`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Brand mark */}
        <a
          href="#top"
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 group"
          onClick={(e) => scrollToSection(e, '#top')}
        >
          <img
            src={logoSrc}
            alt="Soldier Unplugged emblem"
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full object-cover shrink-0 transition-transform duration-200 group-hover:scale-105"
          />
          <span className="font-display text-lg sm:text-xl font-bold tracking-[0.06em] uppercase text-[#F5F1EA] whitespace-nowrap shrink-0">
            {brandName}
          </span>
        </a>

        {/* Zone 2: concise single-line nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-5 lg:gap-7 text-sm font-medium text-[#C9BFB4]"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => scrollToSection(e, link.href)}
              className="whitespace-nowrap shrink-0 hover:text-[#E5B352] transition-colors py-1 border-b border-transparent hover:border-[#E5B352]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Notice Bell + Admin button (admins only) + primary action + mobile menu */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <a
            href="#notices"
            onClick={(e) => scrollToSection(e, '#notices')}
            className="relative inline-flex items-center justify-center w-9 h-9 rounded text-[#C9BFB4] hover:text-[#E5B352] hover:bg-white/5 transition-colors shrink-0"
            aria-label={noticeCount > 0 ? `Notice Board (${noticeCount} updates)` : 'Notice Board'}
            title="Notice Board"
          >
            <Bell className="w-4 h-4" />
            {noticeCount > 0 && (
              <span
                className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#E5B352]"
                aria-hidden="true"
              />
            )}
          </a>
          {isAdmin && (
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onOpenAdmin();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:py-2 text-xs font-bold uppercase tracking-[0.08em] bg-[#211916] text-[#E5B352] border border-[#E5B352]/60 rounded hover:bg-[#E5B352] hover:text-[#100B0A] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Admin
            </button>
          )}
          <a
            href="#enroll"
            onClick={(e) => scrollToSection(e, '#enroll')}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-bold uppercase tracking-[0.08em] bg-[#E5B352] text-[#100B0A] rounded hover:bg-[#F0C46C] transition-colors whitespace-nowrap shrink-0"
          >
            Check Seat
          </a>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 text-[#F5F1EA] hover:text-[#E5B352] transition-colors"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Scroll progress indicator */}
      <div className="h-[2px] w-full bg-white/5" aria-hidden="true">
        <div
          className="h-full bg-[#E5B352] origin-left transition-transform duration-100"
          style={{ transform: `scaleX(${progress / 100})` }}
        />
      </div>

      {/* Mobile drawer */}
      {menuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden bg-[#140F0D] border-t border-white/10 px-4 py-3 flex flex-col gap-0.5"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => scrollToSection(e, link.href)}
              className="py-2.5 px-2 text-sm font-medium text-[#F5F1EA] border-b border-white/5 hover:text-[#E5B352] transition-colors"
            >
              {link.label}
            </a>
          ))}
          <a
            href="#notices"
            onClick={(e) => scrollToSection(e, '#notices')}
            className="py-2.5 px-2 text-sm font-medium text-[#F5F1EA] border-b border-white/5 hover:text-[#E5B352] transition-colors flex items-center justify-between"
          >
            <span>Notice Board</span>
            {noticeCount > 0 && (
              <span className="font-mono-num text-[11px] font-bold text-[#E5B352]">
                {noticeCount}
              </span>
            )}
          </a>
          <a
            href="#checklist"
            onClick={(e) => scrollToSection(e, '#checklist')}
            className="py-2.5 px-2 text-sm font-medium text-[#F5F1EA] border-b border-white/5 hover:text-[#E5B352] transition-colors"
          >
            Packing List
          </a>
          {isAdmin && (
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onOpenAdmin();
              }}
              className="mt-2 py-2.5 px-4 inline-flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-[0.08em] bg-[#211916] text-[#E5B352] border border-[#E5B352]/60 rounded"
            >
              <ShieldCheck className="w-4 h-4" />
              Open Admin Dashboard
            </button>
          )}
          <a
            href="#enroll"
            onClick={(e) => scrollToSection(e, '#enroll')}
            className="mt-2 py-2.5 px-4 text-center text-xs font-bold uppercase tracking-[0.08em] bg-[#E5B352] text-[#100B0A] rounded"
          >
            Check Seat &amp; Enroll
          </a>
        </nav>
      )}
    </header>
  );
}
