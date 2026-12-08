import { motion } from 'motion/react';
import { ArrowRight, ArrowDown } from 'lucide-react';
import { siteConfig } from '../../config/siteConfig';
import { trackCtaInteraction } from '../../lib/analytics';

interface HeroSectionProps {
  onExploreServices: () => void;
  onLetsTalk: () => void;
}

export function HeroSection({ onExploreServices, onLetsTalk }: HeroSectionProps) {
  return (
    <section
      id="home"
      data-scene="home"
      className="relative min-h-screen flex flex-col justify-between pt-24 pb-10 px-6 lg:px-12 max-w-[1440px] mx-auto"
    >
      {/* Top Opening Sequence: Original Beacher Logo Reveal */}
      <div className="flex-1 flex flex-col items-center justify-center text-center py-10">
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
          className="mb-8 flex flex-col items-center"
        >
          {/* Preserved original Beacher Media Works logo lockup */}
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-[#292929] shadow-2xl w-36 h-36 sm:w-44 sm:h-44 flex items-center justify-center">
            <img
              src={siteConfig.logoPath}
              alt="Beacher Media Works Original Brand Logo"
              className="w-full h-full object-contain"
              referrerPolicy="no-referrer"
            />
          </div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="mt-5 space-y-1"
          >
            <p className="font-display text-lg sm:text-xl font-semibold tracking-wide text-white">
              {siteConfig.companyName}
            </p>
            <p className="text-sm text-[#ED292E] font-medium tracking-wide">
              {siteConfig.tagline}
            </p>
          </motion.div>
        </motion.div>

        {/* Main Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          className="font-display font-bold tracking-tight text-white max-w-4xl leading-[1.06]"
          style={{ fontSize: 'clamp(2.25rem, 4.8vw, 4.25rem)' }}
        >
          WE BUILD BRANDS. WE CREATE IMPACT.
        </motion.h1>

        {/* Supporting Copy */}
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55, duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          className="mt-5 text-base sm:text-lg text-[#A0A0A0] max-w-2xl leading-relaxed"
        >
          {siteConfig.subheadline}
        </motion.p>

        {/* Primary & Secondary CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="mt-9 flex flex-wrap items-center justify-center gap-4"
        >
          <button
            type="button"
            onClick={() => {
              trackCtaInteraction('Hero Explore Our Services', '/');
              onExploreServices();
            }}
            className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-lg bg-[#ED292E] hover:bg-[#d12025] text-white text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
          >
            <span>Explore Our Services</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              trackCtaInteraction('Hero Let’s Talk', '/');
              onLetsTalk();
            }}
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-[#1B1B1B] hover:bg-[#242424] border border-[#292929] text-white text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
          >
            <span>Let&apos;s Talk</span>
          </button>
        </motion.div>
      </div>

      {/* Subtle Scroll Cue */}
      <div className="flex items-center justify-between pt-6 border-t border-[#292929]/70 text-xs text-[#A0A0A0]">
        <span>Scroll to begin the Beacher Media Works journey</span>
        <button
          type="button"
          onClick={() => {
            const el = document.getElementById('about');
            el?.scrollIntoView({ behavior: 'smooth' });
          }}
          className="inline-flex items-center gap-1.5 text-white hover:text-[#ED292E] transition-colors cursor-pointer"
        >
          <span>Continue</span>
          <ArrowDown className="w-3.5 h-3.5" />
        </button>
      </div>
    </section>
  );
}
