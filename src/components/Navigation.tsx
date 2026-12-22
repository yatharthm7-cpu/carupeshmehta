import React, { useState, useEffect } from 'react';
import { Menu, X, Sun, Moon, Globe } from 'lucide-react';
import { useLanguage } from '../LanguageContext';
import { useSiteContent } from '../SiteContentContext';
import { Link, useRouter, type AppRoute } from '../RouterContext';

interface NavigationProps {
  onOpenConsultation: () => void;
}

export default function Navigation({ onOpenConsultation }: NavigationProps) {
  const { language, setLanguage, t } = useLanguage();
  const { content } = useSiteContent();
  const { currentPath } = useRouter();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [theme, setTheme] = useState(() => {
    if (typeof window !== 'undefined') {
      const storedTheme = localStorage.getItem('theme');
      if (storedTheme) return storedTheme;
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return 'light';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks: { name: string; to: AppRoute }[] = [
    { name: t('home'), to: '/' },
    { name: t('about'), to: '/about' },
    { name: t('services'), to: '/services' },
    { name: t('articleship'), to: '/articleship' },
    { name: t('faq'), to: '/faq' },
    { name: t('contact'), to: '/contact' },
  ];

  return (
    <header className={`fixed top-0 w-full z-50 transition-all duration-300 ${isScrolled ? 'bg-[#F3F1EA]/95 dark:bg-[#17332A]/95 backdrop-blur-md shadow-sm py-2.5 border-b border-[#17332A]/10 dark:border-[#F3F1EA]/10' : 'bg-[#F3F1EA] dark:bg-[#17332A] py-3.5 border-b border-[#17332A]/10 dark:border-[#F3F1EA]/10'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center gap-4">
        <Link to="/" className="flex items-center gap-2 sm:gap-3.5 group min-w-0">
          <div className="transition-all duration-300 shrink-0">
            <img
              src="/ca-india-logo.png"
              alt="CA India - Rupesh Mehta & Associates"
              className={`${isScrolled ? 'h-9 sm:h-12' : 'h-10 sm:h-14'} w-auto object-contain transition-all duration-300 group-hover:scale-[1.03]`}
            />
          </div>
          <div className="flex flex-col min-w-0 border-l-2 border-[#85D334] pl-2 sm:pl-3">
            <span className="text-[11px] sm:text-sm lg:text-[15px] font-black tracking-tight uppercase text-[#17332A] dark:text-[#F3F1EA] leading-tight">
              {content.brand.firmName}
            </span>
            <span className="text-[7px] sm:text-[9px] lg:text-[10px] font-bold tracking-[0.15em] sm:tracking-[0.22em] uppercase text-[#17332A]/65 dark:text-[#85D334] mt-0.5">
              {content.brand.subtitle}
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden xl:flex gap-5 2xl:gap-6 items-center">
          {navLinks.map((link) => {
            const isActive = currentPath === link.to;
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`text-xs font-bold tracking-wider uppercase transition-colors whitespace-nowrap pb-1 border-b-2 ${
                  isActive
                    ? 'border-[#85D334] text-[#17332A] dark:text-[#85D334]'
                    : 'border-transparent text-[#17332A]/75 hover:text-[#17332A] dark:text-[#F3F1EA]/80 dark:hover:text-[#85D334]'
                }`}
              >
                {link.name}
              </Link>
            );
          })}
          
          {/* Language Selector desktop */}
          <div className="flex bg-[#E9E6DC] dark:bg-[#0F231D] p-0.5 rounded-full border border-[#17332A]/10 dark:border-[#F3F1EA]/15 shrink-0 items-center gap-1">
            <Globe size={11} className="text-[#17332A]/70 dark:text-[#85D334] ml-1.5" />
            <div className="flex">
              <button
                onClick={() => setLanguage('en')}
                className={`px-2.5 py-1 text-[9px] font-bold tracking-wider uppercase rounded-full transition-all duration-200 cursor-pointer ${language === 'en' ? 'bg-[#17332A] text-[#85D334] dark:bg-[#85D334] dark:text-[#17332A] shadow-sm font-black' : 'text-[#17332A]/65 hover:text-[#17332A] dark:text-[#F3F1EA]/70 dark:hover:text-[#F3F1EA]'}`}
              >
                EN
              </button>
              <button
                onClick={() => setLanguage('hi')}
                className={`px-2.5 py-1 text-[9px] font-bold tracking-wider uppercase rounded-full transition-all duration-200 cursor-pointer ${language === 'hi' ? 'bg-[#17332A] text-[#85D334] dark:bg-[#85D334] dark:text-[#17332A] shadow-sm font-black' : 'text-[#17332A]/65 hover:text-[#17332A] dark:text-[#F3F1EA]/70 dark:hover:text-[#F3F1EA]'}`}
              >
                हिन्दी
              </button>
            </div>
          </div>

          {/* Theme Toggle desktop */}
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="p-2.5 bg-[#E9E6DC] dark:bg-[#0F231D] hover:bg-[#85D334]/25 dark:hover:bg-[#21473B] border border-[#17332A]/10 dark:border-[#F3F1EA]/15 rounded-full text-[#17332A] dark:text-[#85D334] transition-all duration-200 cursor-pointer flex items-center justify-center shrink-0"
            aria-label="Toggle dark mode"
          >
            {theme === 'dark' ? <Sun size={14} className="text-[#85D334]" /> : <Moon size={14} className="text-[#17332A]" />}
          </button>

          <button
            type="button"
            onClick={onOpenConsultation}
            className="bg-[#17332A] hover:bg-[#85D334] text-[#F3F1EA] hover:text-[#17332A] dark:bg-[#85D334] dark:hover:bg-[#74BE29] dark:text-[#17332A] border border-[#17332A] dark:border-[#85D334] px-4 py-2 text-[10px] tracking-[0.15em] font-bold uppercase transition-all duration-300 rounded-sm whitespace-nowrap shrink-0 cursor-pointer"
          >
            {language === 'en' ? content.brand.bookConsultationLabel : t('bookConsultation')}
          </button>
        </nav>

        {/* Mobile controls */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0 xl:hidden">
          {/* Language Selector mobile icon (phones use the switch inside the menu) */}
          <button
            onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
            className="hidden sm:flex p-2.5 bg-[#E9E6DC] dark:bg-[#0F231D] hover:bg-[#85D334]/25 dark:hover:bg-[#21473B] border border-[#17332A]/10 dark:border-[#F3F1EA]/15 rounded-full text-[#17332A] dark:text-[#F3F1EA] transition-colors cursor-pointer items-center justify-center gap-1"
            title="Switch Language"
          >
            <Globe size={13} className="text-[#17332A] dark:text-[#85D334]" />
            <span className="text-[9px] font-black tracking-wider uppercase pr-0.5 select-none">{language === 'en' ? 'EN' : 'हि'}</span>
          </button>

          {/* Theme Toggle mobile */}
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="p-2.5 bg-[#E9E6DC] dark:bg-[#0F231D] hover:bg-[#85D334]/25 dark:hover:bg-[#21473B] border border-[#17332A]/10 dark:border-[#F3F1EA]/15 rounded-full text-[#17332A] dark:text-[#85D334] transition-colors cursor-pointer flex items-center justify-center"
            aria-label="Toggle dark mode"
          >
            {theme === 'dark' ? <Sun size={16} className="text-[#85D334]" /> : <Moon size={16} className="text-[#17332A]" />}
          </button>

          <button 
            className="text-[#17332A] dark:text-[#F3F1EA] p-2"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      {mobileMenuOpen && (
        <div className="xl:hidden absolute top-full left-0 w-full bg-[#F3F1EA] dark:bg-[#17332A] shadow-xl py-4 px-4 flex flex-col gap-2 border-t border-[#17332A]/10 dark:border-[#F3F1EA]/10">
          {navLinks.map((link) => {
            const isActive = currentPath === link.to;
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`text-[11px] font-bold tracking-widest uppercase py-3 px-4 border-b border-[#17332A]/10 dark:border-[#F3F1EA]/10 last:border-0 ${
                  isActive
                    ? 'bg-[#17332A] text-[#85D334] dark:bg-[#85D334] dark:text-[#17332A]'
                    : 'text-[#17332A] dark:text-[#F3F1EA] hover:bg-[#17332A]/5 dark:hover:bg-[#F3F1EA]/5'
                }`}
                onClick={() => setMobileMenuOpen(false)}
              >
                {link.name}
              </Link>
            );
          })}

          {/* Mobile Language segment bar inside menu */}
          <div className="flex items-center justify-between py-3 px-4 border-b border-[#17332A]/10 dark:border-[#F3F1EA]/10">
            <span className="text-[10px] font-bold tracking-widest uppercase text-[#17332A]/60 dark:text-[#F3F1EA]/60 font-mono flex items-center gap-1.5">
              <Globe size={11} /> {t('languageSelect')}
            </span>
            <div className="flex bg-[#E9E6DC] dark:bg-[#0F231D] p-0.5 rounded-full border border-[#17332A]/10 dark:border-[#F3F1EA]/15">
              <button
                onClick={() => setLanguage('en')}
                className={`px-3 py-1 text-[9px] font-bold tracking-wider uppercase rounded-full transition-all ${language === 'en' ? 'bg-[#17332A] text-[#85D334] dark:bg-[#85D334] dark:text-[#17332A] font-black' : 'text-[#17332A]/65 dark:text-[#F3F1EA]/70'}`}
              >
                EN
              </button>
              <button
                onClick={() => setLanguage('hi')}
                className={`px-3 py-1 text-[9px] font-bold tracking-wider uppercase rounded-full transition-all ${language === 'hi' ? 'bg-[#17332A] text-[#85D334] dark:bg-[#85D334] dark:text-[#17332A] font-black' : 'text-[#17332A]/65 dark:text-[#F3F1EA]/70'}`}
              >
                हिन्दी
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenConsultation();
            }}
            className="bg-[#17332A] hover:bg-[#85D334] text-[#F3F1EA] hover:text-[#17332A] dark:bg-[#85D334] dark:hover:bg-[#74BE29] dark:text-[#17332A] text-[10px] tracking-[0.2em] font-bold uppercase text-center px-4 py-3 mt-4 rounded-sm transition-colors cursor-pointer"
          >
            {language === 'en' ? content.brand.bookConsultationLabel : t('bookConsultation')}
          </button>
        </div>
      )}
    </header>
  );
}
