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
      className="relative py-10 sm:py-14 lg:py-20 border-t border-[#292929] bg-[#090909]/40"
    >
      <div className="max-w-[1440px] mx-auto px-3.5 sm:px-6 lg:px-12 space-y-6 lg:space-y-0">
        {/* Top Side-by-Side Row (Desktop & Mobile): Morph Stage + Narrative */}
        <div className="grid grid-cols-12 gap-3 sm:gap-6 lg:gap-10 items-start">
          {/* Left Column: Laptop System Morph Stage + Featured Stats (desktop stacks right below stage) */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="col-span-5 space-y-3 sm:space-y-4 min-w-0"
          >
            <div
              data-motion-stage="about"
              aria-hidden="true"
              className="w-full h-[135px] sm:h-[210px] lg:h-[285px]"
            />

            <div className="hidden lg:grid grid-cols-2 gap-3.5">
              {AGENCY_STATS.slice(0, 2).map((stat) => (
                <TiltCard
                  key={stat.label}
                  maxTiltDeg={1.8}
                  className="p-4 rounded-xl bg-[#141414] border border-[#292929] hover:border-[#ED292E]/50 transition-colors"
                >
                  <div className="text-3xl font-bold text-white">
                    <AnimatedCounter target={stat.value} suffix={stat.suffix} />
                  </div>
                  <div className="text-xs font-medium text-[#ED292E] mt-1">{stat.label}</div>
                </TiltCard>
              ))}
            </div>
          </motion.div>

          {/* Right Column: Identity Heading & Desktop Pillars */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="col-span-7 space-y-4 lg:space-y-6 min-w-0"
          >
            <div className="space-y-2 sm:space-y-3">
              <p className="text-[10px] sm:text-xs font-semibold uppercase tracking-[0.16em] sm:tracking-[0.2em] text-[#ED292E]">
                Scene 02 · Company Identity
              </p>
              <h2 className="font-display text-lg sm:text-3xl lg:text-4xl font-bold tracking-tight text-white leading-tight">
                Built on 16+ years of creative strategy and digital craft.
              </h2>
              <p className="text-[11px] sm:text-sm lg:text-base text-[#A0A0A0] leading-relaxed">
                From Brand Identity to Company Strength: our circular mark expands into an integrated
                agency of strategists, creatives, and performance specialists.
              </p>
            </div>

            {/* Desktop Pillars Box (nested cleanly on lg+, full-width below on mobile for readability) */}
            <div className="hidden lg:block space-y-5">
              <div className="rounded-2xl bg-[#141414]/95 border border-[#292929] p-6 space-y-5">
                <div className="flex flex-wrap gap-2 border-b border-[#292929] pb-3.5">
                  {PILLAR_TABS.map((tab) => {
                    const isActive = activePillar === tab.key;
                    return (
                      <button
                        key={tab.key}
                        type="button"
                        onClick={() => setActivePillar(tab.key)}
                        className={`relative px-3.5 py-2 min-h-[36px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                          isActive
                            ? 'text-white'
                            : 'bg-[#1B1B1B] text-[#A0A0A0] hover:text-white border border-[#292929]'
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="about-pillar-active-desktop"
                            transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                            className="absolute inset-0 rounded-lg bg-[#ED292E]"
                          />
                        )}
                        <span className="relative z-10">{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="min-h-[86px]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activePillar}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.18 }}
                    >
                      <h3 className="font-display text-lg font-semibold text-white mb-2">
                        {PILLAR_TABS.find((t) => t.key === activePillar)?.label}
                      </h3>
                      <p className="text-sm text-[#A0A0A0] leading-relaxed">
                        {ABOUT_PILLARS[activePillar]}
                      </p>
                    </motion.div>
                  </AnimatePresence>
                </div>

                <div className="pt-4 border-t border-[#292929]">
                  <h4 className="font-display text-xs font-semibold uppercase tracking-wider text-white mb-3">
                    Why Choose Us
                  </h4>
                  <ul className="grid grid-cols-2 gap-3">
                    {ABOUT_PILLARS.whyChooseUs.map((point) => (
                      <li
                        key={point}
                        className="flex items-start gap-2.5 text-xs text-[#A0A0A0] leading-relaxed"
                      >
                        <Check className="w-3.5 h-3.5 text-[#ED292E] mt-0.5 shrink-0" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-3.5">
                {AGENCY_STATS.map((stat) => (
                  <TiltCard
                    key={stat.label}
                    maxTiltDeg={1.8}
                    className="p-4 rounded-xl bg-[#1B1B1B] border border-[#292929] hover:border-[#ED292E]/50 transition-colors"
                  >
                    <div className="text-2xl font-bold text-white">
                      <AnimatedCounter target={stat.value} suffix={stat.suffix} />
                    </div>
                    <div className="text-xs font-medium text-[#A0A0A0] mt-1">{stat.label}</div>
                  </TiltCard>
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Mobile/Tablet Compact Pillars & Stats (2-col & 4-col grid matching desktop feel) */}
        <div className="lg:hidden space-y-4">
          <div className="grid grid-cols-4 gap-2">
            {AGENCY_STATS.map((stat) => (
              <div
                key={stat.label}
                className="p-2.5 sm:p-3.5 rounded-xl bg-[#1B1B1B] border border-[#292929] text-center"
              >
                <div className="text-base sm:text-xl font-bold text-white leading-tight">
                  <AnimatedCounter target={stat.value} suffix={stat.suffix} />
                </div>
                <div className="text-[9px] sm:text-[11px] font-medium text-[#A0A0A0] mt-0.5 leading-tight">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-xl bg-[#141414]/95 border border-[#292929] p-3.5 sm:p-5 space-y-3.5">
            <div className="flex flex-wrap gap-1.5 border-b border-[#292929] pb-3">
              {PILLAR_TABS.map((tab) => {
                const isActive = activePillar === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActivePillar(tab.key)}
                    className={`px-2.5 py-1.5 rounded-md text-[10.5px] sm:text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      isActive
                        ? 'bg-[#ED292E] text-white'
                        : 'bg-[#1B1B1B] text-[#A0A0A0] border border-[#292929]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="space-y-1.5">
              <h3 className="font-display text-sm sm:text-base font-semibold text-white">
                {PILLAR_TABS.find((t) => t.key === activePillar)?.label}
              </h3>
              <p className="text-xs sm:text-sm text-[#A0A0A0] leading-relaxed">
                {ABOUT_PILLARS[activePillar]}
              </p>
            </div>

            <ul className="grid grid-cols-2 gap-2 pt-3 border-t border-[#292929]">
              {ABOUT_PILLARS.whyChooseUs.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-1.5 text-[10.5px] sm:text-xs text-[#A0A0A0] leading-snug"
                >
                  <Check className="w-3 h-3 text-[#ED292E] mt-0.5 shrink-0" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
