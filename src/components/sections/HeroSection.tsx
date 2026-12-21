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
      className="relative min-h-[100svh] lg:h-screen lg:min-h-[640px] lg:max-h-[1080px] flex flex-col justify-between pt-20 pb-6 sm:pb-8 px-5 sm:px-6 lg:px-12 max-w-[1440px] mx-auto overflow-hidden bg-studio-radial"
    >
      {/* Responsive Split: Left-Aligned Hero Content + Dedicated Morphing Logo Stage */}
      <div className="flex-1 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center py-4 lg:py-0">
          <div className="lg:col-span-6 order-2 lg:order-1 w-full max-w-2xl text-left flex flex-col items-start">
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
              style={{ fontSize: 'clamp(2.25rem, 4.4vw, 4.05rem)' }}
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

            {/* Left-Aligned Primary & Secondary CTAs (Responsive desktop & mobile) */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.42, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="mt-8 w-full sm:w-auto flex flex-col sm:flex-row items-stretch sm:items-center justify-start gap-3.5 sm:gap-4"
            >
              <MagneticButton
                onClick={() => {
                  trackCtaInteraction('Hero Explore Our Services', '/');
                  onExploreServices();
                }}
                className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center px-6 py-3.5 rounded-lg bg-[#ED292E] hover:bg-[#d12025] text-white text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>Explore Our Services</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
              </MagneticButton>

              <MagneticButton
                onClick={() => {
                  trackCtaInteraction('Hero Let’s Talk', '/');
                  onLetsTalk();
                }}
                className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center px-6 py-3.5 rounded-lg bg-[#1B1B1B] hover:bg-[#242424] border border-[#292929] hover:border-[#ED292E]/70 text-white text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>Let&apos;s Talk</span>
              </MagneticButton>
            </motion.div>
          </div>

          {/* Dedicated Focal Motion Visual Stage (Home Logo Particle Assembly) */}
          <div className="lg:col-span-6 order-1 lg:order-2 flex items-center justify-center">
            <div
              data-motion-stage="home"
              aria-hidden="true"
              className="w-full h-[180px] sm:h-[235px] lg:h-[430px]"
            />
          </div>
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
        <motion.button
          type="button"
          whileHover={{ y: 2 }}
          whileTap={{ scale: 0.96 }}
          onClick={() => {
            const el = document.getElementById('about');
            el?.scrollIntoView({ behavior: 'smooth' });
          }}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-white hover:text-[#ED292E] transition-colors cursor-pointer"
        >
          <span>Continue</span>
          <motion.span
            animate={{ y: [0, 3, 0] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            className="inline-flex"
          >
            <ArrowDown className="w-3.5 h-3.5" />
          </motion.span>
        </motion.button>
      </motion.div>
    </section>
  );
}
