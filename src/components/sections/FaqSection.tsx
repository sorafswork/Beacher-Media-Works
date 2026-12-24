import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import { FAQ_ITEMS } from '../../data/agencyData';

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      data-scene="faq"
      className="relative py-10 sm:py-14 lg:py-20 border-t border-[#292929] bg-[#090909]/35 bg-studio-radial-alt"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 items-start">
          {/* Left Column: Side-by-side on mobile, stacked on desktop */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-4 grid grid-cols-12 lg:grid-cols-1 gap-3 sm:gap-4 items-center"
          >
            <div className="col-span-7 lg:col-span-1 space-y-2 sm:space-y-3">
              <p className="text-[10px] sm:text-xs font-semibold uppercase tracking-[0.16em] sm:tracking-[0.2em] text-[#ED292E]">
                Scene 06 · Clarity
              </p>
              <h2 className="font-display text-lg sm:text-3xl font-bold tracking-tight text-white leading-[1.15]">
                Frequently Asked Questions
              </h2>
              <p className="text-[11px] sm:text-sm lg:text-base text-[#A0A0A0] leading-relaxed">
                Clear answers on our services, customized packages, advertising management, and how
                we launch your next campaign.
              </p>
            </div>

            <div className="col-span-5 lg:col-span-1">
              <div
                data-motion-stage="faq"
                aria-hidden="true"
                className="w-full h-[120px] sm:h-[180px] lg:h-[225px]"
              />
            </div>
          </motion.div>

          {/* Right Column: Interactive Accordion */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.35, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-8 space-y-2.5"
          >
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div
                  key={item.question}
                  className={`rounded-xl border transition-colors duration-200 ${
                    isOpen
                      ? 'bg-[#1B1B1B] border-[#ED292E]/65'
                      : 'bg-[#141414]/95 border-[#292929] hover:border-[#ED292E]/45 hover:bg-[#191919]'
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex((prev) => (prev === idx ? null : idx))}
                    className="w-full min-h-[46px] px-3.5 sm:px-5 py-3 sm:py-3.5 text-left flex items-center justify-between gap-3 cursor-pointer group"
                  >
                    <h3 className="font-display text-xs sm:text-base font-semibold text-white group-hover:text-[#FFFFFF] transition-colors leading-snug">
                      {item.question}
                    </h3>
                    <ChevronDown
                      className={`w-4 h-4 sm:w-5 sm:h-5 shrink-0 transition-transform duration-200 ease-out ${
                        isOpen
                          ? 'rotate-180 text-[#ED292E]'
                          : 'text-[#A0A0A0] group-hover:text-[#ED292E]'
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        key="answer"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="px-3.5 sm:px-5 pb-3.5 sm:pb-4 pt-2 text-[11px] sm:text-sm text-[#A0A0A0] leading-relaxed border-t border-[#292929]/60">
                          {item.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
