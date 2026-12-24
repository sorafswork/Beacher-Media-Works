import { useState, useRef, useEffect } from 'react';
import {
  ChevronDown,
  Menu,
  X,
  Share2,
  Megaphone,
  Target,
  Users,
  TrendingUp,
  Search,
  Layers,
  PenTool,
  FileText,
  Film,
  Clapperboard,
  Globe,
  Code2,
  MessageCircle,
  ArrowUpRight,
  Phone,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { siteConfig } from '../config/siteConfig';
import { SERVICES_MEGA_MENU, INDUSTRIES_DATA } from '../data/agencyData';
import { trackCtaInteraction } from '../lib/analytics';
import { MagneticButton } from './ui/MotionPrimitives';
import { SocialLinks } from './ui/SocialLinks';

interface NavbarProps {
  activeSection: string;
  onNavigateSection: (sectionId: string) => void;
  onSelectService: (serviceId: string) => void;
  onSelectWorksTab: (tab: 'projects' | 'industries', industryId?: string) => void;
  isAdminRoute: boolean;
  onExitAdmin: () => void;
  onMobileMenuChange?: (open: boolean) => void;
}

const iconMap: Record<string, typeof Share2> = {
  Share2,
  Megaphone,
  Target,
  Users,
  TrendingUp,
  Search,
  Layers,
  PenTool,
  FileText,
  Film,
  Clapperboard,
  Globe,
  Code2,
  MessageCircle,
};

export function Navbar({
  activeSection,
  onNavigateSection,
  onSelectService,
  onSelectWorksTab,
  isAdminRoute,
  onExitAdmin,
  onMobileMenuChange,
}: NavbarProps) {
  const [servicesOpen, setServicesOpen] = useState(false);
  const [worksOpen, setWorksOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSubmenu, setMobileSubmenu] = useState<'services' | 'works' | null>(null);

  useEffect(() => {
    onMobileMenuChange?.(mobileOpen);
  }, [mobileOpen, onMobileMenuChange]);

  const navRef = useRef<HTMLElement | null>(null);
  const closeTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setServicesOpen(false);
        setWorksOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setServicesOpen(false);
        setWorksOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const clearHoverTimeout = () => {
    if (closeTimeoutRef.current) {
      window.clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
  };

  const scheduleClose = (setter: (v: boolean) => void) => {
    clearHoverTimeout();
    closeTimeoutRef.current = window.setTimeout(() => setter(false), 180);
  };

  const handleNavClick = (sectionId: string) => {
    setServicesOpen(false);
    setWorksOpen(false);
    setMobileOpen(false);
    if (isAdminRoute) {
      onExitAdmin();
      window.setTimeout(() => onNavigateSection(sectionId), 60);
    } else {
      onNavigateSection(sectionId);
    }
  };

  const handleServicePick = (serviceId: string) => {
    setServicesOpen(false);
    setMobileOpen(false);
    if (isAdminRoute) onExitAdmin();
    onSelectService(serviceId);
    onNavigateSection('services');
  };

  const handleWorksPick = (tab: 'projects' | 'industries', industryId?: string) => {
    setWorksOpen(false);
    setMobileOpen(false);
    if (isAdminRoute) onExitAdmin();
    onSelectWorksTab(tab, industryId);
    onNavigateSection('works');
  };

  const navButtonClass = (section: string) =>
    `relative px-2 xl:px-2.5 py-1.5 text-[11px] xl:text-xs font-medium tracking-wider uppercase transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
      !isAdminRoute && activeSection === section
        ? 'text-white'
        : 'text-[#A0A0A0] hover:text-white'
    }`;

  const renderActiveBar = (section: string) =>
    !isAdminRoute && activeSection === section ? (
      <motion.span
        layoutId="bmw-nav-active-indicator"
        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
        className="absolute left-2.5 right-2.5 -bottom-[1px] h-[2px] bg-[#ED292E] rounded-full"
      />
    ) : null;

  return (
    <header
      ref={navRef}
      className="fixed top-0 left-0 right-0 w-full z-50 bg-[#090909]/96 border-b border-[#292929] overflow-x-clip"
    >
      <div className="w-full max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6 xl:px-10 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
        {/* Zone 1: Transparent Original Brand Logo, Full Name & Tagline */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="flex items-center gap-2 sm:gap-2.5 text-left shrink min-w-0 cursor-pointer group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ED292E] rounded-lg"
          aria-label="Beacher Media Works — From Your Passion to People's Hearts."
        >
          <span className="inline-flex items-center justify-center h-8 w-8 sm:h-9 sm:w-9 shrink-0">
            <img
              src={siteConfig.logoMarkPath}
              alt="Beacher Media Works Logo"
              loading="eager"
              decoding="async"
              fetchPriority="high"
              className="h-full w-full object-contain"
              referrerPolicy="no-referrer"
            />
          </span>
          <span className="flex flex-col leading-none min-w-0">
            <span className="font-display font-bold text-[13px] sm:text-[15px] tracking-tight text-white truncate">
              {siteConfig.companyName}
            </span>
            <span className="mt-0.5 text-[8px] sm:text-[9.5px] font-medium tracking-[0.02em] sm:tracking-[0.04em] text-[#ED292E] truncate">
              {siteConfig.tagline}
            </span>
          </span>
        </button>

        {/* Zone 2: Exact Main Navigation */}
        <nav className="hidden lg:flex items-center lg:gap-1 xl:gap-4 shrink-0" aria-label="Main Navigation">
          <button type="button" onClick={() => handleNavClick('home')} className={navButtonClass('home')}>
            <span>HOME</span>
            {renderActiveBar('home')}
          </button>

          <button type="button" onClick={() => handleNavClick('about')} className={navButtonClass('about')}>
            <span>ABOUT</span>
            {renderActiveBar('about')}
          </button>

          {/* SERVICES – MEGA MENU */}
          <div
            className="relative"
            onMouseEnter={() => {
              clearHoverTimeout();
              setWorksOpen(false);
              setServicesOpen(true);
            }}
            onMouseLeave={() => scheduleClose(setServicesOpen)}
          >
            <button
              type="button"
              onClick={() => {
                setWorksOpen(false);
                setServicesOpen((prev) => !prev);
              }}
              aria-expanded={servicesOpen}
              className={`${navButtonClass('services')} inline-flex items-center gap-1`}
            >
              <span>SERVICES</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  servicesOpen ? 'rotate-180 text-[#ED292E]' : ''
                }`}
              />
              {renderActiveBar('services')}
            </button>

            <AnimatePresence>
              {servicesOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="fixed left-1/2 -translate-x-1/2 top-16 w-[min(1120px,94vw)] bg-[#141414] border border-[#292929] rounded-b-2xl shadow-2xl p-6 lg:p-8 z-50"
                  onMouseEnter={clearHoverTimeout}
                  onMouseLeave={() => scheduleClose(setServicesOpen)}
                >
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {SERVICES_MEGA_MENU.map((group) => (
                      <div key={group.category} className="space-y-3">
                        <div className="pb-2 border-b border-[#292929] flex items-center justify-between">
                          <h3 className="font-display text-xs font-semibold uppercase tracking-widest text-[#ED292E]">
                            {group.category}
                          </h3>
                        </div>
                        <ul className="space-y-1">
                          {group.items.map((item) => {
                            const Icon = iconMap[item.iconName] || Layers;
                            return (
                              <li key={item.title}>
                                <button
                                  type="button"
                                  onClick={() => handleServicePick(item.serviceId)}
                                  className="w-full text-left p-2.5 rounded-lg hover:bg-[#1B1B1B] transition-colors flex items-start gap-3 group cursor-pointer"
                                >
                                  <Icon className="w-4 h-4 text-[#A0A0A0] group-hover:text-[#ED292E] mt-0.5 shrink-0 transition-colors" />
                                  <div>
                                    <div className="text-sm font-medium text-white group-hover:text-[#ED292E] transition-colors">
                                      {item.title}
                                    </div>
                                    <div className="text-xs text-[#A0A0A0] leading-relaxed mt-0.5">
                                      {item.description}
                                    </div>
                                  </div>
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    ))}
                  </div>
                  <div className="mt-6 pt-4 border-t border-[#292929] flex items-center justify-between text-xs text-[#A0A0A0]">
                    <span>Basic Starter Package from ₹16,000 · Meta &amp; Google Ads Management ₹8,000/campaign</span>
                    <button
                      type="button"
                      onClick={() => handleNavClick('services')}
                      className="text-white hover:text-[#ED292E] font-medium inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                    >
                      View All Services &amp; Packages
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* OUR WORKS – SUB NAVIGATION */}
          <div
            className="relative"
            onMouseEnter={() => {
              clearHoverTimeout();
              setServicesOpen(false);
              setWorksOpen(true);
            }}
            onMouseLeave={() => scheduleClose(setWorksOpen)}
          >
            <button
              type="button"
              onClick={() => {
                setServicesOpen(false);
                setWorksOpen((prev) => !prev);
              }}
              aria-expanded={worksOpen}
              className={`${navButtonClass('works')} inline-flex items-center gap-1`}
            >
              <span>OUR WORKS</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  worksOpen ? 'rotate-180 text-[#ED292E]' : ''
                }`}
              />
              {renderActiveBar('works')}
            </button>

            <AnimatePresence>
              {worksOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute left-0 top-full mt-2 w-80 bg-[#141414] border border-[#292929] rounded-xl shadow-2xl p-4 z-50"
                  onMouseEnter={clearHoverTimeout}
                  onMouseLeave={() => scheduleClose(setWorksOpen)}
                >
                  <div className="space-y-1.5">
                    <button
                      type="button"
                      onClick={() => handleWorksPick('projects')}
                      className="w-full text-left p-3 rounded-lg hover:bg-[#1B1B1B] transition-colors cursor-pointer group"
                    >
                      <div className="text-sm font-semibold text-white group-hover:text-[#ED292E] flex items-center justify-between">
                        <span>Projects</span>
                        <ArrowUpRight className="w-3.5 h-3.5 opacity-60 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                      </div>
                      <p className="text-xs text-[#A0A0A0] mt-0.5">
                        Verified client portfolio &amp; live brand websites
                      </p>
                    </button>

                    <div className="p-3 rounded-lg bg-[#1B1B1B]/60 border border-[#292929]/70">
                      <button
                        type="button"
                        onClick={() => handleWorksPick('industries')}
                        className="w-full text-left text-sm font-semibold text-white hover:text-[#ED292E] flex items-center justify-between cursor-pointer group"
                      >
                        <span>Industries</span>
                        <ArrowUpRight className="w-3.5 h-3.5 opacity-60 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                      </button>
                      <div className="mt-2 grid grid-cols-2 gap-1.5">
                        {INDUSTRIES_DATA.map((ind) => (
                          <button
                            key={ind.id}
                            type="button"
                            onClick={() => handleWorksPick('industries', ind.id)}
                            className="text-left text-xs text-[#A0A0A0] hover:text-white py-1 px-2 rounded hover:bg-[#292929]/60 transition-colors cursor-pointer"
                          >
                            {ind.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button type="button" onClick={() => handleNavClick('review')} className={navButtonClass('review')}>
            <span>REVIEW</span>
            {renderActiveBar('review')}
          </button>

          <button type="button" onClick={() => handleNavClick('faq')} className={navButtonClass('faq')}>
            <span>FAQ</span>
            {renderActiveBar('faq')}
          </button>

          <button type="button" onClick={() => handleNavClick('contact')} className={navButtonClass('contact')}>
            <span>CONTACT</span>
            {renderActiveBar('contact')}
          </button>
        </nav>

        {/* Zone 3: Single Primary Action & Mobile Drawer Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <MagneticButton
            onClick={() => {
              trackCtaInteraction('Navbar Let’s Talk', activeSection);
              handleNavClick('contact');
            }}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 xl:px-4 py-1.5 sm:py-2 rounded-lg bg-[#ED292E] hover:bg-[#d12025] text-white text-[11px] xl:text-xs font-semibold tracking-wide transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Let&apos;s Talk</span>
            <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </MagneticButton>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden h-9 w-9 sm:h-10 sm:w-10 shrink-0 inline-flex items-center justify-center rounded-lg border border-[#292929] bg-[#141414] text-white hover:border-[#ED292E] active:scale-95 transition-all cursor-pointer"
          >
            {mobileOpen ? <X className="w-4 h-4 sm:w-5 sm:h-5" /> : <Menu className="w-4 h-4 sm:w-5 sm:h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="lg:hidden bg-[#090909]/98 bg-studio-radial-alt border-t border-[#292929] max-h-[82vh] overflow-y-auto px-5 py-6 space-y-4"
          >
          <div className="flex flex-col space-y-2">
            <button
              type="button"
              onClick={() => handleNavClick('home')}
              className={`text-left min-h-[44px] py-2.5 px-3 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                activeSection === 'home' ? 'bg-[#141414] text-[#ED292E]' : 'text-white hover:bg-[#141414]'
              }`}
            >
              HOME
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('about')}
              className={`text-left min-h-[44px] py-2.5 px-3 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                activeSection === 'about' ? 'bg-[#141414] text-[#ED292E]' : 'text-white hover:bg-[#141414]'
              }`}
            >
              ABOUT
            </button>

            <div className="rounded-lg border border-[#292929] bg-[#141414]">
              <button
                type="button"
                onClick={() =>
                  setMobileSubmenu((prev) => (prev === 'services' ? null : 'services'))
                }
                className="w-full min-h-[44px] flex items-center justify-between py-2.5 px-3 text-sm font-medium text-white cursor-pointer"
              >
                <span>SERVICES</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${
                    mobileSubmenu === 'services' ? 'rotate-180 text-[#ED292E]' : ''
                  }`}
                />
              </button>
              {mobileSubmenu === 'services' && (
                <div className="px-3 pb-3 space-y-4 border-t border-[#292929] pt-3">
                  {SERVICES_MEGA_MENU.map((cat) => (
                    <div key={cat.category}>
                      <div className="text-xs font-semibold text-[#ED292E] uppercase tracking-wider mb-1.5">
                        {cat.category}
                      </div>
                      <div className="space-y-1">
                        {cat.items.map((item) => (
                          <button
                            key={item.title}
                            type="button"
                            onClick={() => handleServicePick(item.serviceId)}
                            className="block w-full text-left text-xs text-[#A0A0A0] hover:text-white py-2 cursor-pointer"
                          >
                            {item.title}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-lg border border-[#292929] bg-[#141414]">
              <button
                type="button"
                onClick={() =>
                  setMobileSubmenu((prev) => (prev === 'works' ? null : 'works'))
                }
                className="w-full min-h-[44px] flex items-center justify-between py-2.5 px-3 text-sm font-medium text-white cursor-pointer"
              >
                <span>OUR WORKS</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${
                    mobileSubmenu === 'works' ? 'rotate-180 text-[#ED292E]' : ''
                  }`}
                />
              </button>
              {mobileSubmenu === 'works' && (
                <div className="px-3 pb-3 space-y-2 border-t border-[#292929] pt-3">
                  <button
                    type="button"
                    onClick={() => handleWorksPick('projects')}
                    className="block w-full text-left text-sm text-white hover:text-[#ED292E] py-2 cursor-pointer"
                  >
                    Projects
                  </button>
                  <div className="space-y-1">
                    <button
                      type="button"
                      onClick={() => handleWorksPick('industries')}
                      className="block w-full text-left text-sm text-white hover:text-[#ED292E] py-2 cursor-pointer"
                    >
                      Industries
                    </button>
                    <div className="pl-3 grid grid-cols-2 gap-1">
                      {INDUSTRIES_DATA.map((ind) => (
                        <button
                          key={ind.id}
                          type="button"
                          onClick={() => handleWorksPick('industries', ind.id)}
                          className="text-left text-xs text-[#A0A0A0] hover:text-white py-1.5 cursor-pointer"
                        >
                          {ind.name}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => handleNavClick('review')}
              className={`text-left min-h-[44px] py-2.5 px-3 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                activeSection === 'review' ? 'bg-[#141414] text-[#ED292E]' : 'text-white hover:bg-[#141414]'
              }`}
            >
              REVIEW
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('faq')}
              className={`text-left min-h-[44px] py-2.5 px-3 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                activeSection === 'faq' ? 'bg-[#141414] text-[#ED292E]' : 'text-white hover:bg-[#141414]'
              }`}
            >
              FAQ
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('contact')}
              className={`text-left min-h-[44px] py-2.5 px-3 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                activeSection === 'contact' ? 'bg-[#141414] text-[#ED292E]' : 'text-white hover:bg-[#141414]'
              }`}
            >
              CONTACT
            </button>
          </div>

          <div className="pt-4 border-t border-[#292929] flex flex-col sm:flex-row gap-3">
            <a
              href={siteConfig.contact.callUrl}
              className="flex-1 min-h-[46px] inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg border border-[#292929] hover:border-[#ED292E] active:scale-[0.98] bg-[#141414] text-sm font-medium text-white transition-all"
            >
              <Phone className="w-4 h-4 text-[#ED292E]" />
              <span>{siteConfig.contact.phoneDisplay}</span>
            </a>
            <a
              href={siteConfig.contact.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 min-h-[46px] inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#ED292E] hover:bg-[#d12025] active:scale-[0.98] text-sm font-semibold text-white transition-all"
            >
              <span>WhatsApp Us</span>
            </a>
          </div>

          <div className="pt-3 flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-[#A0A0A0]">Follow Us</span>
            <SocialLinks source="/mobile-menu" size="sm" />
          </div>
        </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
