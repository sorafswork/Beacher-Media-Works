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
      className="relative min-h-screen lg:h-screen lg:min-h-[640px] lg:max-h-[1080px] flex flex-col justify-between pt-20 pb-8 px-6 lg:px-12 max-w-[1440px] mx-auto overflow-hidden"
    >
      {/* Left-Aligned Hero Composition — Balanced with right-side 3D Beacher sculpture */}
      <div className="flex-1 flex items-center">
        <div className="w-full max-w-2xl text-left flex flex-col items-start py-6 lg:py-0">
          {/* Tagline */}
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="text-xs sm:text-sm font-semibold uppercase tracking-[0.22em] text-[#ED292E]"
          >
            {siteConfig.tagline}
          </motion.p>

          {/* Main Heading */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.14, duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
            className="mt-4 font-display font-bold tracking-tight text-white leading-[1.05]"
            style={{ fontSize: 'clamp(2.35rem, 4.6vw, 4.15rem)' }}
          >
            {siteConfig.headline}
          </motion.h1>

          {/* Supporting Subheading */}
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.28, duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
            className="mt-5 text-base sm:text-lg text-[#A0A0A0] max-w-xl leading-relaxed"
          >
            {siteConfig.subheadline}
          </motion.p>

          {/* Left-Aligned Primary & Secondary CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.42, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="mt-8 flex flex-wrap items-center justify-start gap-4"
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
      </div>

      {/* Bottom Bar anchored cleanly inside 100vh */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.55, duration: 0.6 }}
        className="flex items-center justify-between pt-5 border-t border-[#292929]/70 text-xs text-[#A0A0A0]"
      >
        <span>Scroll to explore {siteConfig.companyName}</span>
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
      </motion.div>
    </section>
  );
}
