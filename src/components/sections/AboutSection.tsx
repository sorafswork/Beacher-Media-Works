import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AGENCY_STATS, ABOUT_PILLARS } from '../../data/agencyData';
import { AnimatedCounter } from '../AnimatedCounter';
import { Check } from 'lucide-react';
import { TiltCard } from '../ui/MotionPrimitives';

type PillarKey = 'whoWeAre' | 'aboutAgency' | 'mission' | 'vision' | 'approach';

const PILLAR_TABS: Array<{ key: PillarKey; label: string }> = [
  { key: 'whoWeAre', label: 'Who We Are' },
  { key: 'aboutAgency', label: 'About Us' },
  { key: 'mission', label: 'Our Mission' },
  { key: 'vision', label: 'Our Vision' },
  { key: 'approach', label: 'Our Approach' },
];

export function AboutSection() {
  const [activePillar, setActivePillar] = useState<PillarKey>('whoWeAre');

  return (
    <section
      id="about"
      data-scene="about"
      className="relative py-20 sm:py-24 lg:py-32 border-t border-[#292929] bg-[#090909]/35 bg-studio-radial-alt"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-6 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column: Dedicated System & Laptop Morph Stage + Primary Stats */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 space-y-6"
          >
            <div
              data-motion-stage="about"
              aria-hidden="true"
              className="w-full h-[195px] sm:h-[250px] lg:h-[340px]"
            />

            {/* Primary Featured Stats */}
            <div className="grid grid-cols-2 gap-4">
              {AGENCY_STATS.slice(0, 2).map((stat) => (
                <TiltCard
                  key={stat.label}
                  maxTiltDeg={2.5}
                  className="p-5 rounded-xl bg-[#141414] border border-[#292929] hover:border-[#ED292E]/50 transition-colors"
                >
                  <div className="text-3xl sm:text-4xl font-bold text-white">
                    <AnimatedCounter target={stat.value} suffix={stat.suffix} />
                  </div>
                  <div className="text-sm font-medium text-[#ED292E] mt-1">{stat.label}</div>
                </TiltCard>
              ))}
            </div>
          </motion.div>

          {/* Right Column: Narrative, Interactive Pillars & Why Choose Us */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 space-y-8"
          >
            <div className="space-y-4">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#ED292E]">
                Scene 02 · Company Identity
              </p>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-tight">
                Built on 16+ years of creative strategy and digital craft.
              </h2>
              <p className="text-base text-[#A0A0A0] leading-relaxed">
                From Brand Identity to Company Strength: our circular mark expands into an integrated
                agency of strategists, creatives, and performance specialists.
              </p>
            </div>
            <div className="rounded-2xl bg-[#141414]/95 border border-[#292929] hover:border-[#ED292E]/40 transition-colors p-5 sm:p-8 space-y-6">
              {/* Interactive Tab Switcher with Sliding Indicator */}
              <div className="flex flex-wrap gap-2 border-b border-[#292929] pb-4">
                {PILLAR_TABS.map((tab) => {
                  const isActive = activePillar === tab.key;
                  return (
                    <motion.button
                      key={tab.key}
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={() => setActivePillar(tab.key)}
                      className={`relative px-3.5 py-2 min-h-[38px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        isActive
                          ? 'text-white'
                          : 'bg-[#1B1B1B] text-[#A0A0A0] hover:text-white border border-[#292929] hover:border-[#444]'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="about-pillar-active"
                          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                          className="absolute inset-0 rounded-lg bg-[#ED292E] -z-0"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </motion.button>
                  );
                })}
              </div>

              {/* Active Pillar Copy */}
              <div className="min-h-[110px]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activePillar}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <h3 className="font-display text-xl font-semibold text-white mb-3">
                      {PILLAR_TABS.find((t) => t.key === activePillar)?.label}
                    </h3>
                    <p className="text-base text-[#A0A0A0] leading-relaxed">
                      {ABOUT_PILLARS[activePillar]}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Why Choose Us */}
              <div className="pt-6 border-t border-[#292929]">
                <h4 className="font-display text-sm font-semibold uppercase tracking-wider text-white mb-4">
                  Why Choose Us
                </h4>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {ABOUT_PILLARS.whyChooseUs.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-3 text-sm text-[#A0A0A0] hover:text-white hover:translate-x-1 transition-all duration-200 leading-relaxed"
                    >
                      <Check className="w-4 h-4 text-[#ED292E] mt-1 shrink-0" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Full 4-Stat Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {AGENCY_STATS.map((stat) => (
                <TiltCard
                  key={stat.label}
                  maxTiltDeg={2.5}
                  className="p-5 rounded-xl bg-[#1B1B1B] border border-[#292929] hover:border-[#ED292E]/50 transition-colors flex flex-col justify-between"
                >
                  <div className="text-2xl sm:text-3xl font-bold text-white">
                    <AnimatedCounter target={stat.value} suffix={stat.suffix} />
                  </div>
                  <div className="text-xs font-medium text-[#A0A0A0] mt-2">{stat.label}</div>
                </TiltCard>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
