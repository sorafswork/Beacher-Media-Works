import { useEffect, useRef, useState, useCallback } from 'react';
import { Navbar } from './components/Navbar';
import { ThemeMorphStage } from './components/ThemeMorphStage';
import { AnimatedDigitalBackground } from './components/AnimatedDigitalBackground';
import { HeroSection } from './components/sections/HeroSection';
import { AboutSection } from './components/sections/AboutSection';
import { ServicesSection } from './components/sections/ServicesSection';
import { OurWorksSection } from './components/sections/OurWorksSection';
import { ReviewSection } from './components/sections/ReviewSection';
import { FaqSection } from './components/sections/FaqSection';
import { ContactSection } from './components/sections/ContactSection';
import { RegistrationPopup } from './components/RegistrationPopup';
import { AdminDashboard } from './components/AdminDashboard';
import { Footer } from './components/Footer';
import { SplashScreen } from './components/SplashScreen';
import { FloatingPromoBanner } from './components/FloatingPromoBanner';
import { initAnalytics, trackPageView } from './lib/analytics';
import { applyRouteSeo, type SeoRouteKey } from './lib/seo';

const SECTION_IDS = ['home', 'about', 'services', 'works', 'review', 'faq', 'contact'] as const;

export default function App() {
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.location.pathname === '/admin' ||
      window.location.hash === '#admin' ||
      new URLSearchParams(window.location.search).get('view') === 'admin'
    );
  });

  const [activeSection, setActiveSection] = useState<string>('home');
  const [selectedServiceId, setSelectedServiceId] = useState<string>('social-media-management');
  const [worksTab, setWorksTab] = useState<'projects' | 'industries'>('projects');
  const [selectedIndustryId, setSelectedIndustryId] = useState<string>('real-estate');
  const [contactService, setContactService] = useState<string>('Social Media Management');
  const [splashDone, setSplashDone] = useState<boolean>(() => isAdminRoute);
  const [mobileNavOpen, setMobileNavOpen] = useState<boolean>(false);

  // Ref-based scroll progress so scrolling NEVER triggers React re-renders
  const scrollProgressRef = useRef<number>(0);
  const lastTrackedSectionRef = useRef<string>('');

  // Initialize GA4, Microsoft Clarity & dynamic SEO metadata
  useEffect(() => {
    initAnalytics();
    trackPageView(window.location.pathname || '/');
    applyRouteSeo(isAdminRoute ? 'admin' : 'home');
  }, [isAdminRoute]);

  // Fast passive scroll progress & lightweight section observer (zero Lenis/scroll-jacking)
  useEffect(() => {
    if (isAdminRoute) return;

    const updateProgress = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      scrollProgressRef.current = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    };
    updateProgress();

    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            if (id && lastTrackedSectionRef.current !== id) {
              lastTrackedSectionRef.current = id;
              setActiveSection(id);
              applyRouteSeo(id as SeoRouteKey);
              trackPageView(`/#${id}`, `Beacher Media Works — ${id.toUpperCase()}`);
            }
          }
        }
      },
      { rootMargin: '-38% 0px -48% 0px' }
    );

    SECTION_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
    };
  }, [isAdminRoute]);

  const navigateToSection = useCallback((sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (!el) return;
    setActiveSection(sectionId === 'packages' ? 'services' : sectionId);
    const headerOffset = window.innerWidth < 640 ? 58 : 66;
    const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - headerOffset);
    window.scrollTo({ top, behavior: 'smooth' });
  }, []);

  const handleEnquireTopic = useCallback(
    (topic: string) => {
      setContactService(topic);
      navigateToSection('contact');
    },
    [navigateToSection]
  );

  const openAdmin = useCallback(() => {
    setIsAdminRoute(true);
    window.history.pushState({}, '', '/admin');
    window.scrollTo({ top: 0 });
    applyRouteSeo('admin');
    trackPageView('/admin', 'Beacher Media Works — Admin Portal');
  }, []);

  const exitAdmin = useCallback(() => {
    setIsAdminRoute(false);
    window.history.pushState({}, '', '/');
    window.scrollTo({ top: 0 });
    applyRouteSeo('home');
  }, []);

  return (
    <div className="min-h-screen bg-[#090909] text-white relative overflow-x-clip selection:bg-[#ED292E] selection:text-white">
      <Navbar
        activeSection={activeSection}
        onNavigateSection={navigateToSection}
        onSelectService={(serviceId) => setSelectedServiceId(serviceId)}
        onSelectWorksTab={(tab, industryId) => {
          setWorksTab(tab);
          if (industryId) setSelectedIndustryId(industryId);
        }}
        isAdminRoute={isAdminRoute}
        onExitAdmin={exitAdmin}
        onMobileMenuChange={setMobileNavOpen}
      />

      {!isAdminRoute && !splashDone && (
        <SplashScreen onComplete={() => setSplashDone(true)} />
      )}

      {isAdminRoute ? (
        <AdminDashboard onBackToSite={exitAdmin} />
      ) : (
        <>
          {/* Optimized Dual-Layer Theme Morph Stage (zero scroll reflow, reduced smooth particles) */}
          <ThemeMorphStage
            ready={splashDone}
            hidden={mobileNavOpen}
            worksTab={worksTab}
            selectedIndustryId={selectedIndustryId}
            selectedServiceId={selectedServiceId}
          />

          {/* Lightweight 30fps Ambient Digital Network Backdrop */}
          <AnimatedDigitalBackground scrollProgressRef={scrollProgressRef} />

          {/* Main 7-Scene Compact Storytelling Journey */}
          <main className="relative z-10">
            <HeroSection
              onExploreServices={() => navigateToSection('services')}
              onLetsTalk={() => navigateToSection('contact')}
            />

            <AboutSection />

            <ServicesSection
              selectedServiceId={selectedServiceId}
              onSelectServiceId={setSelectedServiceId}
              onEnquireService={handleEnquireTopic}
            />

            <OurWorksSection
              activeTab={worksTab}
              onChangeTab={setWorksTab}
              selectedIndustryId={selectedIndustryId}
              onSelectIndustryId={setSelectedIndustryId}
              onEnquireTopic={handleEnquireTopic}
            />

            <ReviewSection onShareExperience={() => navigateToSection('contact')} />

            <FaqSection />

            <ContactSection preselectedService={contactService} />
          </main>

          <Footer
            onNavigateSection={navigateToSection}
            onSelectService={(serviceId) => setSelectedServiceId(serviceId)}
            onOpenAdmin={openAdmin}
          />

          {/* Voluntary Optional Registration Popup (12s dwell) */}
          <RegistrationPopup />

          {/* Bottom-Right Floating Promotional Banner */}
          <FloatingPromoBanner
            ready={splashDone}
            hidden={mobileNavOpen}
            onNavigateTarget={navigateToSection}
          />
        </>
      )}
    </div>
  );
}
