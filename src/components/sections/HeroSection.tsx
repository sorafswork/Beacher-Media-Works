import { motion } from 'motion/react';
import { ArrowRight, ArrowDown } from 'lucide-react';
import { siteConfig } from '../../config/siteConfig';
import { trackCtaInteraction } from '../../lib/analytics';
import { MagneticButton } from '../ui/MotionPrimitives';

interface HeroSectionProps {
  onExploreServices: () => void;
  onLetsTalk: () => void;
}

export function HeroSection({ onExploreServices, onLetsTalk }: HeroSectionProps) {
  return (
    <section
      id="home"
      data-scene="home"
      className="relative min-h-[58svh] sm:min-h-[72svh] lg:h-[92vh] lg:min-h-[580px] lg:max-h-[820px] flex flex-col justify-between pt-18 sm:pt-20 pb-5 sm:pb-7 px-3.5 sm:px-6 lg:px-12 max-w-[1440px] mx-auto overflow-x-clip"
    >
      {/* Side-by-Side Split on Mobile AND Desktop matching desktop agency framing */}
      <div className="flex-1 flex items-center">
        <div className="w-full grid grid-cols-12 gap-3 sm:gap-6 lg:gap-10 items-center py-3 lg:py-0">
          <div className="col-span-7 lg:col-span-6 w-full max-w-2xl text-left flex flex-col items-start min-w-0">
            {/* Tagline */}
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="text-[9px] sm:text-xs font-semibold uppercase tracking-[0.14em] sm:tracking-[0.2em] text-[#ED292E]"
            >
              {siteConfig.tagline}
            </motion.p>

            {/* Main Heading */}
            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08, duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
              className="mt-2 sm:mt-3.5 font-display font-bold tracking-tight text-white leading-[1.06]"
              style={{ fontSize: 'clamp(1.28rem, 4.1vw, 3.65rem)' }}
            >
              {siteConfig.headline}
            </motion.h1>

            {/* Supporting Subheading */}
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.16, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="mt-2.5 sm:mt-4 text-[11px] sm:text-sm lg:text-base text-[#A0A0A0] max-w-xl leading-relaxed"
            >
              {siteConfig.subheadline}
            </motion.p>

            {/* Left-Aligned Primary & Secondary CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.24, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="mt-4 sm:mt-7 flex flex-wrap items-center justify-start gap-2 sm:gap-3.5"
            >
              <MagneticButton
                onClick={() => {
                  trackCtaInteraction('Hero Explore Our Services', '/');
                  onExploreServices();
                }}
                className="min-h-[36px] sm:min-h-[44px] inline-flex items-center justify-center px-3 sm:px-5 py-2 sm:py-3 rounded-lg bg-[#ED292E] hover:bg-[#d12025] text-white text-[10.5px] sm:text-xs lg:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>Explore Services</span>
                <ArrowRight className="w-3 h-3 sm:w-4 sm:h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </MagneticButton>

              <MagneticButton
                onClick={() => {
                  trackCtaInteraction('Hero Let’s Talk', '/');
                  onLetsTalk();
                }}
                className="min-h-[36px] sm:min-h-[44px] inline-flex items-center justify-center px-3 sm:px-5 py-2 sm:py-3 rounded-lg bg-[#1B1B1B] hover:bg-[#242424] border border-[#292929] hover:border-[#ED292E]/70 text-white text-[10.5px] sm:text-xs lg:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>Let&apos;s Talk</span>
              </MagneticButton>
            </motion.div>
          </div>

          {/* Dedicated Focal Motion Visual Stage (Compact on mobile, balanced beside hero text) */}
          <div className="col-span-5 lg:col-span-6 flex items-center justify-center min-w-0">
            <div
              data-motion-stage="home"
              aria-hidden="true"
              className="w-full h-[140px] sm:h-[220px] lg:h-[360px]"
            />
          </div>
        </div>
      </div>

      {/* Compact Bottom Anchor Bar */}
      <div className="flex items-center justify-between pt-3 sm:pt-4 border-t border-[#292929]/70 text-[10.5px] sm:text-xs text-[#A0A0A0]">
        <span className="truncate pr-2">Scroll to explore {siteConfig.companyName}</span>
        <button
          type="button"
          onClick={() => {
            const el = document.getElementById('about');
            if (!el) return;
            const offset = window.innerWidth < 640 ? 58 : 66;
            window.scrollTo({
              top: Math.max(0, el.getBoundingClientRect().top + window.scrollY - offset),
              behavior: 'smooth',
            });
          }}
          className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-white hover:text-[#ED292E] transition-colors shrink-0 cursor-pointer"
        >
          <span>Continue</span>
          <ArrowDown className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
        </button>
      </div>
    </section>
  );
}
