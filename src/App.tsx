import { useEffect, useRef, useState, useCallback } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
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

gsap.registerPlugin(ScrollTrigger);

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
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [selectedServiceId, setSelectedServiceId] = useState<string>('social-media-management');
  const [worksTab, setWorksTab] = useState<'projects' | 'industries'>('projects');
  const [selectedIndustryId, setSelectedIndustryId] = useState<string>('real-estate');
  const [contactService, setContactService] = useState<string>('Social Media Management');
  const [splashDone, setSplashDone] = useState<boolean>(() => isAdminRoute);
  const [mobileNavOpen, setMobileNavOpen] = useState<boolean>(false);

  const lenisRef = useRef<Lenis | null>(null);
  const lastTrackedSectionRef = useRef<string>('');

  // Initialize GA4 & Microsoft Clarity
  useEffect(() => {
    initAnalytics();
    trackPageView(window.location.pathname || '/');
  }, []);

  // Initialize Lenis + GSAP ScrollTrigger for continuous 3D storytelling
  useEffect(() => {
    if (isAdminRoute) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let lenis: Lenis | null = null;
    let rafCallback: ((time: number) => void) | null = null;

    if (!prefersReducedMotion) {
      lenis = new Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      lenisRef.current = lenis;

      lenis.on('scroll', () => {
        ScrollTrigger.update();
      });

      rafCallback = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(rafCallback);
      gsap.ticker.lagSmoothing(0);
    }

    const trigger = ScrollTrigger.create({
      trigger: document.documentElement,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        setScrollProgress(self.progress);
      },
    });

    // Track active section with IntersectionObserver
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            if (id) {
              setActiveSection(id);
              if (lastTrackedSectionRef.current !== id) {
                lastTrackedSectionRef.current = id;
                trackPageView(`/#${id}`, `Beacher Media Works — ${id.toUpperCase()}`);
              }
            }
          }
        }
      },
      { rootMargin: '-40% 0px -45% 0px' }
    );

    SECTION_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => {
      observer.disconnect();
      trigger.kill();
      if (rafCallback) gsap.ticker.remove(rafCallback);
      lenis?.destroy();
      lenisRef.current = null;
    };
  }, [isAdminRoute]);

  const navigateToSection = useCallback((sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (!el) return;
    setActiveSection(sectionId === 'packages' ? 'services' : sectionId);
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { offset: -64, duration: 1.05 });
    } else {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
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
    trackPageView('/admin', 'Beacher Media Works — Admin Portal');
  }, []);

  const exitAdmin = useCallback(() => {
    setIsAdminRoute(false);
    window.history.pushState({}, '', '/');
    window.scrollTo({ top: 0 });
  }, []);

  return (
    <div className="min-h-screen bg-[#090909] text-white relative overflow-x-hidden selection:bg-[#ED292E] selection:text-white">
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
          {/* Foreground Theme Morph Stage: Logo -> Particles -> Laptop -> Services -> Industries -> Contact */}
          <ThemeMorphStage
            ready={splashDone}
            hidden={mobileNavOpen}
            worksTab={worksTab}
            selectedIndustryId={selectedIndustryId}
            selectedServiceId={selectedServiceId}
          />

          {/* Scroll-Reactive Animated Digital Background */}
          <AnimatedDigitalBackground scrollProgress={scrollProgress} />

          {/* Main 7-Scene Storytelling Journey */}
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
